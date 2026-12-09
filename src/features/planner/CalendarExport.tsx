import { CalendarArrowDown, X } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input } from '@/components/ui'
import type { StudyTask } from '@/data/types'
import { addDays, toDateKey } from '@/lib/dates'
import { GoogleCalendarSync } from './GoogleCalendarSync'
import { tasksToIcs } from './ics'

/** Downloads planner tasks in a date range as an .ics file for Google, Apple or Outlook calendars. */
export function CalendarExport({ tasks, today, onClose }: { tasks: StudyTask[]; today: string; onClose?(): void }) {
  const [from, setFrom] = useState(today)
  const [to, setTo] = useState(() => toDateKey(addDays(new Date(), 41)))
  const [done, setDone] = useState(false)
  const [skipFinished, setSkipFinished] = useState(true)
  const picked = tasks.filter((t) => t.scheduled_date && t.scheduled_date >= from && t.scheduled_date <= to && t.status !== 'skipped' && (!skipFinished || t.status !== 'done'))

  function download() {
    const blob = new Blob([tasksToIcs(picked)], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mcat-study-plan-${from}-to-${to}.ics`
    a.click()
    URL.revokeObjectURL(url)
    setDone(true)
  }

  return (
    <Card className="mb-6">
      <CardHeader
        title="Add to my calendar"
        icon={<CalendarArrowDown className="size-4" />}
        description="Sync your tasks to Google Calendar, or download them as an .ics file for any calendar app."
        action={onClose && <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close calendar export"><X className="size-4" /></Button>}
      />
      <CardBody className="space-y-3 pt-0">
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <Field label="From">{(id) => <Input id={id} type="date" value={from} onChange={(e) => { setFrom(e.target.value); setDone(false) }} />}</Field>
          <Field label="To">{(id) => <Input id={id} type="date" value={to} onChange={(e) => { setTo(e.target.value); setDone(false) }} />}</Field>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" className="size-4 accent-[var(--color-primary)]" checked={skipFinished} onChange={(e) => { setSkipFinished(e.target.checked); setDone(false) }} /> Leave out finished tasks
        </label>
        <GoogleCalendarSync tasks={tasks} from={from} to={to} skipFinished={skipFinished} />
        <p className="text-xs text-muted">Or download a file (nothing is sent anywhere):</p>
        <Button variant="secondary" onClick={download} disabled={picked.length === 0}>
          <CalendarArrowDown className="size-4" /> Download {picked.length} task{picked.length === 1 ? '' : 's'} (.ics)
        </Button>
        {done && (
          <Alert tone="success">
            Downloaded. In Google Calendar on a computer: Settings → Import &amp; export → Import, choose the file and a calendar (a separate "MCAT" calendar makes it easy to remove later). On iPhone or iPad, open the file and tap Add All. If you change your plan, download and import again: events with the same task update in calendars that support it, but removed tasks are not deleted from your calendar.
          </Alert>
        )}
      </CardBody>
    </Card>
  )
}
