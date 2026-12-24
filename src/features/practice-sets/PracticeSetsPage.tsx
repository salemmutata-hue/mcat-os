import { FileQuestion, PenLine, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { PracticeSet } from '@/data/types'
import { CategoryPicker } from '@/features/topics/CategoryPicker'
import { buildPracticeSet, isQuestionFile, SET_SIZES, sourceCounts, type BuildDeps } from './generate'

const SCIENCE_CODES = new Set(CONTENT_CATEGORIES.map((c) => c.code))

/** Practice sets: original AAMC-style questions written by AI from the user's own read textbooks. */
export function PracticeSetsPage({ deps }: { deps?: Partial<BuildDeps> }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const setsQ = useRepoQuery('practice-sets', (r) => r.listPracticeSets())
  const resourceId = params.get('resource') ?? undefined
  const sourcesQ = useRepoQuery(`practice-sources:${resourceId ?? ''}`, async (r) => {
    const resources = await r.listResources()
    return { counts: sourceCounts(await r.listSections(), resources, resourceId), book: resources.find((x) => x.id === resourceId) ?? null }
  })
  const remove = useMutation((r, id: string) => r.deletePracticeSet(id))
  const linkedCodes = (params.get('codes') ?? '').split(',').filter((c) => SCIENCE_CODES.has(c))
  const [chosen, setCodes] = useState<string[] | null>(linkedCodes.length ? linkedCodes : null)
  const [size, setSize] = useState<number>(10)
  const [title, setTitle] = useState('')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const counts = sourcesQ.data?.counts ?? new Map<string, number>()
  const book = sourcesQ.data?.book ?? null
  // From a book's "Write practice questions" link: start with every topic that book covers.
  const codes = chosen ?? (resourceId ? [...counts.keys()].filter((c) => SCIENCE_CODES.has(c)).sort() : [])
  const science = codes.filter((c) => SCIENCE_CODES.has(c))
  const usable = science.reduce((n, c) => n + (counts.get(c) ?? 0), 0)
  const hasCars = codes.some((c) => !SCIENCE_CODES.has(c))

  async function create() {
    setError(null)
    setStep('Starting…')
    try {
      const { set, note } = await buildPracticeSet({ codes: science, size, title, resourceId }, { repo, ...deps }, setStep)
      invalidate()
      navigate(`/practice/${set.id}`, { state: { note } })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  return (
    <>
      <PageHeader title="Practice Sets" description="Original MCAT-style questions written by AI from the textbooks you've read, each citing the pages it is based on." />

      {repo.kind !== 'supabase' && (
        <Alert tone="warning" title="Writing questions needs the synced version" className="mb-6">
          The AI runs on the server, so this only works when you are signed in (not in local mode).
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader title="New practice set" description="Each group of 5 is one passage with 4 questions plus 1 stand-alone question, in AAMC style. Answers are raw scores only." />
        <CardBody className="space-y-4">
          <Alert tone="info">
            These questions are written by AI from your own review books (Kaplan, UWorld, Examkrackers and others). They are not official AAMC questions. Question-bank files, answer keys and practice exams are never used as sources, so their questions are not copied. Check anything surprising against the cited pages.
          </Alert>
          {resourceId && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2 px-3 py-2 text-sm">
              <span className="text-muted">Writing only from</span>
              <span className="font-medium text-ink">{book?.title ?? 'this book'}</span>
              <Link to="/practice" className="ml-auto text-primary hover:underline">Use all my books</Link>
            </div>
          )}
          {book && isQuestionFile(book) && (
            <Alert tone="warning">This file looks like a question bank or answer key, so it can't be used to write new questions (that would copy its questions). If it is really a review book, change its type to Textbook in the Library.</Alert>
          )}
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Topics (AAMC content categories)</p>
            <CategoryPicker value={codes} onChange={setCodes} />
            <p className="mt-1.5 text-xs text-muted">
              {sourcesQ.loading ? 'Checking your books…' : science.length === 0 ? 'Pick one or more science categories.' : `Selected: ${science.join(', ')}. ${usable} chapter${usable === 1 ? '' : 's'} in ${resourceId ? 'this book' : 'your read books'} cover${usable === 1 ? 's' : ''} these.`}
              {hasCars && ' CARS skills are not supported yet (CARS passages need humanities texts, not textbooks).'}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Number of questions">
              {(id) => (
                <Select id={id} value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  {SET_SIZES.map((n) => (
                    <option key={n} value={n}>{n} questions ({n / 5} passage{n > 5 ? 's' : ''})</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Name (optional)">{(id) => <Input id={id} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Enzymes review" />}</Field>
          </div>
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap items-center justify-end gap-3">
            {step && <span className="text-sm text-muted">{step}</span>}
            <Button onClick={create} loading={Boolean(step)} disabled={Boolean(step) || science.length === 0 || usable === 0 || repo.kind !== 'supabase'}>
              <PenLine className="size-4" /> Write {size} questions
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Your practice sets" />
        <CardBody>
          {remove.error && <Alert tone="error" className="mb-3">{remove.error}</Alert>}
          {setsQ.error && <Alert tone="error">{setsQ.error.message}</Alert>}
          {setsQ.loading && !setsQ.data ? (
            <Spinner />
          ) : (setsQ.data ?? []).length === 0 ? (
            <EmptyState compact icon={<FileQuestion className="size-5" />} title="No practice sets yet">Choose topics above to write your first set.</EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {setsQ.data!.map((s) => (
                <SetRow key={s.id} set={s} confirming={confirmId === s.id} onConfirm={setConfirmId} onDelete={(id) => void remove.run(id)} />
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}

function SetRow({ set, confirming, onConfirm, onDelete }: { set: PracticeSet; confirming: boolean; onConfirm(id: string | null): void; onDelete(id: string): void }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
      <div className="min-w-0 flex-1 basis-56">
        <Link to={`/practice/${set.id}`} className="font-medium text-ink hover:text-primary hover:underline">{set.title}</Link>
        <p className="text-xs text-muted">
          {new Date(set.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · {set.category_codes.join(', ')}
        </p>
      </div>
      {set.origin === 'files' && <Badge>From your files</Badge>}
      <Badge tone={set.status === 'done' ? 'primary' : 'accent'}>{set.status === 'done' ? 'Finished' : 'In progress'}</Badge>
      {confirming ? (
        <>
          <Button size="sm" variant="danger" onClick={() => onDelete(set.id)}>Delete set</Button>
          <Button size="sm" variant="ghost" onClick={() => onConfirm(null)}>Cancel</Button>
        </>
      ) : (
        <button className="rounded p-1 text-muted hover:bg-surface-2 hover:text-danger" onClick={() => onConfirm(set.id)} aria-label={`Delete ${set.title}`}>
          <Trash2 className="size-4" />
        </button>
      )}
    </li>
  )
}
