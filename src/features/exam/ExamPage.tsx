import { ArrowLeft, Coffee, Flag, Play, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Exam, PracticeQuestion, ScoreLog } from '@/data/types'
import { NotFound } from '@/features/modules/NotFound'
import { formatClock, loadDraft, newDraft, saveDraft, timeLimitSeconds, type TestDraft } from '@/features/practice-sets/testMode'
import { TestView } from '@/features/practice-sets/TestView'
import { isCarsSet } from '@/features/cars/cars'
import { cn } from '@/lib/cn'
import { confidenceMix, loggedRange, sectionTime } from './examReview'
import { BREAK_MINUTES, breakEnd, endBreak, sectionScore, sectionShort, startBreak, totalScore } from './exam'

/** Takes a full-length exam: each section as a timed test, with optional breaks between, then raw scores per section. */
export function ExamPage() {
  const { examId = '' } = useParams()
  const { repo, invalidate } = useData()
  const q = useRepoQuery(`exam:${examId}`, async (r) => {
    const [exams, sets, resources] = await Promise.all([r.listExams(), r.listPracticeSets(), r.listResources()])
    const exam = exams.find((e) => e.id === examId) ?? null
    if (!exam) return null
    const questions = await Promise.all(exam.set_ids.map((id) => (sets.some((s) => s.id === id) ? r.listPracticeQuestions(id) : Promise.resolve([]))))
    // Before migration 002300 there is no score log: the review just leaves that part out.
    const logs = await r.listScoreLogs().catch(() => [])
    return { exam, sets: exam.set_ids.map((id) => sets.find((s) => s.id === id) ?? null), questions, resources, logs }
  })
  const [draft, setDraft] = useState<TestDraft | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [error, setError] = useState<string | null>(null)

  const data = q.data
  const current = data ? data.sets.findIndex((s) => s && s.status !== 'done') : -1
  const set = data && current >= 0 ? data.sets[current] : null


  const brk = data && current > 0 ? breakEnd(data.exam.id, current) : null
  const onBreak = brk != null && brk > now
  useEffect(() => {
    if (!onBreak) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [onBreak])

  // When every section is done, mark the exam done once.
  useEffect(() => {
    if (!data || current !== -1 || data.exam.status === 'done') return
    repo.updateExam(data.exam.id, { status: 'done', completed_at: new Date().toISOString() }).then(invalidate, (e: unknown) => setError(e instanceof Error ? e.message : 'Could not finish the exam.'))
  }, [data, current, repo, invalidate])

  if (q.loading && !data) return <Spinner label="Loading the exam" />
  if (q.error && !data) return <Alert tone="error">{q.error.message}</Alert>
  if (!data) return <NotFound />
  const { exam, sets, questions, resources } = data
  const back = <Link to="/exam-simulator" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Exam Simulator</Link>
  const missing = sets.some((s) => !s)

  // A section started before a reload resumes from its saved draft.
  const active = set ? (draft?.setId === set.id ? draft : loadDraft(set.id)) : null
  if (set && active) {
    return (
      <>
        <p className="mb-2 text-sm font-semibold text-ink">{exam.title} · Section {current + 1} of {exam.sections.length}: {sectionShort(exam.sections[current])}</p>
        <TestView key={set.id} set={set} questions={questions[current]} resources={resources} initial={active} onDone={() => { setDraft(null); invalidate() }} />
      </>
    )
  }

  if (set) {
    const qs = questions[current]
    const limit = timeLimitSeconds(qs, isCarsSet(set))
    const breakMinutes = current > 0 ? BREAK_MINUTES[current - 1] : 0
    const offerBreak = current > 0 && brk == null
    return (
      <>
        {back}
        <PageHeader title={exam.title} description="Sections run in AAMC order. Each one has its own clock; answers and explanations come at the end of the exam." />
        <Progress sections={exam.sections} current={current} />
        {missing && <Alert tone="warning" className="mb-4">A section of this exam was deleted, so it is skipped.</Alert>}
        {onBreak ? (
          <Card>
            <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
              <Coffee className="size-10 text-accent" />
              <p className="font-serif text-2xl font-semibold text-ink">Break</p>
              <p className="font-serif text-5xl font-semibold tabular-nums text-ink" role="timer">{formatClock(Math.max(0, Math.round((brk! - now) / 1000)))}</p>
              <p className="max-w-sm text-sm text-muted">Stand up, drink water, eat something. On test day the next section starts when the break ends.</p>
              <Button onClick={() => { endBreak(exam.id, current); setNow(Date.now()) }}><Play className="size-4" /> End break and continue</Button>
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardHeader title={`Section ${current + 1}: ${sectionShort(exam.sections[current])}`} description={`${qs.length} questions · ${formatClock(limit)}`} />
            <CardBody className="space-y-3 pt-0">
              <p className="text-sm text-muted">The clock starts when you press Start and keeps running until you end the section or time runs out. You can pause it, but the real exam has no pause.</p>
              {error && <Alert tone="error">{error}</Alert>}
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    const d = newDraft(set.id, limit)
                    saveDraft(d)
                    setDraft(d)
                  }}
                  disabled={qs.length === 0}
                >
                  <Play className="size-4" /> Start section {current + 1}
                </Button>
                {offerBreak && (
                  <Button variant="secondary" onClick={() => { startBreak(exam.id, current, breakMinutes); setNow(Date.now()) }}>
                    <Coffee className="size-4" /> Take the {breakMinutes}-minute break
                  </Button>
                )}
              </div>
            </CardBody>
          </Card>
        )}
      </>
    )
  }

  const scores = exam.sections.map((s, i) => sectionScore(s, questions[i]))
  const total = totalScore(scores)
  return (
    <>
      {back}
      <PageHeader title={exam.title} description={`Finished ${exam.completed_at ? new Date(exam.completed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'just now'}. Raw percent correct; questions from your files have no validated conversion to the 472–528 scale.`} />
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      <Card className="mb-4">
        <CardBody className="flex flex-wrap items-center gap-6 pt-5">
          <Trophy className="size-10 text-accent" />
          <Stat label="Total" value={total.percent === null ? null : `${total.percent}%`} sub={`${total.correct} of ${total.total} correct`} />
          {scores.map((s, i) => (
            <Stat key={s.section} label={sectionShort(s.section)} value={s.percent === null ? null : `${s.percent}%`} sub={`${s.correct}/${s.total}${s.answered < s.total ? ` · ${s.total - s.answered} omitted` : ''}`} emptyHint={sets[i] ? 'No questions' : 'Deleted'} />
          ))}
        </CardBody>
      </Card>
      <ExamBreakdown exam={exam} questions={questions} logs={data!.logs} />
      <Card>
        <CardHeader title="Review" icon={<Flag className="size-4" />} />
        <CardBody className="space-y-2 pt-0">
          <p className="text-sm text-muted">Open a section to see every question with your answer and the explanation. Exam Review gathers your misses from all sections.</p>
          <div className="flex flex-wrap gap-2">
            {exam.set_ids.map((id, i) => sets[i] && (
              <Link key={id} to={`/practice/${id}`} className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-sm text-ink hover:bg-surface-2">{sectionShort(exam.sections[i])}</Link>
            ))}
            <Link to="/exam-review" className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-sm text-ink hover:bg-surface-2">Exam Review</Link>
            <Link to={`/analytics?exam=${exam.id}`} className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-sm text-primary-ink">What I missed + study plan</Link>
          </div>
        </CardBody>
      </Card>
    </>
  )
}

function Progress({ sections, current }: { sections: string[]; current: number }) {
  return (
    <ol className="mb-4 grid grid-cols-4 gap-2" aria-label="Sections">
      {sections.map((s, i) => (
        <li key={s} aria-current={i === current ? 'step' : undefined} className={cn('rounded-lg border px-3 py-2 text-sm', i < current ? 'border-primary/40 bg-primary-soft text-primary' : i === current ? 'border-primary text-ink ring-2 ring-primary/30' : 'border-line text-muted')}>
          <span className="block text-xs">Section {i + 1}{i < current ? ' · done' : ''}</span>
          <span className="font-semibold">{sectionShort(s as never)}</span>
        </li>
      ))}
    </ol>
  )
}

const SCORE_KEYS = { cp: 'chem_phys', cars: 'cars', bb: 'bio_biochem', ps: 'psych_soc' } as const

/** How the time went in each section, how sure you were, and your recent real AAMC scores next to it. */
function ExamBreakdown({ exam, questions, logs }: { exam: Exam; questions: PracticeQuestion[][]; logs: ScoreLog[] }) {
  const times = exam.sections.map((s, i) => sectionTime(s, questions[i] ?? []))
  const mix = confidenceMix(questions.flat())
  const day = (exam.completed_at ?? new Date().toISOString()).slice(0, 10)
  const range = loggedRange(logs, day)
  const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return (
    <div className="mb-4 grid items-start gap-4 @3xl:grid-cols-2">
      <Card>
        <CardHeader title="⏱️ How you spent your time" description="From the seconds on each question. AAMC pace is about 1:37 a science question and 1:42 a CARS question." />
        <CardBody className="space-y-3 pt-0">
          {times.map((t) => {
            const share = t.limit ? Math.min(1, t.used / t.limit) : 0
            return (
              <div key={t.section}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
                  <span className="font-medium text-ink">{sectionShort(t.section)}</span>
                  <span className="text-xs text-muted">{formatClock(t.used)} of {formatClock(t.limit)} used</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-surface-2" role="img" aria-label={`${Math.round(share * 100)}% of the time used`}>
                  <div className={cn('h-2 rounded-full', share > 0.97 ? 'bg-danger' : 'bg-tint-2')} style={{ width: `${Math.max(2, share * 100)}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {t.perQuestion == null ? 'No timed answers.' : `${formatClock(t.perQuestion)} a question (pace ${formatClock(t.target)})`}
                  {t.longOnes > 0 && ` · ${t.longOnes} took over twice the pace`}
                  {t.wrongAvg != null && t.rightAvg != null && ` · ${formatClock(t.wrongAvg)} on misses vs ${formatClock(t.rightAvg)} on right answers`}
                </p>
              </div>
            )
          })}
        </CardBody>
      </Card>
      <div className="space-y-4">
        <Card>
          <CardHeader title="🎯 How sure you were" description="Your confidence rating on each answer." />
          <CardBody className="grid grid-cols-2 gap-2 pt-0 text-center">
            {([
              ['✅ Right and sure', mix.rightSure, 'Solid'],
              ['🍀 Right but unsure', mix.rightUnsure, 'Review these too'],
              ['⚠️ Wrong but sure', mix.wrongSure, 'Hidden gaps: top priority'],
              ['🤷 Wrong and unsure', mix.wrongUnsure, 'Known gaps'],
            ] as const).map(([label, n, sub]) => (
              <div key={label} className="rounded-lg bg-surface-2 p-2">
                <p className="text-xs text-muted">{label}</p>
                <p className="text-xl font-semibold text-ink">{n}</p>
                <p className="text-xs text-muted">{sub}</p>
              </div>
            ))}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="📈 Your score range" description="From your real AAMC scores in the Score Log, not converted from this exam (your files have no official raw-to-scaled table)." />
          <CardBody className="pt-0 text-sm">
            {range ? (
              <>
                <p className="text-ink">
                  <span className="text-2xl font-semibold">{range.total[0] === range.total[1] ? range.total[0] : `${range.total[0]}–${range.total[1]}`}</span>
                  <span className="text-muted"> · your last {range.n} AAMC score{range.n === 1 ? '' : 's'} ({fmtDay(range.from)}{range.n > 1 ? `–${fmtDay(range.to)}` : ''})</span>
                </p>
                <p className="mt-1 text-xs text-muted">
                  {exam.sections.map((s) => {
                    const r = range.sections[SCORE_KEYS[s]]
                    return `${sectionShort(s)} ${r ? (r[0] === r[1] ? r[0] : `${r[0]}–${r[1]}`) : '—'}`
                  }).join(' · ')}
                </p>
              </>
            ) : (
              <p className="text-muted">No AAMC scores logged in the 60 days before this exam. <Link to="/scores" className="text-primary hover:underline">Log one in the Score Log</Link> and your range shows here.</p>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  )
}
