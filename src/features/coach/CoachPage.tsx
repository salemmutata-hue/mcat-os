import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { formatMinutes, todayKey } from '@/lib/dates'
import { examLine, weekPlanLine, type CoachStep } from './briefing'
import { CheckInCard, CheckInHistory } from './CheckIn'
import { useBriefing } from './useBriefing'
import { TestDayCard } from './TestDayCard'
import { RoutineCard } from './RoutineCard'
import { WeeklyDebrief } from './WeeklyDebrief'
import { WeeklySummary } from './WeeklySummary'
import { WeeklyReminderCard } from './WeeklyReminderCard'
import { YesterdayQuiz } from '@/features/review/YesterdayQuiz'
import { ReadinessCard } from '@/features/readiness/ReadinessCard'

/** The ordered steps, as coloured rows with a link each. */
export function FocusSteps({ steps }: { steps: CoachStep[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const t = tint(s.tint - 1)
        return (
          <li key={s.id} className={cn('flex flex-col gap-3 rounded-xl border-l-4 p-3 sm:flex-row sm:items-center', t.soft, t.border)}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface text-lg" aria-hidden>{s.emoji}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink"><span className="sr-only">Step {i + 1}: </span>{s.title}</p>
              <p className="text-xs text-muted">{s.why}</p>
            </div>
            <Link to={s.to} className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-surface px-3 py-1.5 text-sm font-medium text-primary hover:underline sm:self-center">
              {s.action} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

/** AI Study Coach: a daily briefing and next steps, from your real planner, cards, goals and answers. */
export function CoachPage() {
  const { loading, error, briefing: b, findings, reflections } = useBriefing()
  if (loading && !b) return <Spinner label="Getting your briefing" />
  if (error && !b) return <Alert tone="error" title="Couldn't load your briefing">{error.message}</Alert>
  if (!b) return null
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <>
      <PageHeader title="AI Study Coach" description="Your daily briefing: what to do today and why, worked out from your own planner, flashcards, goals and answers. No made-up numbers." />

      <div className="mb-4 overflow-hidden rounded-2xl border border-line bg-tint-1-soft p-5">
        <p className="text-sm text-muted">{dateLabel}</p>
        <p className="mt-1 font-serif text-2xl font-semibold text-ink">
          {examLine(b.daysToExam)}
        </p>
        {b.phase && (
          <p className="mt-2 text-sm text-ink"><span className="font-semibold">{b.phase.name}.</span> {b.phase.detail}</p>
        )}
        {b.weekPlan && (
          <p className="mt-2 text-sm text-ink">
            <span aria-hidden>🗓️</span> This week you’re reviewing: <span className="font-medium">{weekPlanLine(b.weekPlan)}</span>
            <span className="text-muted"> · {b.weekPlan.done} of {b.weekPlan.total} schedule tasks done · </span>
            <Link to="/planner/review-schedule" className="text-primary hover:underline">Update the plan</Link>
          </p>
        )}
        {b.nextGoal && (
          <p className="mt-2 text-sm text-ink"><span aria-hidden>{b.nextGoal.emoji}</span> Next goal: <span className="font-medium">{b.nextGoal.title}</span> · {b.nextGoal.when}</p>
        )}
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-4">
        <Stat label="Today" value={b.today.count ? `${b.today.done}/${b.today.count}` : null} sub={b.today.minutes ? `${formatMinutes(b.today.minutes)} planned` : 'tasks done'} emptyHint="Nothing planned" />
        <Stat label="Yesterday" value={b.yesterday.planned ? `${b.yesterday.done}/${b.yesterday.planned}` : null} sub="tasks done" emptyHint="Nothing planned" />
        <Stat label="Cards due" value={b.dueCards} sub={b.dueCards ? 'review today' : 'all caught up'} />
        <Stat label="Areas learned" value={`${b.learned.areas}/${b.learned.total}`} sub="AAMC areas checked off" />
      </div>

      <Card>
        <CardHeader title="Today’s focus" icon={<Compass className="size-4" />} description="In order. Each step says what it is based on." />
        <CardBody className="pt-0">
          {b.steps.length === 0 ? (
            <EmptyState compact icon={<Compass className="size-5" />} title="You’re on track">
              Today’s tasks are done, no cards are due and nothing is overdue. Rest, or get ahead in the Study Planner.
            </EmptyState>
          ) : (
            <FocusSteps steps={b.steps} />
          )}
        </CardBody>
      </Card>

      {findings.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          {findings.length} finding{findings.length === 1 ? '' : 's'} from your answers. See all of them under <Link to="/analytics" className="text-primary hover:underline">Performance Analytics → Why am I stuck?</Link>
        </p>
      )}

      <div className="mt-4 space-y-4">
        <YesterdayQuiz />
        <CheckInCard today={todayKey()} reflections={reflections} />
        <CheckInHistory today={todayKey()} reflections={reflections} />
        <WeeklySummary today={todayKey()} />
        <WeeklyDebrief today={todayKey()} />
        <WeeklyReminderCard today={todayKey()} />
        <TestDayCard today={todayKey()} />
        <RoutineCard today={todayKey()} />
        <ReadinessCard compact />
      </div>
    </>
  )
}
