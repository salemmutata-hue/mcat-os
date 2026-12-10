import { BellRing, Copy, Share2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { nextWeekday, weeklyReminderIcs } from '@/features/planner/ics'
import { cn } from '@/lib/cn'
import { clock } from './testDay'
import { loadReminder, saveReminder, weekPlanText } from './weekPlan'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const APP_URL = 'https://mcat-os.vercel.app/coach'

/**
 * Weekly plan reminder: a repeating event for your own calendar app (free, no
 * email service) plus next week's plan as text you can copy or share.
 */
export function WeeklyReminderCard({ today }: { today: string }) {
  const tasks = useRepoQuery('tasks:all', (r) => r.listTasks())
  const [prefs, setPrefs] = useState(loadReminder)
  const [added, setAdded] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const plan = weekPlanText(tasks.data ?? [], today)
  const planningDay = new Date(`${today}T12:00:00`).getDay() === prefs.weekday

  function download() {
    saveReminder(prefs)
    const ics = weeklyReminderIcs({
      weekday: prefs.weekday, time: prefs.time, firstDay: nextWeekday(today, prefs.weekday),
      title: '📅 Plan your MCAT week', description: `Open MCAT OS → Coach: check "Your week", then update your plan for the next 7 days.\n${APP_URL}`, url: APP_URL,
    })
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'mcat-weekly-plan-reminder.ics'
    a.click()
    URL.revokeObjectURL(url)
    setAdded(true)
  }

  async function share() {
    setCopied(null)
    try {
      if (navigator.share) await navigator.share({ title: 'My MCAT week', text: plan.text })
      else { await navigator.clipboard.writeText(plan.text); setCopied('Copied.') }
    } catch (e) {
      if ((e as Error)?.name !== 'AbortError') setCopied('Could not share. Try Copy instead.')
    }
  }

  async function copy() {
    try { await navigator.clipboard.writeText(plan.text); setCopied('Copied.') } catch { setCopied('Your browser blocked copying.') }
  }

  return (
    <Card id="weekly-reminder" className={cn(planningDay && 'border-tint-1')}>
      <CardHeader title="Weekly plan reminder" icon={<BellRing className="size-4" />}
        description={planningDay ? 'Today is your planning day: look over your week, then send yourself the plan.' : 'A repeating reminder in your own calendar app, and your next 7 days as text to send to your phone.'} />
      <CardBody className="space-y-4 pt-0">
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Every" className="w-36">{(id) => <Select id={id} value={prefs.weekday} onChange={(e) => setPrefs({ ...prefs, weekday: Number(e.target.value) })}>{WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</Select>}</Field>
          <Field label="At" className="w-32">{(id) => <Input id={id} type="time" value={prefs.time} onChange={(e) => e.target.value && setPrefs({ ...prefs, time: e.target.value })} />}</Field>
          <Button onClick={download}><BellRing className="size-4" /> Add to my calendar</Button>
        </div>
        {added && <p className="text-sm text-ink">Downloaded. Open the file to add “Plan your MCAT week”, every {WEEKDAYS[prefs.weekday]} at {clock(prefs.time)}, to Apple, Google or Outlook Calendar. Your calendar app sends the alert.</p>}
        <div>
          <p className="mb-1 text-sm font-medium text-ink">Next 7 days</p>
          <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-lg bg-surface-2 p-3 font-sans text-sm text-ink">{tasks.data ? plan.text : 'Loading…'}</pre>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => void share()} disabled={!plan.count}><Share2 className="size-4" /> Send to my phone</Button>
            <Button size="sm" variant="ghost" onClick={() => void copy()} disabled={!plan.count}><Copy className="size-4" /> Copy</Button>
            {copied && <span className="self-center text-xs text-muted" role="status">{copied}</span>}
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
