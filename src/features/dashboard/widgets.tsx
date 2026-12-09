import {
  Activity,
  BookMarked,
  CalendarClock,
  CalendarDays,
  ClipboardCheck,
  Flame,
  Layers,
  Lightbulb,
  ListChecks,
  Target,
  TrendingUp,
  Trophy,
  TriangleAlert,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, Stat } from '@/components/ui'
import { ACTIVITY_TYPES, labelOf, MISTAKE_TYPES, SUBJECTS } from '@/data/catalog'
import type { Mistake, Profile, QuestionAttempt, StudySession, StudyTask, StudyTaskUpdate, Topic } from '@/data/types'
import { categoryTitle } from '@/data/curriculum'
import { attemptSummary, mistakePatterns, mistakesDue, MIN_ATTEMPTS_FOR_INSIGHT, performanceBy } from '@/features/practice/stats'
import { addDays, daysUntil, formatLongDate, formatMinutes, parseDateKey } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { TaskRow } from '@/features/planner/TaskRow'
import { countdown, kindOf, upcoming } from '@/features/planner/milestones'
import { useRepoQuery } from '@/data/DataProvider'
import { countsOf, studyable } from '@/features/flashcards/decks'
import { startOfDay } from '@/features/flashcards/schedule'
import { reviewsPerDay, streak, todaySummary } from '@/features/flashcards/stats'
import { questionTotals, studyStreak, todaysTasks, upcomingTasks, weekSummary } from './stats'

export interface DashboardData {
  profile: Profile | undefined
  tasks: StudyTask[]
  sessions: StudySession[]
  attempts: QuestionAttempt[]
  mistakes: Mistake[]
  topics: Topic[]
  today: string
  updateTask(id: string, u: StudyTaskUpdate): void
}

export interface WidgetDef {
  id: string
  title: string
  /** Grid span on large screens. */
  span: 1 | 2 | 3
  render(d: DashboardData): ReactNode
}

/** Cards to study today; loads its own data so the dashboard doesn't wait for it. */
function FlashcardsDue() {
  const q = useRepoQuery('dashboard-flashcards', async (r) => {
    const [cards, reviews, decks] = await Promise.all([r.listFlashcards(), r.listFlashcardReviews(addDays(startOfDay(new Date()), -364).toISOString()), r.listFlashcardDecks()])
    return { cards, reviews, decks }
  })
  const due = q.data ? countsOf(studyable(q.data.cards, q.data.decks, q.data.reviews)) : null
  const run = q.data ? streak(reviewsPerDay(q.data.reviews)).days : 0
  return (
    <Card className="h-full">
      <CardHeader title="Flashcards due" icon={<Layers className="size-4" />} action={<Link to="/flashcards" className="text-xs font-medium text-primary hover:underline">Open</Link>} />
      <CardBody className="pt-0">
        {q.error && !q.data ? (
          <p className="text-sm text-muted">{q.error.message}</p>
        ) : !q.data ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : q.data.cards.length === 0 ? (
          <p className="text-sm text-muted">No flashcards yet. Add some, import from Anki, or make them from missed questions.</p>
        ) : (
          <>
            <Stat label="To study today" value={due!.fresh + due!.learn + due!.due} sub={`${due!.fresh} new · ${due!.learn} learning · ${due!.due} due`} />
            <p className="mt-2 text-xs text-muted">{todaySummary(q.data.reviews).cards} reviewed today{run > 0 && ` · 🔥 ${run}-day streak`}</p>
          </>
        )}
      </CardBody>
    </Card>
  )
}

/** The next open goal from Goals and milestones, with its countdown. */
function NextGoalStat({ today }: { today: string }) {
  const q = useRepoQuery('milestones', (r) => r.listMilestones())
  const next = upcoming(q.data ?? [], today)[0]
  return (
    <Stat
      label="Next goal"
      value={next ? countdown(next.due_date, today) : null}
      sub={next && `${kindOf(next.kind).emoji} ${next.title}${next.target_score != null ? ` (aim ${next.target_score})` : ''}`}
      emptyHint={<Link to="/planner" className="text-primary hover:underline">{q.error ? 'Goals are not set up yet' : 'Add a goal in the Study Planner'}</Link>}
    />
  )
}

function Planned({ icon, title, children, phase }: { icon: ReactNode; title: string; children: ReactNode; phase: number }) {
  return (
    <Card className="h-full">
      <CardHeader title={title} icon={icon} action={<Badge>Phase {phase}</Badge>} />
      <CardBody className="pt-0">
        <p className="text-sm text-muted">{children}</p>
      </CardBody>
    </Card>
  )
}

export const WIDGETS: WidgetDef[] = [
  {
    id: 'exam',
    title: 'Exam countdown and goals',
    span: 3,
    render: ({ profile, today }) => {
      const days = profile?.exam_date ? daysUntil(profile.exam_date) : null
      return (
        <Card>
          <CardBody className="grid gap-6 pt-5 sm:grid-cols-3">
            <Stat
              label="Exam countdown"
              value={days == null ? null : days >= 0 ? `${days} days` : 'Exam date passed'}
              sub={profile?.exam_date && formatLongDate(profile.exam_date)}
              emptyHint={<Link to="/settings" className="text-primary hover:underline">Set your exam date</Link>}
            />
            <Stat
              label="Target score"
              value={profile?.target_score ?? null}
              sub="Total, 472–528"
              emptyHint={<Link to="/settings" className="text-primary hover:underline">Set a target score</Link>}
            />
            <NextGoalStat today={today} />
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'today',
    title: "Today's plan",
    span: 2,
    render: ({ tasks, today, updateTask }) => {
      const t = todaysTasks(tasks, today)
      return (
        <Card className="h-full">
          <CardHeader
            title="Today's plan"
            icon={<ListChecks className="size-4" />}
            description={t.forToday.length ? `${t.done} of ${t.forToday.length} done${t.plannedMinutes ? ` · ${formatMinutes(t.plannedMinutes)} planned` : ''}` : undefined}
            action={<Link to="/planner" className="text-xs font-medium text-primary hover:underline">Open planner</Link>}
          />
          <CardBody className="pt-0">
            {t.forToday.length > 0 && (
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(t.done / t.forToday.length) * 100}%` }} />
              </div>
            )}
            {t.forToday.length === 0 ? (
              <EmptyState compact icon={<ListChecks className="size-4" />} title="No tasks planned for today" action={<Link to="/planner"><Button size="sm" variant="secondary">Plan today</Button></Link>} />
            ) : (
              <div className="divide-y divide-line">{t.forToday.map((task) => <TaskRow key={task.id} task={task} onUpdate={updateTask} />)}</div>
            )}
            {t.overdue.length > 0 && (
              <p className="mt-3 text-xs text-accent">
                {t.overdue.length} overdue task{t.overdue.length === 1 ? '' : 's'} from earlier days. <Link to="/planner" className="underline">Review</Link>
              </p>
            )}
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'week',
    title: 'This week',
    span: 1,
    render: ({ sessions, profile }) => {
      const w = weekSummary(sessions)
      const streak = studyStreak(sessions)
      const max = Math.max(60, ...w.days.map((d) => d.minutes))
      const goal = profile?.weekly_hours_goal
      return (
        <Card className="h-full">
          <CardHeader title="This week" icon={<TrendingUp className="size-4" />} action={<Link to="/study-log" className="text-xs font-medium text-primary hover:underline">Log time</Link>} />
          <CardBody className="space-y-4 pt-0">
            <div className="grid grid-cols-2 gap-4">
              <Stat label="Study time" value={w.totalMinutes ? formatMinutes(w.totalMinutes) : null} sub={goal ? `Goal ${goal}h` : w.totalMinutes ? `${formatMinutes(w.activeMinutes)} active` : undefined} emptyHint="Nothing logged yet" />
              <Stat label="Streak" value={streak ? <span className="inline-flex items-center gap-1"><Flame className="size-5 text-accent" />{streak}d</span> : null} emptyHint="Log a session to start" />
            </div>
            <div className="flex h-16 items-end gap-1.5" role="img" aria-label="Minutes studied per day this week">
              {w.days.map((d) => (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                  <div className={cn('w-full rounded-sm', d.minutes ? 'bg-sage-400 dark:bg-forest-400' : 'bg-surface-2')} style={{ height: `${Math.max(4, (d.minutes / max) * 48)}px` }} title={`${d.date}: ${formatMinutes(d.minutes)}`} />
                  <span className="text-[10px] text-muted">{parseDateKey(d.date).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
                </div>
              ))}
            </div>
            {goal ? (
              <div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (w.totalMinutes / (goal * 60)) * 100)}%` }} /></div>
                <p className="mt-1 text-xs text-muted">{Math.round((w.totalMinutes / (goal * 60)) * 100)}% of weekly goal</p>
              </div>
            ) : null}
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'practice',
    title: 'Practice questions',
    span: 1,
    render: ({ sessions, attempts }) => {
      const a = attemptSummary(attempts)
      const q = questionTotals(sessions)
      // Individually logged attempts are the better source; fall back to session totals.
      const useAttempts = a.total > 0
      const total = useAttempts ? a.total : q.completed
      const correct = useAttempts ? a.correct : q.correct
      const graded = useAttempts ? a.total : q.graded
      const accuracy = useAttempts ? a.accuracy : q.accuracy
      return (
        <Card className="h-full">
          <CardHeader title="Practice questions" icon={<Target className="size-4" />} description={useAttempts ? 'From questions you logged' : 'From sessions you logged'}
            action={<Link to="/questions" className="text-xs font-medium text-primary hover:underline">Log</Link>} />
          <CardBody className="grid grid-cols-2 gap-4 pt-0">
            <Stat label="Completed" value={total || null} emptyHint="None logged" />
            <Stat
              label="Accuracy"
              value={accuracy == null ? null : `${Math.round(accuracy * 100)}%`}
              sub={`${correct}/${graded} questions`}
              emptyHint="Needs graded questions"
            />
            {useAttempts && <p className="col-span-2 text-xs text-muted">{a.solid} correct with confidence · {a.luckyCorrect} correct without it</p>}
            {graded > 0 && graded < 50 && <p className="col-span-2 text-xs text-muted">Based on only {graded} questions, so treat it as a rough signal.</p>}
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'upcoming',
    title: 'Upcoming',
    span: 1,
    render: ({ tasks, today }) => {
      const up = upcomingTasks(tasks, today).slice(0, 6)
      return (
        <Card className="h-full">
          <CardHeader title="Next 7 days" icon={<CalendarClock className="size-4" />} />
          <CardBody className="pt-0">
            {up.length === 0 ? (
              <p className="text-sm text-muted">No tasks scheduled in the next week.</p>
            ) : (
              <ul className="space-y-2">
                {up.map((t) => (
                  <li key={t.id} className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate text-ink">{t.title}</span>
                    <span className="shrink-0 text-xs text-muted">{parseDateKey(t.scheduled_date!).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'recent',
    title: 'Recent activity',
    span: 1,
    render: ({ sessions }) => {
      const recent = sessions.slice(0, 5)
      return (
        <Card className="h-full">
          <CardHeader title="Recent activity" icon={<Activity className="size-4" />} />
          <CardBody className="pt-0">
            {recent.length === 0 ? (
              <p className="text-sm text-muted">No study sessions logged yet.</p>
            ) : (
              <ul className="space-y-2">
                {recent.map((s) => (
                  <li key={s.id} className="text-sm">
                    <span className="text-ink">{labelOf(ACTIVITY_TYPES, s.activity_type)}</span>
                    {s.subject && <span className="text-muted"> · {labelOf(SUBJECTS, s.subject)}</span>}
                    <span className="block text-xs text-muted">
                      {new Date(s.started_at).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {formatMinutes(s.actual_minutes)}
                      {s.topic && ` · ${s.topic}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      )
    },
  },
  { id: 'flashcards', title: 'Flashcards due', span: 1, render: () => <FlashcardsDue /> },
  { id: 'reviews', title: 'Pending exam reviews', span: 1, render: () => <Planned phase={8} icon={<ClipboardCheck className="size-4" />} title="Pending exam reviews">Appears once you complete practice exams in the simulator.</Planned> },
  {
    id: 'topics',
    title: 'Strongest and weakest topics',
    span: 1,
    render: ({ attempts, topics }) => {
      const name = (k: string) => (k.startsWith('t:') ? (topics.find((t) => t.id === k.slice(2))?.name ?? 'Deleted topic') : `${k.slice(2)} ${categoryTitle(k.slice(2))}`)
      const perf = performanceBy(attempts, (a) => (a.topic_id ? `t:${a.topic_id}` : a.category_code ? `c:${a.category_code}` : null))
      const row = (g: { key: string; n: number; solidRate: number }) => (
        <li key={g.key} className="flex items-baseline justify-between gap-2 text-sm">
          <span className="truncate text-ink">{name(g.key)}</span>
          <span className="shrink-0 text-xs tabular-nums text-muted">{Math.round(g.solidRate * 100)}% · n={g.n}</span>
        </li>
      )
      return (
        <Card className="h-full">
          <CardHeader title="Strongest and weakest" icon={<Trophy className="size-4" />} description="Correct with confidence, by topic" />
          <CardBody className="pt-0">
            {perf.weakest.length === 0 ? (
              <p className="text-sm text-muted">
                Needs at least {MIN_ATTEMPTS_FOR_INSIGHT} logged questions on a topic or category.
                {perf.insufficient.length > 0 && ` ${perf.insufficient.length} have some data but not enough yet.`}
              </p>
            ) : (
              <div className="space-y-3">
                <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Weakest</p><ul className="space-y-1">{perf.weakest.slice(0, 3).map(row)}</ul></div>
                {perf.strongest.length > 1 && <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Strongest</p><ul className="space-y-1">{perf.strongest.slice(0, 3).map(row)}</ul></div>}
              </div>
            )}
          </CardBody>
        </Card>
      )
    },
  },
  {
    id: 'mistakes',
    title: 'Mistakes to review',
    span: 1,
    render: ({ mistakes, today }) => {
      const due = mistakesDue(mistakes, today)
      const top = mistakePatterns(mistakes)[0]
      return (
        <Card className="h-full">
          <CardHeader title="Mistakes to review" icon={<TriangleAlert className="size-4" />} action={<Link to="/mistakes" className="text-xs font-medium text-primary hover:underline">Notebook</Link>} />
          <CardBody className="space-y-2 pt-0">
            {mistakes.length === 0 ? (
              <p className="text-sm text-muted">No mistakes recorded yet.</p>
            ) : (
              <>
                <Stat label="Due now" value={due.length} sub={`${mistakes.filter((m) => m.status === 'open').length} open in total`} />
                {top && mistakes.length >= 10 && <p className="text-xs text-muted">Most common: {labelOf(MISTAKE_TYPES, top.type)} ({top.n} of {mistakes.length})</p>}
              </>
            )}
          </CardBody>
        </Card>
      )
    },
  },
  { id: 'calendar', title: 'Calendar preview', span: 1, render: () => <Planned phase={4} icon={<CalendarDays className="size-4" />} title="Calendar preview">Your Google Calendar commitments will show here once it is connected.</Planned> },
  { id: 'recommendations', title: 'Daily recommendations', span: 1, render: () => <Planned phase={7} icon={<Lightbulb className="size-4" />} title="Daily recommendations">AI recommendations are not enabled. They will be based only on your real study history.</Planned> },
  { id: 'links', title: 'Quick links', span: 1, render: () => <Planned phase={3} icon={<BookMarked className="size-4" />} title="Quick links">Your most-used resources will appear here once the Resource Library exists.</Planned> },
]
