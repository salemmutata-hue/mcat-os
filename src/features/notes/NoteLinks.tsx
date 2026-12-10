import { ExternalLink, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'
import { Alert, Button, Field, Input, Select } from '@/components/ui'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NoteResource, Resource } from '@/data/types'

type Target = { canvas_note_id: string } | { note_id: string }

const sameNote = (l: NoteResource, t: Target) => ('canvas_note_id' in t ? l.canvas_note_id === t.canvas_note_id : l.note_id === t.note_id)

/**
 * What a note is about: its topic (or none, for a general note) and the books
 * and files it was written from. The topic and the resources show the note back.
 */
export function NoteLinks({ target, topicId, onTopic }: { target: Target; topicId?: string | null; onTopic?: (id: string | null) => void }) {
  const { repo } = useData()
  const navigate = useNavigate()
  const id = 'canvas_note_id' in target ? target.canvas_note_id : target.note_id
  const q = useRepoQuery(`note-links:${id}`, async (r) => {
    const [topics, resources] = await Promise.all([r.listTopics(), r.listResources()])
    let links: NoteResource[] = []
    let linkError: string | null = null
    try {
      links = (await r.listNoteResources()).filter((l) => sameNote(l, target))
    } catch (e) {
      linkError = e instanceof Error ? e.message : String(e)
    }
    return { topics, resources, links, linkError }
  })
  const add = useMutation((r, resource_id: string, page: number | null) => r.addNoteResource({ ...target, resource_id, page }))
  const remove = useMutation((r, linkId: string) => r.removeNoteResource(linkId))
  const [resourceId, setResourceId] = useState('')
  const [page, setPage] = useState('')
  const [openError, setOpenError] = useState<string | null>(null)

  const topics = [...(q.data?.topics ?? [])].sort((a, b) => a.name.localeCompare(b.name))
  const resources = [...(q.data?.resources ?? [])].filter((r) => r.kind !== 'folder').sort((a, b) => a.title.localeCompare(b.title))
  const byId = new Map(resources.map((r) => [r.id, r]))
  const links = q.data?.links ?? []

  async function open(resource: Resource, p: number | null) {
    setOpenError(null)
    if (canOpenInReader(resource)) return void navigate(readerUrl(resource.id, p))
    try {
      const url = await repo.openResourceUrl(resource)
      const pdf = resource.storage_path || /\.pdf($|\?)/i.test(url)
      window.open(pdf && p ? `${url}#page=${p}` : url, '_blank', 'noopener')
    } catch (e) {
      setOpenError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="space-y-4 text-sm">
      {(q.error || add.error || remove.error || openError) && <Alert tone="error">{q.error?.message ?? add.error ?? remove.error ?? openError}</Alert>}
      {onTopic && (
        <Field label="Topic" hint="Pick a topic to show this note on that topic's page, or keep it general.">
          {(fid) => (
            <div className="space-y-1">
              <Select id={fid} value={topicId ?? ''} onChange={(e) => onTopic(e.target.value || null)}>
                <option value="">General note (no topic)</option>
                {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              {topicId && <Link to={`/subjects/${topicId}`} className="text-xs text-primary hover:underline">Open the topic</Link>}
            </div>
          )}
        </Field>
      )}

      <div className="space-y-2">
        <p className="font-medium text-ink">Written from</p>
        {q.data?.linkError ? (
          <Alert tone="warning">{q.data.linkError}</Alert>
        ) : links.length === 0 ? (
          <p className="text-muted">No books or files linked yet.</p>
        ) : (
          <ul className="space-y-1">
            {links.map((l) => {
              const r = byId.get(l.resource_id)
              return (
                <li key={l.id} className="flex items-center gap-2 rounded-md bg-surface-2 px-2 py-1">
                  <span className="min-w-0 flex-1 truncate text-ink" title={r?.title}>{r?.title ?? 'Removed file'}</span>
                  {l.page && <span className="shrink-0 text-xs text-muted">p. {l.page}</span>}
                  {r && (
                    <button className="text-muted hover:text-primary" onClick={() => open(r, l.page)} aria-label={`Open ${r.title}`}>
                      <ExternalLink className="size-3.5" aria-hidden />
                    </button>
                  )}
                  <button className="text-muted hover:text-danger" onClick={() => remove.run(l.id)} aria-label={`Unlink ${r?.title ?? 'file'}`}>
                    <X className="size-3.5" aria-hidden />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {!q.data?.linkError && (
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              if (!resourceId) return
              const n = page.trim() ? Number(page) : null
              if (await add.run(resourceId, n)) {
                setResourceId('')
                setPage('')
              }
            }}
          >
            <Select aria-label="Book or file" className="min-w-0 flex-1" value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
              <option value="">Choose a book or file…</option>
              {resources.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </Select>
            <Input aria-label="Page (optional)" placeholder="Page" inputMode="numeric" className="w-20" value={page} onChange={(e) => setPage(e.target.value.replace(/\D/g, ''))} />
            <Button type="submit" size="sm" variant="secondary" disabled={!resourceId} loading={add.pending}><Plus className="size-4" aria-hidden /> Link</Button>
          </form>
        )}
      </div>
    </div>
  )
}
