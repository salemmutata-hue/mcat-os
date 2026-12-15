import { Activity, BedDouble, Gauge } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, RateBar, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { addDays, formatMinutes, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import {
  addRecovery, BASELINE_DAYS, loadDays, loadStatus, PREF_KEY, readiness, readRecovery, VERDICT, weeklyAccuracy, ZONES,
  type LoadDay, type LoadStatus, type Readiness, type RecoveryEntry, type Signal,
} from './load'

const SIGNAL: Record<Signal, { dot: string; word: string }> = {
  good: { dot: 'bg-tint-5', word: 'Good' },
  ok: { dot: 'bg-tint-2', word: 'OK' },
  low: { dot: 'bg-tint-4', word: 'Low' },
  unknown: { dot: 'bg-line', word: 'Not logged' },
}
const ENERGY = ['😩', '😕', '😐', '🙂', '⚡']

function Part({ label, signal, value }: { label: string; signal: Signal; value: string }) {
  return (
    <div className="rounded-xl bg-surface p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted"><span className={cn('size-2.5 rounded-full', SIGNAL[signal].dot)} aria-hidden />{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-ink">{value}</p>
      <p className="text-xs text-muted">{SIGNAL[signal].word}</p>
    </div>
  )
}

function RecoveryForm({ today, log }: { today: string; log: RecoveryEntry[] }) {
  const cur = log.find((e) => e.day === today)
  const [sleep, setSleep] = useState(cur?.sleep != null ? String(cur.sleep) : '')
  const [energy, setEnergy] = useState<number | null>(cur?.energy ?? null)
  const save = useMutation((r, next: RecoveryEntry[]) => savePreference(r, PREF_KEY, next))
  const hours = sleep.trim() === '' ? null : Number(sleep)
  const bad = hours != null && (!Number.isFinite(hours) || hours < 0 || hours > 16)
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        if (bad) return
        void save.run(addRecovery(log, { day: today, sleep: hours, energy }))
      }}
    >
      <label className="text-sm text-ink">
        <span className="mb-1 block text-xs text-muted">Sleep last night (hours)</span>
        <input type="number" inputMode="decimal" step="0.5" min="0" max="16" value={sleep} onChange={(e) => setSleep(e.target.value)} className="h-11 w-28 rounded-lg border border-line bg-surface px-3 text-base text-ink" />
      </label>
      <div>
        <span className="mb-1 block text-xs text-muted">Energy right now</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Energy right now">
          {ENERGY.map((e, i) => (
            <button key={e} type="button" role="radio" aria-checked={energy === i + 1} aria-label={`Energy ${i + 1} of 5`} onClick={() => setEnergy(energy === i + 1 ? null : i + 1)}
              className={cn('grid size-11 place-items-center rounded-lg border text-xl', energy === i + 1 ? 'border-primary bg-primary/10' : 'border-line bg-surface')}>
              {e}
            </button>
          ))}
        </div>
      </div>
      <Button type="submit" loading={save.pending} disabled={bad}>Save</Button>
      {bad && <p className="w-full text-sm text-tint-4">Enter hours between 0 and 16.</p>}
      {save.error && <Alert tone="error">{save.error}</Alert>}
    </form>
  )
}

function ReadinessCard({ r, today, log }: { r: Readiness; today: string; log: RecoveryEntry[] }) {
  const v = VERDICT[r.verdict]
  return (
    <div className="rounded-2xl border border-line bg-tint-1-soft p-5">
      <p className="text-sm text-muted">Today’s readiness</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-ink"><span aria-hidden>{v.emoji}</span> {v.label}</p>
      <p className="mt-1 max-w-2xl text-sm text-ink">{v.advice}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Part label="Sleep" signal={r.sleep.signal} value={r.sleep.value != null ? `${r.sleep.value} h` : '—'} />
        <Part label={r.energy.from === 'check-in' ? 'Mood (check-in)' : 'Energy'} signal={r.energy.signal} value={r.energy.value != null ? `${ENERGY[r.energy.value - 1]} ${r.energy.value}/5` : '—'} />
        <Part label="Load" signal={r.load.signal} value={r.load.signal === 'unknown' ? '—' : SIGNAL[r.load.signal].word} />
      </div>
      <p className="mt-2 text-xs text-muted">The weakest part decides the day: any Low means go light, any OK means a normal day. Sleep 7 h+ is good, 6–7 h OK.</p>
      <div className="mt-4 border-t border-line pt-3"><RecoveryForm key={today} today={today} log={log} /></div>
    </div>
  )
}

/** A horizontal scale from 0 to 2 with the four zones and a pointer at your ratio. */
function LoadScale({ s }: { s: LoadStatus }) {
  const z = ZONES[s.zone]
  const pos = s.ratio == null ? null : Math.min(2, s.ratio) / 2
  const bands = [
    { from: 0, to: 0.8, cls: 'bg-tint-1' },
    { from: 0.8, to: 1.3, cls: 'bg-tint-5' },
    { from: 1.3, to: 1.5, cls: 'bg-tint-2' },
    { from: 1.5, to: 2, cls: 'bg-tint-4' },
  ]
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className={cn('rounded-full px-3 py-1 text-sm font-semibold', z.tone)}><span aria-hidden>{z.emoji}</span> {z.label}{s.ratio != null && ` · ${s.ratio.toFixed(2)}×`}</p>
        <p className="text-sm text-muted">This week <span className="font-semibold text-ink">{formatMinutes(s.acute)}</span> · your usual week <span className="font-semibold text-ink">{formatMinutes(s.chronic)}</span></p>
      </div>
      <div className="relative mt-4 h-4" role="img" aria-label={s.ratio == null ? 'No ratio yet' : `Load ratio ${s.ratio.toFixed(2)}`}>
        <div className="flex h-full overflow-hidden rounded-full opacity-80">
          {bands.map((b) => <span key={b.from} className={b.cls} style={{ width: `${((b.to - b.from) / 2) * 100}%` }} />)}
        </div>
        {pos != null && <span className="absolute -top-1.5 h-7 w-1.5 -translate-x-1/2 rounded-full bg-ink ring-2 ring-surface" style={{ left: `${pos * 100}%` }} />}
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-muted" aria-hidden>
        {[0, 0.8, 1.3, 1.5, 2].map((v) => <span key={v} className={cn('absolute', v === 0 ? '' : v === 2 ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: `${(v / 2) * 100}%` }}>{v === 2 ? '2+' : v}</span>)}
      </div>
      <p className="mt-2 text-sm text-ink">{z.advice}</p>
    </div>
  )
}

function DayBars({ days }: { days: LoadDay[] }) {
  const max = Math.max(60, ...days.map((d) => d.minutes))
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px]" role="img" aria-label="Study minutes per day, last 28 days">
        {days.map((d, i) => (
          <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${parseDateKey(d.day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${formatMinutes(d.minutes)}, ${d.questions} questions`}>
            <span className={cn('block rounded-t-sm', i >= days.length - 7 ? 'bg-accent' : 'bg-primary/60', d.minutes === 0 && 'bg-line')} style={{ height: `${d.minutes ? Math.max(4, (d.minutes / max) * 100) : 2}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-muted"><span>4 weeks ago</span><span>Last 7 days</span></div>
    </div>
  )
}

/** Garmin-style Training Load & Readiness from your Study Log, cards, answers, sleep and energy. */
export function TrainingLoadPage() {
  const today = todayKey()
  const q = useRepoQuery('training-load', async (r) => {
    const since = addDays(parseDateKey(today), -60)
    const [profile, sessions, reviews, attempts, reflections] = await Promise.all([
      r.getProfile(), r.listSessions({ since: since.toISOString() }), r.listFlashcardReviews(since.toISOString()).catch(() => []), r.listAttempts(),
      r.listReflections(toDateKey(since)).catch(() => []),
    ])
    return { profile, sessions, reviews, attempts, reflections }
  })
  if (q.loading && !q.data) return <Spinner label="Adding up your load" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load your records">{q.error.message}</Alert>
  if (!q.data) return null
  const d = q.data
  const input = { today, sessions: d.sessions, reviews: d.reviews, attempts: d.attempts }
  const days = loadDays(input)
  const status = loadStatus(days)
  const log = readRecovery(d.profile?.preferences)
  const r = readiness(today, log, d.reflections, status)
  const weeks = weeklyAccuracy(d.attempts, today)
  return (
    <>
      <PageHeader title="Training Load & Readiness" description="Like a sports watch for studying: how hard this week is next to your usual, how recovered you are, and whether your accuracy is moving. Built only from what you logged." />
      <ReadinessCard r={r} today={today} log={log} />

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Training load" icon={<Gauge className="size-4" />} description="Last 7 days vs your weekly average over the last 28" />
          <CardBody className="space-y-4 pt-0">
            <LoadScale s={status} />
            <DayBars days={days} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Performance trend" icon={<Activity className="size-4" />} description="Accuracy per week (Mon–Sun), with the likely range. Weeks need 10+ answers." />
          <CardBody className="space-y-2.5 pt-0">
            {weeks.map((w, i) => (
              <RateBar key={w.from} label={i === weeks.length - 1 ? 'This week' : `Week of ${parseDateKey(w.from).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`} p={w.p} bar={i === weeks.length - 1 ? 'bg-accent' : 'bg-tint-1'} />
            ))}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="How this is worked out" icon={<BedDouble className="size-4" />} />
        <CardBody className="space-y-1 pt-0 text-sm text-muted">
          <p>Load = minutes in your Study Log (focus blocks included) + flashcard review time + time on answered questions (only on days without a question session in the Study Log, so nothing counts twice).</p>
          <p>The ratio is this week’s load divided by your usual week. It needs {BASELINE_DAYS} days of records. The 0.8–1.3 “productive” band is a rule of thumb from sports training research, not an MCAT study, so treat it as a nudge.</p>
          <p>Sleep and energy are saved in your profile, one entry per day. With no energy entry, yesterday’s check-in mood is used.</p>
        </CardBody>
      </Card>
    </>
  )
}
