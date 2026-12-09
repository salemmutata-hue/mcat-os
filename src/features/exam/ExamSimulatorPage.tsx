import { ClipboardCheck, Play } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { formatClock, timeLimitSeconds } from '@/features/practice-sets/testMode'
import { cn } from '@/lib/cn'
import { buildExam, fillCalls, fillSections, LENGTHS, planExam, SECTION_ORDER, sectionScore, sectionShort, shortfall, totalScore, type ExamLength } from './exam'

/** Full-length exams built from the user's own question files, taken section by section with breaks. */
export function ExamSimulatorPage() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('exam-simulator', async (r) => {
    const [exams, summaries, used, resources, sets] = await Promise.all([r.listExams(), r.listBankSummaries(), r.listUsedBankQuestionIds(), r.listResources(), r.listPracticeSets()])
    // Scores need every question of each section (omitted ones count as not correct).
    const ids = [...new Set(exams.slice(0, 20).flatMap((e) => e.set_ids))].filter((id) => sets.some((s) => s.id === id))
    const questions = new Map(await Promise.all(ids.map(async (id) => [id, await r.listPracticeQuestions(id)] as const)))
    return { exams, summaries, used: new Set(used), resources, sets, questions }
  })
  const [length, setLength] = useState<ExamLength>('full')
  const [unusedOnly, setUnusedOnly] = useState(true)
  const [title, setTitle] = useState('')
  const [fill, setFill] = useState(false)
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [built, setBuilt] = useState<{ id: string; notes: string[] } | null>(null)

  if (q.loading && !q.data) return <Spinner label="Loading your exams" />
  if (q.error && !q.data) return <><PageHeader title="Exam Simulator" /><Alert tone="error">{q.error.message}</Alert></>
  const { exams, summaries, used, resources, sets, questions } = q.data!
  const plan = planExam(summaries, resources, used, length, unusedOnly, () => 0.5)
  const counts = LENGTHS[length].counts
  const need = shortfall(plan, length)
  const calls = fillCalls(need)
  const ready = SECTION_ORDER.filter((s) => plan.available[s] > 0 || (fill && need[s] > 0))
  const nextTitle = title.trim() || `Full-length ${exams.length + 1}`

  async function start() {
    setBusy(true)
    setError(null)
    setBuilt(null)
    try {
      const chosen = planExam(summaries, resources, used, length, unusedOnly)
      const extra = fill ? await fillSections(shortfall(chosen, length), { repo }, setStep) : { questions: {}, notes: [] }
      setStep('Saving the exam…')
      const exam = await buildExam(repo, chosen, nextTitle, extra.questions)
      invalidate()
      if (extra.notes.length) {
        setBuilt({ id: exam.id, notes: extra.notes })
        setBusy(false)
        setStep(null)
      } else navigate(`/exam-simulator/${exam.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not build the exam.')
      setBusy(false)
      setStep(null)
    }
  }

  const setsById = new Map(sets.map((s) => [s.id, s]))
  return (
    <>
      <PageHeader title="Exam Simulator" description="Full-length exams in the AAMC order and timing: Chem/Phys, CARS, Bio/Biochem, Psych/Soc, with optional breaks. Built from your own question files; scored as raw percent." />
      <Card className="mb-4">
        <CardHeader title="Start a new exam" icon={<Play className="size-4" />} />
        <CardBody className="space-y-4 pt-0">
          {summaries.length === 0 ? (
            <EmptyState icon={<ClipboardCheck className="size-6" />} title="No question files yet" action={<Link to="/questions" className="text-primary hover:underline">Go to Question Bank</Link>}>
              Import your question files in the Question Bank first. Exams are built from them.
            </EmptyState>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Name">{(id) => <Input id={id} value={title} placeholder={nextTitle} maxLength={200} onChange={(e) => setTitle(e.target.value)} />}</Field>
                <Field label="Length">
                  {(id) => (
                    <Select id={id} value={length} onChange={(e) => setLength(e.target.value as ExamLength)}>
                      {(Object.keys(LENGTHS) as ExamLength[]).map((k) => <option key={k} value={k}>{LENGTHS[k].label}</option>)}
                    </Select>
                  )}
                </Field>
                <label className="flex items-center gap-2 self-end pb-2.5 text-sm text-ink">
                  <input type="checkbox" checked={unusedOnly} onChange={(e) => setUnusedOnly(e.target.checked)} className="size-4 accent-[var(--color-primary)]" />
                  Only questions I haven't done
                </label>
              </div>
              <ul className="grid gap-2 sm:grid-cols-4" aria-label="Sections">
                {SECTION_ORDER.map((s, i) => {
                  const n = plan.picks[s].length
                  const short = n < counts[s]
                  return (
                    <li key={s} className={cn('rounded-xl border p-3', n === 0 && !fill ? 'border-line opacity-60' : short ? 'border-accent/50 bg-accent-soft' : 'border-primary/40 bg-primary-soft')}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">Section {i + 1}</p>
                      <p className="font-semibold text-ink">{sectionShort(s)}</p>
                      <p className="text-sm text-ink tabular-nums">{n} of {counts[s]} from your files</p>
                      {fill && short ? (
                        <p className="text-xs text-muted">+ up to {counts[s] - n} AI-written{s === 'cars' ? ' (original passages)' : ' (from your read chapters)'}</p>
                      ) : (
                        <p className="text-xs text-muted">{n ? `${formatClock(timeLimitSeconds(Array(n).fill({ category_codes: s === 'cars' ? ['CARS-1'] : ['1A'] })))} at AAMC pace` : 'Left out: no questions'}</p>
                      )}
                    </li>
                  )
                })}
              </ul>
              {(ready.length < 4 || SECTION_ORDER.some((s) => plan.picks[s].length > 0 && plan.picks[s].length < counts[s])) && (
                <p className="text-sm text-muted">
                  Sections with fewer questions get proportionally less time. Import more question files to fill them.
                  {plan.unsorted > 0 && ` ${plan.unsorted} of your questions aren't used because neither their tags nor their file name say which section they belong to.`}
                </p>
              )}
              {calls > 0 && (
                <label className="flex items-start gap-2 rounded-lg border border-line p-3 text-sm text-ink">
                  <input type="checkbox" checked={fill} onChange={(e) => setFill(e.target.checked)} className="mt-0.5 size-4 accent-[var(--color-primary)]" />
                  <span>
                    Fill short sections with AI-written questions
                    <span className="block text-xs text-muted">
                      Science questions are written from chapters you've read (citing pages); CARS gets original passages. About {calls} AI request{calls === 1 ? '' : 's'}, which takes a few minutes. Each question is marked as AI-written.
                      {repo.kind === 'local' && ' Needs the synced version (signed in).'}
                    </span>
                  </span>
                </label>
              )}
              {step && <p className="text-sm text-muted" role="status">{step}</p>}
              {error && <Alert tone="error">{error}</Alert>}
              {built && (
                <Alert tone="warning" title="Exam ready, with gaps">
                  <ul className="list-disc pl-4">{built.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                  <Link to={`/exam-simulator/${built.id}`} className="mt-2 inline-block font-medium text-primary hover:underline">Open the exam</Link>
                </Alert>
              )}
              <Button onClick={() => void start()} loading={busy} disabled={busy || ready.length === 0}>
                <Play className="size-4" /> Build and start
              </Button>
            </>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Your exams" icon={<ClipboardCheck className="size-4" />} />
        <CardBody className="pt-0">
          {exams.length === 0 ? (
            <p className="py-3 text-sm text-muted">No exams yet.</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {exams.map((e) => {
                const total = totalScore(e.sections.map((s, i) => sectionScore(s, questions.get(e.set_ids[i]) ?? [])))
                const doneSections = e.set_ids.filter((id) => setsById.get(id)?.status === 'done').length
                return (
                  <li key={e.id}>
                    <Link to={`/exam-simulator/${e.id}`} className="flex flex-wrap items-center gap-3 px-3 py-2.5 hover:bg-surface-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{e.title}</span>
                        <span className="text-xs text-muted">{new Date(e.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · {e.sections.map(sectionShort).join(', ')}</span>
                      </span>
                      {e.status === 'done' ? (
                        <Badge tone="primary">{total.percent ?? '—'}% raw</Badge>
                      ) : (
                        <Badge tone="accent">{doneSections} of {e.sections.length} sections done</Badge>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}
