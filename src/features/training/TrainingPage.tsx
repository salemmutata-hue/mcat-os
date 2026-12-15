import { Dna, EyeOff, RotateCcw, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { TrainingEntry } from '@/data/types'
import { cn } from '@/lib/cn'
import { BLIND_LABEL, BLIND_MIN, blindOutcome, blindTakeaway, readBlind, summarizeBlind, type BlindData, type BlindOutcome } from './blindReview'
import { MathText } from '@/features/notebooks/MathText'
import { MutatePanel } from './MutatePanel'
import { isMutationSet } from './mutate'
import { GRADE_LABEL, lastGrades, REVERSE_CARDS, type ReverseGrade } from './reverseCards'
import { detectiveStats, TRAP_MIN, trapCounts, trapInfo } from './distractors'
import { OUTCOME_LABEL, PREDICT_MIN, readPredict, summarize, takeaway, outcome, type PredictOutcome } from './predict'

/** Question Training: how the training modes (predicting first, …) are going, from your own answers. */
export function TrainingPage() {
  const q = useRepoQuery('training:all', (r) => r.listTraining())
  return (
    <>
      <PageHeader
        title="Question Training"
        description="Modes that train how you answer, not just what you know. Every number here comes from your own answers; patterns show once there are enough of them."
      />
      {q.loading && !q.data ? <Spinner label="Loading your training log" /> : q.error ? <Alert tone="error">{q.error.message}</Alert> : (
        <div className="space-y-4">
          <VariationsCard />
          <PredictCard entries={q.data!.filter((e) => e.kind === 'predict')} />
          <TrapsCard entries={q.data!.filter((e) => e.kind === 'distractor')} />
          <BlindCard entries={q.data!.filter((e) => e.kind === 'blind_review')} />
          <ReverseCardSummary entries={q.data!.filter((e) => e.kind === 'reverse')} />
        </div>
      )}
    </>
  )
}

function PredictCard({ entries }: { entries: TrainingEntry[] }) {
  const s = summarize(entries)
  const tip = takeaway(s)
  const order: PredictOutcome[] = ['confirmed', 'rescued', 'misled', 'followed_wrong', 'missed']
  return (
    <Card>
      <CardHeader title="🔮 Predict the Answer" icon={<Sparkles className="size-4" />} description="Turn on “Predict before choices” in any practice set (tutor mode). Write your own answer, reveal the choices, tap the one that matches, then answer." />
      <CardBody className="space-y-4 pt-0">
        {!s.total ? (
          <EmptyState title="No predictions yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>Open a practice set in tutor mode and switch on 🔮 Predict before choices.</EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Questions predicted" value={s.total} />
              <Stat label="Prediction was right" value={s.predictionRight === null ? null : `${s.predictionRight}%`} />
              <Stat label="Right when prediction was right" value={s.rightWhenPredicted === null ? null : `${s.rightWhenPredicted}%`} emptyHint="None yet" />
              <Stat label="Right when it wasn't" value={s.rightWhenNot === null ? null : `${s.rightWhenNot}%`} emptyHint="None yet" />
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Did the choices help or get in the way?</p>
              <div className="flex h-4 overflow-hidden rounded-full" aria-hidden>
                {order.map((o) => s.counts[o] > 0 && <div key={o} className={OUTCOME_LABEL[o].bar} style={{ width: `${(100 * s.counts[o]) / s.total}%` }} />)}
              </div>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {order.map((o) => (
                  <li key={o} className={cn('rounded-lg px-3 py-1.5 text-sm', OUTCOME_LABEL[o].tint)}>
                    {OUTCOME_LABEL[o].emoji} <strong>{OUTCOME_LABEL[o].label}: {s.counts[o]}</strong> <span className="opacity-90">· {OUTCOME_LABEL[o].meaning}</span>
                  </li>
                ))}
              </ul>
            </div>
            {tip ? <Alert tone="info" title="What this suggests">{tip}</Alert> : <p className="text-sm text-muted">Patterns show after {PREDICT_MIN} predictions ({s.total} so far).</p>}
            <details>
              <summary className="cursor-pointer text-sm font-medium text-ink">Your recent predictions</summary>
              <ul className="mt-2 space-y-1.5 text-sm">
                {entries.slice(0, 15).map((e) => {
                  const d = readPredict(e)
                  if (!d) return null
                  const o = OUTCOME_LABEL[outcome(d)]
                  return (
                    <li key={e.id} className="flex flex-wrap gap-x-2 border-b border-line pb-1.5">
                      <span className={cn('rounded px-1.5', o.tint)}>{o.emoji} {o.label}</span>
                      <span className="text-ink">“{d.prediction || '(no prediction)'}”</span>
                      <span className="text-muted">{new Date(e.created_at).toLocaleDateString()}</span>
                    </li>
                  )
                })}
              </ul>
            </details>
          </>
        )}
      </CardBody>
    </Card>
  )
}

function TrapsCard({ entries }: { entries: TrainingEntry[] }) {
  const counts = trapCounts(entries)
  const total = counts.reduce((n, c) => n + c.count, 0)
  const drill = detectiveStats(entries)
  const top = counts[0]
  const max = top?.count ?? 0
  return (
    <Card>
      <CardHeader title="🕵️ Distractor Detective" icon={<Search className="size-4" />} description="After a miss in tutor mode, tap “What trap got you?”. In the drill, you explain why every wrong choice is wrong." />
      <CardBody className="space-y-4 pt-0">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/training/detective" className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-ink hover:opacity-90">Start the drill</Link>
          <span className="text-sm text-muted">{drill.drills ? `${drill.drills} drill${drill.drills === 1 ? '' : 's'} done${drill.matchedPct === null ? '' : ` · your reasons matched the explanation ${drill.matchedPct}% of the time`}` : 'No drills yet.'}</span>
        </div>
        {!total ? (
          <p className="text-sm text-muted">No traps logged yet. They show here after you name the trap behind a few misses.</p>
        ) : (
          <>
            <p className="text-sm font-medium text-ink">Traps that caught you ({total} logged)</p>
            <ul className="space-y-1.5">
              {counts.map((c) => {
                const t = trapInfo(c.trap)
                return (
                  <li key={c.trap} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-2 text-sm">
                    <span className="truncate text-ink">{t.emoji} {t.label}</span>
                    <span className="h-3 rounded-full bg-surface-2"><span className={cn('block h-3 rounded-full', t.bar)} style={{ width: `${(100 * c.count) / max}%` }} /></span>
                    <span className="tabular-nums text-muted">{c.count}{c.recent !== c.count ? ` (${c.recent} in 30 d)` : ''}</span>
                  </li>
                )
              })}
            </ul>
            {top && top.count >= TRAP_MIN ? (
              <Alert tone="info" title={`Your most common trap: ${trapInfo(top.trap).label}`}>
                {trapInfo(top.trap).looks} {trapInfo(top.trap).defense} Then run the drill: naming this trap on purpose is how you start spotting it.
              </Alert>
            ) : <p className="text-sm text-muted">A pattern shows once one trap has caught you {TRAP_MIN} times.</p>}
          </>
        )}
      </CardBody>
    </Card>
  )
}

function BlindCard({ entries }: { entries: TrainingEntry[] }) {
  const list = entries.map(readBlind).filter((d): d is BlindData => d !== null)
  const s = summarizeBlind(list)
  const tip = blindTakeaway(s)
  const order: BlindOutcome[] = ['kept_right', 'fixed', 'broke', 'still_wrong']
  return (
    <Card>
      <CardHeader title="🙈 Blind Review" icon={<EyeOff className="size-4" />} description="After a timed practice set, before the answer key, pick questions and answer them again with no clock. This shows which misses were time pressure and which were real gaps." />
      <CardBody className="space-y-4 pt-0">
        {!s.total ? (
          <EmptyState title="No blind reviews yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>Take a practice set as a timed test; when it ends you can blind-review before seeing answers.</EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Questions reviewed" value={s.total} />
              <Stat label="Right under time" value={s.timedRight === null ? null : `${s.timedRight}%`} sub={s.avgTimedSeconds === null ? undefined : `${s.avgTimedSeconds}s each`} />
              <Stat label="Right without the clock" value={s.untimedRight === null ? null : `${s.untimedRight}%`} sub={s.avgReviewSeconds === null ? undefined : `${s.avgReviewSeconds}s more each`} />
              <Stat label="Sure & right on review" value={s.confidentRevisedRight === null ? null : `${s.confidentRevisedRight}%`} emptyHint="No confident reviews" />
            </div>
            <div className="flex h-4 overflow-hidden rounded-full" aria-hidden>
              {order.map((o) => s.counts[o] > 0 && <div key={o} className={BLIND_LABEL[o].bar} style={{ width: `${(100 * s.counts[o]) / s.total}%` }} />)}
            </div>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {order.map((o) => (
                <li key={o} className={cn('rounded-lg px-3 py-1.5 text-sm', BLIND_LABEL[o].tint)}>
                  {BLIND_LABEL[o].emoji} <strong>{BLIND_LABEL[o].label}: {s.counts[o]}</strong> <span className="opacity-90">· {BLIND_LABEL[o].meaning}</span>
                </li>
              ))}
            </ul>
            {tip ? <Alert tone="info" title="What this suggests">{tip}</Alert> : <p className="text-sm text-muted">Patterns show after {BLIND_MIN} reviewed questions ({s.total} so far).</p>}
            <details>
              <summary className="cursor-pointer text-sm font-medium text-ink">Recent blind reviews</summary>
              <ul className="mt-2 space-y-1.5 text-sm">
                {list.slice(0, 15).map((d, i) => {
                  const o = BLIND_LABEL[blindOutcome(d)]
                  return (
                    <li key={i} className="border-b border-line pb-1.5">
                      <span className={cn('mr-2 rounded px-1.5', o.tint)}>{o.emoji} {o.label}</span>
                      <span className="text-muted">{d.setTitle}</span>
                      {d.reasoning && <p className="text-ink">“{d.reasoning}”</p>}
                    </li>
                  )
                })}
              </ul>
            </details>
          </>
        )}
      </CardBody>
    </Card>
  )
}

function ReverseCardSummary({ entries }: { entries: TrainingEntry[] }) {
  const grades = lastGrades(entries)
  const counts: Record<ReverseGrade, number> = { nailed: 0, partly: 0, missed: 0 }
  for (const g of grades.values()) counts[g.grade]++
  const builtinSeen = REVERSE_CARDS.filter((c) => grades.has(c.id)).length
  return (
    <Card>
      <CardHeader title="🔁 Reverse Flashcards" icon={<RotateCcw className="size-4" />} description="You get the answer (e.g. “Km up, Vmax unchanged”) and build the question: the mechanism and why. Built-in MCAT mechanisms, or your own flashcards back to front." />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/training/reverse" className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-ink hover:opacity-90">Play reverse cards</Link>
          <span className="text-sm text-muted">{grades.size ? `${builtinSeen} of ${REVERSE_CARDS.length} built-in cards tried · ${grades.size} cards in all` : 'No cards played yet.'}</span>
        </div>
        {grades.size > 0 && (
          <ul className="flex flex-wrap gap-1.5 text-sm">
            {(Object.keys(counts) as ReverseGrade[]).map((g) => <li key={g} className={cn('rounded-full px-3 py-1', GRADE_LABEL[g].tint)}>{GRADE_LABEL[g].label} last time: {counts[g]}</li>)}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function VariationsCard() {
  const q = useRepoQuery('training:variations', async (r) => {
    const [sets, answered] = await Promise.all([r.listPracticeSets(), r.listAnsweredPracticeQuestions()])
    const misses = answered.filter((x) => x.is_correct === false).sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? '')).slice(0, 5)
    return { sets: sets.filter(isMutationSet), misses }
  })
  return (
    <Card>
      <CardHeader title="🧬 Question Mutation Engine" icon={<Dna className="size-4" />} description="When you struggle with a concept, the AI writes original variations that test the same principle: new numbers, contexts, data tables, reverse reasoning, cross-subject, experiment passages or one step harder. They are labelled AI-generated and saved as practice sets." />
      <CardBody className="space-y-4 pt-0">
        {q.loading && !q.data ? <Spinner /> : q.error ? <Alert tone="error">{q.error.message}</Alert> : (
          <>
            {q.data!.sets.length > 0 && (
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Your variation sets</p>
                <ul className="space-y-1 text-sm">
                  {q.data!.sets.slice(0, 10).map((x) => (
                    <li key={x.id}><Link to={`/practice/${x.id}`} className="text-primary hover:underline">{x.title}</Link> <span className="text-muted">· {x.status === 'done' ? 'done' : 'to do'}</span></li>
                  ))}
                </ul>
              </div>
            )}
            {q.data!.misses.length ? (
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Recent misses</p>
                <ul className="space-y-2">
                  {q.data!.misses.map((m) => (
                    <li key={m.id} className="space-y-2 rounded-lg border border-line p-3 text-sm">
                      <p className="line-clamp-2 text-ink"><MathText text={m.stem} /></p>
                      <MutatePanel question={m} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : <p className="text-sm text-muted">No missed practice questions yet. After a miss in tutor mode, tap 🧬 Make variations.</p>}
          </>
        )}
      </CardBody>
    </Card>
  )
}
