import { ArrowLeft, Eraser, ExternalLink, Link as LinkIcon, Link2, FilePlus2, Pencil, Hand, Highlighter, ImagePlus, Maximize, Minus, MousePointer2, PenLine, Plus, Redo2, Trash2, Type, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, EmptyState, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { CanvasContent, CanvasLink, CanvasNote, CanvasPaper, LinkTarget } from '@/data/types'
import { cn } from '@/lib/cn'
import { newId } from '@/lib/id'
import { NoteLinks } from '@/features/notes/NoteLinks'
import { canvasNoteUrl } from '@/features/notes/noteIndex'
import { LinkPeek, type PeekMode } from './LinkPeek'
import { LinkPicker } from './LinkPicker'
import { prepareImage } from './images'
import { contentBytes, fitView, HIGHLIGHT_COLORS, INK_COLORS, MAX_CONTENT_BYTES, normalizeContent, PAGE_SIZES, pushHistory, safeUrl } from './model'
import { NoteCanvas, type Tool, type View } from './NoteCanvas'

const PENCIL_KEY = 'mcat-os:pencil-only'
const ERASER_KEY = 'mcat-os:eraser-mode'
const PEEK_KEY = 'mcat-os:peek-mode'
const SAVE_DELAY_MS = 1200

const TOOLS: { id: Tool; label: string; icon: typeof PenLine }[] = [
  { id: 'pen', label: 'Pen', icon: PenLine },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'link', label: 'Add a link (tap where it goes)', icon: LinkIcon },
  { id: 'select', label: 'Select and move', icon: MousePointer2 },
  { id: 'hand', label: 'Scroll', icon: Hand },
]

const PAPERS: { id: CanvasPaper; label: string }[] = [
  { id: 'blank', label: 'Blank' },
  { id: 'lined', label: 'Lined' },
  { id: 'grid', label: 'Grid' },
  { id: 'dotted', label: 'Dotted' },
]

/** A handwritten note: pen, highlighter, eraser, typed text and pictures, saved automatically. */
export function CanvasNotePage() {
  const { notebookId = '', noteId = '' } = useParams()
  const q = useRepoQuery(`canvas:${noteId}`, (r) => r.getCanvasNote(noteId))
  if (q.loading && !q.data) return <div className="flex justify-center py-12"><Spinner /></div>
  if (q.error || !q.data) {
    return (
      <EmptyState title="Note not found" action={<Link to={notebookId ? `/notebooks/${notebookId}` : '/notes'} className="text-primary hover:underline">{notebookId ? 'Back to the notebook' : 'Back to Personal notes'}</Link>}>
        {q.error?.message ?? 'It may have been deleted.'}
      </EmptyState>
    )
  }
  return <Editor key={q.data.id} note={q.data} />
}

function Editor({ note }: { note: CanvasNote }) {
  const { repo } = useData()
  const [content, setContent] = useState<CanvasContent>(() => normalizeContent(note.content, note.layout))
  const [paper, setPaper] = useState<CanvasPaper>(note.paper)
  const [title, setTitle] = useState(note.title)
  const [topicId, setTopicId] = useState<string | null>(note.topic_id ?? null)
  const [showLinks, setShowLinks] = useState(false)
  const [tool, setTool] = useState<Tool>('pen')
  const [penColor, setPenColor] = useState<string>(INK_COLORS[0])
  const [hlColor, setHlColor] = useState<string>(HIGHLIGHT_COLORS[0])
  const [size, setSize] = useState(3)
  const [pencilOnly, setPencilOnly] = useState(() => localStorage.getItem(PENCIL_KEY) === '1')
  const [eraserMode, setEraserMode] = useState<'stroke' | 'partial'>(() => (localStorage.getItem(ERASER_KEY) === 'stroke' ? 'stroke' : 'partial'))
  const [view, setView] = useState<View>({ x: 0, y: 0, zoom: 1 })
  const [selected, setSelected] = useState<string | null>(null)
  const [undo, setUndo] = useState<CanvasContent[]>([])
  const [redo, setRedo] = useState<CanvasContent[]>([])
  const [status, setStatus] = useState<'saved' | 'unsaved' | 'saving' | 'error'>('saved')
  const [error, setError] = useState<string | null>(null)
  const [imageUrls, setImageUrls] = useState<Map<string, string>>(new Map())
  const committed = useRef(content)
  const pending = useRef<{ content?: CanvasContent; paper?: CanvasPaper; title?: string; topic_id?: string | null }>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const area = useRef<HTMLDivElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [picker, setPicker] = useState<{ x: number; y: number } | { link: CanvasLink } | null>(null)
  const [linkCount, setLinkCount] = useState(0)
  const [peek, setPeek] = useState<CanvasLink | null>(null)
  const [peekMode, setPeekMode] = useState<PeekMode>(() => (localStorage.getItem(PEEK_KEY) === 'popup' ? 'popup' : 'side'))

  const flush = useCallback(async () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    const change = pending.current
    pending.current = {}
    if (!Object.keys(change).length) return
    if (change.content && contentBytes(change.content) > MAX_CONTENT_BYTES) {
      setStatus('error')
      setError('This note is too big to save. Start a new note for more pages.')
      return
    }
    setStatus('saving')
    try {
      await repo.updateCanvasNote(note.id, change)
      setStatus(Object.keys(pending.current).length ? 'unsaved' : 'saved')
      setError(null)
    } catch (e) {
      pending.current = { ...change, ...pending.current }
      setStatus('error')
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [repo, note.id])

  const schedule = useCallback(
    (change: typeof pending.current) => {
      pending.current = { ...pending.current, ...change }
      setStatus('unsaved')
      if (timer.current) clearTimeout(timer.current)
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS)
    },
    [flush],
  )

  // Save when leaving the page or hiding the app.
  useEffect(() => {
    const onHide = () => void flush()
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', onHide)
      void flush()
    }
  }, [flush])

  // Fit the paper to the screen once.
  useEffect(() => {
    const el = area.current
    setView(fitView(note.layout, content, { w: el?.clientWidth || 800, h: el?.clientHeight || 600 }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Resolve picture references to viewable links.
  const refs = [...content.images.map((i) => i.src), ...content.pages.flatMap((pg) => (pg.bg ? [pg.bg] : []))]
  const missing = refs.filter((r) => !imageUrls.has(r))
  const missingKey = missing.join('|')
  useEffect(() => {
    if (!missing.length) return
    let cancelled = false
    repo.canvasImageUrls(missing).then(
      (m) => !cancelled && setImageUrls((old) => new Map([...old, ...m])),
      (e: unknown) => !cancelled && setError(e instanceof Error ? e.message : String(e)),
    )
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missingKey, repo])

  function change(next: CanvasContent, live = false) {
    setContent(next)
    if (live) return
    if (next !== committed.current) {
      const before = committed.current
      setUndo((u) => pushHistory(u, before))
      setRedo([])
      committed.current = next
    }
    schedule({ content: next })
  }

  function step(from: CanvasContent[], to: (f: (s: CanvasContent[]) => CanvasContent[]) => void, setFrom: (f: (s: CanvasContent[]) => CanvasContent[]) => void) {
    const prev = from[from.length - 1]
    if (!prev) return
    const current = committed.current
    setFrom((s) => s.slice(0, -1))
    to((s) => [...s, current])
    committed.current = prev
    setContent(prev)
    setSelected(null)
    schedule({ content: prev })
  }

  function addPage() {
    const size = note.layout === 'landscape' ? PAGE_SIZES.landscape : PAGE_SIZES.portrait
    change({ ...content, pages: [...content.pages, { ...size }] })
  }

  function deleteSelected() {
    if (!selected) return
    change({
      ...content,
      images: content.images.filter((i) => i.id !== selected),
      texts: content.texts.filter((t) => t.id !== selected),
      links: (content.links ?? []).filter((l) => l.id !== selected),
    })
    setSelected(null)
  }

  const selectedLink = (content.links ?? []).find((l) => l.id === selected) ?? null

  /** Saves a chip from the picker; a book link is also added to "Written from" so the book shows this note. */
  async function saveLink(v: { label: string; target: LinkTarget }) {
    const p = picker
    setPicker(null)
    if (!p) return
    const list = content.links ?? []
    if ('link' in p) {
      change({ ...content, links: list.map((l) => (l.id === p.link.id ? { ...l, ...v } : l)) })
    } else {
      change({ ...content, links: [...list, { id: newId(), x: p.x, y: p.y - 14, ...v }] })
    }
    const t = v.target
    if (t.kind === 'resource') {
      try {
        const existing = await repo.listNoteResources()
        if (!existing.some((l) => l.canvas_note_id === note.id && l.resource_id === t.id)) {
          await repo.addNoteResource({ canvas_note_id: note.id, resource_id: t.id, page: t.page ?? null })
          setLinkCount((n) => n + 1)
        }
      } catch (e) {
        setError(`The chip was added, but the book could not be listed under "Written from": ${e instanceof Error ? e.message : String(e)}`)
      }
    }
  }

  function removeLink(id: string) {
    setPicker(null)
    change({ ...content, links: (content.links ?? []).filter((l) => l.id !== id) })
    if (selected === id) setSelected(null)
  }

  /** Opens what a chip points to. Books open in a new tab at the page; topics and notes open here. */
  async function openLink(link: CanvasLink) {
    setError(null)
    const t = link.target
    try {
      if (t.kind === 'url') {
        const url = safeUrl(t.url)
        if (url) window.open(url, '_blank', 'noopener,noreferrer')
      } else if (t.kind === 'topic') {
        navigate(`/subjects/${t.id}`)
      } else if (t.kind === 'note') {
        if (t.note === 'handwritten') {
          const n = (await repo.listAllCanvasNotes()).find((x) => x.id === t.id)
          if (!n) throw new Error('That note was deleted.')
          navigate(canvasNoteUrl(n))
        } else {
          const n = (await repo.listNotes()).find((x) => x.id === t.id)
          if (!n) throw new Error('That note was deleted.')
          navigate(n.topic_id ? `/subjects/${n.topic_id}` : '/notes')
        }
      } else {
        // Open the tab straight away (Safari blocks tabs opened after waiting), then point it at the file.
        const win = window.open('', '_blank')
        try {
          const resource = (await repo.listResources()).find((r) => r.id === t.id)
          if (!resource) throw new Error('That book or file is no longer in your library.')
          const url = await repo.openResourceUrl(resource)
          const pdf = resource.storage_path || /\.pdf($|\?)/i.test(url)
          const full = pdf && t.page ? `${url}#page=${t.page}` : url
          if (win) {
            win.opener = null
            win.location.href = full
          } else {
            window.open(full, '_blank', 'noopener')
          }
        } catch (e) {
          win?.close()
          throw e
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function addImages(files: FileList | null) {
    if (!files?.length) return
    setError(null)
    const el = area.current
    const center = { x: ((el?.clientWidth ?? 800) / 2 - view.x) / view.zoom, y: ((el?.clientHeight ?? 600) / 3 - view.y) / view.zoom }
    let next = content
    for (const [i, file] of [...files].entries()) {
      if (!file.type.startsWith('image/')) continue
      try {
        const img = await prepareImage(file)
        const src = await repo.uploadCanvasImage(note.id, img.blob)
        const w = Math.min(420, img.w)
        next = { ...next, images: [...next.images, { id: newId(), x: center.x - w / 2 + i * 24, y: center.y + i * 24, w, h: (w * img.h) / img.w, src }] }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    }
    if (next !== content) {
      change(next)
      setTool('select')
    }
  }

  function zoomBy(f: number) {
    const el = area.current
    const sx = (el?.clientWidth ?? 800) / 2
    const sy = (el?.clientHeight ?? 600) / 2
    const z = Math.min(6, Math.max(0.2, view.zoom * f))
    const wx = (sx - view.x) / view.zoom
    const wy = (sy - view.y) / view.zoom
    setView({ x: sx - wx * z, y: sy - wy * z, zoom: z })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')
      if (typing) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) step(redo, setUndo, setRedo)
        else step(undo, setRedo, setUndo)
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        deleteSelected()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const color = tool === 'highlighter' ? hlColor : penColor
  const colors = tool === 'highlighter' ? HIGHLIGHT_COLORS : INK_COLORS
  const statusText = { saved: 'Saved', unsaved: 'Not saved yet', saving: 'Saving…', error: 'Not saved' }[status]
  const btn = (active: boolean) => cn('inline-flex size-9 shrink-0 items-center justify-center rounded-lg', active ? 'bg-primary text-primary-ink' : 'text-ink hover:bg-surface-2')

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100dvh-3.5rem)] flex-col sm:-mx-6 lg:-my-8">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2">
        <Link
          to={note.notebook_id ? `/notebooks/${note.notebook_id}` : '/notes'}
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"
          aria-label={note.notebook_id ? 'Back to the notebook' : 'Back to Personal notes'}
        >
          <ArrowLeft className="size-5" aria-hidden />
        </Link>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => title.trim() && title !== note.title && schedule({ title: title.trim() })}
          aria-label="Note name"
          maxLength={200}
          className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 font-serif text-lg font-semibold text-ink focus:bg-surface-2 focus:outline-none sm:max-w-xs"
        />
        <span className={cn('text-xs', status === 'error' ? 'text-danger' : 'text-muted')} role="status">{statusText}</span>
        <div className="ml-auto flex items-center gap-1">
          <button className={cn(btn(showLinks), 'w-auto gap-1 px-2 text-sm')} onClick={() => setShowLinks((v) => !v)} aria-pressed={showLinks} aria-label="Topic and books" title="Topic and books">
            <Link2 className="size-4" aria-hidden /><span className="hidden sm:inline">Links</span>
          </button>
          <button className={btn(false)} onClick={() => step(undo, setRedo, setUndo)} disabled={!undo.length} aria-label="Undo"><Undo2 className="size-4" aria-hidden /></button>
          <button className={btn(false)} onClick={() => step(redo, setUndo, setRedo)} disabled={!redo.length} aria-label="Redo"><Redo2 className="size-4" aria-hidden /></button>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto border-b border-line bg-surface px-3 py-1.5" role="toolbar" aria-label="Drawing tools">
        {TOOLS.map((t) => (
          <button key={t.id} className={btn(tool === t.id)} onClick={() => setTool(t.id)} aria-label={t.label} aria-pressed={tool === t.id} title={t.label}>
            <t.icon className="size-4" aria-hidden />
          </button>
        ))}
        <span className="mx-1 h-6 w-px shrink-0 bg-line" />
        {tool === 'eraser' ? (
          <div className="flex shrink-0 rounded-lg border border-line p-0.5 text-xs" role="group" aria-label="Eraser">
            {(['partial', 'stroke'] as const).map((m) => (
              <button
                key={m}
                className={cn('rounded-md px-2 py-1.5', eraserMode === m ? 'bg-primary text-primary-ink' : 'text-ink hover:bg-surface-2')}
                aria-pressed={eraserMode === m}
                onClick={() => {
                  setEraserMode(m)
                  localStorage.setItem(ERASER_KEY, m)
                }}
              >
                {m === 'partial' ? 'Rub out part' : 'Whole stroke'}
              </button>
            ))}
          </div>
        ) : tool === 'link' ? (
          <span className="shrink-0 text-xs text-muted">Tap the note where the link should go. Tap a link to change it.</span>
        ) : (
          <>
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => (tool === 'highlighter' ? setHlColor(c) : setPenColor(c))}
            className={cn('size-7 shrink-0 rounded-full border-2', color === c ? 'border-ink' : 'border-transparent')}
            style={{ background: c }}
            aria-label={`Colour ${c}`}
            aria-pressed={color === c}
          />
        ))}
        <span className="mx-1 h-6 w-px shrink-0 bg-line" />
        {[2, 3, 6].map((s) => (
          <button key={s} className={btn(size === s)} onClick={() => setSize(s)} aria-label={`Line width ${s}`} aria-pressed={size === s}>
            <span className="rounded-full bg-current" style={{ width: s + 3, height: s + 3 }} />
          </button>
        ))}
          </>
        )}
        <span className="mx-1 h-6 w-px shrink-0 bg-line" />
        <button className={btn(false)} onClick={() => fileInput.current?.click()} aria-label="Add a picture" title="Add a picture"><ImagePlus className="size-4" aria-hidden /></button>
        <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => { void addImages(e.target.files); e.target.value = '' }} data-testid="canvas-image-input" />
        {selectedLink && (
          <>
            <button className={btn(false)} onClick={() => setPeek(selectedLink)} aria-label="Open link" title="Open link"><ExternalLink className="size-4" aria-hidden /></button>
            <button className={btn(false)} onClick={() => setPicker({ link: selectedLink })} aria-label="Change link" title="Change link"><Pencil className="size-4" aria-hidden /></button>
          </>
        )}
        {selected && <button className={btn(false)} onClick={deleteSelected} aria-label="Delete selected"><Trash2 className="size-4 text-danger" aria-hidden /></button>}
        {note.layout !== 'infinite' && <button className={btn(false)} onClick={addPage} aria-label="Add a page" title="Add a page"><FilePlus2 className="size-4" aria-hidden /></button>}
        <select
          value={paper}
          onChange={(e) => {
            const v = e.target.value as CanvasPaper
            setPaper(v)
            schedule({ paper: v })
          }}
          aria-label="Paper"
          className="h-9 shrink-0 rounded-lg border border-line bg-surface px-2 text-sm text-ink"
        >
          {PAPERS.map((pp) => <option key={pp.id} value={pp.id}>{pp.label}</option>)}
        </select>
        <span className="mx-1 h-6 w-px shrink-0 bg-line" />
        <button className={btn(false)} onClick={() => zoomBy(1 / 1.25)} aria-label="Zoom out"><Minus className="size-4" aria-hidden /></button>
        <span className="w-11 shrink-0 text-center text-xs text-muted">{Math.round(view.zoom * 100)}%</span>
        <button className={btn(false)} onClick={() => zoomBy(1.25)} aria-label="Zoom in"><Plus className="size-4" aria-hidden /></button>
        <button className={btn(false)} onClick={() => setView(fitView(note.layout, content, { w: area.current?.clientWidth || 800, h: area.current?.clientHeight || 600 }))} aria-label="Fit to screen"><Maximize className="size-4" aria-hidden /></button>
        <label className="ml-1 flex shrink-0 items-center gap-1.5 text-xs text-muted">
          <input
            type="checkbox"
            className="accent-forest-700"
            checked={pencilOnly}
            onChange={(e) => {
              setPencilOnly(e.target.checked)
              localStorage.setItem(PENCIL_KEY, e.target.checked ? '1' : '0')
            }}
          />
          Draw with Apple Pencil only (fingers scroll)
        </label>
      </div>

      {error && <Alert tone="error" className="m-2">{error}</Alert>}
      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
      <div ref={area} className="relative min-h-0 flex-1 overflow-hidden">
        <NoteCanvas
          layout={note.layout}
          paper={paper}
          content={content}
          onChange={change}
          tool={tool}
          color={color}
          size={size}
          pencilOnly={pencilOnly}
          eraserMode={eraserMode}
          imageUrls={imageUrls}
          view={view}
          onView={setView}
          selected={selected}
          onSelect={setSelected}
          onPlaceLink={(x, y) => setPicker({ x, y })}
          onEditLink={(link) => setPicker({ link })}
          onOpenLink={(link) => setPeek(link)}
        />
        {picker && (
          <LinkPicker
            initial={'link' in picker ? picker.link : undefined}
            currentNoteId={note.id}
            onSave={(v) => void saveLink(v)}
            onDelete={'link' in picker ? () => removeLink(picker.link.id) : undefined}
            onClose={() => setPicker(null)}
          />
        )}
        {showLinks && (
          <aside className="absolute inset-y-0 right-0 z-10 w-full overflow-y-auto border-l border-line bg-surface p-4 shadow-xl sm:w-80" aria-label="Topic and books">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-medium text-ink">Topic and books</h2>
              <button className="text-muted hover:text-ink" onClick={() => setShowLinks(false)} aria-label="Close links">×</button>
            </div>
            <NoteLinks
              key={linkCount}
              target={{ canvas_note_id: note.id }}
              topicId={topicId}
              onTopic={(id) => {
                setTopicId(id)
                schedule({ topic_id: id })
              }}
            />
          </aside>
        )}
      </div>
      {peek && (
        <LinkPeek
          key={peek.id}
          link={peek}
          mode={peekMode}
          onMode={(m) => {
            setPeekMode(m)
            localStorage.setItem(PEEK_KEY, m)
          }}
          onClose={() => setPeek(null)}
          onExpand={() => void openLink(peek)}
        />
      )}
      </div>
    </div>
  )
}
