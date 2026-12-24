import { ArrowRight, Check, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { useBrainFocus } from '@/features/brain/useBrainFocus'
import { studyNext } from '@/features/content-map/contentMap'
import { dueReviews } from '@/features/flashcards/decks'
import { confetti } from '@/features/fun/confetti'
import { firstTime } from '@/features/fun/fun'
import { tint } from '@/features/notebooks/tints'
import { cleanRecall, dueFacts } from '@/features/quick-recall/recall'
import { cn } from '@/lib/cn'
import { addDays, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { loopFor, loopHistory, loopStreak, nextStep, type LoopInput, type LoopStep } from './loop'

/** Loads everything the loop counts (the last 60 days). */
export function useLoopInput(): { input: LoopInput | null; error: Error | null } {
  const today = todayKey()
  const q = useRepoQuery('todays-loop', async (r) => {
    const since = addDays(parseDateKey(today), -60)
    const [cards, reviews, attempts, mistakes, sessions, topics, reflections, profile] = await Promise.all([
      r.listFlashcards().catch(() => []),
      r.listFlashcardReviews(since.toISOString()).catch(() => []),
      r.listAttempts(),
      r.listMistakes(),
      r.listSessions({ since: since.toISOString() }),
      r.listTopics(),
      // Before migration 002200 there is no check-in table.
      r.listReflections(toDateKey(since)).catch(() => []),
      r.getProfile(),
    ])
    return { cards, reviews, attempts, mistakes, sessions, topics, reflections, recall: cleanRecall(profile?.preferences?.quickRecall) }
  })
  const brain = useBrainFocus()
  if (!q.data || brain.focus == null) return { input: null, error: q.error }
  const d = q.data
  const focus = brain.focus
  const next = studyNext({ topics: d.topics, attempts: d.attempts, mistakes: d.mistakes, today, free: null, focus })[0]
  return {
    error: q.error,
    input: { today, dueCards: dueReviews(d.cards).length, dueFacts: dueFacts(d.recall).length, factDays: d.recall.days, reviews: d.reviews, attempts: d.attempts, mistakes: d.mistakes, sessions: d.sessions, topics: d.topics, reflections: d.reflections, nextCode: next?.code ?? null, nextReason: next?.kind === 'brain' ? next.reason : null, focus: focus.slice(0, 3).map((f) => f.short) },
  }
}

const R = 26
const C = 2 * Math.PI * R

/** One round node: a ring that fills with progress, the emoji inside, a tick when done. */
function Node({ step, current }: { step: LoopStep; current: boolean }) {
  const t = tint(step.tint - 1)
  return (
    <Link to={step.to} className="group flex flex-col items-center gap-1 text-center" aria-label={`Step ${step.n}: ${step.label}, ${step.status}${step.done ? ', done' : ''}`}>
      <span className={cn('relative grid size-16 place-items-center rounded-full transition-transform group-hover:scale-105 sm:size-20', step.done ? t.soft : 'bg-surface', current && 'ring-4 ring-accent/40 motion-safe:animate-pulse')}>
        <svg viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90" aria-hidden>
          <circle cx="32" cy="32" r={R} fill="none" strokeWidth="6" className="stroke-line" />
          <circle cx="32" cy="32" r={R} fill="none" strokeWidth="6" strokeLinecap="round" className={cn(t.stroke, 'transition-[stroke-dashoffset] duration-700')} strokeDasharray={C} strokeDashoffset={C * (1 - step.progress)} />
        </svg>
        <span className="text-2xl sm:text-3xl" aria-hidden>{step.emoji}</span>
        {step.done && (
          <span className={cn('absolute -right-0.5 -top-0.5 grid size-6 place-items-center rounded-full text-surface', t.bg)} aria-hidden>
            <Check className="size-4" strokeWidth={3} />
          </span>
        )}
      </span>
      <span className={cn('text-xs font-semibold sm:text-sm', current ? 'text-ink' : 'text-muted')}>{step.label}</span>
      <span className="text-[11px] leading-tight text-muted sm:text-xs">{step.status}</span>
    </Link>
  )
}

/** Last 7 days as small stacks: one block per step done. */
function History({ input }: { input: LoopInput }) {
  const days = loopHistory(input, 7)
  return (
    <div className="flex items-end gap-1.5" aria-label="Steps done on each of the last 7 days">
      {days.map((d) => (
        <div key={d.day} className="flex flex-col items-center gap-0.5" title={`${d.day}: ${d.done} of 5 steps`}>
          <div className="flex flex-col-reverse gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={cn('block h-1.5 w-4 rounded-sm', i < d.done ? (d.done === 5 ? 'bg-accent' : 'bg-primary/70') : 'bg-line')} />
            ))}
          </div>
          <span className="text-[10px] text-muted">{parseDateKey(d.day).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
        </div>
      ))}
    </div>
  )
}

/** Today's Loop: warm up → learn → practise → fix → reflect, filled from what you actually did today. */
export function TodaysLoop() {
  const { input, error } = useLoopInput()
  const steps = input ? loopFor(input) : null
  const next = steps ? nextStep(steps) : null
  const closed = steps != null && next == null
  const streak = input ? loopStreak(input) : 0

  useEffect(() => {
    if (closed && input && firstTime(`loop:${input.today}`)) confetti()
  }, [closed, input])

  const header = (
    <CardHeader
      title="Today’s loop"
      icon={<RefreshCcw className="size-4" />}
      description="Five steps that connect the whole app. Each fills from what you actually did today."
      action={streak > 0 ? <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">🔥 {streak}-day loop streak</span> : undefined}
    />
  )
  if (!input || !steps) {
    return (
      <Card>
        {header}
        <CardBody className="pt-0"><p className="text-sm text-muted">{error ? `Couldn't load your loop: ${error.message}` : 'Loading…'}</p></CardBody>
      </Card>
    )
  }
  const doneCount = steps.filter((s) => s.done).length
  return (
    <Card className="overflow-hidden">
      {header}
      <CardBody className="space-y-4 pt-0">
        <div className="relative">
          <div className="absolute left-[10%] right-[10%] top-8 h-1 rounded-full bg-line sm:top-10" aria-hidden>
            <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${(Math.max(0, doneCount - 1) / 4) * 100}%` }} />
          </div>
          <ol className="relative grid grid-cols-5 gap-1">
            {steps.map((s) => (
              <li key={s.id}><Node step={s} current={next?.id === s.id} /></li>
            ))}
          </ol>
        </div>

        {next ? (
          <div className={cn('flex flex-col gap-3 rounded-xl border-l-4 p-3 sm:flex-row sm:items-center', tint(next.tint - 1).soft, tint(next.tint - 1).border)}>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">Step {next.n} of 5 · {next.label} <span className="font-normal text-muted">({next.status})</span></p>
              <p className="text-sm text-muted">{next.why}</p>
            </div>
            <Link to={next.to} className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">
              {next.action} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <div className="rounded-xl bg-accent-soft p-3 text-sm text-ink">
            <p className="font-semibold">🎉 Loop closed for today.</p>
            <p className="text-muted">Cards, learning, practice, every miss fixed and a check-in. Tomorrow’s warm-up and redos come from today’s work.</p>
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-3">
          <History input={input} />
          <p className="max-w-sm text-xs text-muted">Goals: up to 20 due cards, 25 learning minutes or one Content Map topic, 20 questions, a cause for every miss, and a check-in. Past days count any card review.</p>
        </div>
      </CardBody>
    </Card>
  )
}
