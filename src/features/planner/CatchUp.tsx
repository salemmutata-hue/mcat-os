import { CalendarClock, Undo2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Select } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { StudyTask } from '@/data/types'
import { focusForCodes, taskCodes, type BrainFocus } from '@/features/brain/focus'
import { useBrainFocus } from '@/features/brain/useBrainFocus'
import { loadAvailability, restDaysOf } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { formatMinutes, parseDateKey } from '@/lib/dates'
import { defaultDailyMinutes, isRepeating, missedDays, overdueTasks, planCatchUp, REASONS, type CatchUpOptions, type DayLoad, type Reason } from './catchup'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const LIMITS = [60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480]
const fmt = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const SHOWN = 40
const HORIZONS = [7, 14, 21, 28]
const EXTRAS = [30, 60, 90, 120, 180, 0]
const REASON_TONE: Record<Reason, 'primary' | 'accent' | 'danger' | 'neutral'> = { review: 'primary', exam: 'accent', brain: 'primary', high: 'accent', 'made-room': 'neutral', 'no-room': 'neutral', 'after-exam': 'danger' }

interface Snapshot { id: string; scheduled_date: string | null; status: StudyTask['status'] }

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
    maxExtraPerDay: 90,
    makeRoom: true,
    keep: [],
  }))
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const examDate = profileQ.data?.exam_date ?? null
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<number | null>(null)
  const [undo, setUndo] = useState<Snapshot[]>([])
  const [undone, setUndone] = useState(false)
  const set = (p: Partial<CatchUpOptions>) => {
    setDone(null)
    setOpts((o) => ({ ...o, ...p }))
  }
  const overdue = overdueTasks(tasks, today)
  const missed = missedDays(tasks, today)
  const kept = (opts.keep ?? []).map((id) => tasks.find((t) => t.id === id)).filter((t): t is StudyTask => Boolean(t))
  const toggleKeep = (id: string, keepIt: boolean) => set({ keep: keepIt ? [...(opts.keep ?? []), id] : (opts.keep ?? []).filter((x) => x !== id) })
  const brainQ = useBrainFocus()
  const brainHits = useMemo(() => brainTasks(tasks, brainQ.focus ?? [], brainQ.input?.topics ?? []), [tasks, brainQ.focus, brainQ.input])
  const brain = useMemo(() => Object.fromEntries([...brainHits].map(([id, f]) => [id, f.short])), [brainHits])
  const plan = useMemo(() => planCatchUp(tasks, { ...opts, examDate, brain }), [tasks, opts, examDate, brain])
  const repeating = overdue.filter(isRepeating).length
  const limits = LIMITS.includes(opts.minutesPerDay) ? LIMITS : [...LIMITS, opts.minutesPerDay].sort((a, b) => a - b)

  async function apply() {
    setBusy(true)
    setError(null)
    let n = 0
    const before: Snapshot[] = []
    try {
      for (const m of plan.moves) {
        await repo.updateTask(m.task.id, m.to ? { scheduled_date: m.to } : { status: 'skipped' })
        before.push({ id: m.task.id, scheduled_date: m.task.scheduled_date, status: m.task.status })
        n++
      }
      setUndo(before)
      setUndone(false)
      setDone(n)
    } catch (e) {
      if (n) {
        setUndo(before)
        setDone(n)
      }
      setError(`${n ? `Changed ${n} task${n === 1 ? '' : 's'}, then stopped: ` : ''}${e instanceof Error ? e.message : 'Could not reschedule.'}`)
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  async function revert() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      for (const s of undo) {
        await repo.updateTask(s.id, { scheduled_date: s.scheduled_date, status: s.status })
        n++
      }
      setUndo([])
      setUndone(true)
    } catch (e) {
      setUndo((u) => u.slice(n))
      setError(`${n ? `Put back ${n} task${n === 1 ? '' : 's'}, then stopped: ` : ''}${e instanceof Error ? e.message : 'Could not undo.'}`)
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
        description={`${overdue.length} unfinished task${overdue.length === 1 ? '' : 's'} from ${missed.length} missed day${missed.length === 1 ? '' : 's'}. Here is a realistic plan to fit them in; nothing changes until you confirm.`}
        action={<Button variant="ghost" size="sm" onClick={onClose} aria-label="Close catch up"><X className="size-4" /></Button>}
      />
      <CardBody className="space-y-4 pt-0">
        {done != null ? (
          <div className="space-y-3">
            {undone
              ? <Alert tone="info">Undone: your tasks are back where they were.</Alert>
              : <Alert tone="success">Done: {done} task{done === 1 ? '' : 's'} rescheduled or skipped.</Alert>}
            {error && <Alert tone="error">{error}</Alert>}
            {undo.length > 0 && (
              <Button variant="secondary" onClick={() => void revert()} loading={busy} disabled={busy}>
                <Undo2 className="size-4" /> Undo these changes
              </Button>
            )}
          </div>
        ) : (
          <>
            {missed.length > 0 && (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-ink">Days you missed</p>
                <ul className="flex flex-wrap gap-1.5" aria-label="Missed days">
                  {missed.map((d) => (
                    <li key={d.date} className="rounded-lg border border-accent/40 bg-accent-soft px-2 py-1 text-xs text-ink">
                      <span className="font-medium">{fmt(d.date)}</span> · {d.tasks} task{d.tasks === 1 ? '' : 's'}{d.minutes ? `, ${formatMinutes(d.minutes)} left` : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div role="radiogroup" aria-label="How to catch up" className="space-y-2 sm:col-span-2">
                {([
                  ['priority', 'Most important first (recommended)', 'Due reviews, practice exams and high-priority tasks get the first free room, and work on a gap your brain model found goes ahead of other work of the same priority. Low-priority work that cannot fit in time is skipped, so you are not buried.'],
                  ['fit', 'Fit them into free time', 'Missed tasks go, in order, to the first days from today that still have room.'],
                  ['shift', 'Push my plan back', 'Everything from the first missed day moves back by the study days you missed, so the order and spacing stay the same. Your plan ends later.'],
                ] as const).map(([id, label, hint]) => (
                  <label key={id} className={cn('flex cursor-pointer gap-2 rounded-lg border p-3 text-sm', opts.mode === id ? 'border-primary bg-primary-soft' : 'border-line')}>
                    <input type="radio" name="catchup-mode" className="mt-0.5 shrink-0 accent-[var(--color-primary)]" checked={opts.mode === id} onChange={() => set({ mode: id })} />
                    <span>
                      <span className="block font-medium text-ink">{label}</span>
                      <span className="block text-xs text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
              {opts.mode !== 'shift' && saved && saved.week.some((m) => m > 0) && (
                <label className="flex items-start gap-2 text-sm text-ink sm:col-span-2">
                  <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={Boolean(opts.week)} onChange={(e) => set({ week: e.target.checked ? saved.week : undefined })} />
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
              {opts.mode === 'priority' && (
                <Field label="Most catch-up a day" hint="Spreads missed work over several days instead of piling it on tomorrow.">
                  {(id) => (
                    <Select id={id} value={opts.maxExtraPerDay ?? 0} onChange={(e) => set({ maxExtraPerDay: Number(e.target.value) })}>
                      {EXTRAS.map((m) => <option key={m} value={m}>{m ? `${formatMinutes(m)} extra` : 'No extra limit'}</option>)}
                    </Select>
                  )}
                </Field>
              )}
              {opts.mode === 'priority' && (
                <label className="flex items-start gap-2 text-sm text-ink sm:col-span-2">
                  <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={Boolean(opts.makeRoom)} onChange={(e) => set({ makeRoom: e.target.checked })} />
                  <span>Make room for due reviews and practice exams <span className="text-muted">(when one cannot fit within 3 days for reviews or 7 for exams, low- and medium-priority upcoming tasks move later; reviews, exams and high-priority work never move)</span></span>
                </label>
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
                <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={opts.skipRepeating} onChange={(e) => set({ skipRepeating: e.target.checked })} />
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
                    <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked onChange={() => toggleKeep(m.task.id, true)} aria-label={`Include ${m.task.title}`} />
                    <span className="min-w-0 flex-1 break-words text-ink">
                      {m.task.title}
                      {m.reason && <Badge tone={REASON_TONE[m.reason]} className="ml-1.5 align-middle">{REASONS[m.reason]}</Badge>}
                      {m.late && <Badge tone="danger" className="ml-1.5 align-middle">Later than ideal</Badge>}
                      {m.reason === 'brain' && brainHits.get(m.task.id) && <span className="block text-xs text-muted">🧠 {brainHits.get(m.task.id)!.short}: {brainHits.get(m.task.id)!.text} {brainHits.get(m.task.id)!.why}</span>}
                    </span>
                    <span className="shrink-0 text-right text-xs text-muted">
                      {fmt(m.task.scheduled_date!)} → {m.to ? <span className="font-medium text-ink">{fmt(m.to)}</span> : <Badge tone="neutral">Skip</Badge>}
                      {m.to && m.minutes !== (m.task.estimated_minutes ?? 0) && <span className="block">{formatMinutes(m.minutes)} left</span>}
                    </span>
                  </li>
                ))}
              </ul>
              {plan.moves.length > SHOWN && <p className="mt-1 text-xs text-muted">and {plan.moves.length - SHOWN} more</p>}
              <p className="mt-1 text-xs text-muted">Untick a change to leave that task where it is.</p>
            </div>
            {kept.length > 0 && (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-ink">Left as is ({kept.length})</p>
                <ul className="space-y-1">
                  {kept.map((t) => (
                    <li key={t.id} className="flex items-start gap-2 rounded-lg border border-dashed border-line px-2 py-1.5 text-sm text-muted">
                      <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={false} onChange={() => toggleKeep(t.id, false)} aria-label={`Include ${t.title}`} />
                      <span className="min-w-0 flex-1 break-words">{t.title}</span>
                      {t.scheduled_date && <span className="shrink-0 text-xs">{fmt(t.scheduled_date)}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {plan.days.length > 0 && <DayBars days={plan.days} />}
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

/** Before and after bars for each day whose load changes, with that day's limit marked. */
/** Open tasks that work on a brain-model gap, by task id. */
function brainTasks(tasks: StudyTask[], focus: BrainFocus[], topics: Parameters<typeof taskCodes>[1]): Map<string, BrainFocus> {
  const out = new Map<string, BrainFocus>()
  if (!focus.length) return out
  for (const t of tasks) {
    if (t.status !== 'todo' && t.status !== 'in_progress') continue
    const f = focusForCodes(taskCodes(t, topics), focus)
    if (f) out.set(t.id, f)
  }
  return out
}

function DayBars({ days }: { days: DayLoad[] }) {
  const top = Math.max(1, ...days.map((d) => Math.max(d.before, d.after, d.cap)))
  const pct = (m: number) => `${Math.min(100, (m / top) * 100)}%`
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink">Your days before and after</p>
      <ul className="space-y-1.5" aria-label="Day load after catch up">
        {days.map((d) => {
          const over = d.cap > 0 && d.after > d.cap
          return (
            <li key={d.date} className="grid grid-cols-[5.5rem_1fr] items-center gap-2 text-xs sm:grid-cols-[7rem_1fr_11rem]">
              <span className="font-medium text-ink">{fmt(d.date)}</span>
              <span className="relative block space-y-0.5" aria-hidden>
                <span className="block h-1.5 rounded-full bg-surface-2"><span className="block h-full rounded-full bg-muted/40" style={{ width: pct(d.before) }} /></span>
                <span className="block h-2.5 rounded-full bg-surface-2"><span className={cn('block h-full rounded-full', over ? 'bg-danger' : d.after < d.before ? 'bg-accent' : 'bg-primary')} style={{ width: pct(d.after) }} /></span>
                {d.cap > 0 && <span className="absolute -top-0.5 bottom-[-2px] w-0.5 rounded bg-ink/50" style={{ left: pct(d.cap) }} />}
              </span>
              <span className={cn('col-span-2 sm:col-span-1 sm:text-right', over ? 'text-danger' : 'text-muted')}>
                {formatMinutes(d.before)} → <span className="font-medium">{formatMinutes(d.after)}</span>{d.cap ? ` of ${formatMinutes(d.cap)}` : ''}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-1 text-xs text-muted">Thin bar: before. Thick bar: after. The line is that day's limit.</p>
    </div>
  )
}
