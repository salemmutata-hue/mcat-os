import { CalendarCheck, CalendarSearch, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Select } from '@/components/ui'
import type { StudyTask } from '@/data/types'
import { env } from '@/lib/env'
import { formatMinutes } from '@/lib/dates'
import { applySync, busyTimes, CALENDAR_NAME, connectCalendar, currentToken, ensureCalendar, freeByWeekday, lastSync, listEvents, planSync, type SyncPlan } from '@/lib/googleCalendar'

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong with Google Calendar.')

async function token(): Promise<string> {
  return currentToken() ?? (await connectCalendar(env.googleClientId!))
}

/** Puts planner tasks into a separate "MCAT OS study plan" Google calendar, after showing what will change. */
export function GoogleCalendarSync({ tasks, from, to, skipFinished }: { tasks: StudyTask[]; from: string; to: string; skipFinished: boolean }) {
  const [busy, setBusy] = useState<'preview' | 'sync' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [plan, setPlan] = useState<{ plan: SyncPlan; calId: string; tok: string; key: string } | null>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const key = `${from}|${to}|${skipFinished}`
  const last = lastSync()
  if (!env.googleClientId) return null

  async function preview() {
    setBusy('preview')
    setError(null)
    setDone(null)
    try {
      const tok = await token()
      const calId = await ensureCalendar(tok)
      const existing = await listEvents(tok, calId, from, to)
      setPlan({ plan: planSync(tasks, existing, from, to, skipFinished), calId, tok, key })
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(null)
    }
  }

  async function sync() {
    if (!plan) return
    setBusy('sync')
    setError(null)
    try {
      await applySync(plan.tok, plan.calId, plan.plan, fetch, (n, total) => setProgress(`${n} of ${total}`))
      const p = plan.plan
      setDone(`Done: ${p.add.length} added, ${p.update.length} updated, ${p.remove.length} removed in "${CALENDAR_NAME}".`)
      setPlan(null)
    } catch (e) {
      setError(`${message(e)} Some changes may already be in your calendar; preview again to see what is left.`)
    } finally {
      setBusy(null)
      setProgress(null)
    }
  }

  const p = plan && plan.key === key ? plan.plan : null
  const changes = p ? p.add.length + p.update.length + p.remove.length : 0
  return (
    <div className="space-y-2 rounded-xl border border-line p-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <CalendarCheck className="size-4 text-primary" /> Sync with Google Calendar
      </p>
      <p className="text-xs text-muted">
        Uses its own calendar, "{CALENDAR_NAME}", so your other calendars are never touched. Tasks become all-day events marked as free. You see every change before it is made.
        {last && ` Last synced ${new Date(last).toLocaleString()}.`}
      </p>
      {error && <Alert tone="error">{error}</Alert>}
      {done && <Alert tone="success">{done}</Alert>}
      {p ? (
        changes === 0 ? (
          <Alert tone="info">Your calendar already matches these {p.unchanged} task{p.unchanged === 1 ? '' : 's'}. Nothing to change.</Alert>
        ) : (
          <div className="space-y-2">
            <ul className="flex flex-wrap gap-1.5 text-xs font-medium">
              <li className="rounded-full bg-tint-2-soft px-2.5 py-1 text-tint-2">+ {p.add.length} new</li>
              <li className="rounded-full bg-tint-5-soft px-2.5 py-1 text-tint-5">↻ {p.update.length} changed</li>
              <li className="rounded-full bg-danger-soft px-2.5 py-1 text-danger">− {p.remove.length} removed</li>
              <li className="rounded-full bg-surface-2 px-2.5 py-1 text-muted">{p.unchanged} already there</li>
            </ul>
            {p.remove.length > 0 && <p className="text-xs text-muted">Removed means tasks deleted, moved out of these dates{skipFinished ? ', finished' : ''} or skipped in the planner.</p>}
            <Button onClick={() => void sync()} loading={busy === 'sync'} disabled={busy !== null}>
              <RefreshCw className="size-4" /> {busy === 'sync' && progress ? `Syncing ${progress}` : `Make these ${changes} change${changes === 1 ? '' : 's'}`}
            </Button>
          </div>
        )
      ) : (
        <Button variant="secondary" onClick={() => void preview()} loading={busy === 'preview'} disabled={busy !== null}>
          <CalendarCheck className="size-4" /> {currentToken() ? 'Preview sync' : 'Connect and preview sync'}
        </Button>
      )}
    </div>
  )
}

const HOURS = Array.from({ length: 24 }, (_, h) => h)
const hourLabel = (h: number) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: 'numeric' })
const SHARES = [1, 0.75, 0.5, 0.25]
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Reads busy times from your main Google calendar and turns the free time into study hours per weekday. */
export function FreeTimeFromGoogle({ start, onUse }: { start: string; onUse(week: number[]): void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [found, setFound] = useState<{ busy: Awaited<ReturnType<typeof busyTimes>>; days: number } | null>(null)
  const [from, setFrom] = useState(8)
  const [until, setUntil] = useState(22)
  const [share, setShare] = useState(0.5)
  if (!env.googleClientId) return null
  const DAYS = 28

  async function read() {
    setBusy(true)
    setError(null)
    try {
      const tok = await token()
      setFound({ busy: await busyTimes(tok, start, DAYS), days: DAYS })
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }

  const free = found ? freeByWeekday(found.busy, start, found.days, from, until) : null
  const study = free ? free.week.map((m) => Math.min(Math.floor((m * share) / 30) * 30, 12 * 60)) : null

  return (
    <div className="space-y-2 rounded-xl border border-dashed border-line p-3">
      {!found ? (
        <>
          <Button type="button" variant="secondary" size="sm" onClick={() => void read()} loading={busy} disabled={busy}>
            <CalendarSearch className="size-4" /> Check my Google Calendar
          </Button>
          <p className="text-xs text-muted">Reads only when you are busy over the next 4 weeks (no event names or details), then suggests hours for each weekday. Nothing is saved until you use them.</p>
        </>
      ) : (
        <>
          <p className="text-sm font-medium text-ink">Free time in Google Calendar, next 4 weeks ({found.busy.length} busy block{found.busy.length === 1 ? '' : 's'})</p>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs text-muted">
              Day starts
              <Select className="mt-1 h-8! px-2! py-1! text-xs!" value={from} onChange={(e) => setFrom(Number(e.target.value))}>
                {HOURS.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
              </Select>
            </label>
            <label className="text-xs text-muted">
              Day ends
              <Select className="mt-1 h-8! px-2! py-1! text-xs!" value={until} onChange={(e) => setUntil(Number(e.target.value))}>
                {HOURS.filter((h) => h > from).concat(24).map((h) => <option key={h} value={h}>{h === 24 ? 'Midnight' : hourLabel(h)}</option>)}
              </Select>
            </label>
            <label className="text-xs text-muted">
              Study
              <Select className="mt-1 h-8! px-2! py-1! text-xs!" value={share} onChange={(e) => setShare(Number(e.target.value))}>
                {SHARES.map((s) => <option key={s} value={s}>{s * 100}% of it</option>)}
              </Select>
            </label>
          </div>
          <ul className="grid grid-cols-7 gap-1 text-center text-[11px]">
            {WEEKDAYS.map((w, i) => (
              <li key={w} className="rounded-md bg-surface-2 px-0.5 py-1">
                <span className="block font-semibold text-ink">{w}</span>
                <span className="block text-muted" title="Free on average">{formatMinutes(free!.week[i])}</span>
                <span className="block font-semibold text-primary">{study![i] ? formatMinutes(study![i]) : 'Rest'}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted">Grey: free on average. Green: suggested study time (capped at 12h).</p>
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => onUse(study!)} disabled={study!.every((m) => m === 0)}>Use these hours</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setFound(null)}>Close</Button>
          </div>
        </>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
