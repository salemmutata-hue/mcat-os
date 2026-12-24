import { ArrowRight, Check, ListChecks, Sun } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Card, CardBody } from '@/components/ui'
import type { StudyTask } from '@/data/types'
import { nextOpen } from '@/features/day/day'
import { useDay } from '@/features/day/load'
import { goToStep, useDayState } from '@/features/day/store'
import { loopFor } from '@/features/loop/loop'
import { useLoopInput } from '@/features/loop/TodaysLoop'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { todaysTasks } from './stats'

/**
 * The top of Home: "Start my day" walks you through one routine (lesson,
 * explain it back, cards, questions, a CARS passage), one step at a time.
 * Every tick is from your records. Today's planner tasks are linked below it.
 */
export function DoThisNext({ tasks, today }: { tasks: StudyTask[]; today: string }) {
  const navigate = useNavigate()
  const q = useDay()
  const { current, skipped } = useDayState()
  const plan = todaysTasks(tasks, today)
  const open = plan.forToday.length - plan.done

  if (!q.data) {
    return (
      <Card>
        <CardBody>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Do this next</p>
          <p className="mt-1 text-sm text-muted">{q.error ? `Couldn't work out your next step: ${q.error.message}` : 'Working out your next step…'}</p>
        </CardBody>
      </Card>
    )
  }

  const { steps, looking } = q.data
  const next = nextOpen(steps, skipped)
  const begun = current != null || skipped.length > 0 || steps.some((s) => s.done && s.id !== 'cards')
  const t = tint((next?.tint ?? 5) - 1)
  const go = (step: (typeof steps)[number]) => {
    goToStep(step.id)
    navigate(step.to)
  }

  return (
    <Card className={cn('overflow-hidden border-2', t.border)}>
      <div className={cn('flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5', t.soft)}>
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-surface text-4xl shadow-sm sm:size-20 sm:text-5xl" aria-hidden>{next ? next.emoji : '🎉'}</span>
        <div className="min-w-0 flex-1">
          <p className={cn('text-xs font-bold uppercase tracking-wider', t.ink)}>Do this next{next ? ` · step ${next.n} of ${steps.length}` : ''}</p>
          {next ? (
            <>
              <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">{next.label} <span className="text-base font-normal text-muted">({next.status})</span></h2>
              <p className="mt-1 text-sm text-muted">{next.why}</p>
              {next.other && <Link to={next.other.to} onClick={() => goToStep(next.id)} className="mt-1 inline-block text-sm font-medium text-primary underline underline-offset-2">{next.other.label}</Link>}
            </>
          ) : (
            <DayDone skipped={steps.filter((s) => !s.done).length} />
          )}
        </div>
        {next && (
          <button type="button" onClick={() => go(next)} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-primary-ink shadow-sm hover:opacity-90">
            {begun ? <>Keep going <ArrowRight className="size-5" aria-hidden /></> : <><Sun className="size-5" aria-hidden /> Start my day</>}
          </button>
        )}
      </div>
      {looking && <Alert tone="info" className="m-3 mb-0">“Just looking around” is on in Learn, so lessons won’t count here. <Link to="/learn" className="font-medium underline">Turn it off in Learn</Link></Alert>}
      <CardBody className="flex flex-wrap items-center gap-2 py-3">
        <ol className="contents" aria-label="Today’s routine">
          {steps.map((s) => {
            const skip = !s.done && skipped.includes(s.id)
            return (
              <li key={s.id}>
                <button
                  type="button" onClick={() => go(s)} aria-current={s.id === next?.id ? 'step' : undefined}
                  aria-label={`${s.label}: ${s.done ? 'done' : skip ? 'skipped' : s.status}`}
                  className={cn('inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 py-1 text-xs', s.done || skip ? 'bg-surface-2 text-muted hover:text-ink' : cn(tint(s.tint - 1).soft, 'font-medium text-ink hover:opacity-80'))}
                >
                  {s.done ? <Check className="size-3" aria-hidden /> : <span aria-hidden>{s.emoji}</span>} {s.label}
                  {!s.done && <span className="text-muted">· {skip ? 'skipped' : s.status}</span>}
                </button>
              </li>
            )
          })}
        </ol>
        <Link to="/planner" className="ml-auto inline-flex min-h-8 items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:text-ink">
          <ListChecks className="size-3.5" aria-hidden />
          {plan.forToday.length ? `${open} of ${plan.forToday.length} planner task${plan.forToday.length === 1 ? '' : 's'} left` : 'No planner tasks today'}
        </Link>
      </CardBody>
    </Card>
  )
}

/** After the last step: what is left of Today's Loop, as extras. */
function DayDone({ skipped }: { skipped: number }) {
  const { input } = useLoopInput()
  const extras = input ? loopFor(input).filter((s) => (s.id === 'fix' || s.id === 'reflect') && !s.done) : []
  return (
    <>
      <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">That’s your routine for today</h2>
      <p className="mt-1 text-sm text-muted">
        {skipped ? `You skipped ${skipped === 1 ? 'one step' : `${skipped} steps`}. Tap a step below if you want to go back to it.` : 'Every step is done. Anything more today is a bonus.'}
      </p>
      {extras.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
          Good to finish with:
          {extras.map((s) => <Link key={s.id} to={s.to} className="font-medium text-primary underline underline-offset-2">{s.emoji} {s.action}</Link>)}
        </p>
      )}
    </>
  )
}
