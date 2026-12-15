import { CalendarPlus, Check, LifeBuoy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { pctOf } from '@/lib/stats'
import { MathText } from '@/features/notebooks/MathText'
import { redoQuestions, reviewItems } from '@/features/review/review'
import { trapCounts, trapInfo, TRAP_MIN } from '@/features/training/distractors'
import {
  answerChanges, areaLabel, causeRows, CAUSES, confirmedMisses, GROUPS, groupRows, guessing, overview, recommendations, RECUR_MIN, repeatSpots,
  sessionQuestions, timingLosses, type ChangeSummary, type GuessSummary, type Recommendation, type RecoveryInput, type SessionPick, type TimingSummary,
} from './recovery'

async function load(r: Repository): Promise<Omit<RecoveryInput, 'now'>> {
  const [attempts, mistakes, debrief, training, answered] = await Promise.all([
    r.listAttempts(),
    r.listMistakes(),
    r.listDebriefItems(),
    r.listTraining(),
    r.listAnsweredPracticeQuestions(),
  ])
  return { attempts, mistakes, debrief, training, answered }
}

/** Where questions slip away, from causes you confirmed, and training built from it. */
export function RecoveryPage() {
  const q = useRepoQuery('recovery', load)
  return (
    <>
      <PageHeader
        title="Point Recovery Center"
        description="Where you lose chances to answer questions right, worked out from the causes you confirmed (Mistake Notebook, full-length debriefs, traps you named) and what the app recorded exactly (answer changes, confidence, blind review)."
      />
      {q.loading && !q.data ? <Spinner label="Gathering your misses" /> : q.error ? <Alert tone="error">{q.error.message}</Alert> : <Recovery input={q.data!} />}
    </>
  )
}

function Recovery({ input }: { input: RecoveryInput }) {
  const today = todayKey()
  const misses = confirmedMisses(input)
  const rows = causeRows(misses)
  const groups = groupRows(rows)
  const ov = overview(misses, input)
  const traps = trapCounts(input.training)
  const changes = answerChanges(input)
  const timing = timingLosses(misses, input)
  const guess = guessing(input)
  const recs = recommendations(rows, traps, changes, guess, today)
  const picks = sessionQuestions(input, rows)
  const missedAgain = reviewItems(input.answered).filter((i) => i.misses >= 2).length

  if (!input.attempts.length && !input.debrief.length && !input.training.length) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<LifeBuoy className="size-6" />} title="Nothing to analyse yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
            Answer some practice questions or log a full-length debrief. Then tag why you missed them (Mistake Notebook, “What trap got you?”) and this page shows where your questions slip away.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Alert tone="info" title="Questions, not points">
        Everything here counts questions. A scaled score depends on the whole test form and its curve, so recovering a missed question does not add a set number of points, and none is promised.
      </Alert>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="❌ Questions missed" value={ov.missed} sub="Practice, tests, exams, debriefs" />
        <Stat label="🏷️ Cause confirmed" value={ov.confirmed} sub="By you, not guessed by the app" />
        <Stat label="🛟 Potentially avoidable" value={ov.confirmed ? ov.avoidable : null} sub={ov.confirmed ? `${pctOf(ov.avoidable / ov.confirmed)} of confirmed misses` : undefined} emptyHint="Confirm some causes first" />
        <Stat label="❔ Still need a cause" value={ov.unconfirmed} sub={<Link to="/exam-review" className="text-primary hover:underline">Tag them in Exam Review</Link>} />
      </div>

      <CausesCard rows={rows} groups={groups} />
      <RecurringCard rows={rows} misses={misses} missedAgain={missedAgain} />
      <div className="grid gap-4 lg:grid-cols-2">
        <TrapsCard traps={traps} />
        <TimingCard t={timing} />
        <ChangesCard c={changes} />
        <GuessCard g={guess} />
      </div>
      <ExercisesCard recs={recs} />
      <SessionCard picks={picks} recs={recs} />
    </div>
  )
}

function CausesCard({ rows, groups }: { rows: ReturnType<typeof causeRows>; groups: ReturnType<typeof groupRows> }) {
  const total = groups.reduce((n, g) => n + g.total, 0)
  const max = rows[0]?.total ?? 0
  return (
    <Card>
      <CardHeader title="🧭 Questions missed by cause" description="Each miss counted once per cause you gave it: Mistake Notebook types and full-length debrief sorting. 🛟 marks causes where you had the knowledge and something else cost the question." />
      <CardBody className="space-y-4 pt-0">
        {!total ? (
          <EmptyState title="No causes confirmed yet" action={<Link to="/mistakes" className="text-primary hover:underline">Open the Mistake Notebook</Link>}>
            Give a mistake type to your misses in the Mistake Notebook or Exam Review, or sort a full-length in its debrief.
          </EmptyState>
        ) : (
          <>
            <div className="flex h-5 overflow-hidden rounded-full" role="img" aria-label={groups.map((g) => `${GROUPS[g.group].label} ${g.total}`).join(', ')}>
              {groups.map((g) => <div key={g.group} className={GROUPS[g.group].bar} style={{ width: `${(100 * g.total) / total}%` }} />)}
            </div>
            <ul className="flex flex-wrap gap-1.5 text-sm">
              {groups.map((g) => <li key={g.group} className={cn('rounded-full px-3 py-1', GROUPS[g.group].tint)}>{GROUPS[g.group].emoji} {GROUPS[g.group].label}: <strong>{g.total}</strong></li>)}
            </ul>
            <ul className="space-y-2">
              {rows.map((r) => {
                const c = CAUSES[r.cause]
                return (
                  <li key={r.cause} className="grid grid-cols-[minmax(0,8.5rem)_1fr_auto] items-center gap-2 text-sm sm:grid-cols-[minmax(0,12rem)_1fr_auto]">
                    <span className="truncate text-ink" title={c.label}>{c.avoidable && <span aria-label="potentially avoidable">🛟 </span>}{c.label}</span>
                    <span className="h-3 rounded-full bg-surface-2"><span className={cn('block h-3 rounded-full', GROUPS[c.group].bar)} style={{ width: `${(100 * r.total) / max}%` }} /></span>
                    <span className="tabular-nums text-muted">{r.total}<span className="hidden text-xs sm:inline"> · {r.last30} in 30 d{r.fromDebrief ? ` · ${r.fromDebrief} FL` : ''}</span></span>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardBody>
    </Card>
  )
}

function RecurringCard({ rows, misses, missedAgain }: { rows: ReturnType<typeof causeRows>; misses: ReturnType<typeof confirmedMisses>; missedAgain: number }) {
  const recurring = rows.filter((r) => r.total >= RECUR_MIN)
  const spots = repeatSpots(misses).slice(0, 6)
  return (
    <Card>
      <CardHeader title="🔂 Recurring errors" description={`A cause counts as recurring at ${RECUR_MIN} confirmed misses. The 30-day counts let you see if it is still happening; they are counts, not a forecast.`} />
      <CardBody className="space-y-3 pt-0 text-sm">
        {recurring.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {recurring.map((r) => (
              <li key={r.cause} className={cn('rounded-xl p-3', GROUPS[CAUSES[r.cause].group].tint)}>
                <p className="font-semibold">{GROUPS[CAUSES[r.cause].group].emoji} {CAUSES[r.cause].label}: {r.total}</p>
                <p className="text-xs opacity-90">{r.last30} in the last 30 days · {r.prev30} in the 30 days before</p>
              </li>
            ))}
          </ul>
        ) : <p className="text-muted">No cause has reached {RECUR_MIN} confirmed misses yet.</p>}
        {spots.length > 0 && (
          <div>
            <p className="mb-1 font-medium text-ink">Same cause, same area</p>
            <ul className="space-y-1">
              {spots.map((s) => (
                <li key={`${s.cause}|${s.code}`} className="flex flex-wrap gap-x-2">
                  <Badge tone="danger">{s.count}×</Badge>
                  <span className="text-ink">{CAUSES[s.cause].label}</span>
                  <Link to={`/content-map/${s.code}`} className="text-primary hover:underline">{areaLabel(s.code)}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-muted">🔁 Questions you have missed more than once: <strong className="text-ink">{missedAgain}</strong>{missedAgain > 0 && <> · <Link to="/exam-review" className="text-primary hover:underline">redo them in Exam Review</Link></>}</p>
      </CardBody>
    </Card>
  )
}

function TrapsCard({ traps }: { traps: ReturnType<typeof trapCounts> }) {
  const max = traps[0]?.count ?? 0
  return (
    <Card>
      <CardHeader title="🪤 Most common distractor types" description="The traps you named after a miss (“What trap got you?”)." />
      <CardBody className="space-y-2 pt-0 text-sm">
        {!traps.length ? <p className="text-muted">No traps named yet. After a miss, open “What trap got you?” and tap one.</p> : (
          <>
            <ul className="space-y-1.5">
              {traps.slice(0, 6).map((c) => {
                const t = trapInfo(c.trap)
                return (
                  <li key={c.trap} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-2">
                    <span className="truncate text-ink">{t.emoji} {t.label}</span>
                    <span className="h-3 rounded-full bg-surface-2"><span className={cn('block h-3 rounded-full', t.bar)} style={{ width: `${(100 * c.count) / max}%` }} /></span>
                    <span className="tabular-nums text-muted">{c.count}</span>
                  </li>
                )
              })}
            </ul>
            {traps[0].count < TRAP_MIN && <p className="text-xs text-muted">A pattern shows once one trap has caught you {TRAP_MIN} times.</p>}
          </>
        )}
      </CardBody>
    </Card>
  )
}

function TimingCard({ t }: { t: TimingSummary }) {
  return (
    <Card>
      <CardHeader title="⏱️ Questions lost to timing" description="Only misses you tagged as timing, plus timed misses you got right with no clock on Blind Review." />
      <CardBody className="space-y-2 pt-0 text-sm">
        <p className="font-serif text-3xl font-semibold text-ink tabular-nums">{t.total}</p>
        <ul className="space-y-1 text-ink">
          <li>🏷️ Tagged “Timing pressure”: <strong>{t.tagged}</strong></li>
          <li>📋 Full-length debrief, timing or rushed: <strong>{t.debrief}</strong></li>
          <li>🙈 Fixed on Blind Review without the clock: <strong>{t.blindFixed}</strong></li>
        </ul>
        <p className="text-xs text-muted">A question can be in more than one line if you logged it in more than one place.</p>
      </CardBody>
    </Card>
  )
}

function ChangesCard({ c }: { c: ChangeSummary }) {
  const any = Object.values(c).some((v) => v > 0)
  return (
    <Card>
      <CardHeader title="🔄 Answer changes" description="Recorded exactly in timed tests and exams from now on (your first and final choice). Other sources are listed separately." />
      <CardBody className="space-y-3 pt-0 text-sm">
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-danger-soft p-3 text-danger"><p className="text-xs font-medium">Right → wrong</p><p className="font-serif text-3xl font-semibold tabular-nums">{c.rightToWrong}</p></div>
          <div className="rounded-xl bg-primary-soft p-3 text-primary"><p className="text-xs font-medium">Wrong → right</p><p className="font-serif text-3xl font-semibold tabular-nums">{c.wrongToRight}</p></div>
        </div>
        {!any ? <p className="text-muted">No answer changes recorded yet. Take a practice set as a timed test and they show here.</p> : (
          <ul className="space-y-1 text-ink">
            {c.wrongToWrong > 0 && <li>↔️ Wrong → a different wrong (timed): <strong>{c.wrongToWrong}</strong></li>}
            {c.manualEndedRight + c.manualEndedWrong > 0 && <li>✍️ Logged by hand as changed: <strong>{c.manualEndedRight}</strong> ended right, <strong>{c.manualEndedWrong}</strong> ended wrong <span className="text-muted">(the first pick isn't stored, so those can't be split)</span></li>}
            {c.blindBroke + c.blindFixed > 0 && <li>🙈 Blind Review: <strong>{c.blindBroke}</strong> right → wrong, <strong>{c.blindFixed}</strong> wrong → right</li>}
            {c.predictMisled > 0 && <li>🔮 Right prediction, then switched to a wrong choice: <strong>{c.predictMisled}</strong></li>}
            {c.debriefChanged > 0 && <li>📋 Full-length misses where you changed your answer: <strong>{c.debriefChanged}</strong></li>}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function GuessCard({ g }: { g: GuessSummary }) {
  return (
    <Card>
      <CardHeader title="🎲 Right by guessing" description="Right answers you rated as guesses. They count as right, but they are not known yet." />
      <CardBody className="space-y-2 pt-0 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Rated “Guessed”" value={g.guessedRight} sub="and right" />
          <Stat label="Unsure / between two" value={g.halfSureRight} sub="and right" />
        </div>
        {g.guesses.n > 0 && <p className="text-muted">Your guesses were right {g.guesses.k} of {g.guesses.n} times ({pctOf(g.guesses.rate)}; one of four choices at random is 25%).</p>}
        {g.logged > 0 && <p className="text-muted">Plus {g.logged} logged in the Mistake Notebook as “Correct by guessing”.</p>}
      </CardBody>
    </Card>
  )
}

function ExercisesCard({ recs }: { recs: Recommendation[] }) {
  return (
    <Card>
      <CardHeader title="🏋️ Recommended corrective exercises" description="One exercise for each of your most frequent causes, traps and habits, with the numbers behind it." />
      <CardBody className="space-y-3 pt-0">
        {!recs.length ? <p className="text-sm text-muted">Exercises show once a cause has 2+ confirmed misses, a trap has caught you {TRAP_MIN} times, or a habit (answer changes, guessing) repeats.</p> : recs.map((r) => <ExerciseRow key={r.key} rec={r} />)}
      </CardBody>
    </Card>
  )
}

function ExerciseRow({ rec }: { rec: Recommendation }) {
  const { repo, invalidate } = useData()
  const [state, setState] = useState<'idle' | 'busy' | 'added'>('idle')
  const [error, setError] = useState<string | null>(null)
  async function add() {
    setState('busy')
    setError(null)
    try {
      await repo.createTask(rec.task)
      setState('added')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the task.')
      setState('idle')
    }
  }
  return (
    <div className="rounded-xl border border-line p-3">
      <p className="font-semibold text-ink">{rec.exercise.title}</p>
      <p className="mt-0.5 text-sm tabular-nums text-ink">📊 {rec.evidence}</p>
      <p className="mt-0.5 text-sm text-muted">👉 {rec.exercise.how}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {state === 'added' ? <Badge tone="primary"><Check className="mr-1 size-3" /> Added to today's plan</Badge> : (
          <Button size="sm" onClick={() => void add()} loading={state === 'busy'}><CalendarPlus className="size-4" /> Add to today: {rec.exercise.minutes} min</Button>
        )}
        <Link to={rec.exercise.to} className="text-sm text-primary hover:underline">{rec.exercise.linkLabel}</Link>
      </div>
      {error && <Alert tone="error" className="mt-2">{error}</Alert>}
    </div>
  )
}

function SessionCard({ picks, recs }: { picks: SessionPick[]; recs: Recommendation[] }) {
  const { repo, invalidate } = useData()
  const [busy, setBusy] = useState(false)
  const [made, setMade] = useState<{ setId: string; tasks: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const plan = recs.slice(0, 3)

  async function build() {
    setBusy(true)
    setError(null)
    try {
      let setId = ''
      if (picks.length) {
        const questions = redoQuestions(picks.map((p) => p.item))
        const codes = [...new Set(questions.flatMap((q) => q.category_codes))].slice(0, 20)
        const set = await repo.createPracticeSet({ title: `🎯 Recovery set · ${todayKey()}`, category_codes: codes, origin: questions.every((q) => q.bank_question_id) ? 'files' : 'ai' }, questions)
        setId = set.id
      }
      for (const r of plan) await repo.createTask(r.task)
      setMade({ setId, tasks: plan.length })
      invalidate()
    } catch (e) {
      setError(`Couldn't build the session: ${e instanceof Error ? e.message : 'unknown error'}.`)
    } finally {
      setBusy(false)
    }
  }

  const nothing = !picks.length && !plan.length
  return (
    <Card className="border-tint-5 bg-tint-5-soft/40">
      <CardHeader title="🎯 Your personalized training session" description="Built from the findings above: a redo set of the questions behind your top causes, traps, changed answers and lucky guesses, plus today's top exercises." />
      <CardBody className="space-y-3 pt-0 text-sm">
        {nothing ? <p className="text-muted">Not enough confirmed findings to build a session yet.</p> : (
          <>
            {picks.length > 0 && (
              <details open={picks.length <= 5}>
                <summary className="cursor-pointer font-medium text-ink">{picks.length} question{picks.length === 1 ? '' : 's'} to redo</summary>
                <ul className="mt-2 space-y-1.5">
                  {picks.map((p) => (
                    <li key={p.item.latest.id} className="flex flex-wrap items-baseline gap-x-2 border-b border-line pb-1.5">
                      <Badge>{p.why}</Badge>
                      <span className="line-clamp-1 min-w-0 flex-1 text-ink"><MathText text={p.item.latest.stem} /></span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            {plan.length > 0 && (
              <div>
                <p className="font-medium text-ink">Exercises for today</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-ink">{plan.map((r) => <li key={r.key}>{r.exercise.title} <span className="text-muted">· {r.exercise.minutes} min</span></li>)}</ol>
              </div>
            )}
            {made ? (
              <Alert tone="success" title="Session ready">
                {made.tasks ? `${made.tasks} exercise${made.tasks === 1 ? '' : 's'} added to today's plan. ` : ''}
                {made.setId && <Link to={`/practice/${made.setId}`} className="font-medium text-primary hover:underline">Start the recovery set</Link>}
              </Alert>
            ) : (
              <Button onClick={() => void build()} loading={busy}>
                <LifeBuoy className="size-4" /> Build my session{picks.length ? ` (${picks.length} questions${plan.length ? ` + ${plan.length} exercises` : ''})` : ` (${plan.length} exercises)`}
              </Button>
            )}
            {error && <Alert tone="error">{error}</Alert>}
          </>
        )}
      </CardBody>
    </Card>
  )
}
