import { ArrowLeft, Eraser, Link2, FilePlus2, Hand, Highlighter, ImagePlus, Maximize, Minus, MousePointer2, PenLine, Plus, Redo2, Trash2, Type, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, EmptyState, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { CanvasContent, CanvasNote, CanvasPaper } from '@/data/types'
import { cn } from '@/lib/cn'
import { newId } from '@/lib/id'
import { NoteLinks } from '@/features/notes/NoteLinks'
import { prepareImage } from './images'
import { contentBytes, fitView, HIGHLIGHT_COLORS, INK_COLORS, MAX_CONTENT_BYTES, normalizeContent, PAGE_SIZES, pushHistory } from './model'
import { NoteCanvas, type Tool, type View } from './NoteCanvas'

const PENCIL_KEY = 'mcat-os:pencil-only'
const ERASER_KEY = 'mcat-os:eraser-mode'
const SAVE_DELAY_MS = 1200

const TOOLS: { id: Tool; label: string; icon: typeof PenLine }[] = [
  { id: 'pen', label: 'Pen', icon: PenLine },
  { id: 'highlighter', label: 'Highlighter', icon: Highlighter },
  { id: 'eraser', label: 'Eraser', icon: Eraser },
  { id: 'text', label: 'Text', icon: Type },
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
    change({ ...content, images: content.images.filter((i) => i.id !== selected), texts: content.texts.filter((t) => t.id !== selected) })
    setSelected(null)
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
        />
        {showLinks && (
          <aside className="absolute inset-y-0 right-0 z-10 w-full overflow-y-auto border-l border-line bg-surface p-4 shadow-xl sm:w-80" aria-label="Topic and books">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-medium text-ink">Topic and books</h2>
              <button className="text-muted hover:text-ink" onClick={() => setShowLinks(false)} aria-label="Close links">×</button>
            </div>
            <NoteLinks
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
    </div>
  )
}
