import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { analyse } from '@/features/analytics/analysis'
import { diagnose } from '@/features/analytics/diagnose'
import { dueReviews } from '@/features/flashcards/decks'
import { tint } from '@/features/notebooks/tints'
import { learnedCodes } from '@/features/planner/schedule'
import { matchesFilter, reviewItems } from '@/features/review/review'
import { cn } from '@/lib/cn'
import { formatMinutes, todayKey } from '@/lib/dates'
import { buildBriefing } from './briefing'

/** AI Study Coach: a daily briefing and next steps, from your real planner, cards, goals and answers. */
export function CoachPage() {
  const today = todayKey()
  const q = useRepoQuery('coach', async (r) => {
    const since = new Date(Date.now() - 31 * 86400000).toISOString()
    const [profile, tasks, topics, milestones, cards, reviews, answered] = await Promise.all([
      r.getProfile(), r.listTasks(), r.listTopics(), r.listMilestones().catch(() => []),
      r.listFlashcards().catch(() => []), r.listFlashcardReviews(since).catch(() => []), r.listAnsweredPracticeQuestions(),
    ])
    return { profile, tasks, topics, milestones, cards, reviews, answered }
  })
  if (q.loading && !q.data) return <Spinner label="Getting your briefing" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load your briefing">{q.error.message}</Alert>
  const d = q.data!
  const dueCards = dueReviews(d.cards).length
  const analysis = analyse(d.answered)
  const missedNow = reviewItems(d.answered).filter((i) => matchesFilter(i, 'missed')).length
  const findings = analysis.answered ? diagnose({ analysis, learned: learnedCodes(d.topics), missedNow, tasks: d.tasks, reviews: d.reviews, dueCards, today }) : []
  const b = buildBriefing({ today, examDate: d.profile?.exam_date ?? null, tasks: d.tasks, topics: d.topics, milestones: d.milestones, dueCards, findings })
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <>
      <PageHeader title="AI Study Coach" description="Your daily briefing: what to do today and why, worked out from your own planner, flashcards, goals and answers. No made-up numbers." />

      <div className="mb-4 overflow-hidden rounded-2xl border border-line bg-tint-1-soft p-5">
        <p className="text-sm text-muted">{dateLabel}</p>
        <p className="mt-1 font-serif text-2xl font-semibold text-ink">
          {b.daysToExam == null ? 'No exam date yet' : b.daysToExam < 0 ? 'Your exam date has passed' : b.daysToExam === 0 ? 'Exam day. You’ve got this.' : `${b.daysToExam} day${b.daysToExam === 1 ? '' : 's'} to your MCAT`}
        </p>
        {b.phase && (
          <p className="mt-2 text-sm text-ink"><span className="font-semibold">{b.phase.name}.</span> {b.phase.detail}</p>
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
            <ol className="space-y-3">
              {b.steps.map((s, i) => {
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
          )}
        </CardBody>
      </Card>

      {findings.length > 0 && (
        <p className="mt-3 text-xs text-muted">
          {findings.length} finding{findings.length === 1 ? '' : 's'} from your answers. See all of them under <Link to="/analytics" className="text-primary hover:underline">Performance Analytics → Why am I stuck?</Link>
        </p>
      )}
    </>
  )
}
