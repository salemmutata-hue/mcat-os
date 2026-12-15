import { CalendarClock, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Select } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { StudyTask } from '@/data/types'
import { loadAvailability, restDaysOf } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { formatMinutes, parseDateKey } from '@/lib/dates'
import { defaultDailyMinutes, isRepeating, overdueTasks, planCatchUp, REASONS, type CatchUpOptions, type Reason } from './catchup'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LIMITS = [60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480]
const fmt = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const SHOWN = 40
const HORIZONS = [7, 14, 21, 28]
const REASON_TONE: Record<Reason, 'primary' | 'accent' | 'danger' | 'neutral'> = { review: 'primary', exam: 'accent', high: 'accent', 'no-room': 'neutral', 'after-exam': 'danger' }

/** Reschedules missed tasks: into free time, or by pushing the whole plan back. Shows every move before saving. */
export function CatchUp({ tasks, today, onClose }: { tasks: StudyTask[]; today: string; onClose: () => void }) {
  const { repo, invalidate } = useData()
  const [saved] = useState(() => loadAvailability())
  const [opts, setOpts] = useState<CatchUpOptions>(() => ({
    today,
    restDays: saved ? restDaysOf(saved.week) : [0],
    daysOff: saved?.daysOff ?? [],
    mode: 'priority',
    minutesPerDay: defaultDailyMinutes(tasks, today),
    week: saved && saved.week.some((m) => m > 0) ? saved.week : undefined,
    horizonDays: 14,
    skipRepeating: true,
  }))
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const examDate = profileQ.data?.exam_date ?? null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<number | null>(null)
  const set = (p: Partial<CatchUpOptions>) => {
    setDone(null)
    setOpts((o) => ({ ...o, ...p }))
  }
  const overdue = overdueTasks(tasks, today)
  const plan = useMemo(() => planCatchUp(tasks, { ...opts, examDate }), [tasks, opts, examDate])
  const repeating = overdue.filter(isRepeating).length
  const limits = LIMITS.includes(opts.minutesPerDay) ? LIMITS : [...LIMITS, opts.minutesPerDay].sort((a, b) => a - b)

  async function apply() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      for (const m of plan.moves) {
        await repo.updateTask(m.task.id, m.to ? { scheduled_date: m.to } : { status: 'skipped' })
        n++
      }
      setDone(n)
    } catch (e) {
      setError(`${n ? `Changed ${n} task${n === 1 ? '' : 's'}, then stopped: ` : ''}${e instanceof Error ? e.message : 'Could not reschedule.'}`)
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  return (
    <Card className="mb-6 border-accent/40">
      <CardHeader
        title="Catch up"
        icon={<CalendarClock className="size-4" />}
        description={`${overdue.length} unfinished task${overdue.length === 1 ? '' : 's'} from earlier days. Choose how to fit them in; nothing changes until you confirm.`}
        action={<Button variant="ghost" size="sm" onClick={onClose} aria-label="Close catch up"><X className="size-4" /></Button>}
      />
      <CardBody className="space-y-4 pt-0">
        {done != null ? (
          <Alert tone="success">Done: {done} task{done === 1 ? '' : 's'} rescheduled or skipped.</Alert>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div role="radiogroup" aria-label="How to catch up" className="space-y-2 sm:col-span-2">
                {([
                  ['priority', 'Most important first (recommended)', 'Due reviews, practice exams and high-priority tasks get the first free room. Low-priority work that cannot fit in time is skipped, so you are not buried.'],
                  ['fit', 'Fit them into free time', 'Missed tasks go, in order, to the first days from today that still have room.'],
                  ['shift', 'Push my plan back', 'Everything from the first missed day moves back by the study days you missed, so the order and spacing stay the same. Your plan ends later.'],
                ] as const).map(([id, label, hint]) => (
                  <label key={id} className={cn('flex cursor-pointer gap-2 rounded-lg border p-3 text-sm', opts.mode === id ? 'border-primary bg-primary-soft' : 'border-line')}>
                    <input type="radio" name="catchup-mode" className="mt-0.5 accent-[var(--color-primary)]" checked={opts.mode === id} onChange={() => set({ mode: id })} />
                    <span>
                      <span className="block font-medium text-ink">{label}</span>
                      <span className="block text-xs text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {opts.mode !== 'shift' && saved && saved.week.some((m) => m > 0) && (
                <label className="flex items-start gap-2 text-sm text-ink sm:col-span-2">
                  <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={Boolean(opts.week)} onChange={(e) => set({ week: e.target.checked ? saved.week : undefined })} />
                  <span>Use my weekly hours <span className="text-muted">({saved.week.map((m, i) => (m ? `${WEEKDAYS[i]} ${formatMinutes(m)}` : null)).filter(Boolean).join(', ')}; change them in <Link to="/planner/phases" className="text-primary hover:underline">Study phases</Link>)</span></span>
                </label>
              )}
              {opts.mode !== 'shift' && !opts.week && (
                <Field label="Most study a day" hint="Your busiest upcoming day is used to start with.">
                  {(id) => (
                    <Select id={id} value={opts.minutesPerDay} onChange={(e) => set({ minutesPerDay: Number(e.target.value) })}>
                      {limits.map((m) => <option key={m} value={m}>{formatMinutes(m)}</option>)}
                    </Select>
                  )}
                </Field>
              )}
              {opts.mode === 'priority' && (
                <Field label="Catch up within" hint={examDate ? 'Nothing is moved onto or past your exam day.' : 'Important tasks are kept even if they land later.'}>
                  {(id) => (
                    <Select id={id} value={opts.horizonDays} onChange={(e) => set({ horizonDays: Number(e.target.value) })}>
                      {HORIZONS.map((d) => <option key={d} value={d}>{d} days</option>)}
                    </Select>
                  )}
                </Field>
              )}
              {!(opts.mode !== 'shift' && opts.week) && <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Rest days</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Rest days">
                  {WEEKDAYS.map((w, i) => (
                    <button key={w} type="button" aria-pressed={opts.restDays.includes(i)} onClick={() => set({ restDays: opts.restDays.includes(i) ? opts.restDays.filter((x) => x !== i) : [...opts.restDays, i] })} className={cn('h-8 rounded-full border px-3 text-xs font-medium', opts.restDays.includes(i) ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:bg-surface-2')}>
                      {w}
                    </button>
                  ))}
                </div>
              </div>}
            </div>
            {repeating > 0 && (
              <label className="flex items-start gap-2 text-sm text-ink">
                <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={opts.skipRepeating} onChange={(e) => set({ skipRepeating: e.target.checked })} />
                <span>Skip the {repeating} missed flashcard and CARS task{repeating === 1 ? '' : 's'} <span className="text-muted">(your due cards are still waiting in Flashcards, and today's blocks still count)</span></span>
              </label>
            )}

            <div>
              <p className="mb-2 text-sm font-semibold text-ink">
                {plan.moves.length} change{plan.moves.length === 1 ? '' : 's'}
                {opts.mode === 'shift' && plan.shiftBy > 0 && <span className="font-normal text-muted"> · plan moves back {plan.shiftBy} study day{plan.shiftBy === 1 ? '' : 's'}</span>}
                {plan.lastDay && <span className="font-normal text-muted"> · last one on {fmt(plan.lastDay)}</span>}
              </p>
              <ul className="max-h-80 space-y-1 overflow-y-auto">
                {plan.moves.slice(0, SHOWN).map((m) => (
                  <li key={m.task.id} className="flex items-start justify-between gap-2 rounded-lg border border-line px-2 py-1.5 text-sm">
                    <span className="min-w-0 flex-1 break-words text-ink">
                      {m.task.title}
                      {m.reason && <Badge tone={REASON_TONE[m.reason]} className="ml-1.5 align-middle">{REASONS[m.reason]}</Badge>}
                    </span>
                    <span className="shrink-0 text-right text-xs text-muted">
                      {fmt(m.task.scheduled_date!)} → {m.to ? <span className="font-medium text-ink">{fmt(m.to)}</span> : <Badge tone="neutral">Skip</Badge>}
                    </span>
                  </li>
                ))}
              </ul>
              {plan.moves.length > SHOWN && <p className="mt-1 text-xs text-muted">and {plan.moves.length - SHOWN} more</p>}
            </div>
            {plan.days.length > 0 && (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-ink">Your days after this</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Day load after catch up">
                  {plan.days.map((d) => (
                    <li key={d.date} className={cn('rounded-lg border px-2 py-1 text-xs', d.after > d.cap ? 'border-danger/40 bg-danger-soft text-danger' : 'border-line bg-surface-2 text-ink')}>
                      <span className="font-medium">{fmt(d.date)}</span> · {formatMinutes(d.before)} → {formatMinutes(d.after)}{d.cap ? ` of ${formatMinutes(d.cap)}` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-xs text-muted">This only changes your planner. Calendar exports and Google Calendar pick up the new dates the next time you export or sync.</p>
            {error && <Alert tone="error">{error}</Alert>}
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void apply()} loading={busy} disabled={busy || plan.moves.length === 0}>
                <CalendarClock className="size-4" /> Reschedule {plan.moves.length} task{plan.moves.length === 1 ? '' : 's'}
              </Button>
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}
