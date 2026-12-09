import { BookOpen, Globe, NotebookPen, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Field, Input, Select, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { CanvasLink, LinkTarget } from '@/data/types'
import { cn } from '@/lib/cn'
import { LINK_ICONS, LINK_TINTS, safeUrl } from './model'

type Kind = LinkTarget['kind']

const KINDS: { id: Kind; label: string; icon: typeof BookOpen }[] = [
  { id: 'resource', label: 'Book or file', icon: BookOpen },
  { id: 'topic', label: 'Topic', icon: Tag },
  { id: 'note', label: 'Note', icon: NotebookPen },
  { id: 'url', label: 'Web link', icon: Globe },
]

/**
 * Chooses what a link chip opens: a page of a book or file, a topic, another
 * note, or a web address. Used both to place a new chip and to change one.
 */
export function LinkPicker({
  initial,
  currentNoteId,
  onSave,
  onDelete,
  onClose,
}: {
  initial?: CanvasLink
  currentNoteId: string
  onSave: (v: { label: string; target: LinkTarget }) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const t = initial?.target
  const [kind, setKind] = useState<Kind>(t?.kind ?? 'resource')
  const [resourceId, setResourceId] = useState(t?.kind === 'resource' ? t.id : '')
  const [page, setPage] = useState(t?.kind === 'resource' && t.page ? String(t.page) : '')
  const [topicId, setTopicId] = useState(t?.kind === 'topic' ? t.id : '')
  const [noteKey, setNoteKey] = useState(t?.kind === 'note' ? `${t.note}:${t.id}` : '')
  const [url, setUrl] = useState(t?.kind === 'url' ? t.url : '')
  const [label, setLabel] = useState(initial?.label ?? '')
  const [error, setError] = useState<string | null>(null)

  const q = useRepoQuery('link-picker', async (r) => {
    const [resources, topics, canvas, notes] = await Promise.all([r.listResources(), r.listTopics(), r.listAllCanvasNotes(), r.listNotes()])
    return { resources, topics, canvas, notes }
  })
  const resources = [...(q.data?.resources ?? [])].filter((r) => r.kind !== 'folder').sort((a, b) => a.title.localeCompare(b.title))
  const topics = [...(q.data?.topics ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  const noteOptions = [
    ...(q.data?.canvas ?? []).filter((n) => n.id !== currentNoteId).map((n) => ({ key: `handwritten:${n.id}`, title: `✍️ ${n.title}` })),
    ...(q.data?.notes ?? []).map((n) => ({ key: `typed:${n.id}`, title: `📝 ${n.title || 'Untitled note'}` })),
  ].sort((a, b) => a.title.localeCompare(b.title))

  /** The name the chip gets when the person leaves the label empty. */
  function defaultLabel(): string {
    if (kind === 'resource') {
      const r = resources.find((x) => x.id === resourceId)
      return r ? `${r.title}${page ? `, p. ${page}` : ''}` : ''
    }
    if (kind === 'topic') return topics.find((x) => x.id === topicId)?.name ?? ''
    if (kind === 'note') return noteOptions.find((x) => x.key === noteKey)?.title.replace(/^\S+\s/, '') ?? ''
    const safe = safeUrl(url)
    return safe ? new URL(safe).hostname.replace(/^www\./, '') : ''
  }

  function save(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    let target: LinkTarget
    if (kind === 'resource') {
      if (!resourceId) return setError('Choose a book or file.')
      target = { kind, id: resourceId, page: page ? Number(page) : null }
    } else if (kind === 'topic') {
      if (!topicId) return setError('Choose a topic.')
      target = { kind, id: topicId }
    } else if (kind === 'note') {
      const [which, id] = noteKey.split(':')
      if (!id) return setError('Choose a note.')
      target = { kind, id, note: which === 'typed' ? 'typed' : 'handwritten' }
    } else {
      const safe = safeUrl(url)
      if (!safe) return setError('Enter a web address that starts with http:// or https://.')
      target = { kind, url: safe }
    }
    const name = (label.trim() || defaultLabel()).slice(0, 80)
    onSave({ label: name || 'Link', target })
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label={initial ? 'Change link' : 'Add a link'}
        className="w-full max-w-md space-y-4 rounded-t-2xl border border-line bg-surface p-4 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={save}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-ink">{initial ? 'Change link' : 'Add a link'}</h2>
          <button type="button" className="text-xl leading-none text-muted hover:text-ink" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="grid grid-cols-4 gap-1" role="group" aria-label="Link to">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(k.id)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-lg border px-1 py-2 text-xs',
                kind === k.id ? `border-tint-${LINK_TINTS[k.id]} bg-tint-${LINK_TINTS[k.id]}-soft text-ink` : 'border-line text-muted hover:bg-surface-2',
              )}
            >
              <span aria-hidden className="text-lg">{LINK_ICONS[k.id]}</span>
              {k.label}
            </button>
          ))}
        </div>

        {q.error && <Alert tone="error">{q.error.message}</Alert>}
        {q.loading && !q.data && kind !== 'url' ? (
          <div className="flex justify-center py-4"><Spinner /></div>
        ) : kind === 'resource' ? (
          <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
            <Select aria-label="Book or file" className="min-w-0" value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
              <option value="">Choose a book or file…</option>
              {resources.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </Select>
            <Input aria-label="Page (optional)" placeholder="Page" inputMode="numeric" value={page} onChange={(e) => setPage(e.target.value.replace(/\D/g, '').slice(0, 5))} />
          </div>
        ) : kind === 'topic' ? (
          <Select aria-label="Topic" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            <option value="">Choose a topic…</option>
            {topics.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </Select>
        ) : kind === 'note' ? (
          <Select aria-label="Note" value={noteKey} onChange={(e) => setNoteKey(e.target.value)}>
            <option value="">Choose a note…</option>
            {noteOptions.map((x) => <option key={x.key} value={x.key}>{x.title}</option>)}
          </Select>
        ) : (
          <Input aria-label="Web address" placeholder="https://…" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} />
        )}

        <Field label="Label on the chip" hint="Leave empty to use the name of what it opens.">
          {(id) => <Input id={id} value={label} maxLength={80} placeholder={defaultLabel() || 'Link'} onChange={(e) => setLabel(e.target.value)} />}
        </Field>

        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex items-center gap-2">
          {onDelete && (
            <Button type="button" variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="size-4 text-danger" aria-hidden /> Remove
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm">{initial ? 'Save' : 'Add link'}</Button>
          </div>
        </div>
      </form>
    </div>
  )
}
