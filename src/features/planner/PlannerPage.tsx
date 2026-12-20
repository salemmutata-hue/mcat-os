import { CalendarArrowDown, CalendarRange, ChevronLeft, ChevronRight, Layers, ListChecks, Plus } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewStudyTask, StudyTask, StudyTaskUpdate } from '@/data/types'
import { addDays, formatLongDate, formatMinutes, parseDateKey, startOfWeek, toDateKey, todayKey } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { CalendarExport } from './CalendarExport'
import { CatchUp } from './CatchUp'
import { missedDays } from './catchup'
import { shiftMonth } from './month'
import { Milestones } from './Milestones'
import { MonthView } from './MonthView'
import { TaskForm } from './TaskForm'
import { TaskRow } from './TaskRow'

const fmtMissed = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })

type View = 'day' | 'week' | 'month'

export function PlannerPage() {
  const today = todayKey()
  const [view, setView] = useState<View>('day')
  const [params] = useSearchParams()
  const asked = params.get('day')
  const [day, setDay] = useState(asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) ? asked : today)
  const [adding, setAdding] = useState<string | null>(null) // date to add for
  const [editing, setEditing] = useState<StudyTask | null>(null)
  const [catchingUp, setCatchingUp] = useState(false)
  const [exporting, setExporting] = useState(false)

  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  // Goals show as flags in the month view; before the milestones migration this is just empty.
  const goalsQ = useRepoQuery('milestones', (r) => r.listMilestones().catch(() => []))
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const sessionsQ = useRepoQuery('sessions:all', (r) => r.listSessions())
  const create = useMutation((r, t: NewStudyTask) => r.createTask(t))
  const update = useMutation((r, id: string, u: StudyTaskUpdate) => r.updateTask(id, u))
  const remove = useMutation((r, id: string) => r.deleteTask(id))

  const all = tasksQ.data ?? []
  const topics = topicsQ.data ?? []
  const logged = useMemo(() => {
    const m = new Map<string, number>()
    for (const s of sessionsQ.data ?? []) if (s.task_id) m.set(s.task_id, (m.get(s.task_id) ?? 0) + s.actual_minutes)
    return m
  }, [sessionsQ.data])

  const missed = missedDays(all, today)
  const missedMinutes = missed.reduce((a, d) => a + d.minutes, 0)
  const overdue = all.filter((t) => t.scheduled_date && t.scheduled_date < today && (t.status === 'todo' || t.status === 'in_progress'))
  const unscheduled = all.filter((t) => !t.scheduled_date && t.status !== 'done' && t.status !== 'skipped')
  const weekStart = startOfWeek(parseDateKey(day))
  const weekDays = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(weekStart, i)))
  const shift = (n: number) => setDay(view === 'month' ? shiftMonth(day, n) : toDateKey(addDays(parseDateKey(day), view === 'week' ? n * 7 : n)))
  const mutationError = update.error || remove.error

  const rowProps = (t: StudyTask) => ({
    task: t,
    loggedMinutes: logged.get(t.id),
    onUpdate: (id: string, u: StudyTaskUpdate) => void update.run(id, u),
    onDelete: (id: string) => void remove.run(id),
    onEdit: (task: StudyTask) => {
      setAdding(null)
      setEditing(task)
    },
  })

  const periodLabel =
    view === 'day'
      ? day === today ? 'Today' : formatLongDate(day)
      : view === 'month'
        ? parseDateKey(day).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
        : `${parseDateKey(weekDays[0]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${parseDateKey(weekDays[6]).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`

  const dayTasks = all.filter((t) => t.scheduled_date === day)
  const planned = dayTasks.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)

  return (
    <>
      <PageHeader
        title="Study Planner"
        description="Plan what you will study each day, or build a content review schedule from the AAMC outline and your books."
        actions={
          <>
          <Button variant="secondary" onClick={() => setExporting((x) => !x)} aria-expanded={exporting}>
            <CalendarArrowDown className="size-4" /> Add to calendar
          </Button>
          <Link to="/planner/phases" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
            <Layers className="size-4" /> Study phases
          </Link>
          <Link to="/planner/review-schedule" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
            <CalendarRange className="size-4" /> Build a review schedule
          </Link>
          <Button onClick={() => { setEditing(null); setAdding(day) }}>
            <Plus className="size-4" /> New task
          </Button>
          </>
        }
      />

      {(adding || editing) && (
        <Card className="mb-6">
          <CardHeader title={editing ? 'Edit task' : 'New study task'} />
          <CardBody>
            <TaskForm
              key={editing?.id ?? `new-${adding}`}
              defaultDate={adding ?? day}
              initial={editing ?? undefined}
              topics={topics}
              submitLabel={editing ? 'Save changes' : 'Add task'}
              pending={create.pending || update.pending}
              serverError={editing ? update.error : create.error}
              onCancel={() => { setAdding(null); setEditing(null) }}
              onSubmit={async (t) => {
                if (editing) {
                  const ok = Boolean(await update.run(editing.id, t))
                  if (ok) setEditing(null)
                  return ok
                }
                return Boolean(await create.run(t))
              }}
            />
          </CardBody>
        </Card>
      )}

      {overdue.length > 0 && !catchingUp && (
        <Alert tone="warning" className="mb-4">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              {missed.length === 1 ? `You missed ${fmtMissed(missed[0].date)}` : `You missed ${missed.length} study days`}: {overdue.length} unfinished task{overdue.length === 1 ? '' : 's'}
              {missedMinutes > 0 && `, ${formatMinutes(missedMinutes)} of work`}. Catch up shows a realistic new plan before anything changes.
            </span>
            <button className="font-medium text-primary hover:underline" onClick={() => setCatchingUp(true)}>Catch up</button>
          </span>
        </Alert>
      )}
      {exporting && <CalendarExport tasks={all} today={today} onClose={() => setExporting(false)} />}
      {catchingUp && <CatchUp tasks={all} today={today} onClose={() => setCatchingUp(false)} />}

      {tasksQ.error && <Alert tone="error" title="Could not load tasks" className="mb-4">{tasksQ.error.message}</Alert>}
      {mutationError && !editing && <Alert tone="error" className="mb-4">{mutationError}</Alert>}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-sm" role="tablist" aria-label="Planner view">
          {(['day', 'week', 'month'] as View[]).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('rounded-md px-3 py-1.5 capitalize', view === v ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:text-ink')}>
              {v}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => shift(-1)} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label={`Previous ${view}`}><ChevronLeft className="size-4" /></button>
          <span className="min-w-40 text-center text-sm font-semibold text-ink">{periodLabel}</span>
          <button onClick={() => shift(1)} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label={`Next ${view}`}><ChevronRight className="size-4" /></button>
          {day !== today && <Button variant="ghost" size="sm" onClick={() => setDay(today)}>Today</Button>}
        </div>
      </div>

      {tasksQ.loading && !tasksQ.data ? (
        <Spinner label="Loading tasks" />
      ) : view === 'month' ? (
        <MonthView month={day} today={today} tasks={all} milestones={goalsQ.data ?? []} onPick={(d) => { setDay(d); setView('day') }} />
      ) : view === 'week' ? (
        <div className="mb-6 grid gap-3 md:grid-cols-7">
          {weekDays.map((d) => {
            const list = all.filter((t) => t.scheduled_date === d)
            const mins = list.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)
            const done = list.filter((t) => t.status === 'done').length
            return (
              <Card key={d} className={cn('flex flex-col', d === today && 'border-primary/50')}>
                <button onClick={() => { setDay(d); setView('day') }} className="border-b border-line px-3 py-2 text-left hover:bg-surface-2">
                  <p className={cn('text-xs font-semibold', d === today ? 'text-primary' : 'text-ink')}>
                    {parseDateKey(d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-[11px] text-muted">{list.length ? `${done}/${list.length} done${mins ? ` · ${formatMinutes(mins)}` : ''}` : 'Nothing planned'}</p>
                </button>
                <div className="flex-1 divide-y divide-line px-2">
                  {list.map((t) => <TaskRow key={t.id} {...rowProps(t)} onDelete={undefined} onEdit={undefined} compact />)}
                </div>
                <button onClick={() => { setEditing(null); setAdding(d) }} className="flex items-center gap-1 px-3 py-2 text-xs text-muted hover:text-primary" aria-label={`Add task on ${d}`}>
                  <Plus className="size-3.5" /> Add
                </button>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="mb-6">
          <CardHeader
            title={day === today ? 'Today' : formatLongDate(day)}
            description={`${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'}${planned > 0 ? ` · ${formatMinutes(planned)} planned` : ''}`}
          />
          <CardBody className="pt-0">
            {dayTasks.length === 0 ? (
              <EmptyState icon={<ListChecks className="size-5" />} title="Nothing planned for this day" compact
                action={<Button size="sm" variant="secondary" onClick={() => { setEditing(null); setAdding(day) }}><Plus className="size-4" /> Add a task</Button>} />
            ) : (
              <div className="divide-y divide-line">{dayTasks.map((t) => <TaskRow key={t.id} {...rowProps(t)} />)}</div>
            )}
          </CardBody>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Overdue" description="Unfinished tasks from earlier days." />
          <CardBody className="pt-0">
            {overdue.length === 0 ? (
              <p className="text-sm text-muted">Nothing overdue.</p>
            ) : (
              <div className="divide-y divide-line">
                {overdue.map((t) => (
                  <div key={t.id}>
                    <TaskRow {...rowProps(t)} showDate />
                    <div className="-mt-1 flex gap-3 pb-2 pl-8 text-xs">
                      <button className="text-primary hover:underline" onClick={() => update.run(t.id, { scheduled_date: today })}>Move to today</button>
                      <button className="text-primary hover:underline" onClick={() => update.run(t.id, { scheduled_date: toDateKey(addDays(parseDateKey(today), 1)) })}>Tomorrow</button>
                      <button className="text-muted hover:underline" onClick={() => update.run(t.id, { status: 'skipped' })}>Skip</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Unscheduled" description="Tasks without a date." />
          <CardBody className="pt-0">
            {unscheduled.length === 0 ? (
              <p className="text-sm text-muted">None.</p>
            ) : (
              <div className="divide-y divide-line">{unscheduled.map((t) => <TaskRow key={t.id} {...rowProps(t)} />)}</div>
            )}
          </CardBody>
        </Card>
      </div>
      <Milestones today={today} />
    </>
  )
}
