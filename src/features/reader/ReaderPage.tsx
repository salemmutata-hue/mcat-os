import { AppWindow, ArrowLeft, BookOpen, Columns2, Eraser, ExternalLink, Highlighter, ListTree, LogIn, MessageCircleQuestion, Minus, NotebookPen, PenLine, Plus, StickyNote, TextCursor, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner, Textarea } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { BookMark, BookStroke, Resource } from '@/data/types'
import { cn } from '@/lib/cn'
import { signInToDrive } from '@/lib/driveToken'
import { useNoteIndex } from '@/features/notes/noteIndex'
import { canOpenInReader, loadBook, NeedsDriveSignIn } from './bookFile'
import { byPage, cardFromHighlight, cleanQuote, highlightAt, listedMarks, MARK_COLORS, PEN_COLORS, PEN_SIZES, safeColor, sectionOf, selectionRects, startPage, type Rect } from './marks'
import { PageView, type ReaderTool } from './PageView'
import { openBook, type PdfBook } from './pdfDoc'
import { isEmbedded, openBeside, openInNewWindow } from '@/features/split/split'

const ZOOMS = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2, 2.5]
const savedPageKey = (id: string) => `mcat-os:reader-page:${id}`
const PENCIL_KEY = 'mcat-os:reader-pencil-only'

function readNumber(key: string): number | null {
  try {
    return Number(localStorage.getItem(key)) || null
  } catch {
    return null
  }
}

type Picked = { page: number; rects: Rect[]; quote: string; x: number; y: number }

/**
 * The book reader: your own PDFs open inside the app (no trip to Google), and
 * you can highlight words, pin typed notes and write with the Pencil on the
 * pages. Marks are saved to your account; the book itself is kept on this
 * device after the first open, so it opens instantly next time.
 */
export function ReaderPage() {
  const { resourceId = '' } = useParams()
  const q = useRepoQuery(`reader:${resourceId}`, async (r) => (await r.listResources()).find((x) => x.id === resourceId) ?? null)
  if (q.loading && !q.data) return <div className="grid place-items-center py-20"><Spinner /></div>
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const resource = q.data
  if (!resource) return <EmptyState icon={<BookOpen className="size-6" />} title="Book not found" action={<Link to="/library" className="text-primary hover:underline">Back to the library</Link>}>It may have been removed from your library.</EmptyState>
  if (!canOpenInReader(resource)) {
    return (
      <EmptyState icon={<BookOpen className="size-6" />} title="This file can't open in the reader"
        action={resource.url ? <a href={resource.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Open it where it lives</a> : undefined}>
        The reader opens PDFs imported from Google Drive or uploaded from your computer.
      </EmptyState>
    )
  }
  return <Reader key={resource.id} resource={resource} />
}

function Reader({ resource }: { resource: Resource }) {
  const { repo } = useData()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [book, setBook] = useState<PdfBook | null>(null)
  const [state, setState] = useState<'loading' | 'signin' | 'ready' | 'error'>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [aspects, setAspects] = useState<Record<number, number>>({})
  const [baseAspect, setBaseAspect] = useState(1.294)
  const [fit, setFit] = useState(700)
  const [zoom, setZoom] = useState(1)
  const [current, setCurrent] = useState(1)
  const [pageInput, setPageInput] = useState('1')
  const [tool, setTool] = useState<ReaderTool>('select')
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0])
  const [penSize, setPenSize] = useState<number>(PEN_SIZES[1])
  const [markColor, setMarkColor] = useState<string>(MARK_COLORS[0])
  const [pencilOnly, setPencilOnly] = useState(() => {
    try {
      return localStorage.getItem(PENCIL_KEY) === '1'
    } catch {
      return false
    }
  })
  const [panel, setPanel] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024)
  const [marks, setMarks] = useState<BookMark[]>([])
  const [marksError, setMarksError] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [picked, setPicked] = useState<Picked | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const jumped = useRef(false)
  const notes = useNoteIndex().byResource.get(resource.id) ?? []
  const embedded = isEmbedded()
  const section = sectionOf(params)

  // Load the book (this device's copy, Drive or your uploads).
  useEffect(() => {
    let alive = true
    let opened: PdfBook | null = null
    setState('loading')
    setLoadError(null)
    loadBook(resource, repo)
      .then(openBook)
      .then(async (b) => {
        opened = b
        if (!alive) return void b.destroy()
        const first = await b.getPage(1)
        const v = first.getViewport({ scale: 1 })
        setBaseAspect(v.height / v.width)
        setBook(b)
        setState('ready')
        void repo.updateResource(resource.id, { last_opened_at: new Date().toISOString() }).catch(() => {})
      })
      .catch((e) => {
        if (!alive) return
        if (e instanceof NeedsDriveSignIn) return setState('signin')
        setLoadError(e instanceof Error ? e.message : 'The book could not be opened.')
        setState('error')
      })
    return () => {
      alive = false
      void opened?.destroy()
    }
  }, [resource, repo, attempt])

  // Your highlights, notes and ink for this book.
  useEffect(() => {
    let alive = true
    repo.listBookMarks(resource.id).then(
      (m) => alive && setMarks(m),
      (e) => alive && setMarksError(e instanceof Error ? e.message : String(e)),
    )
    return () => {
      alive = false
    }
  }, [repo, resource.id])

  // Page width follows the screen.
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const measure = () => setFit(Math.max(240, Math.min(el.clientWidth - 24, 1000)))
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [state])
  const width = Math.round(fit * zoom)

  const scrollTo = useCallback((n: number, smooth = true) => {
    const el = scroller.current?.querySelector(`[data-page="${n}"]`)
    el?.scrollIntoView?.({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }, [])

  // Open at ?page= or where you stopped last time.
  useEffect(() => {
    if (!book || jumped.current) return
    jumped.current = true
    const n = startPage(params.get('page'), readNumber(savedPageKey(resource.id)), book.numPages)
    setCurrent(n)
    setPageInput(String(n))
    requestAnimationFrame(() => scrollTo(n, false))
  }, [book, params, resource.id, scrollTo])

  // Track the page on screen, and remember it.
  function onScroll() {
    const el = scroller.current
    if (!el || !book) return
    const pages = el.querySelectorAll<HTMLElement>('[data-page]')
    const line = el.getBoundingClientRect().top + el.clientHeight / 3
    let lo = 0
    let hi = pages.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (pages[mid].getBoundingClientRect().bottom < line) lo = mid + 1
      else hi = mid
    }
    const n = lo + 1
    if (n !== current) {
      setCurrent(n)
      setPageInput(String(n))
      try {
        localStorage.setItem(savedPageKey(resource.id), String(n))
      } catch {
        /* private mode: nothing to remember */
      }
    }
  }

  // ---- Text selection → highlight ----
  useEffect(() => {
    if (tool !== 'select') {
      setPicked(null)
      return
    }
    let timer = 0
    const check = () => {
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return setPicked(null)
      const range = sel.getRangeAt(0)
      const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
      const pageEl = start?.closest<HTMLElement>('[data-page]')
      if (!pageEl || !scroller.current?.contains(pageEl)) return setPicked(null)
      const quote = cleanQuote(sel.toString())
      const rects = selectionRects(Array.from(range.getClientRects()), pageEl.getBoundingClientRect())
      if (!quote || rects.length === 0) return setPicked(null)
      const last = range.getBoundingClientRect()
      setPicked({ page: Number(pageEl.dataset.page), rects, quote, x: last.left + last.width / 2, y: last.bottom })
    }
    const onChange = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(check, 250)
    }
    document.addEventListener('selectionchange', onChange)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('selectionchange', onChange)
    }
  }, [tool])

  async function saveMark(make: () => Promise<BookMark>, done?: (m: BookMark) => void) {
    setMarksError(null)
    try {
      const m = await make()
      setMarks((all) => [...all.filter((x) => x.id !== m.id), m])
      done?.(m)
      return m
    } catch (e) {
      setMarksError(e instanceof Error ? e.message : String(e))
      return null
    }
  }

  async function highlight(color: string, withNote = false) {
    if (!picked) return
    const p = picked
    window.getSelection()?.removeAllRanges()
    setPicked(null)
    setMarkColor(color)
    await saveMark(() => repo.createBookMark({ resource_id: resource.id, page: p.page, kind: 'highlight', color, data: { rects: p.rects }, quote: p.quote }), (m) => withNote && setActiveId(m.id))
  }

  function askTutor(text: string, page: number) {
    navigate(`/tutor?ask=${encodeURIComponent(`From ${resource.title}, p. ${page}: “${text.slice(0, 700)}”. Can you explain this?`)}`)
  }

  // Tap a highlight (in Select mode) to open it.
  function onPagesClick(e: React.MouseEvent) {
    if (tool !== 'select' || !window.getSelection()?.isCollapsed) return
    const pageEl = (e.target as Element).closest<HTMLElement>('[data-page]')
    if (!pageEl) return
    const r = pageEl.getBoundingClientRect()
    const page = Number(pageEl.dataset.page)
    const hit = highlightAt(marksByPage.get(page) ?? [], (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
    setActiveId(hit?.id ?? null)
  }

  // ---- Ink: saved a moment after you stop writing, one row per page ----
  const inkTimers = useRef(new Map<number, number>())
  const inkSaving = useRef(new Map<number, Promise<unknown>>())
  const marksRef = useRef(marks)
  useEffect(() => {
    marksRef.current = marks
  }, [marks])

  function onInk(page: number, strokes: BookStroke[]) {
    setMarks((all) => {
      const existing = all.find((m) => m.page === page && m.kind === 'ink')
      if (existing) return all.map((m) => (m === existing ? { ...m, data: { strokes } } : m))
      const t = new Date().toISOString()
      return [...all, { id: `pending-ink-${page}`, user_id: '', resource_id: resource.id, page, kind: 'ink', color: '#000000', data: { strokes }, quote: null, note: null, created_at: t, updated_at: t }]
    })
    window.clearTimeout(inkTimers.current.get(page))
    inkTimers.current.set(page, window.setTimeout(() => void flushInk(page), 700))
  }

  async function flushInk(page: number) {
    await inkSaving.current.get(page)
    const job = (async () => {
      const m = marksRef.current.find((x) => x.page === page && x.kind === 'ink')
      if (!m) return
      const data = { strokes: m.data.strokes ?? [] }
      if (m.id.startsWith('pending-')) {
        const saved = await saveMark(() => repo.createBookMark({ resource_id: resource.id, page, kind: 'ink', data }))
        if (saved) setMarks((all) => all.filter((x) => x.id !== m.id || x === saved).map((x) => (x.id === saved.id ? { ...saved, data: marksRef.current.find((y) => y.id === m.id)?.data ?? saved.data } : x)))
        // Strokes added while it was saving get saved next round.
        if (saved && JSON.stringify(marksRef.current.find((y) => y.id === m.id)?.data) !== JSON.stringify(data)) {
          inkTimers.current.set(page, window.setTimeout(() => void flushInk(page), 100))
        }
      } else {
        setMarksError(null)
        try {
          await repo.updateBookMark(m.id, { data })
        } catch (e) {
          setMarksError(e instanceof Error ? e.message : String(e))
        }
      }
    })()
    inkSaving.current.set(page, job)
    await job
  }

  async function pin(page: number, x: number, y: number) {
    setTool('select')
    await saveMark(() => repo.createBookMark({ resource_id: resource.id, page, kind: 'note', color: markColor, data: { x, y }, note: '' }), (m) => setActiveId(m.id))
  }

  const marksByPage = useMemo(() => byPage(marks), [marks])
  const listed = useMemo(() => listedMarks(marks).filter((m) => m.kind !== 'ink'), [marks])
  const inkPages = useMemo(() => marks.filter((m) => m.kind === 'ink' && (m.data.strokes?.length ?? 0) > 0).map((m) => m.page), [marks])
  const active = marks.find((m) => m.id === activeId) ?? null

  function go(n: number) {
    if (!book) return
    const p = Math.min(Math.max(1, n), book.numPages)
    setCurrent(p)
    setPageInput(String(p))
    scrollTo(p)
    const next = new URLSearchParams(params)
    next.set('page', String(p))
    setParams(next, { replace: true })
  }

  function setPencil(v: boolean) {
    setPencilOnly(v)
    try {
      localStorage.setItem(PENCIL_KEY, v ? '1' : '0')
    } catch {
      /* not remembered */
    }
  }

  async function openOriginal() {
    try {
      const url = await repo.openResourceUrl(resource)
      window.open(url, '_blank', 'noopener')
    } catch (e) {
      setNotice(e instanceof Error ? e.message : String(e))
    }
  }

  const toolBtn = (t: ReaderTool, label: string, Icon: typeof PenLine) => (
    <button type="button" onClick={() => setTool(t)} aria-pressed={tool === t} title={label} aria-label={label}
      className={cn('inline-flex size-9 items-center justify-center rounded-lg', tool === t ? 'bg-primary text-primary-ink' : 'text-muted hover:bg-surface-2 hover:text-ink')}>
      <Icon className="size-4" aria-hidden />
    </button>
  )
  const swatches = tool === 'pen' ? PEN_COLORS : MARK_COLORS
  const swatch = tool === 'pen' ? penColor : markColor

  return (
    <div className="-m-4 flex h-[calc(100dvh-4rem)] min-h-0 flex-col sm:-m-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface px-2 py-1.5">
        <Link to="/library" className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink" aria-label="Back to the library" title="Back to the library">
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
        <h1 className="mr-2 min-w-0 max-w-[40ch] flex-1 truncate text-sm font-semibold" title={resource.title}>{resource.title}</h1>
        {book && (
          <form className="flex items-center gap-1 text-sm text-muted" onSubmit={(e) => { e.preventDefault(); go(Number(pageInput)) }}>
            <label htmlFor="reader-page" className="sr-only">Page</label>
            <input id="reader-page" inputMode="numeric" value={pageInput} onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))} onBlur={() => go(Number(pageInput))}
              className="h-8 w-14 rounded-md border border-line bg-surface px-1 text-center text-ink" />
            <span>/ {book.numPages}</span>
          </form>
        )}
        <div className="flex items-center">
          <button type="button" className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40" aria-label="Zoom out" title="Zoom out"
            disabled={zoom <= ZOOMS[0]} onClick={() => setZoom(ZOOMS[Math.max(0, ZOOMS.indexOf(zoom) - 1)])}><Minus className="size-4" /></button>
          <span className="w-11 text-center text-xs text-muted">{Math.round(zoom * 100)}%</span>
          <button type="button" className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40" aria-label="Zoom in" title="Zoom in"
            disabled={zoom >= ZOOMS[ZOOMS.length - 1]} onClick={() => setZoom(ZOOMS[Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + 1)])}><Plus className="size-4" /></button>
        </div>
        <div className="flex items-center rounded-lg border border-line p-0.5" role="toolbar" aria-label="Tools">
          {toolBtn('select', 'Select text to highlight', TextCursor)}
          {toolBtn('pen', 'Pen', PenLine)}
          {toolBtn('marker', 'Highlighter pen', Highlighter)}
          {toolBtn('eraser', 'Eraser (ink)', Eraser)}
          {toolBtn('note', 'Pin a note: tap the page', StickyNote)}
        </div>
        {tool !== 'eraser' && (
          <div className="flex items-center gap-1 px-1" role="radiogroup" aria-label="Colour">
            {swatches.map((c) => (
              <button key={c} type="button" role="radio" aria-checked={swatch === c} aria-label={`Colour ${c}`}
                onClick={() => (tool === 'pen' ? setPenColor(c) : setMarkColor(c))}
                className={cn('size-6 rounded-full border-2', swatch === c ? 'border-ink' : 'border-transparent')} style={{ background: c }} />
            ))}
          </div>
        )}
        {(tool === 'pen' || tool === 'marker') && (
          <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Pen size">
            {PEN_SIZES.map((s, i) => (
              <button key={s} type="button" role="radio" aria-checked={penSize === s} aria-label={['Thin', 'Medium', 'Thick'][i]} onClick={() => setPenSize(s)}
                className={cn('grid size-8 place-items-center rounded-md', penSize === s ? 'bg-surface-2' : 'hover:bg-surface-2')}>
                <span className="rounded-full bg-ink" style={{ width: 4 + i * 4, height: 4 + i * 4 }} />
              </button>
            ))}
          </div>
        )}
        {tool !== 'select' && (
          <label className="flex items-center gap-1.5 px-1 text-xs text-muted" title="Only the Apple Pencil writes; fingers scroll">
            <input type="checkbox" checked={pencilOnly} onChange={(e) => setPencil(e.target.checked)} /> Pencil only
          </label>
        )}
        <div className="ml-auto flex items-center">
          <button type="button" onClick={() => openBeside('/beside')} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
            aria-label={embedded ? 'Choose what goes on the other side' : 'Side by side: put your notes or a video next to this book'} title={embedded ? 'Change the other side' : 'Side by side'}>
            <Columns2 className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => openInNewWindow(`${window.location.pathname}${window.location.search}`)} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
            aria-label="Open this book in a new window" title="New window (for iPad Split View)">
            <AppWindow className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => void openOriginal()} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
            aria-label={resource.source === 'google_drive' ? 'Open in Google Drive' : 'Open the original file'} title={resource.source === 'google_drive' ? 'Open in Google Drive' : 'Open the original file'}>
            <ExternalLink className="size-4" aria-hidden />
          </button>
          <button type="button" onClick={() => setPanel((p) => !p)} aria-pressed={panel} aria-label="Highlights and notes" title="Highlights and notes"
            className={cn('inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm', panel ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink')}>
            <ListTree className="size-4" aria-hidden /> <span className="hidden sm:inline">Marks</span> <span className="text-xs">({listed.length})</span>
          </button>
        </div>
      </div>
      {section && book && (
        <SectionBanner start={section.start} end={Math.min(section.end, book.numPages)} current={current} onGo={go} onClose={() => {
          const next = new URLSearchParams(params)
          next.delete('end')
          setParams(next, { replace: true })
        }} />
      )}
      {(marksError || notice) && (
        <div className="px-3 pt-2">
          <Alert tone="error">{marksError ?? notice}</Alert>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Pages */}
        <div ref={scroller} onScroll={onScroll} onClick={onPagesClick} className="min-h-0 min-w-0 flex-1 overflow-auto bg-[var(--app-desk)] px-3 py-4">
          {state === 'loading' && (
            <div className="grid place-items-center gap-2 py-20 text-sm text-muted"><Spinner /> Opening the book… The first time can take a moment for big books.</div>
          )}
          {state === 'signin' && (
            <div className="mx-auto max-w-md space-y-3 rounded-xl border border-line bg-surface p-5 text-center">
              <BookOpen className="mx-auto size-8 text-primary" aria-hidden />
              <p className="text-sm">This book is in your Google Drive. Sign in to Google once to open it here. After that it's kept on this device and opens without signing in.</p>
              <Button onClick={async () => { try { await signInToDrive(); setAttempt((a) => a + 1) } catch (e) { setLoadError(e instanceof Error ? e.message : String(e)) } }}>
                <LogIn className="size-4" /> Sign in to Google
              </Button>
              {loadError && <Alert tone="error">{loadError}</Alert>}
            </div>
          )}
          {state === 'error' && (
            <div className="mx-auto max-w-md space-y-3">
              <Alert tone="error" title="The book didn't open">{loadError}</Alert>
              <Button variant="secondary" onClick={() => setAttempt((a) => a + 1)}>Try again</Button>
            </div>
          )}
          {book && state === 'ready' && (
            <div className="space-y-4">
              {Array.from({ length: book.numPages }, (_, i) => i + 1).map((n) => (
                <PageView key={n} book={book} n={n} width={width} aspect={aspects[n] ?? baseAspect} marks={marksByPage.get(n) ?? []}
                  tool={tool} penColor={penColor} penSize={penSize} markerColor={markColor} pencilOnly={pencilOnly} activeId={activeId}
                  onAspect={(p, a) => setAspects((all) => ({ ...all, [p]: a }))} onInk={onInk} onPin={(p, x, y) => void pin(p, x, y)} onPick={(m) => setActiveId(m.id)} />
              ))}
            </div>
          )}
        </div>

        {/* Highlights and notes */}
        {panel && (
          <aside className="absolute inset-x-0 bottom-0 z-20 max-h-[50%] overflow-auto border-t border-line bg-surface p-3 lg:static lg:max-h-none lg:w-80 lg:border-l lg:border-t-0" aria-label="Highlights and notes">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Your marks in this book</h2>
              <button type="button" className="rounded p-1 text-muted hover:bg-surface-2 lg:hidden" onClick={() => setPanel(false)} aria-label="Close"><X className="size-4" /></button>
            </div>
            {listed.length === 0 && inkPages.length === 0 && (
              <p className="text-sm text-muted">Nothing yet. Select words to highlight them, tap 📝 to pin a note, or pick the pen to write on a page.</p>
            )}
            <ul className="space-y-2">
              {listed.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => { setActiveId(m.id); go(m.page) }}
                    className={cn('w-full rounded-lg border-l-4 bg-surface-2 p-2 text-left text-sm hover:bg-primary-soft', activeId === m.id && 'ring-2 ring-primary')} style={{ borderLeftColor: safeColor(m.color) }}>
                    <span className="text-xs text-muted">p. {m.page} · {m.kind === 'note' ? '📝 Note' : 'Highlight'}</span>
                    {m.quote && <span className="mt-0.5 line-clamp-3 block">“{m.quote}”</span>}
                    {m.note && <span className="mt-0.5 block text-muted">{m.note}</span>}
                  </button>
                </li>
              ))}
            </ul>
            {inkPages.length > 0 && (
              <p className="mt-3 text-xs text-muted">✍️ Pencil notes on {inkPages.length === 1 ? 'page' : 'pages'}{' '}
                {inkPages.map((p, i) => (
                  <span key={p}>{i > 0 && ', '}<button type="button" className="text-primary hover:underline" onClick={() => go(p)}>{p}</button></span>
                ))}
              </p>
            )}
            {notes.length > 0 && (
              <div className="mt-4">
                <h3 className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted"><NotebookPen className="size-3.5" /> Notes linked to this book</h3>
                <ul className="mt-1 space-y-1 text-sm">
                  {notes.map((n) => (
                    <li key={n.key} className="flex items-center gap-2">
                      <Link to={n.to} className="min-w-0 flex-1 truncate text-primary hover:underline">{n.title}{n.kind === 'handwritten' ? ' ✎' : ''}</Link>
                      {n.page && <button type="button" className="text-xs text-muted hover:text-ink" onClick={() => go(n.page!)}>p. {n.page}</button>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Pop-up for selected words */}
      {picked && tool === 'select' && (
        <div className="fixed z-40 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-xl"
          style={{ left: Math.min(Math.max(picked.x, 150), window.innerWidth - 150), top: Math.min(picked.y + 8, window.innerHeight - 60) }}
          onMouseDown={(e) => e.preventDefault()} role="dialog" aria-label="Highlight the selected words">
          {MARK_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => void highlight(c)} aria-label={`Highlight in ${c}`} className="size-7 rounded-full border-2 border-white shadow" style={{ background: c }} />
          ))}
          <button type="button" onClick={() => void highlight(markColor, true)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm hover:bg-surface-2"><StickyNote className="size-4" /> Note</button>
          <button type="button" onClick={() => askTutor(picked.quote, picked.page)} className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-sm hover:bg-surface-2"><MessageCircleQuestion className="size-4" /> Ask tutor</button>
        </div>
      )}

      {/* The open highlight or note */}
      {active && (
        <MarkCard key={active.id} mark={active} bookTitle={resource.title} onClose={() => setActiveId(null)} onAsk={() => askTutor(active.quote || active.note || '', active.page)}
          onChange={(u) => saveMark(() => repo.updateBookMark(active.id, u))}
          onDelete={async () => {
            try {
              await repo.deleteBookMark(active.id)
              setMarks((all) => all.filter((m) => m.id !== active.id))
              setActiveId(null)
            } catch (e) {
              setMarksError(e instanceof Error ? e.message : String(e))
            }
          }} />
      )}
    </div>
  )
}

function MarkCard({ mark, bookTitle, onClose, onAsk, onChange, onDelete }: {
  mark: BookMark
  bookTitle: string
  onClose(): void
  onAsk(): void
  onChange(u: { note?: string; color?: string }): Promise<BookMark | null>
  onDelete(): Promise<void>
}) {
  const { repo } = useData()
  const [note, setNote] = useState(mark.note ?? '')
  const [card, setCard] = useState<'idle' | 'saving' | 'done' | string>('idle')
  const dirty = note !== (mark.note ?? '')

  async function makeCard() {
    setCard('saving')
    try {
      const c = cardFromHighlight({ ...mark, note }, bookTitle)
      await repo.createFlashcards([{ front: c.front, back: c.back, extra: c.extra, deck: 'Book highlights', source: 'manual', source_ref: mark.id }])
      setCard('done')
    } catch (e) {
      setCard(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="fixed bottom-3 right-3 z-40 w-[min(24rem,calc(100%-1.5rem))] space-y-2 rounded-xl border border-line bg-surface p-3 shadow-2xl" role="dialog" aria-label={mark.kind === 'note' ? 'Note' : 'Highlight'}>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted">p. {mark.page} · {mark.kind === 'note' ? '📝 Note' : 'Highlight'}</span>
        <div className="ml-auto flex items-center gap-1">
          {MARK_COLORS.map((c) => (
            <button key={c} type="button" onClick={() => void onChange({ color: c })} aria-label={`Colour ${c}`} aria-pressed={mark.color === c}
              className={cn('size-5 rounded-full border-2', mark.color === c ? 'border-ink' : 'border-transparent')} style={{ background: c }} />
          ))}
          <button type="button" onClick={onClose} className="rounded p-1 text-muted hover:bg-surface-2" aria-label="Close"><X className="size-4" /></button>
        </div>
      </div>
      {mark.quote && <blockquote className="line-clamp-4 border-l-4 pl-2 text-sm" style={{ borderLeftColor: safeColor(mark.color) }}>{mark.quote}</blockquote>}
      <Textarea aria-label="Your note" rows={3} value={note} placeholder={mark.kind === 'note' ? 'Type your note…' : 'Add a note to this highlight (optional)'} onChange={(e) => setNote(e.target.value)}
        onBlur={() => dirty && void onChange({ note })} autoFocus={mark.kind === 'note' && !mark.note} />
      <div className="flex flex-wrap items-center gap-1.5">
        {dirty && <Button size="sm" onClick={() => void onChange({ note })}>Save note</Button>}
        <Button size="sm" variant="secondary" onClick={onAsk} disabled={!mark.quote && !note.trim()}><MessageCircleQuestion className="size-4" /> Ask tutor</Button>
        {mark.kind === 'highlight' && (
          <Button size="sm" variant="secondary" onClick={() => void makeCard()} loading={card === 'saving'} disabled={card === 'done'}>
            {card === 'done' ? '✓ Card made' : '🃏 Make flashcard'}
          </Button>
        )}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={() => void onDelete()} aria-label="Delete"><Trash2 className="size-4" /></Button>
      </div>
      {card === 'done' && <p className="text-xs text-muted">Added to the deck “Book highlights” in <Link to="/flashcards" className="text-primary hover:underline">Flashcards</Link>.</p>}
      {card !== 'idle' && card !== 'saving' && card !== 'done' && <Alert tone="error">{card}</Alert>}
    </div>
  )
}

/** A colourful strip: which tagged pages you came for, and how far through them you are. */
function SectionBanner({ start, end, current, onGo, onClose }: { start: number; end: number; current: number; onGo(n: number): void; onClose(): void }) {
  const total = end - start + 1
  const inside = current >= start && current <= end
  const done = current > end
  const pct = done ? 100 : inside ? Math.round(((current - start + 1) / total) * 100) : 0
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line bg-tint-2-soft px-3 py-1.5 text-xs text-ink" role="status">
      <span className="font-semibold">📖 Tagged pages {start}–{end}</span>
      <span className="text-muted">
        {done ? '✓ You reached the end of this section' : inside ? `Page ${current - start + 1} of ${total}` : `You're on p. ${current}, outside this section`}
      </span>
      <span className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-surface" aria-hidden>
        <span className="block h-full rounded-full bg-tint-2 transition-all" style={{ width: `${pct}%` }} />
      </span>
      {!inside && !done && <button type="button" className="font-medium text-primary hover:underline" onClick={() => onGo(start)}>Back to p. {start}</button>}
      {inside && current < end && <button type="button" className="font-medium text-primary hover:underline" onClick={() => onGo(current + 1)}>Next page →</button>}
      <button type="button" aria-label="Hide the section strip" className="grid size-6 place-items-center rounded text-muted hover:text-ink" onClick={onClose}><X className="size-3.5" /></button>
    </div>
  )
}
