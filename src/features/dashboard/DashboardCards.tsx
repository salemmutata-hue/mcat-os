import { BookMarked, CalendarDays, ClipboardCheck, Compass, ExternalLink, Star } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Resource, StudyTask, StudyTaskUpdate } from '@/data/types'
import { TaskRow } from '@/features/planner/TaskRow'
import { orderToday } from './stats'
import { kindOf } from '@/features/planner/milestones'
import { cn } from '@/lib/cn'
import { formatMinutes, parseDateKey } from '@/lib/dates'
import { FocusSteps } from '@/features/coach/CoachPage'
import { examLine } from '@/features/coach/briefing'
import { useBriefing } from '@/features/coach/useBriefing'
import { quickLinks, weekStrip } from './quickLinks'

/** This week at a glance: planned time per day, with goal flags. */
export function WeekStripCard({ tasks, today }: { tasks: StudyTask[]; today: string }) {
  const q = useRepoQuery('milestones', (r) => r.listMilestones().catch(() => []))
  const days = weekStrip(tasks, q.data ?? [], today)
  const max = Math.max(60, ...days.map((d) => d.planned))
  return (
    <Card className="h-full">
      <CardHeader title="Week ahead" icon={<CalendarDays className="size-4" />} action={<Link to="/planner" className="text-xs font-medium text-primary hover:underline">Planner</Link>} />
      <CardBody className="pt-0">
        <ul className="grid grid-cols-7 gap-1">
          {days.map((d) => (
            <li key={d.date} className="flex flex-col items-center gap-1 text-center" aria-label={`${parseDateKey(d.date).toLocaleDateString(undefined, { weekday: 'long' })}: ${d.planned ? formatMinutes(d.planned) : 'nothing'} planned${d.goals.map((g) => `, goal: ${g.title}`).join('')}`}>
              <span className={cn('text-[11px] font-semibold', d.date === today ? 'text-primary' : 'text-muted')}>{parseDateKey(d.date).toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
              <span className="flex h-16 w-full items-end rounded-md bg-surface-2" aria-hidden>
                <span className={cn('w-full rounded-md', d.open === 0 && d.done > 0 ? 'bg-primary' : 'bg-tint-2')} style={{ height: `${d.planned ? Math.max(8, (d.planned / max) * 100) : 0}%` }} />
              </span>
              <span className="text-[10px] text-muted" aria-hidden>{d.planned ? formatMinutes(d.planned) : '–'}</span>
              <span className="h-4 text-xs leading-4" aria-hidden>{d.goals.map((g) => kindOf(g.kind).emoji).join('')}</span>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  )
}

/** Favourite and recently opened resources, one tap to open. */
export function QuickLinksCard() {
  const q = useRepoQuery('resources', (r) => r.listResources())
  const links = quickLinks(q.data ?? [])
  return (
    <Card className="h-full">
      <CardHeader title="Quick links" icon={<BookMarked className="size-4" />} action={<Link to="/library" className="text-xs font-medium text-primary hover:underline">Library</Link>} />
      <CardBody className="pt-0">
        {q.error ? (
          <Alert tone="error">{q.error.message}</Alert>
        ) : links.length === 0 ? (
          <p className="text-sm text-muted">Star resources or open them from the Resource Library, and they will show up here.</p>
        ) : (
          <ul className="space-y-1.5">{links.map((r) => <QuickLink key={r.id} r={r} />)}</ul>
        )}
      </CardBody>
    </Card>
  )
}

function QuickLink({ r }: { r: Resource }) {
  const { repo, invalidate } = useData()
  const [error, setError] = useState<string | null>(null)
  const touch = () => void repo.updateResource(r.id, { last_opened_at: new Date().toISOString() }).then(invalidate, () => {})
  async function openUpload() {
    setError(null)
    const tab = window.open('', '_blank')
    try {
      const url = await repo.openResourceUrl(r)
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else window.location.href = url
      touch()
    } catch (e) {
      tab?.close()
      setError(e instanceof Error ? e.message : 'Could not open the file.')
    }
  }
  const label = (
    <>
      {r.favorite && <Star className="size-3.5 shrink-0 fill-current text-accent" aria-label="Favourite" />}
      <span className="truncate">{r.title}</span>
      <ExternalLink className="size-3 shrink-0 text-muted" aria-hidden />
    </>
  )
  return (
    <li>
      {r.url ? (
        <a href={r.url} target="_blank" rel="noopener noreferrer" onClick={touch} className="flex items-center gap-1.5 text-sm text-ink hover:text-primary">{label}</a>
      ) : (
        <button type="button" onClick={() => void openUpload()} className="flex w-full items-center gap-1.5 text-left text-sm text-ink hover:text-primary">{label}</button>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}
    </li>
  )
}

/** Today's coach briefing: phase, countdown and the first steps to take. */
export function CoachCard() {
  const { briefing: b, error } = useBriefing()
  return (
    <Card className="h-full">
      <CardHeader
        title="Your coach today"
        icon={<Compass className="size-4" />}
        description={b ? [examLine(b.daysToExam), b.phase?.name, b.weekPlan?.codes.length ? `This week: ${b.weekPlan.codes.slice(0, 4).join(', ')}${b.weekPlan.codes.length > 4 ? '…' : ''}` : null].filter(Boolean).join(' · ') : undefined}
        action={<Link to="/coach" className="text-xs font-medium text-primary hover:underline">Full briefing</Link>}
      />
      <CardBody className="pt-0">
        {error && !b ? (
          <p className="text-sm text-muted">{error.message}</p>
        ) : !b ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : b.steps.length === 0 ? (
          <p className="text-sm text-muted">You’re on track: today’s tasks are done, no cards are due and nothing is overdue.</p>
        ) : (
          <>
            <FocusSteps steps={b.steps.slice(0, 3)} canHide />
            {b.steps.length > 3 && <p className="mt-2 text-xs text-muted">{b.steps.length - 3} more step{b.steps.length - 3 === 1 ? '' : 's'} in the <Link to="/coach" className="text-primary hover:underline">full briefing</Link>.</p>}
          </>
        )}
      </CardBody>
    </Card>
  )
}

/** Finished exams, with a way into Exam Review. */
export function ExamReviewsCard() {
  const q = useRepoQuery('dashboard-exams', (r) => r.listExams())
  const done = (q.data ?? []).filter((e) => e.status === 'done').sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
  return (
    <Card className="h-full">
      <CardHeader title="Exam reviews" icon={<ClipboardCheck className="size-4" />} action={<Link to="/exam-review" className="text-xs font-medium text-primary hover:underline">Open</Link>} />
      <CardBody className="pt-0">
        {q.error && !q.data ? (
          <p className="text-sm text-muted">{q.error.message}</p>
        ) : !q.data ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : done.length === 0 ? (
          <p className="text-sm text-muted">No finished exams yet. Take one in the <Link to="/exam-simulator" className="text-primary hover:underline">Exam Simulator</Link>, then review every miss here.</p>
        ) : (
          <>
            <Stat label="Finished exams" value={done.length} sub={`Latest: ${done[0].title}`} />
            <Link to={`/analytics?exam=${done[0].id}`} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">What I missed in the latest exam</Link>
          </>
        )}
      </CardBody>
    </Card>
  )
}

export const TODAY_SHOWN = 5

/**
 * Today's tasks: the next few open ones on top with "show more", and
 * finished ones moved to the bottom, crossed out, so progress stays in view.
 */
export function TodayList({ tasks, onUpdate }: { tasks: StudyTask[]; onUpdate(id: string, u: StudyTaskUpdate): void }) {
  const [all, setAll] = useState(false)
  const [showDone, setShowDone] = useState(true)
  const { open, finished } = orderToday(tasks)
  const shown = all ? open : open.slice(0, TODAY_SHOWN)
  return (
    <div>
      {open.length === 0 ? (
        <p className="py-2 text-sm font-medium text-primary">Everything for today is done. 🎉</p>
      ) : (
        <div className="divide-y divide-line">{shown.map((task) => <TaskRow key={task.id} task={task} onUpdate={onUpdate} />)}</div>
      )}
      {open.length > TODAY_SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className="mt-1 text-xs font-medium text-primary hover:underline" aria-expanded={all}>
          {all ? 'Show fewer' : `Show ${open.length - TODAY_SHOWN} more`}
        </button>
      )}
      {finished.length > 0 && (
        <div className="mt-3 border-t border-line pt-2">
          <button type="button" onClick={() => setShowDone(!showDone)} className="text-xs font-semibold text-muted hover:text-ink" aria-expanded={showDone}>
            {showDone ? '▾' : '▸'} Done today ({finished.length})
          </button>
          {showDone && <div className="divide-y divide-line opacity-80">{finished.map((task) => <TaskRow key={task.id} task={task} onUpdate={onUpdate} />)}</div>}
        </div>
      )}
    </div>
  )
}
