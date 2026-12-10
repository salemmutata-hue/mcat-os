import { BookOpen, ChevronDown, ExternalLink, FileText, Folder, NotebookPen, PenLine, Pencil, PlaySquare, Star, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { categoryTitle } from '@/data/curriculum'
import { labelOf, RESOURCE_KINDS, SUBJECTS } from '@/data/catalog'
import type { NewResource, Resource, ResourceUpdate, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { formatBytes } from '@/lib/hash'
import type { LinkProvider } from '@/lib/links'
import { isTeachingSource } from '@/features/practice-sets/generate'
import type { NoteRef } from '@/features/notes/noteIndex'
import { guessPublisher, publisherName } from './publisher'
import { resourceProvider } from './provider'
import { ResourceForm } from './ResourceForm'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'

const PROVIDER_LABEL: Record<LinkProvider | 'upload', string> = { google_drive: 'Google Drive', youtube: 'YouTube', web: 'Web', upload: 'Uploaded file' }


function ResourceIcon({ resource }: { resource: Resource }) {
  const provider = resourceProvider(resource)
  const Icon = resource.kind === 'folder' ? Folder : resource.kind === 'video' || provider === 'youtube' ? PlaySquare : provider === 'upload' ? Upload : FileText
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
      <Icon className="size-4" aria-hidden />
    </span>
  )
}

export function ResourceRow({
  resource,
  topics,
  showTopic,
  notes,
  onUpdate,
  onDelete,
}: {
  resource: Resource
  topics?: Topic[]
  showTopic?: boolean
  /** Your notes written from this resource. */
  notes?: NoteRef[]
  onUpdate(id: string, u: ResourceUpdate): Promise<boolean>
  onDelete(id: string): void
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const topic = topics?.find((t) => t.id === resource.topic_id)
  const provider = resourceProvider(resource)
  const publisher = guessPublisher(resource)
  const { repo } = useData()
  const [openError, setOpenError] = useState<string | null>(null)

  async function openUpload() {
    setOpenError(null)
    // Open the tab right away (inside the click) so pop-up blockers allow it.
    const tab = window.open('', '_blank')
    try {
      const url = await repo.openResourceUrl(resource)
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else window.location.href = url
      void onUpdate(resource.id, { last_opened_at: new Date().toISOString() })
    } catch (e) {
      tab?.close()
      setOpenError(e instanceof Error ? e.message : 'Could not open the file.')
    }
  }

  if (editing) {
    return (
      <li className="rounded-lg border border-line p-3">
        <ResourceForm resource={resource} topics={topics} fixedTopicId={showTopic ? undefined : (resource.topic_id ?? undefined)} onCancel={() => setEditing(false)}
          onSave={async (r: NewResource) => { const ok = await onUpdate(resource.id, r); if (ok) setEditing(false); return ok }} />
      </li>
    )
  }

  return (
    <li className="group flex items-start gap-3 rounded-lg border border-line p-3">
      <ResourceIcon resource={resource} />
      <div className="min-w-0 flex-1">
        {canOpenInReader(resource) ? (
          <span className="inline-flex max-w-full items-center gap-1.5">
            <Link to={readerUrl(resource.id)} className="inline-flex min-w-0 items-center gap-1 text-sm font-semibold text-ink hover:text-primary hover:underline" title="Open in the reader (highlight and write on it)">
              <BookOpen className="size-3.5 shrink-0 text-primary" aria-hidden />
              <span className="truncate">{resource.title}</span>
            </Link>
            {resource.url ? (
              <a href={resource.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-muted hover:text-ink" aria-label={`Open ${resource.title} in Google Drive`} title="Open in Google Drive"
                onClick={() => void onUpdate(resource.id, { last_opened_at: new Date().toISOString() })}>
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            ) : (
              <button type="button" onClick={openUpload} className="shrink-0 text-muted hover:text-ink" aria-label={`Open ${resource.title} as a file`} title="Open the file"><ExternalLink className="size-3.5" aria-hidden /></button>
            )}
          </span>
        ) : resource.url ? (
          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex max-w-full items-center gap-1 text-sm font-semibold text-ink hover:text-primary hover:underline"
            onClick={() => void onUpdate(resource.id, { last_opened_at: new Date().toISOString() })}
          >
            <span className="truncate">{resource.title}</span>
            <ExternalLink className="size-3.5 shrink-0 text-muted" aria-hidden />
          </a>
        ) : (
          <button type="button" onClick={openUpload} className="inline-flex max-w-full items-center gap-1 text-left text-sm font-semibold text-ink hover:text-primary hover:underline">
            <span className="truncate">{resource.title}</span>
            <ExternalLink className="size-3.5 shrink-0 text-muted" aria-hidden />
          </button>
        )}
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Badge>{labelOf(RESOURCE_KINDS, resource.kind)}</Badge>
          {resource.subject && <Badge tone="primary">{labelOf(SUBJECTS, resource.subject)}</Badge>}
          {publisher && <Badge tone="accent">{publisherName(publisher)}</Badge>}
          <span>{PROVIDER_LABEL[provider]}</span>
          {resource.size_bytes != null && <span>· {formatBytes(resource.size_bytes)}</span>}
          <TextStatusBadge resource={resource} />
          {showTopic && topic && <>· <Link to={`/subjects/${topic.id}`} className="text-primary hover:underline">{topic.name}</Link></>}
          {resource.last_opened_at && <span>· opened {new Date(resource.last_opened_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>}
        </div>
        {resource.folder_path && <p className="mt-1 truncate text-xs text-muted" title={resource.folder_path}>{resource.folder_path}</p>}
        {resource.text_status === 'tagged' && <SectionList resource={resource} />}
        {resource.text_status === 'tagged' && isTeachingSource(resource) && (
          <Link to={`/practice?resource=${resource.id}`} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
            <PenLine className="size-3.5" /> Write practice questions from this
          </Link>
        )}
        {notes && notes.length > 0 && (
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
            <NotebookPen className="size-3.5" aria-hidden />
            <span>Your notes:</span>
            {notes.map((n) => (
              <Link key={n.key} to={n.to} className="text-primary hover:underline">
                {n.title}{n.page ? ` (p. ${n.page})` : ''}{n.kind === 'handwritten' ? ' ✎' : ''}
              </Link>
            ))}
          </p>
        )}
        {openError && <Alert tone="error" className="mt-2">{openError}</Alert>}
        {resource.description && <p className="mt-1.5 whitespace-pre-wrap text-sm text-ink">{resource.description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          className={cn('rounded p-1 hover:bg-surface-2', resource.favorite ? 'text-accent' : 'text-muted hover:text-ink')}
          onClick={() => void onUpdate(resource.id, { favorite: !resource.favorite })}
          aria-label={resource.favorite ? `Remove ${resource.title} from favorites` : `Add ${resource.title} to favorites`}
          aria-pressed={resource.favorite}
        >
          <Star className={cn('size-4', resource.favorite && 'fill-current')} />
        </button>
        {confirming ? (
          <>
            <button className="rounded px-2 py-1 text-xs text-danger hover:bg-danger-soft" onClick={() => onDelete(resource.id)} title={resource.source === 'upload' ? 'Deletes the uploaded file too' : 'Removes it from your library only; your Drive or web file is not touched'}>
              {resource.source === 'upload' ? 'Delete file' : 'Remove'}
            </button>
            <button className="rounded px-2 py-1 text-xs text-muted hover:bg-surface-2" onClick={() => setConfirming(false)}>Keep</button>
          </>
        ) : (
          <>
            <button className="rounded p-1 text-muted hover:bg-surface-2 hover:text-ink" onClick={() => setEditing(true)} aria-label={`Edit ${resource.title}`}><Pencil className="size-4" /></button>
            <button className="rounded p-1 text-muted hover:bg-surface-2 hover:text-danger" onClick={() => setConfirming(true)} aria-label={`Remove ${resource.title}`}><Trash2 className="size-4" /></button>
          </>
        )}
      </div>
    </li>
  )
}

function TextStatusBadge({ resource }: { resource: Resource }) {
  switch (resource.text_status) {
    case 'tagged':
      return <Badge tone="primary">Read · {resource.page_count} pages</Badge>
    case 'no_text':
      return <span title={resource.text_error ?? undefined}><Badge tone="accent">No text (scanned)</Badge></span>
    case 'read':
      return <span title={resource.text_error ?? undefined}><Badge tone="accent">Text saved · tagging pending</Badge></span>
    case 'failed':
      return <span title={resource.text_error ?? undefined}><Badge tone="danger">Reading failed</Badge></span>
    default:
      return null
  }
}

/** The chapters found in a read resource, with pages and AAMC categories. */
function SectionList({ resource }: { resource: Resource }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-1.5">
      <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} /> {open ? 'Hide' : 'Show'} contents
      </button>
      {open && <SectionRows resourceId={resource.id} />}
    </div>
  )
}

function SectionRows({ resourceId }: { resourceId: string }) {
  const q = useRepoQuery(`sections:${resourceId}`, (r) => r.listSections({ resourceId }))
  if (q.error) return <Alert tone="error" className="mt-2">{q.error.message}</Alert>
  if (!q.data) return <p className="mt-1 text-xs text-muted">Loading…</p>
  if (!q.data.length) return <p className="mt-1 text-xs text-muted">No sections were found.</p>
  return (
    <ul className="mt-1 max-h-64 space-y-1 overflow-y-auto text-xs">
      {q.data.map((s) => (
        <li key={s.id} className="flex flex-wrap items-baseline gap-x-2">
          <span className="shrink-0 tabular-nums text-muted">p. {s.start_page === s.end_page ? s.start_page : `${s.start_page}–${s.end_page}`}</span>
          <span className="min-w-0 flex-1 text-ink">{s.heading ?? 'Untitled section'}</span>
          <span className="flex gap-1">{s.category_codes.map((c) => <span key={c} title={categoryTitle(c)}><Badge tone="accent">{c}</Badge></span>)}</span>
        </li>
      ))}
    </ul>
  )
}
