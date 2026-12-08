import { ExternalLink, FileText, Folder, Pencil, PlaySquare, Star, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui'
import { labelOf, RESOURCE_KINDS, SUBJECTS } from '@/data/catalog'
import type { NewResource, Resource, ResourceUpdate, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { describeLink } from '@/lib/links'
import { ResourceForm } from './ResourceForm'

const PROVIDER_LABEL = { google_drive: 'Google Drive', youtube: 'YouTube', web: 'Web' } as const

function ResourceIcon({ resource }: { resource: Resource }) {
  const provider = describeLink(resource.url).provider
  const Icon = resource.kind === 'folder' ? Folder : resource.kind === 'video' || provider === 'youtube' ? PlaySquare : FileText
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
  onUpdate,
  onDelete,
}: {
  resource: Resource
  topics?: Topic[]
  showTopic?: boolean
  onUpdate(id: string, u: ResourceUpdate): Promise<boolean>
  onDelete(id: string): void
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const topic = topics?.find((t) => t.id === resource.topic_id)
  const provider = describeLink(resource.url).provider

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
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Badge>{labelOf(RESOURCE_KINDS, resource.kind)}</Badge>
          {resource.subject && <Badge tone="primary">{labelOf(SUBJECTS, resource.subject)}</Badge>}
          <span>{PROVIDER_LABEL[provider]}</span>
          {showTopic && topic && <>· <Link to={`/subjects/${topic.id}`} className="text-primary hover:underline">{topic.name}</Link></>}
          {resource.last_opened_at && <span>· opened {new Date(resource.last_opened_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>}
        </div>
        {resource.folder_path && <p className="mt-1 truncate text-xs text-muted" title={resource.folder_path}>{resource.folder_path}</p>}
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
            <button className="rounded px-2 py-1 text-xs text-danger hover:bg-danger-soft" onClick={() => onDelete(resource.id)}>Remove</button>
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
