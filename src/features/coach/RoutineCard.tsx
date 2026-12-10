import { Moon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { savePreference } from '@/lib/preferences'
import { daysToExam, cleanRoutine, PREP, ROUTINE_DAYS, routineChecks, routineSummary, type Routine } from './routine'
import { clock, DEFAULT_TEST_DAY, loadTestDay, rhythm } from './testDay'

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })

/** Sleep and test-day routine checks for the final weeks: log last night, see how it matches test day. */
export function RoutineCard({ today }: { today: string }) {
  const { repo } = useData()
  const q = useRepoQuery('routine', async (r) => {
    const p = await r.getProfile()
    return { routine: cleanRoutine(p?.preferences?.routine), examDate: p?.exam_date ?? null }
  })
  const [routine, setRoutine] = useState<Routine | null>(null)
  const t = loadTestDay() ?? DEFAULT_TEST_DAY
  const target = rhythm(t)
  const [bed, setBed] = useState(target.bed)
  const [wake, setWake] = useState(target.wake)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => { if (q.data && !routine) setRoutine(q.data.routine) }, [q.data, routine])
  if (!q.data || !routine) return null

  const days = daysToExam(q.data.examDate, today)
  const final = days != null && days >= 0 && days <= ROUTINE_DAYS
  const checks = routineChecks(routine, t, today)
  const sum = routineSummary(checks)
  const todayLogged = routine.nights[today]

  function save(next: Routine) {
    setRoutine(next)
    setError(null)
    savePreference(repo, 'routine', next).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
  }

  return (
    <Card id="routine" className={cn(final && 'border-tint-2')}>
      <CardHeader
        title="Sleep and test-day routine"
        icon={<Moon className="size-4" />}
        description={final
          ? `${days === 0 ? 'Test day is today' : `${days} day${days === 1 ? '' : 's'} to go`}: these are the weeks to sleep on the test-day clock. Aim: bed by ${clock(target.bed)}, up by ${clock(target.wake)} (from your test-day rhythm).`
          : `Most useful in the last ${ROUTINE_DAYS} days before your exam, but you can start any time. Aim: bed by ${clock(target.bed)}, up by ${clock(target.wake)}.`}
      />
      <CardBody className="space-y-4 pt-0">
        {error && <Alert tone="error">Couldn't save to your account: {error}</Alert>}
        <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); save({ ...routine, nights: { ...routine.nights, [today]: { bed, wake } } }) }}>
          <Field label="Last night, bed at" className="w-36">{(id) => <Input id={id} type="time" value={bed} onChange={(e) => e.target.value && setBed(e.target.value)} />}</Field>
          <Field label="Up this morning at" className="w-36">{(id) => <Input id={id} type="time" value={wake} onChange={(e) => e.target.value && setWake(e.target.value)} />}</Field>
          <Button type="submit" variant={todayLogged ? 'secondary' : 'primary'}>{todayLogged ? 'Update' : 'Log last night'}</Button>
        </form>
        <div>
          <ul className="grid grid-cols-7 gap-1" aria-label={`Last ${ROUTINE_DAYS} mornings`}>
            {checks.map((c) => (
              <li key={c.day} title={c.night ? `${fmtDay(c.day)}: ${c.hours} h, up ${clock(c.night.wake)}` : `${fmtDay(c.day)}: not logged`}
                className={cn('rounded-md p-1 text-center text-[10px] leading-tight', !c.night ? 'border border-dashed border-line text-muted' : c.onTime && c.enoughSleep ? 'bg-primary-soft text-primary' : 'bg-accent-soft text-accent')}>
                <span className="block">{fmtDay(c.day)}</span>
                <span className="block font-semibold">{c.night ? `${c.hours}h${c.onTime ? ' ⏰' : ''}` : '–'}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted">
            {sum.logged
              ? `${sum.logged} of ${ROUTINE_DAYS} mornings logged · up on test-day time ${sum.onTime}× (⏰, within 30 min) · enough sleep ${sum.enough}× · average ${sum.avgHours} h.`
              : 'No mornings logged yet.'}
          </p>
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Test-day checklist</p>
          <ul className="space-y-1">
            {PREP.map((p) => (
              <li key={p.id}>
                <label className="flex cursor-pointer items-start gap-2 text-sm text-ink">
                  <input type="checkbox" className="mt-0.5 accent-[var(--color-primary)]" checked={!!routine.prep[p.id]} onChange={(e) => save({ ...routine, prep: { ...routine.prep, [p.id]: e.target.checked } })} />
                  <span className={cn(routine.prep[p.id] && 'text-muted line-through')}>{p.label}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </CardBody>
    </Card>
  )
}
