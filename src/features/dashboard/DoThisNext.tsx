import { ArrowRight, Check, ListChecks } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/components/ui'
import type { StudyTask } from '@/data/types'
import { loopFor, nextStep } from '@/features/loop/loop'
import { useLoopInput } from '@/features/loop/TodaysLoop'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { todaysTasks } from './stats'

/**
 * The top of Home: one thing to do now, picked by Today's Loop (which reads
 * your due cards, Study Next, today's answers, misses and check-in), then the
 * steps after it and today's open planner tasks. Every count is from your records.
 */
export function DoThisNext({ tasks, today }: { tasks: StudyTask[]; today: string }) {
  const { input, error } = useLoopInput()
  const steps = input ? loopFor(input) : null
  const next = steps ? nextStep(steps) : null
  const later = steps?.filter((s) => !s.done && s.id !== next?.id) ?? []
  const plan = todaysTasks(tasks, today)
  const open = plan.forToday.length - plan.done

  if (!steps) {
    return (
      <Card>
        <CardBody>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Do this next</p>
          <p className="mt-1 text-sm text-muted">{error ? `Couldn't work out your next step: ${error.message}` : 'Working out your next step…'}</p>
        </CardBody>
      </Card>
    )
  }

  const t = tint((next?.tint ?? 5) - 1)
  return (
    <Card className={cn('overflow-hidden border-2', t.border)}>
      <div className={cn('flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5', t.soft)}>
        <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-surface text-4xl shadow-sm sm:size-20 sm:text-5xl" aria-hidden>{next ? next.emoji : '🎉'}</span>
        <div className="min-w-0 flex-1">
          <p className={cn('text-xs font-bold uppercase tracking-wider', t.ink)}>Do this next{next ? ` · step ${next.n} of 5` : ''}</p>
          {next ? (
            <>
              <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">{next.label}: {next.action.toLowerCase()} <span className="text-base font-normal text-muted">({next.status})</span></h2>
              <p className="mt-1 text-sm text-muted">{next.why}</p>
            </>
          ) : (
            <>
              <h2 className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">Today’s loop is closed</h2>
              <p className="mt-1 text-sm text-muted">Cards, learning, practice, every miss fixed and a check-in. Anything more today is a bonus: try a pinned page below.</p>
            </>
          )}
        </div>
        {next && (
          <Link to={next.to} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-primary-ink shadow-sm hover:opacity-90">
            {next.action} <ArrowRight className="size-5" aria-hidden />
          </Link>
        )}
      </div>
      <CardBody className="flex flex-wrap items-center gap-2 py-3">
        <span className="mr-1 text-xs font-semibold text-muted">{later.length ? 'Then' : next ? 'Last step today' : 'Done today'}</span>
        {steps.filter((s) => s.done).map((s) => (
          <Link key={s.id} to={s.to} className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted line-through decoration-muted/50 hover:text-ink" aria-label={`${s.label}: done`}>
            <Check className="size-3" aria-hidden /> {s.label}
          </Link>
        ))}
        {later.map((s) => {
          const c = tint(s.tint - 1)
          return (
            <Link key={s.id} to={s.to} className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink hover:opacity-80', c.soft)}>
              <span aria-hidden>{s.emoji}</span> {s.label} <span className="text-muted">· {s.status}</span>
            </Link>
          )
        })}
        <Link to="/planner" className="ml-auto inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:text-ink">
          <ListChecks className="size-3.5" aria-hidden />
          {plan.forToday.length ? `${open} of ${plan.forToday.length} planner task${plan.forToday.length === 1 ? '' : 's'} left` : 'No planner tasks today'}
        </Link>
      </CardBody>
    </Card>
  )
}
