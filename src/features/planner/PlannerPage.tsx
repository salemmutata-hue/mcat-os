import { ChevronLeft, ChevronRight, ListChecks, Plus } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewStudyTask, StudyTaskUpdate } from '@/data/types'
import { addDays, formatLongDate, formatMinutes, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { TaskForm } from './TaskForm'
import { TaskRow } from './TaskRow'

export function PlannerPage() {
  const [day, setDay] = useState(todayKey())
  const [adding, setAdding] = useState(false)
  const today = todayKey()

  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const create = useMutation((r, t: NewStudyTask) => r.createTask(t))
  const update = useMutation((r, id: string, u: StudyTaskUpdate) => r.updateTask(id, u))
  const remove = useMutation((r, id: string) => r.deleteTask(id))

  const all = tasksQ.data ?? []
  const dayTasks = all.filter((t) => t.scheduled_date === day)
  const overdue = all.filter((t) => t.scheduled_date && t.scheduled_date < today && (t.status === 'todo' || t.status === 'in_progress'))
  const unscheduled = all.filter((t) => !t.scheduled_date && t.status !== 'done')
  const planned = dayTasks.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)
  const shift = (n: number) => setDay(toDateKey(addDays(parseDateKey(day), n)))
  const mutationError = update.error || remove.error

  return (
    <>
      <PageHeader
        title="Study Planner"
        description="Plan what you will study each day. Automatic schedule generation comes in a later phase."
        actions={
          <Button onClick={() => setAdding((a) => !a)}>
            <Plus className="size-4" /> New task
          </Button>
        }
      />

      {adding && (
        <Card className="mb-6">
          <CardHeader title="New study task" />
          <CardBody>
            <TaskForm
              defaultDate={day}
              pending={create.pending}
              serverError={create.error}
              onCancel={() => setAdding(false)}
              onSubmit={async (t) => Boolean(await create.run(t))}
            />
          </CardBody>
        </Card>
      )}

      {tasksQ.error && <Alert tone="error" title="Could not load tasks" className="mb-4">{tasksQ.error.message}</Alert>}
      {mutationError && <Alert tone="error" className="mb-4">{mutationError}</Alert>}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-3">
            <button onClick={() => shift(-1)} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label="Previous day">
              <ChevronLeft className="size-4" />
            </button>
            <div className="text-center">
              <p className="text-sm font-semibold text-ink">{day === today ? 'Today' : formatLongDate(day)}</p>
              <p className="text-xs text-muted">
                {dayTasks.length} task{dayTasks.length === 1 ? '' : 's'}
                {planned > 0 && ` · ${formatMinutes(planned)} planned`}
                {day !== today && (
                  <button className="ml-2 text-primary hover:underline" onClick={() => setDay(today)}>
                    Go to today
                  </button>
                )}
              </p>
            </div>
            <button onClick={() => shift(1)} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label="Next day">
              <ChevronRight className="size-4" />
            </button>
          </div>
          <CardBody className="pt-2">
            {tasksQ.loading && !tasksQ.data ? (
              <div className="py-6"><Spinner label="Loading tasks" /></div>
            ) : dayTasks.length === 0 ? (
              <EmptyState icon={<ListChecks className="size-5" />} title="Nothing planned for this day" compact
                action={<Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="size-4" /> Add a task</Button>} />
            ) : (
              <div className="divide-y divide-line">
                {dayTasks.map((t) => (
                  <TaskRow key={t.id} task={t} onUpdate={(id, u) => update.run(id, u)} onDelete={(id) => remove.run(id)} />
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Overdue" description="Unfinished tasks from earlier days." />
            <CardBody className="pt-0">
              {overdue.length === 0 ? (
                <p className="text-sm text-muted">Nothing overdue.</p>
              ) : (
                <div className="divide-y divide-line">
                  {overdue.map((t) => (
                    <div key={t.id}>
                      <TaskRow task={t} showDate onUpdate={(id, u) => update.run(id, u)} />
                      <div className="-mt-1 flex gap-2 pb-2 pl-8 text-xs">
                        <button className="text-primary hover:underline" onClick={() => update.run(t.id, { scheduled_date: today })}>Move to today</button>
                        <button className="text-muted hover:underline" onClick={() => update.run(t.id, { status: 'skipped' })}>Skip</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
          {unscheduled.length > 0 && (
            <Card>
              <CardHeader title="Unscheduled" />
              <CardBody className="pt-0">
                <div className="divide-y divide-line">
                  {unscheduled.map((t) => (
                    <TaskRow key={t.id} task={t} onUpdate={(id, u) => update.run(id, u)} onDelete={(id) => remove.run(id)} />
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}
