import { LearnedBar, LearnedButton, LearnedCheck, learnedCount } from './LearnedCheck'
import { ArrowLeft, BookOpen, Library, ListPlus, Clock, NotebookPen, Pencil, Plus, Sparkles, Target, Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { labelOf, MISTAKE_TYPES, SUBJECTS, TASK_STATUSES } from '@/data/catalog'
import { categoryTitle } from '@/data/curriculum'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewNote, NewResource, NewTopic, ResourceUpdate } from '@/data/types'
import { formatMinutes } from '@/lib/dates'
import { questionTotals } from '@/features/dashboard/stats'
import { attemptSummary, MIN_ATTEMPTS_FOR_INSIGHT } from '@/features/practice/stats'
import { NoteCard } from '@/features/notes/NoteCard'
import { NoteEditor } from '@/features/notes/NoteEditor'
import { NotFound } from '@/features/modules/NotFound'
import { WhereToRead } from '@/features/reading/WhereToRead'
import { VideosForTopic } from '@/features/videos/VideosForTopic'
import { BulkAddForm } from '@/features/resources/BulkAddForm'
import { ResourceForm } from '@/features/resources/ResourceForm'
import { ResourceRow } from '@/features/resources/ResourceRow'
import { NotesPanel } from '@/features/canvas/NotesPanel'
import { useNoteIndex } from '@/features/notes/noteIndex'
import { KIND_LABEL, TopicForm } from './TopicForm'
import { TopicFlashcards } from '@/features/flashcards/TopicFlashcards'
import { TopicMnemonics } from '@/features/mnemonics/TopicMnemonics'

export function TopicWorkspacePage() {
  const { topicId = '' } = useParams()
  const navigate = useNavigate()
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const noteIndex = useNoteIndex()
  const notesQ = useRepoQuery(`notes:${topicId}`, (r) => r.listNotes({ topicId }))
  const resourcesQ = useRepoQuery(`resources:${topicId}`, (r) => r.listResources({ topicId }))
  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const sessionsQ = useRepoQuery('sessions:all', (r) => r.listSessions())
  const attemptsQ = useRepoQuery('attempts', (r) => r.listAttempts())
  const mistakesQ = useRepoQuery('mistakes', (r) => r.listMistakes())
  const updateTopic = useMutation((r, t: NewTopic) => r.updateTopic(topicId, t))
  const deleteTopic = useMutation((r) => r.deleteTopic(topicId))
  const createNote = useMutation((r, n: NewNote) => r.createNote(n))
  const updateNote = useMutation((r, id: string, n: NewNote) => r.updateNote(id, n))
  const deleteNote = useMutation((r, id: string) => r.deleteNote(id))
  const createResource = useMutation((r, n: NewResource) => r.createResource(n))
  const updateResource = useMutation((r, id: string, u: ResourceUpdate) => r.updateResource(id, u))
  const deleteResource = useMutation((r, id: string) => r.deleteResource(id))
  const [addingResource, setAddingResource] = useState<'none' | 'one' | 'many'>('none')
  const createSub = useMutation((r, t: NewTopic) => r.createTopic(t))
  const [editing, setEditing] = useState(false)
  const [addingNote, setAddingNote] = useState(false)
  const [addingSub, setAddingSub] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (topicsQ.loading && !topicsQ.data) return <Spinner label="Loading topic" />
  if (topicsQ.error) return <Alert tone="error" title="Could not load topic">{topicsQ.error.message}</Alert>
  const topics = topicsQ.data ?? []
  const topic = topics.find((t) => t.id === topicId)
  if (!topic) return <NotFound />

  const parent = topics.find((t) => t.id === topic.parent_id)
  const children = topics.filter((t) => t.parent_id === topic.id)
  const tasks = (tasksQ.data ?? []).filter((t) => t.topic_id === topic.id)
  const sessions = (sessionsQ.data ?? []).filter((s) => s.topic_id === topic.id)
  const minutes = sessions.reduce((a, s) => a + s.actual_minutes, 0)
  const q = questionTotals(sessions)
  const topicAttempts = (attemptsQ.data ?? []).filter((a) => a.topic_id === topic.id)
  const as = attemptSummary(topicAttempts)
  const topicMistakes = (mistakesQ.data ?? []).filter((m) => m.topic_id === topic.id)
  const notes = notesQ.data ?? []
  const resources = resourcesQ.data ?? []
  const anyError = updateTopic.error || deleteTopic.error || updateNote.error || deleteNote.error || updateResource.error || deleteResource.error || resourcesQ.error?.message

  return (
    <>
      <Link to={parent ? `/subjects/${parent.id}` : '/subjects'} className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {parent ? parent.name : 'Subjects & Topics'}
      </Link>
      <PageHeader
        title={topic.name}
        description={
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge>{KIND_LABEL[topic.kind]}</Badge>
            {topic.subject && <Badge tone="primary">{labelOf(SUBJECTS, topic.subject)}</Badge>}
            {topic.category_codes.map((c) => <Badge key={c} tone="accent"><span title={categoryTitle(c)}>{c.replace('CARS-', 'CARS ')}</span></Badge>)}
            {topic.outline_code && (
              <Link to={`/content-map/${topic.outline_code}`} className="text-xs font-medium text-primary hover:underline">
                🗺️ AAMC Content Map →
              </Link>
            )}
          </span>
        }
        actions={
          confirmDelete ? (
            <>
              <span className="self-center text-xs text-muted">Notes, tasks and subtopics are kept, just unlinked.</span>
              <Button variant="danger" size="sm" loading={deleteTopic.pending} onClick={async () => { await deleteTopic.run(); navigate('/subjects') }}>Delete topic</Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Keep</Button>
            </>
          ) : (
            <>
              <LearnedButton topic={topic} />
              <Button variant="secondary" size="sm" onClick={() => setEditing((e) => !e)}><Pencil className="size-4" /> Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)} aria-label="Delete topic"><Trash2 className="size-4" /></Button>
            </>
          )
        }
      />

      {anyError && <Alert tone="error" className="mb-4">{anyError}</Alert>}

      {editing && (
        <Card className="mb-6">
          <CardHeader title="Edit topic" />
          <CardBody>
            <TopicForm initial={topic} topics={topics} submitLabel="Save changes" pending={updateTopic.pending} serverError={updateTopic.error} onCancel={() => setEditing(false)}
              onSubmit={async (t) => { const ok = Boolean(await updateTopic.run(t)); if (ok) setEditing(false); return ok }} />
          </CardBody>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader title="Overview" icon={<BookOpen className="size-4" />} />
            <CardBody className="pt-0">
              {topic.summary ? <p className="whitespace-pre-wrap text-sm text-ink">{topic.summary}</p> : <p className="text-sm text-muted">No overview yet. Use Edit to write your own summary.</p>}
              {topic.category_codes.length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-line pt-3 text-xs text-muted">
                  {topic.category_codes.map((c) => <li key={c}><span className="font-semibold text-ink">{c.replace('CARS-', 'CARS ')}</span> {categoryTitle(c)}</li>)}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Notes" icon={<NotebookPen className="size-4" />} action={!addingNote && <Button size="sm" variant="secondary" onClick={() => setAddingNote(true)}><Plus className="size-4" /> Add note</Button>} />
            <CardBody className="space-y-3 pt-0">
              {addingNote && (
                <div className="rounded-lg border border-line p-3">
                  <NoteEditor fixedTopicId={topic.id} pending={createNote.pending} serverError={createNote.error} onCancel={() => setAddingNote(false)}
                    onSave={async (n) => { const ok = Boolean(await createNote.run(n)); if (ok) setAddingNote(false); return ok }} />
                </div>
              )}
              {notes.length === 0 && !addingNote ? (
                <p className="text-sm text-muted">No notes for this topic yet.</p>
              ) : (
                notes.map((n) => <NoteCard key={n.id} note={n} onSave={async (id, u) => Boolean(await updateNote.run(id, u))} onDelete={(id) => deleteNote.run(id)} />)
              )}
            </CardBody>
          </Card>

          <NotesPanel scope={{ topicId: topic.id }} description="Handwritten notes for this topic, from any notebook or Personal notes." />

          <Card>
            <CardHeader
              title="Resources"
              icon={<Library className="size-4" />}
              description="Drive files, videos and links for this topic"
              action={addingResource === 'none' && (
                <span className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => setAddingResource('many')} aria-label="Add several links"><ListPlus className="size-4" /></Button>
                  <Button size="sm" variant="secondary" onClick={() => setAddingResource('one')}><Plus className="size-4" /> Add link</Button>
                </span>
              )}
            />
            <CardBody className="space-y-3 pt-0">
              {addingResource !== 'none' && (
                <div className="rounded-lg border border-line p-3">
                  {addingResource === 'one' ? (
                    <ResourceForm fixedTopicId={topic.id} pending={createResource.pending} serverError={createResource.error} onCancel={() => setAddingResource('none')}
                      onSave={async (r) => { const ok = Boolean(await createResource.run(r)); if (ok) setAddingResource('none'); return ok }} />
                  ) : (
                    <>
                      <BulkAddForm fixedTopicId={topic.id} onCancel={() => setAddingResource('none')} onSave={async (r) => Boolean(await createResource.run(r))} />
                      {createResource.error && <Alert tone="error" className="mt-3">{createResource.error}</Alert>}
                    </>
                  )}
                </div>
              )}
              {resources.length === 0 && addingResource === 'none' ? (
                <p className="text-sm text-muted">No resources linked yet. Paste a Google Drive, YouTube or web link for this topic.</p>
              ) : (
                <ul className="space-y-2">
                  {resources.map((r) => <ResourceRow key={r.id} resource={r} notes={noteIndex.byResource.get(r.id)} onUpdate={async (id, u) => Boolean(await updateResource.run(id, u))} onDelete={(id) => deleteResource.run(id)} />)}
                </ul>
              )}
            </CardBody>
          </Card>

          <WhereToRead codes={topic.category_codes} />
          <VideosForTopic codes={topic.category_codes} />

          <Card>
            <CardHeader title="Planned study" icon={<Clock className="size-4" />} description="Tasks linked to this topic" action={<Link to="/planner" className="text-xs font-medium text-primary hover:underline">Planner</Link>} />
            <CardBody className="pt-0">
              {tasks.length === 0 ? (
                <p className="text-sm text-muted">No tasks are linked to this topic. Choose this topic when adding a task in the planner.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {tasks.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                      <span className={t.status === 'done' ? 'text-muted line-through' : 'text-ink'}>{t.title}</span>
                      <span className="shrink-0 text-xs text-muted">{t.scheduled_date ?? 'Unscheduled'} · {labelOf(TASK_STATUSES, t.status)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Your study here" icon={<Target className="size-4" />} description="From sessions linked to this topic" />
            <CardBody className="grid grid-cols-2 gap-4 pt-0">
              <Stat label="Time" value={minutes ? formatMinutes(minutes) : null} sub={`${sessions.length} session${sessions.length === 1 ? '' : 's'}`} emptyHint="None logged" />
              <Stat label="Session accuracy" value={q.accuracy == null ? null : `${Math.round(q.accuracy * 100)}%`} sub={`${q.correct}/${q.graded} questions`} emptyHint="No graded questions" />
              <Stat label="Logged questions" value={as.total || null} sub={as.total ? `${as.correct} correct` : undefined} emptyHint="None logged" />
              <Stat label="Correct + confident" value={as.solidRate == null ? null : `${Math.round(as.solidRate * 100)}%`} sub={as.total ? `n=${as.total}` : undefined} emptyHint="—" />
              <p className="col-span-2 text-xs text-muted">
                {as.total < MIN_ATTEMPTS_FOR_INSIGHT
                  ? `Mastery isn't judged until there are at least ${MIN_ATTEMPTS_FOR_INSIGHT} logged questions here.`
                  : 'Mastery estimates over time arrive with the adaptive engine.'}
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Mistakes" icon={<TriangleAlert className="size-4" />} action={<Link to="/mistakes" className="text-xs font-medium text-primary hover:underline">Notebook</Link>} />
            <CardBody className="pt-0">
              {topicMistakes.length === 0 ? <p className="text-sm text-muted">None recorded for this topic.</p> : (
                <ul className="space-y-2 text-sm">
                  {topicMistakes.slice(0, 5).map((m) => (
                    <li key={m.id}><span className="text-ink">{m.description}</span> <span className="text-xs text-muted">· {labelOf(MISTAKE_TYPES, m.mistake_type)}</span></li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Subtopics" action={!addingSub && <Button size="sm" variant="ghost" onClick={() => setAddingSub(true)}><Plus className="size-4" /> Add</Button>} />
            <CardBody className="pt-0">
              {addingSub && (
                <div className="mb-3">
                  <TopicForm initial={{ parent_id: topic.id, kind: 'subtopic', subject: topic.subject, category_codes: topic.category_codes }} topics={topics} submitLabel="Add subtopic"
                    pending={createSub.pending} serverError={createSub.error} onCancel={() => setAddingSub(false)}
                    onSubmit={async (t) => { const ok = Boolean(await createSub.run(t)); if (ok) setAddingSub(false); return ok }} />
                </div>
              )}
              {children.length === 0 ? (
                !addingSub && <p className="text-sm text-muted">None yet.</p>
              ) : (
                <>
                  <LearnedBar {...learnedCount(children)} className="mb-2" />
                  <ul className="space-y-1">
                    {children.map((c) => (
                      <li key={c.id} className="flex items-center gap-2">
                        <LearnedCheck topic={c} />
                        <Link to={`/subjects/${c.id}`} className="text-sm text-primary hover:underline">{c.name}</Link> <span className="text-xs text-muted">{KIND_LABEL[c.kind]}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardBody>
          </Card>

          <TopicFlashcards topicId={topicId!} />

          <TopicMnemonics topic={topic} />

          <Card>
            <CardHeader title="Coming to this workspace" icon={<Sparkles className="size-4" />} />
            <CardBody className="pt-0">
              <EmptyState compact title="Not built yet">
                <ul className="space-y-1 text-left">
                  <li className="flex gap-2"><BookOpen className="size-3.5 shrink-0" /> Practice questions written from your materials (next)</li>
                  <li className="flex gap-2"><Sparkles className="size-3.5 shrink-0" /> AI tutor grounded in your sources (phase 7)</li>
                </ul>
              </EmptyState>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  )
}
