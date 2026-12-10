import { NotebookPen, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewNote } from '@/data/types'
import { NotesPanel } from '@/features/canvas/NotesPanel'
import { NoteCard } from './NoteCard'
import { NoteEditor } from './NoteEditor'

export function NotesPage() {
  const notesQ = useRepoQuery('notes:all', (r) => r.listNotes())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, n: NewNote) => r.createNote(n))
  const update = useMutation((r, id: string, n: NewNote) => r.updateNote(id, n))
  const remove = useMutation((r, id: string) => r.deleteNote(id))
  const [adding, setAdding] = useState(false)
  const [query, setQuery] = useState('')
  const [topicFilter, setTopicFilter] = useState('')

  const topics = topicsQ.data ?? []
  const q = query.trim().toLowerCase()
  const notes = (notesQ.data ?? []).filter(
    (n) => (!q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)) && (!topicFilter || (topicFilter === 'none' ? !n.topic_id : n.topic_id === topicFilter)),
  )

  return (
    <>
      <PageHeader title="Personal Notes" description="Typed and handwritten notes, general or for a topic, linked to the books you wrote them from." actions={<Button onClick={() => setAdding(true)}><Plus className="size-4" /> New note</Button>} />
      {adding && (
        <Card className="mb-6">
          <CardHeader title="New note" />
          <CardBody>
            <NoteEditor topics={topics} pending={create.pending} serverError={create.error} onCancel={() => setAdding(false)}
              onSave={async (n) => { const ok = Boolean(await create.run(n)); if (ok) setAdding(false); return ok }} />
          </CardBody>
        </Card>
      )}
      <div className="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_20rem]">
      <aside className="@3xl:order-2">
        <NotesPanel scope={{ personal: true }} description="Write with Apple Pencil, type, and add pictures. Notes made inside a notebook stay there." />
      </aside>
      <div className="min-w-0 @3xl:order-1">
      {(notesQ.error || update.error || remove.error) && <Alert tone="error" className="mb-4">{notesQ.error?.message ?? update.error ?? remove.error}</Alert>}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search notes" placeholder="Search notes" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <Select aria-label="Filter by topic" className="sm:w-60" value={topicFilter} onChange={(e) => setTopicFilter(e.target.value)}>
          <option value="">All topics</option>
          <option value="none">No topic</option>
          {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
      </div>
      {notesQ.loading && !notesQ.data ? (
        <Spinner label="Loading notes" />
      ) : notes.length === 0 ? (
        <Card><CardBody className="pt-5"><EmptyState icon={<NotebookPen className="size-6" />} title={notesQ.data?.length ? 'No notes match' : 'No notes yet'}>Notes you write here or inside a topic workspace appear in this list.</EmptyState></CardBody></Card>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {notes.map((n) => (
            <NoteCard key={n.id} note={n} topics={topics} showTopic onSave={async (id, u) => Boolean(await update.run(id, u))} onDelete={(id) => remove.run(id)} />
          ))}
        </div>
      )}
      </div>
      </div>
    </>
  )
}
