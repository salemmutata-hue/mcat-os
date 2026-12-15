import { CheckCircle2, Search, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Textarea } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { PracticeQuestion } from '@/data/types'
import { PassageText } from '@/features/experiments/PassageText'
import { confetti } from '@/features/fun/confetti'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { drillQueue, TRAPS, trapInfo, type TrapId, type Verdict } from './distractors'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

/**
 * Distractor Detective drill: on a question you have already answered, the
 * right answer is shown and you explain why each wrong choice is wrong (pick
 * the trap, say why), then check yourself against the explanation.
 */
export function DetectivePage() {
  const q = useRepoQuery('detective', async (r) => {
    const [questions, log] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listTraining('distractor')])
    const drilled = new Set(log.filter((e) => (e.data as { mode?: string }).mode === 'detective' && e.question_ref).map((e) => e.question_ref!))
    return drillQueue(questions, drilled)
  })
  const [i, setI] = useState(0)
  const [done, setDone] = useState(0)

  const header = (
    <PageHeader
      title="Distractor Detective"
      description={<>The right answer is shown. Your job: say why each wrong choice is wrong, then check yourself against the explanation. Uses questions you've already answered, misses first. · <Link to="/training" className="text-primary hover:underline">Question Training</Link></>}
    />
  )
  if (q.loading && !q.data) return <>{header}<Spinner label="Finding questions" /></>
  if (q.error) return <>{header}<Alert tone="error">{q.error.message}</Alert></>
  const queue = q.data!
  if (!queue.length) {
    return <>{header}<EmptyState title="No answered questions with explanations yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>Answer a practice set first; its questions come here for the drill.</EmptyState></>
  }
  const question = queue[i % queue.length]
  return (
    <>
      {header}
      <p className="mb-3 text-sm text-muted">{done ? `${done} done this session · ` : ''}{queue.length} question{queue.length === 1 ? '' : 's'} available</p>
      <Drill key={question.id + i} question={question} onNext={(saved) => { if (saved) setDone((n) => n + 1); setI(i + 1) }} />
    </>
  )
}

function Drill({ question, onNext }: { question: PracticeQuestion; onNext(saved: boolean): void }) {
  const { repo } = useData()
  const wrong = useMemo(() => question.options.map((_, j) => j).filter((j) => j !== question.answer), [question])
  const [verdicts, setVerdicts] = useState<Record<number, { trap?: TrapId; why: string; matched: boolean | null }>>({})
  const [checking, setChecking] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const ready = wrong.every((j) => verdicts[j]?.trap)
  const set = (j: number, v: Partial<{ trap: TrapId; why: string; matched: boolean | null }>) => setVerdicts((cur) => ({ ...cur, [j]: { ...(cur[j] ?? { why: '', matched: null }), ...v } }))

  async function save() {
    setSaving(true)
    setError(null)
    try {
      const list: Verdict[] = wrong.map((j) => ({ choice: j, trap: verdicts[j].trap!, why: verdicts[j].why.trim().slice(0, 600), matched: verdicts[j].matched }))
      await repo.createTraining({ kind: 'distractor', attempt_id: question.attempt_id, question_ref: question.id, data: { mode: 'detective', answer: question.answer, verdicts: list, code: question.category_codes[0] ?? null } })
      if (list.every((v) => v.matched)) confetti()
      onNext(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={cn('grid gap-4', question.passage && 'lg:grid-cols-2')}>
      {question.passage && (
        <Card className="lg:max-h-[75vh] lg:overflow-y-auto">
          <CardBody className="pt-5">
            {question.passage_title && <h2 className="mb-2 font-semibold text-ink">{question.passage_title}</h2>}
            <div className="space-y-3 text-sm leading-relaxed text-ink"><PassageText text={question.passage} /></div>
          </CardBody>
        </Card>
      )}
      <Card>
        <CardHeader title="🕵️ Why is each wrong choice wrong?" icon={<Search className="size-4" />} description={question.is_correct === false ? 'You missed this one earlier.' : 'You got this one right earlier; can you say why the others fail?'} />
        <CardBody className="space-y-4 pt-0">
          <p className="whitespace-pre-wrap text-ink"><MathText text={question.stem} /></p>
          <div className="flex items-start gap-3 rounded-lg border border-primary bg-primary-soft p-3 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-label="Correct answer" />
            <span className="text-ink"><strong>{LETTERS[question.answer]}.</strong> <MathText text={question.options[question.answer]} /></span>
          </div>
          {wrong.map((j) => {
            const v = verdicts[j]
            return (
              <div key={j} className="space-y-2 rounded-lg border border-line p-3 text-sm">
                <p className="flex items-start gap-2 text-ink">
                  <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden />
                  <span><strong>{LETTERS[j]}.</strong> <MathText text={question.options[j]} />{question.selected === j && <Badge className="ml-2">You picked this</Badge>}</span>
                </p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Trap for choice ${LETTERS[j]}`}>
                  {TRAPS.map((t) => (
                    <button key={t.id} type="button" disabled={checking} aria-pressed={v?.trap === t.id} title={t.looks} onClick={() => set(j, { trap: t.id })}
                      className={cn('rounded-full px-2.5 py-0.5 text-xs', v?.trap === t.id ? cn('font-semibold ring-2 ring-current', t.tint) : v?.trap ? 'bg-surface-2 text-muted' : t.tint)}>
                      {t.emoji} {t.label}
                    </button>
                  ))}
                </div>
                <Textarea aria-label={`Why choice ${LETTERS[j]} is wrong`} rows={2} maxLength={600} disabled={checking} value={v?.why ?? ''} onChange={(e) => set(j, { why: e.target.value })} placeholder="Why is it wrong? (optional, one line)" />
                {checking && (
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Did your reason for ${LETTERS[j]} match the explanation?`}>
                    <span className="text-muted">Did your reason match the explanation?</span>
                    <Button size="sm" variant={v?.matched === true ? 'primary' : 'secondary'} onClick={() => set(j, { matched: true })}>Yes</Button>
                    <Button size="sm" variant={v?.matched === false ? 'primary' : 'secondary'} onClick={() => set(j, { matched: false })}>No</Button>
                  </div>
                )}
              </div>
            )
          })}
          {!checking ? (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setChecking(true)} disabled={!ready}>Check with the explanation</Button>
              <Button variant="ghost" onClick={() => onNext(false)}>Skip this question</Button>
            </div>
          ) : (
            <>
              <Alert tone="info" title="Explanation"><p className="whitespace-pre-wrap"><MathText text={question.explanation} /></p></Alert>
              <p className="text-xs text-muted">You judge each match yourself; the trap labels you picked are what get tracked.</p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => void save()} loading={saving} disabled={wrong.some((j) => verdicts[j]?.matched == null)}>Save and next</Button>
              </div>
            </>
          )}
          {!ready && !checking && <p className="text-xs text-muted">Pick a trap for every wrong choice to check. Hover or long-press a trap to see what it means.</p>}
          {error && <Alert tone="error">Couldn't save: {error}</Alert>}
          {checking && wrong.some((j) => verdicts[j]?.trap) && (
            <ul className="space-y-1 text-xs text-muted">
              {[...new Set(wrong.map((j) => verdicts[j]?.trap).filter((t): t is TrapId => Boolean(t)))].map((t) => <li key={t}>{trapInfo(t).emoji} <strong>{trapInfo(t).label}</strong>: {trapInfo(t).defense}</li>)}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
