import { ArrowLeft, Coffee, Flag, Play, Trophy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { NotFound } from '@/features/modules/NotFound'
import { formatClock, loadDraft, newDraft, saveDraft, timeLimitSeconds, type TestDraft } from '@/features/practice-sets/testMode'
import { TestView } from '@/features/practice-sets/TestView'
import { isCarsSet } from '@/features/cars/cars'
import { cn } from '@/lib/cn'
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
    return { exam, sets: exam.set_ids.map((id) => sets.find((s) => s.id === id) ?? null), questions, resources }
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
