import { ChevronLeft, ChevronRight, Columns2, Maximize2, PictureInPicture2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { CanvasLink, Resource } from '@/data/types'
import { cn } from '@/lib/cn'
import { LINK_ICONS, LINK_TINTS, normalizeContent, safeUrl, fitView } from './model'
import { NoteCanvas } from './NoteCanvas'
import { renderPdfPage } from './pdfPage'

export type PeekMode = 'side' | 'popup'

/**
 * Shows what a link chip points to without leaving the note: beside it
 * (split screen) or in a floating pop-up. "Expand" opens it fully.
 */
export function LinkPeek({ link, mode, onMode, onClose, onExpand }: { link: CanvasLink; mode: PeekMode; onMode: (m: PeekMode) => void; onClose: () => void; onExpand: () => void }) {
  const n = LINK_TINTS[link.target.kind]
  const iconBtn = 'inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-ink'
  return (
    <section
      aria-label={`Preview: ${link.label}`}
      className={cn(
        'flex min-h-0 flex-col bg-surface',
        mode === 'side'
          ? 'h-1/2 border-t border-line md:h-auto md:w-[45%] md:max-w-2xl md:border-l md:border-t-0'
          : 'absolute bottom-3 right-3 z-20 h-[60%] w-[min(30rem,calc(100%-1.5rem))] rounded-xl border border-line shadow-2xl',
      )}
    >
      <header className={cn('flex items-center gap-1 border-b px-2 py-1.5', `border-tint-${n}`)}>
        <span aria-hidden className="text-base">{LINK_ICONS[link.target.kind]}</span>
        <h2 className={cn('min-w-0 flex-1 truncate text-sm font-semibold', `text-tint-${n}`)} title={link.label}>{link.label}</h2>
        <button className={iconBtn} onClick={() => onMode(mode === 'side' ? 'popup' : 'side')} aria-label={mode === 'side' ? 'Show as pop-up' : 'Show side by side'} title={mode === 'side' ? 'Show as pop-up' : 'Show side by side'}>
          {mode === 'side' ? <PictureInPicture2 className="size-4" aria-hidden /> : <Columns2 className="size-4" aria-hidden />}
        </button>
        <button className={iconBtn} onClick={onExpand} aria-label="Expand" title="Open it fully"><Maximize2 className="size-4" aria-hidden /></button>
        <button className={iconBtn} onClick={onClose} aria-label="Close preview"><X className="size-4" aria-hidden /></button>
      </header>
      <div className="min-h-0 flex-1 overflow-auto">
        {link.target.kind === 'resource' ? (
          <ResourcePeek id={link.target.id} page={link.target.page ?? 1} />
        ) : link.target.kind === 'topic' ? (
          <TopicPeek id={link.target.id} />
        ) : link.target.kind === 'note' ? (
          link.target.note === 'typed' ? <TypedNotePeek id={link.target.id} /> : <HandwrittenPeek id={link.target.id} />
        ) : (
          <WebPeek url={link.target.url} />
        )}
      </div>
    </section>
  )
}

function ResourcePeek({ id, page: startPage }: { id: string; page: number }) {
  const { repo } = useData()
  const [page, setPage] = useState(startPage)
  const [view, setView] = useState<'page' | 'text'>('page')
  const q = useRepoQuery(`peek-resource:${id}`, async (r) => {
    const resource = (await r.listResources()).find((x) => x.id === id) ?? null
    if (!resource) return { resource, url: null as string | null, urlError: null as string | null }
    if (!resource.storage_path) return { resource, url: null, urlError: null }
    try {
      return { resource, url: await r.openResourceUrl(resource), urlError: null }
    } catch (e) {
      return { resource, url: null, urlError: e instanceof Error ? e.message : String(e) }
    }
  })
  const resource = q.data?.resource
  const canDraw = Boolean(q.data?.url)
  const [total, setTotal] = useState<number | null>(null)

  if (q.loading && !q.data) return <div className="flex justify-center p-6"><Spinner /></div>
  if (q.error) return <Alert tone="error" className="m-3">{q.error.message}</Alert>
  if (!resource) return <p className="p-3 text-sm text-muted">This book or file is no longer in your library.</p>

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-line px-2 py-1 text-xs">
        <button className="inline-flex size-7 items-center justify-center rounded-md hover:bg-surface-2 disabled:opacity-40" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} aria-label="Previous page"><ChevronLeft className="size-4" aria-hidden /></button>
        <span className="text-ink" aria-live="polite">p. {page}{total ? ` of ${total}` : ''}</span>
        <button className="inline-flex size-7 items-center justify-center rounded-md hover:bg-surface-2 disabled:opacity-40" onClick={() => setPage((p) => (total ? Math.min(total, p + 1) : p + 1))} disabled={total !== null && page >= total} aria-label="Next page"><ChevronRight className="size-4" aria-hidden /></button>
        {page !== startPage && <button className="ml-1 text-primary hover:underline" onClick={() => setPage(startPage)}>Back to p. {startPage}</button>}
        {canDraw && (
          <div className="ml-auto flex rounded-md border border-line p-0.5" role="group" aria-label="Show">
            {(['page', 'text'] as const).map((v) => (
              <button key={v} className={cn('rounded px-2 py-0.5', view === v ? 'bg-primary-soft font-medium text-primary' : 'text-muted')} aria-pressed={view === v} onClick={() => setView(v)}>
                {v === 'page' ? 'Page' : 'Text'}
              </button>
            ))}
          </div>
        )}
      </div>
      {q.data?.urlError && <Alert tone="warning" className="m-2">{q.data.urlError}</Alert>}
      {canDraw && view === 'page' ? (
        <PdfCanvas url={q.data!.url!} page={page} onTotal={setTotal} />
      ) : (
        <PageText resource={resource} page={page} note={canDraw ? null : resource.url ? 'This file is linked, not uploaded, so only its saved text can be shown here. Tap Expand to open the file.' : null} repo={repo} />
      )}
    </div>
  )
}

function PdfCanvas({ url, page, onTotal }: { url: string; page: number; onTotal: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<{ busy: boolean; error: string | null }>({ busy: true, error: null })
  useEffect(() => {
    let cancelled = false
    const el = canvas.current
    if (!el) return
    setState({ busy: true, error: null })
    renderPdfPage(url, page, el, Math.max(240, (box.current?.clientWidth ?? 480) - 16)).then(
      (total) => {
        if (cancelled) return
        onTotal(total)
        setState({ busy: false, error: null })
      },
      (e: unknown) => !cancelled && setState({ busy: false, error: `Couldn't draw this page: ${e instanceof Error ? e.message : String(e)}. Try "Text", or Expand.` }),
    )
    return () => {
      cancelled = true
    }
  }, [url, page, onTotal])
  return (
    <div ref={box} className="relative flex-1 p-2">
      {state.busy && <div className="absolute inset-x-0 top-6 flex justify-center"><Spinner label="Loading page" /></div>}
      {state.error && <Alert tone="error">{state.error}</Alert>}
      <canvas ref={canvas} className="mx-auto block rounded bg-white shadow" aria-label={`Page ${page}`} />
    </div>
  )
}

function PageText({ resource, page, note, repo }: { resource: Resource; page: number; note: string | null; repo: ReturnType<typeof useData>['repo'] }) {
  const [text, setText] = useState<{ page: number; value: string | null; error: string | null } | null>(null)
  useEffect(() => {
    let cancelled = false
    repo.getPageRange(resource.id, page, page).then(
      (rows) => !cancelled && setText({ page, value: rows[0]?.text ?? null, error: null }),
      (e: unknown) => !cancelled && setText({ page, value: null, error: e instanceof Error ? e.message : String(e) }),
    )
    return () => {
      cancelled = true
    }
  }, [repo, resource.id, page])
  return (
    <div className="space-y-2 p-3 text-sm">
      {note && <p className="rounded-md bg-surface-2 px-2 py-1 text-xs text-muted">{note}</p>}
      {!text || text.page !== page ? (
        <Spinner />
      ) : text.error ? (
        <Alert tone="error">{text.error}</Alert>
      ) : text.value ? (
        <p className="whitespace-pre-wrap leading-relaxed text-ink">{text.value}</p>
      ) : (
        <p className="text-muted">No saved text for page {page}. Run Read &amp; tag on this file in the Library, or tap Expand to open it.</p>
      )}
    </div>
  )
}

function TopicPeek({ id }: { id: string }) {
  const q = useRepoQuery(`peek-topic:${id}`, async (r) => {
    const [topics, notes] = await Promise.all([r.listTopics(), r.listNotes({ topicId: id })])
    return { topic: topics.find((t) => t.id === id) ?? null, notes }
  })
  if (q.loading && !q.data) return <div className="flex justify-center p-6"><Spinner /></div>
  if (q.error) return <Alert tone="error" className="m-3">{q.error.message}</Alert>
  const t = q.data?.topic
  if (!t) return <p className="p-3 text-sm text-muted">This topic was deleted.</p>
  return (
    <div className="space-y-3 p-3 text-sm">
      <p className="font-serif text-lg font-semibold text-ink">{t.name}</p>
      {t.summary && <p className="whitespace-pre-wrap text-ink">{t.summary}</p>}
      {t.objectives && <p className="whitespace-pre-wrap text-muted">{t.objectives}</p>}
      <div>
        <p className="mb-1 text-xs font-medium text-muted">Notes on this topic</p>
        {q.data!.notes.length === 0 ? (
          <p className="text-muted">No typed notes yet.</p>
        ) : (
          <ul className="space-y-2">
            {q.data!.notes.map((n) => (
              <li key={n.id} className="rounded-lg bg-surface-2 p-2">
                <p className="font-medium text-ink">{n.title || 'Untitled note'}</p>
                <p className="line-clamp-6 whitespace-pre-wrap text-muted">{n.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function TypedNotePeek({ id }: { id: string }) {
  const q = useRepoQuery(`peek-note:${id}`, async (r) => (await r.listNotes()).find((n) => n.id === id) ?? null)
  if (q.loading && !q.data) return <div className="flex justify-center p-6"><Spinner /></div>
  if (q.error) return <Alert tone="error" className="m-3">{q.error.message}</Alert>
  if (!q.data) return <p className="p-3 text-sm text-muted">This note was deleted.</p>
  return (
    <div className="space-y-2 p-3 text-sm">
      <p className="font-serif text-lg font-semibold text-ink">{q.data.title || 'Untitled note'}</p>
      <p className="whitespace-pre-wrap leading-relaxed text-ink">{q.data.body}</p>
    </div>
  )
}

function HandwrittenPeek({ id }: { id: string }) {
  const { repo } = useData()
  const q = useRepoQuery(`peek-canvas:${id}`, (r) => r.getCanvasNote(id))
  const box = useRef<HTMLDivElement>(null)
  const [view, setView] = useState({ x: 0, y: 0, zoom: 0.5 })
  const [urls, setUrls] = useState<Map<string, string>>(new Map())
  const note = q.data
  const content = note ? normalizeContent(note.content, note.layout) : null
  const refsKey = content ? [...content.images.map((i) => i.src), ...content.pages.flatMap((p) => (p.bg ? [p.bg] : []))].join('|') : ''
  useEffect(() => {
    if (!note || !content) return
    setView(fitView(note.layout, content, { w: box.current?.clientWidth || 400, h: box.current?.clientHeight || 400 }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note?.id])
  useEffect(() => {
    if (!refsKey) return
    let cancelled = false
    repo.canvasImageUrls(refsKey.split('|')).then((m) => !cancelled && setUrls(m), () => {})
    return () => {
      cancelled = true
    }
  }, [refsKey, repo])
  if (q.loading && !q.data) return <div className="flex justify-center p-6"><Spinner /></div>
  if (q.error || !note || !content) return <p className="p-3 text-sm text-muted">{q.error?.message ?? 'This note was deleted.'}</p>
  return (
    <div ref={box} className="h-full min-h-64">
      <NoteCanvas
        layout={note.layout}
        paper={note.paper}
        content={content}
        onChange={() => {}}
        tool="hand"
        color="#000"
        size={2}
        pencilOnly={false}
        imageUrls={urls}
        view={view}
        onView={setView}
        selected={null}
        onSelect={() => {}}
      />
    </div>
  )
}

function WebPeek({ url }: { url: string }) {
  const safe = safeUrl(url)
  if (!safe) return <p className="p-3 text-sm text-muted">This link is not a web address.</p>
  return (
    <div className="flex h-full flex-col">
      <p className="border-b border-line px-3 py-1 text-xs text-muted">Some sites don't allow previews here. If it stays blank, tap Expand to open it in a new tab.</p>
      <iframe src={safe} title={`Web page: ${safe}`} className="min-h-0 w-full flex-1 bg-white" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" referrerPolicy="no-referrer" />
    </div>
  )
}
