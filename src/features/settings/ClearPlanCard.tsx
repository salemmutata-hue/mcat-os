import { CalendarX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { PLAN_SOURCES, openTasksFrom } from '@/features/planner/planSources'

/** Settings: remove the open tasks of one plan MCAT OS built (done tasks stay), after a confirm. */
export function ClearPlanCard() {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('tasks', (r) => r.listTasks())
  const [confirm, setConfirm] = useState<string | null>(null)
  const [step, setStep] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const tasks = q.data ?? []
  const rows = PLAN_SOURCES.map((s) => ({ source: s, open: openTasksFrom(tasks, s), done: tasks.filter((t) => t.status === 'done' && s.match(t)).length }))

  useEffect(() => {
    if (window.location.hash === '#clear-plan') document.getElementById('clear-plan')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [])

  async function clear(id: string) {
    const row = rows.find((r) => r.source.id === id)
    if (!row) return
    setError(null)
    setDone(null)
    let n = 0
    try {
      for (let i = 0; i < row.open.length; i += 10) {
        setStep(`Removing ${Math.min(i + 10, row.open.length)} of ${row.open.length}…`)
        await Promise.all(row.open.slice(i, i + 10).map((t) => repo.deleteTask(t.id)))
        n = Math.min(i + 10, row.open.length)
      }
      setDone(`Removed ${n} open task${n === 1 ? '' : 's'} from “${row.source.label}”.${row.done ? ` ${row.done} done task${row.done === 1 ? '' : 's'} kept.` : ''}`)
    } catch (e) {
      setError(`${e instanceof Error ? e.message : 'Could not remove the tasks.'} ${n} were removed before the error.`)
    } finally {
      setStep(null)
      setConfirm(null)
      invalidate()
    }
  }

  return (
    <Card id="clear-plan" className="scroll-mt-16">
      <CardHeader title="Clear a plan" icon={<CalendarX className="size-4" />} description="Remove the tasks of one plan MCAT OS built for you, so they stop showing on your planner and Today's Coach. Only tasks you haven't done are removed; done ones stay as your history. Your own tasks are never touched." />
      <CardBody className="space-y-2">
        {q.error && <Alert tone="error">{q.error.message}</Alert>}
        {rows.map(({ source, open, done: kept }) => (
          <div key={source.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line p-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">{source.label}</p>
              <p className="text-xs text-muted">{source.hint} {open.length ? `${open.length} open` : 'Nothing open'}{kept ? ` · ${kept} done` : ''}</p>
            </div>
            {confirm === source.id ? (
              <span className="flex flex-wrap gap-2">
                <Button size="sm" variant="danger" disabled={Boolean(step)} loading={Boolean(step)} onClick={() => void clear(source.id)}>Yes, remove {open.length}</Button>
                <Button size="sm" variant="ghost" disabled={Boolean(step)} onClick={() => setConfirm(null)}>Keep them</Button>
              </span>
            ) : (
              <Button size="sm" variant="secondary" disabled={!open.length || Boolean(step)} onClick={() => setConfirm(source.id)}>Remove open tasks</Button>
            )}
          </div>
        ))}
        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  )
}
