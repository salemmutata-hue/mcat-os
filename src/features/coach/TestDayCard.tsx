import { AlarmClock } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import { formatMinutes } from '@/lib/dates'
import { clock, DEFAULT_TEST_DAY, EXAM_MINUTES, loadTestDay, rehearsalDays, rhythm, saveTestDay, type TestDay } from './testDay'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const REHEARSAL_NOTE = 'From your test-day rhythm.'

/** Test-day times: start, wake-up and bedtime, and full-length rehearsals at that time. */
export function TestDayCard({ today }: { today: string }) {
  const { invalidate } = useData()
  const profile = useRepoQuery('profile', (r) => r.getProfile())
  const examDate = profile.data?.exam_date ?? null
  const [saved, setSaved] = useState<TestDay | null>(() => loadTestDay())
  const [t, setT] = useState<TestDay>(() => saved ?? DEFAULT_TEST_DAY)
  const [weekday, setWeekday] = useState(6)
  const [every, setEvery] = useState(1)
  const [added, setAdded] = useState<number | null>(null)
  const r = rhythm(t)
  const days = examDate ? rehearsalDays(today, examDate, weekday, every) : []

  // useMutation keeps its first function, so everything it needs is passed in.
  const add = useMutation(async (repo, days: string[], t: TestDay) => {
    const r = rhythm(t)
    const title = `Full-length at test time (start ${clock(t.start)})`
    const existing = new Set((await repo.listTasks()).map((x) => `${x.title}|${x.scheduled_date}`))
    let n = 0
    for (const day of days) {
      if (existing.has(`${title}|${day}`)) continue
      await repo.createTask({
        title, task_type: 'practice_exam', priority: 'high', scheduled_date: day, estimated_minutes: EXAM_MINUTES,
        notes: `Up by ${clock(r.wake)}, start at ${clock(t.start)}, breaks as on test day, done about ${clock(r.finish)}. ${REHEARSAL_NOTE}`,
      })
      n++
    }
    return n
  })

  function save() {
    saveTestDay(t)
    setSaved(loadTestDay())
    invalidate()
  }

  return (
    <Card id="test-day">
      <CardHeader
        title="Test-day rhythm"
        icon={<AlarmClock className="size-4" />}
        description="Set when your exam starts. Your sleep and your full-length rehearsals can then follow the same clock as test day."
      />
      <CardBody className="space-y-4 pt-0">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Exam starts">{(id) => <Input id={id} type="time" value={t.start} onChange={(e) => e.target.value && setT({ ...t, start: e.target.value })} />}</Field>
          <Field label="Get up before (min)">{(id) => <Input id={id} type="number" min={30} max={300} step={15} value={t.wakeBefore} onChange={(e) => setT({ ...t, wakeBefore: Number(e.target.value) })} />}</Field>
          <Field label="Sleep (hours)">{(id) => <Input id={id} type="number" min={5} max={11} step={0.5} value={t.sleepHours} onChange={(e) => setT({ ...t, sleepHours: Number(e.target.value) })} />}</Field>
          <Field label="Start this many weeks before">{(id) => <Input id={id} type="number" min={1} max={12} value={t.weeks} onChange={(e) => setT({ ...t, weeks: Number(e.target.value) })} />}</Field>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ['🛏️ In bed', clock(r.bed), 'the night before'],
            ['☀️ Up', clock(r.wake), 'every day'],
            ['📝 Start', clock(r.start), 'Chem/Phys first'],
            ['🏁 Done about', clock(r.finish), `${formatMinutes(EXAM_MINUTES)} with breaks`],
          ].map(([label, time, sub]) => (
            <div key={label} className="rounded-lg bg-surface-2 p-3">
              <p className="text-xs font-semibold text-muted">{label}</p>
              <p className="text-lg font-semibold text-ink">{time}</p>
              <p className="text-xs text-muted">{sub}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={save} variant={saved && JSON.stringify(saved) === JSON.stringify(t) ? 'secondary' : 'primary'}>Save my times</Button>
          {saved && <span className="text-xs text-muted">Saved on this device. The coach reminds you of these hours in the last {saved.weeks} week{saved.weeks === 1 ? '' : 's'}.</span>}
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-sm font-semibold text-ink">Full-length rehearsals at test time</p>
          {!examDate ? (
            <p className="text-sm text-muted">Set your exam date in Settings to plan rehearsals.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-end gap-2">
                <Field label="On">
                  {(id) => (
                    <Select id={id} className="w-36" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
                      {WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}s</option>)}
                    </Select>
                  )}
                </Field>
                <Field label="How often">
                  {(id) => (
                    <Select id={id} className="w-40" value={every} onChange={(e) => setEvery(Number(e.target.value))}>
                      <option value={1}>Every week</option>
                      <option value={2}>Every 2 weeks</option>
                    </Select>
                  )}
                </Field>
                <Button variant="secondary" onClick={async () => setAdded((await add.run(days, t)) ?? null)} loading={add.pending} disabled={add.pending || days.length === 0}>
                  Add {days.length} rehearsal{days.length === 1 ? '' : 's'} to my plan
                </Button>
              </div>
              <p className="text-xs text-muted">
                {days.length ? `${days.map((d) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })).join(', ')}. The last week before the exam is left free for rest.` : 'No days left before the final week.'}
              </p>
              {added != null && <Alert tone="success">{added ? `Added ${added} rehearsal${added === 1 ? '' : 's'} to your Study Planner.` : 'They were already in your plan.'}</Alert>}
              {add.error && <Alert tone="error">{add.error}</Alert>}
            </>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
