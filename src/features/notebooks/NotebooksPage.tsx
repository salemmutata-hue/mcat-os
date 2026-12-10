import { cn } from '@/lib/cn'
import { BookMarked, ChevronRight, Plus, Sparkles } from 'lucide-react'
import { LookPicker } from '@/components/personal/LookPicker'
import { COLOR_CLASS, lookOf, usePersonal } from '@/lib/personalize'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { Notebook, NotebookSubject } from '@/data/types'
import { groupByResource, hasText, notebookRanges } from './sources'
import { missingSubjectNotebooks, NOTEBOOK_SUBJECTS, subjectTitle } from './subjects'

/** Study notebooks: one per MCAT subject (with subtopics), each teaching from the user's own read material. */
export function NotebooksPage() {
  const personal = usePersonal()
  const { repo } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('notebooks-overview', async (r) => {
    const [notebooks, sources, sections, resources] = await Promise.all([r.listNotebooks(), r.listNotebookSources(), r.listSections(), r.listResources()])
    return { notebooks, sources, sections, resources }
  })
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState<NotebookSubject | ''>('')
  const [parentId, setParentId] = useState('')

  const starter = useMutation(async (r, items: ReturnType<typeof missingSubjectNotebooks>) => {
    for (const n of items) await r.createNotebook(n)
  })
  const create = useMutation((r, n: Parameters<typeof r.createNotebook>[0]) => r.createNotebook(n))

  const notebooks = q.data?.notebooks ?? []
  const missing = missingSubjectNotebooks(notebooks)
  const top = notebooks.filter((n) => !n.parent_id || !notebooks.some((p) => p.id === n.parent_id))
  const childrenOf = (id: string) => notebooks.filter((n) => n.parent_id === id)

  /** How many read books feed a notebook (chapters tagged with its categories + books added by hand). */
  const bookCount = (n: Notebook) => {
    if (!q.data) return 0
    const ranges = notebookRanges(n, q.data.sources, q.data.sections, q.data.resources)
    return groupByResource(ranges).filter((g) => hasText(g.resource)).length
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const parent = notebooks.find((n) => n.id === parentId)
    const subj = subject || parent?.subject || null
    const made = await create.run({ title, subject: subj, parent_id: parent?.id ?? null })
    if (made) {
      setTitle('')
      setShowForm(false)
      navigate(`/notebooks/${made.id}`)
    }
  }

  return (
    <>
      <PageHeader
        title="Notebooks"
        description="One notebook per subject, with subtopics. Your AI tutor teaches only from the books and notes you've read into MCAT OS, and cites the pages."
        actions={
          <Button onClick={() => setShowForm((v) => !v)} className="whitespace-nowrap">
            <Plus className="size-4" aria-hidden /> New notebook
          </Button>
        }
      />

      {repo.kind !== 'supabase' && (
        <Alert tone="warning" title="Teaching needs the synced version" className="mb-6">
          You can make notebooks here, but the AI tutor runs on the server, so it only works when you are signed in (not in local mode).
        </Alert>
      )}
      {q.error && <Alert tone="error" title="Couldn't load your notebooks" className="mb-6">{q.error.message}</Alert>}
      {(starter.error || create.error) && <Alert tone="error" className="mb-6">{starter.error ?? create.error}</Alert>}

      {showForm && (
        <Card className="mb-6">
          <CardHeader title="New notebook" description="Pick a subject notebook to make this a subtopic inside it." />
          <CardBody>
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-3">
              <Field label="Name">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} required placeholder="e.g. Enzyme kinetics" />}</Field>
              <Field label="Inside">
                {(id) => (
                  <Select id={id} value={parentId} onChange={(e) => setParentId(e.target.value)}>
                    <option value="">Top level</option>
                    {top.map((n) => (
                      <option key={n.id} value={n.id}>{n.title}</option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Subject">
                {(id) => (
                  <Select id={id} value={subject} onChange={(e) => setSubject(e.target.value as NotebookSubject | '')}>
                    <option value="">{parentId ? 'Same as the notebook it is in' : 'None'}</option>
                    {NOTEBOOK_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                    <option value="other">Other</option>
                  </Select>
                )}
              </Field>
              <div className="flex gap-2 sm:col-span-3">
                <Button type="submit" loading={create.pending}>Create</Button>
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {q.loading && !q.data ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : (
        <>
          {missing.length > 0 && (
            <Card className="mb-6">
              <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-ink">{notebooks.length ? 'Add the missing subject notebooks' : 'Start with one notebook per MCAT subject'}</p>
                  <p className="text-sm text-muted">{missing.map((m) => m.title).join(', ')}. Each one is linked to its AAMC categories, so your tagged chapters become its sources.</p>
                </div>
                <Button onClick={() => starter.run(missing)} loading={starter.pending}>
                  <Sparkles className="size-4" aria-hidden /> Create {missing.length} notebook{missing.length === 1 ? '' : 's'}
                </Button>
              </CardBody>
            </Card>
          )}

          {notebooks.length === 0 ? (
            <EmptyState icon={<BookMarked className="size-6" />} title="No notebooks yet">
              Create the subject notebooks above, or make your own.
            </EmptyState>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {top.map((n) => {
                const kids = childrenOf(n.id)
                const books = bookCount(n)
                return (
                  <Card key={n.id} className={cn('relative flex flex-col', lookOf(personal, 'notebook', n.id).color && `border-l-4 ${COLOR_CLASS[lookOf(personal, 'notebook', n.id).color!].border}`)}>
                    <LookPicker kind="notebook" id={n.id} label={n.title} className="absolute top-3 right-9 z-10" />
                    <Link to={`/notebooks/${n.id}`} className="group block px-5 pt-4 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-serif text-lg font-semibold text-ink group-hover:text-primary">{lookOf(personal, 'notebook', n.id).icon && <span className="mr-1.5" aria-hidden>{lookOf(personal, 'notebook', n.id).icon}</span>}{n.title}</h2>
                        <ChevronRight className="mt-1 size-4 text-muted" aria-hidden />
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {n.subject && subjectTitle(n.subject) !== n.title && <Badge>{subjectTitle(n.subject)}</Badge>}
                        <Badge tone={books ? 'primary' : 'accent'}>{books ? `${books} read source${books === 1 ? '' : 's'}` : 'No read sources yet'}</Badge>
                      </div>
                    </Link>
                    <CardBody className="flex-1 pt-1">
                      {kids.length ? (
                        <ul className="space-y-0.5 text-sm">
                          {kids.slice(0, 8).map((k) => (
                            <li key={k.id}>
                              <Link to={`/notebooks/${k.id}`} className="block truncate rounded px-1.5 py-0.5 text-ink hover:bg-surface-2">{k.title}</Link>
                            </li>
                          ))}
                          {kids.length > 8 && <li className="px-1.5 text-xs text-muted">+{kids.length - 8} more inside</li>}
                        </ul>
                      ) : (
                        <p className="text-xs text-muted">No subtopics yet.</p>
                      )}
                    </CardBody>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}
    </>
  )
}
