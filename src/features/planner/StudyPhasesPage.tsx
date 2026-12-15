import { CalendarPlus, ChevronDown, Layers, Minus, Plus, Save, Wand2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { evenWeek, loadAvailability, saveAvailability, type Availability } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { addDays, formatMinutes, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { DaysOff, WeekHours } from './Availability'
import {
  CAPACITIES,
  cleanPhasePlan,
  currentPhase,
  defaultPhasePlan,
  phaseBlocks,
  phaseTimeline,
  suggestDays,
  type PhasePlan,
} from './phases'

const BAR = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3', 'bg-tint-4', 'bg-tint-5', 'bg-tint-6']
const SOFT = ['bg-tint-1-soft', 'bg-tint-2-soft', 'bg-tint-3-soft', 'bg-tint-4-soft', 'bg-tint-5-soft', 'bg-tint-6-soft']
const MAX_DAILY = [60, 120, 180, 240, 300, 360, 420, 480, 600, 720]
const fmt = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const fmtDay = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** Six adjustable study phases from today to the exam, sized to your real week. */
export function StudyPhasesPage() {
  const today = todayKey()
  const { repo, invalidate } = useData()
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const examDate = profileQ.data?.exam_date ?? null
  const savedPlan = profileQ.data ? cleanPhasePlan(profileQ.data.preferences?.phases) : null

  const [edited, setPlan] = useState<PhasePlan | null>(null)
  const [avail, setAvail] = useState<Availability>(() => loadAvailability() ?? { week: evenWeek(240, [0]), daysOff: [] })
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedNote, setSavedNote] = useState(false)
  const [open, setOpen] = useState<number | null>(null)

  // Your edits win until you save; before that, the saved plan or a suggested split.
  const plan = profileQ.data ? (edited ?? savedPlan ?? defaultPhasePlan(today, examDate)) : null

  const timeline = plan ? phaseTimeline(plan, avail, examDate) : null
  const now = timeline ? currentPhase(timeline, today) : null

  if (profileQ.loading && !profileQ.data) return <Spinner label="Loading your phases" />
  if (profileQ.error) return <Alert tone="error" title="Could not load your profile">{profileQ.error.message}</Alert>
  if (!plan || !timeline) return null

  const change = (p: Partial<PhasePlan>) => {
    setPlan({ ...plan, ...p })
    setDirty(true)
    setSavedNote(false)
  }
  const changeAvail = (a: Availability) => {
    setAvail(a)
    saveAvailability(a) // shared with the review schedule and Catch up
  }
  const setDays = (i: number, n: number) => change({ days: plan.days.map((d, j) => (j === i ? Math.max(0, Math.min(730, n)) : d)) })
  const total = plan.days.reduce((a, b) => a + b, 0)

  async function save() {
    if (!plan) return
    setSaving(true)
    setError(null)
    try {
      await savePreference(repo, 'phases', plan)
      setDirty(false)
      setSavedNote(true)
      invalidate()
    } catch (e) {
      setError(`Could not save your phases: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Study phases"
        description="Six stretches from your baseline to test day. Change any phase's length; hours come from your real week and how hard you want to push."
        actions={
          <Button onClick={() => void save()} loading={saving} disabled={saving || (!dirty && Boolean(savedPlan))}>
            <Save className="size-4" /> {savedPlan ? 'Save changes' : 'Save my phases'}
          </Button>
        }
      />
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {savedNote && <Alert tone="success" className="mb-4">Saved. The Coach now shows your current phase.</Alert>}
      {!examDate && (
        <Alert tone="warning" className="mb-4">
          No exam date yet, so the phases use a sample 20-week length. <Link to="/settings" className="font-medium text-primary hover:underline">Set your exam date</Link> to fit them to it.
        </Alert>
      )}

      <Card className="mb-6">
        <CardHeader
          title="Your timeline"
          icon={<Layers className="size-4" />}
          description={`${fmt(plan.start)} → ${fmt(timeline.end)} · ${plural(total, 'day')}${examDate ? ` · exam ${fmtDay(examDate)}` : ''}`}
        />
        <CardBody className="space-y-3 pt-0">
          <div className="flex h-9 overflow-hidden rounded-lg border border-line" role="img" aria-label="Phase timeline">
            {timeline.spans.map((s, i) => s.days > 0 && (
              <button
                key={s.phase.id}
                type="button"
                title={`${s.phase.name}: ${fmt(s.from)} – ${fmt(s.to)}`}
                onClick={() => setOpen(open === i ? null : i)}
                style={{ flexGrow: s.days }}
                className={cn('relative min-w-6 basis-0 text-xs font-semibold text-white', BAR[i], now?.phase.id === s.phase.id && 'ring-2 ring-inset ring-ink')}
              >
                <span aria-hidden>{s.phase.emoji}</span>
              </button>
            ))}
          </div>
          {now ? (
            <p className="text-sm text-ink">
              <span aria-hidden>{now.phase.emoji}</span> Today you are in <span className="font-semibold">phase {now.phase.n}: {now.phase.name}</span>, until {fmtDay(now.to)}.
            </p>
          ) : (
            <p className="text-sm text-muted">{today < plan.start ? `Phase 1 starts ${fmtDay(plan.start)}.` : 'Today is outside your phases.'}</p>
          )}
          {timeline.slack != null && timeline.slack < 0 && (
            <Alert tone="warning">Your phases run {plural(-timeline.slack, 'day')} past your exam. Shorten a phase or use “Fit to my exam date”.</Alert>
          )}
          {timeline.slack != null && timeline.slack > 0 && (
            <p className="text-xs text-muted">Phase 6 ends {plural(timeline.slack, 'day')} before your exam{timeline.slack > 3 ? '. Add those days to a phase, or use “Fit to my exam date”.' : '.'}</p>
          )}
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Phase 1 starts" className="w-44">
              {(id) => <Input id={id} type="date" value={plan.start} onChange={(e) => e.target.value && change({ start: e.target.value })} />}
            </Field>
            {examDate && (
              <Button variant="secondary" onClick={() => change({ days: suggestDays(plan.start, examDate) })}>
                <Wand2 className="size-4" /> Fit to my exam date
              </Button>
            )}
          </div>
        </CardBody>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="When you can study" description="Your real week, with work and other commitments taken out. Also used by Catch up and the review schedule." />
          <CardBody className="space-y-4 pt-0">
            <WeekHours week={avail.week} onChange={(week) => changeAvail({ ...avail, week })} />
            <DaysOff days={avail.daysOff} min={today} onChange={(daysOff) => changeAvail({ ...avail, daysOff })} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Workload capacity" description="How much of that free time to actually plan. Slack is what lets you absorb a missed day." />
          <CardBody className="space-y-4 pt-0">
            <div role="radiogroup" aria-label="Workload capacity" className="space-y-2">
              {CAPACITIES.map((c) => (
                <label key={c.value} className={cn('flex cursor-pointer gap-2 rounded-lg border p-3 text-sm', plan.capacity === c.value ? 'border-primary bg-primary-soft' : 'border-line')}>
                  <input type="radio" name="capacity" className="mt-0.5 accent-[var(--color-primary)]" checked={plan.capacity === c.value} onChange={() => change({ capacity: c.value })} />
                  <span>
                    <span className="block font-medium text-ink">{c.label}</span>
                    <span className="block text-xs text-muted">{c.hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <Field label="Never plan more than" hint="A cap for long free days, so a day off does not become a 12-hour day.">
              {(id) => (
                <Select id={id} value={plan.maxDaily} onChange={(e) => change({ maxDaily: Number(e.target.value) })}>
                  {(MAX_DAILY.includes(plan.maxDaily) ? MAX_DAILY : [...MAX_DAILY, plan.maxDaily].sort((a, b) => a - b)).map((m) => <option key={m} value={m}>{formatMinutes(m)} a day</option>)}
                </Select>
              )}
            </Field>
          </CardBody>
        </Card>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-ink">The six phases</h2>
      <ol className="mb-6 space-y-3">
        {timeline.spans.map((s, i) => {
          const expanded = open === i
          const isNow = now?.phase.id === s.phase.id
          return (
            <li key={s.phase.id} className={cn('rounded-2xl border border-line', SOFT[i], isNow && 'ring-2 ring-primary/60')}>
              <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-full text-lg', BAR[i])} aria-hidden>{s.phase.emoji}</span>
                <button type="button" className="min-w-0 flex-1 basis-48 text-left" onClick={() => setOpen(expanded ? null : i)} aria-expanded={expanded}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{s.phase.n}. {s.phase.name}</span>
                    {isNow && <Badge tone="primary">Now</Badge>}
                    <ChevronDown className={cn('size-4 text-muted transition-transform', expanded && 'rotate-180')} />
                  </span>
                  <span className="block text-xs text-muted">
                    {s.days > 0 ? `${fmt(s.from)} – ${fmt(s.to)} · ${plural(s.studyDays, 'study day')} · about ${formatMinutes(s.minutes)} planned` : 'Skipped (0 days)'}
                  </span>
                </button>
                <div className="ml-auto flex items-center gap-1" role="group" aria-label={`${s.phase.name} length`}>
                  <Button variant="ghost" size="sm" aria-label={`One week less of ${s.phase.name}`} onClick={() => setDays(i, s.days - 7)} disabled={s.days === 0}><Minus className="size-4" /></Button>
                  <Input
                    type="number"
                    min={0}
                    max={730}
                    aria-label={`Days of ${s.phase.name}`}
                    className="h-9! w-16! shrink-0 px-2! text-center"
                    value={s.days}
                    onChange={(e) => setDays(i, Number(e.target.value) || 0)}
                  />
                  <span className="whitespace-nowrap text-xs text-muted">days</span>
                  <Button variant="ghost" size="sm" aria-label={`One week more of ${s.phase.name}`} onClick={() => setDays(i, s.days + 7)}><Plus className="size-4" /></Button>
                </div>
              </div>
              {expanded && (
                <div className="space-y-3 border-t border-line bg-surface/70 p-3 text-sm sm:p-4">
                  <p className="text-ink">{s.phase.goal}</p>
                  <ul className="list-disc space-y-1 pl-5 text-ink">
                    {s.phase.focus.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                  <div>
                    <p className="mb-1 text-xs font-semibold text-muted">Mix of your study time</p>
                    <div className="flex flex-wrap gap-1.5">
                      {s.phase.mix.map((m) => (
                        <span key={m.label} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink">
                          {m.label} · {m.type === 'practice_exam' ? 'once a week' : `${Math.round((m.share / s.phase.mix.filter((x) => x.type !== 'practice_exam').reduce((a, x) => a + x.share, 0)) * 100)}%`}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted"><span className="font-semibold">Move on when:</span> {s.phase.exit}</p>
                </div>
              )}
            </li>
          )
        })}
      </ol>

      <PlanWeek plan={plan} avail={avail} tasksLoading={tasksQ.loading && !tasksQ.data} tasks={tasksQ.data ?? []} today={today} />
    </>
  )
}

/** Proposes this phase's blocks for the next 7 days, sized to what is left of each day, and adds them after a preview. */
function PlanWeek({ plan, avail, tasks, tasksLoading, today }: { plan: PhasePlan; avail: Availability; tasks: Parameters<typeof phaseBlocks>[2]; tasksLoading: boolean; today: string }) {
  const { repo, invalidate } = useData()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState<number | null>(null)
  const to = toDateKey(addDays(parseDateKey(today), 6))
  const blocks = useMemo(() => phaseBlocks(plan, avail, tasks, today, to), [plan, avail, tasks, today, to])
  const byDay = useMemo(() => {
    const m = new Map<string, typeof blocks>()
    for (const b of blocks) m.set(b.date, [...(m.get(b.date) ?? []), b])
    return [...m.entries()]
  }, [blocks])

  async function add() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      for (const b of blocks) {
        await repo.createTask(b.task)
        n++
      }
      setAdded(n)
    } catch (e) {
      setError(`${n ? `Added ${n}, then stopped: ` : ''}${e instanceof Error ? e.message : String(e)}`)
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title="Plan the next 7 days from your phase"
        icon={<CalendarPlus className="size-4" />}
        description="Blocks follow each day's phase mix and fill only the time your existing tasks leave free. Nothing is added until you confirm."
      />
      <CardBody className="space-y-3 pt-0">
        {tasksLoading ? (
          <Spinner label="Loading your planner" />
        ) : added != null ? (
          <Alert tone="success">Added {plural(added, 'block')} to your planner. <Link to="/planner" className="font-medium text-primary hover:underline">Open the planner</Link></Alert>
        ) : blocks.length === 0 ? (
          <p className="text-sm text-muted">Nothing to add: the next 7 days are either outside your phases, rest days, or already full for your capacity.</p>
        ) : (
          <>
            <ul className="space-y-2">
              {byDay.map(([day, list]) => (
                <li key={day} className="rounded-lg border border-line p-2">
                  <p className="mb-1 text-xs font-semibold text-ink">{fmtDay(day)} <span className="font-normal text-muted">· {formatMinutes(list.reduce((a, b) => a + (b.task.estimated_minutes ?? 0), 0))}</span></p>
                  <div className="flex flex-wrap gap-1.5">
                    {list.map((b) => <span key={b.task.title} className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs text-ink">{b.task.title} · {formatMinutes(b.task.estimated_minutes ?? 0)}</span>)}
                  </div>
                </li>
              ))}
            </ul>
            {error && <Alert tone="error">{error}</Alert>}
            <Button onClick={() => void add()} loading={busy} disabled={busy}>
              <CalendarPlus className="size-4" /> Add {plural(blocks.length, 'block')} to my planner
            </Button>
            <p className="text-xs text-muted">Changed your mind later? Settings → Clear a plan → “Study phase blocks” removes the open ones.</p>
          </>
        )}
      </CardBody>
    </Card>
  )
}
