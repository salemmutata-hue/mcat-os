import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, PageHeader, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { parseDateKey, todayKey } from '@/lib/dates'
import { CalendarExport } from './CalendarExport'
import { shiftMonth } from './month'
import { MonthView } from './MonthView'

/** Your study month with goal flags, plus Google Calendar sync and the .ics download. */
export function CalendarPage() {
  const today = todayKey()
  const [month, setMonth] = useState(today)
  const navigate = useNavigate()
  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const goalsQ = useRepoQuery('milestones', (r) => r.listMilestones().catch(() => []))
  const tasks = tasksQ.data ?? []
  return (
    <>
      <PageHeader title="Calendar" description="Your study month at a glance with goal flags. Tap a day to open it in the Study Planner." />
      {tasksQ.error && <Alert tone="error" className="mb-4">{tasksQ.error.message}</Alert>}
      <div className="mb-3 flex items-center justify-end gap-1">
        <button onClick={() => setMonth(shiftMonth(month, -1))} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label="Previous month"><ChevronLeft className="size-4" /></button>
        <span className="min-w-40 text-center text-sm font-semibold text-ink">{parseDateKey(month).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
        <button onClick={() => setMonth(shiftMonth(month, 1))} className="rounded-md p-1.5 text-muted hover:bg-surface-2" aria-label="Next month"><ChevronRight className="size-4" /></button>
        {month.slice(0, 7) !== today.slice(0, 7) && <Button variant="ghost" size="sm" onClick={() => setMonth(today)}>Today</Button>}
      </div>
      {tasksQ.loading && !tasksQ.data ? <Spinner label="Loading tasks" /> : <MonthView month={month} today={today} tasks={tasks} milestones={goalsQ.data ?? []} onPick={(d) => navigate(`/planner?day=${d}`)} />}
      <CalendarExport tasks={tasks} today={today} />
    </>
  )
}
