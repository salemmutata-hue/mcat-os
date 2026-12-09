/**
 * Google Calendar sync, entirely in the browser.
 *
 * Two narrow scopes only:
 * - calendar.app.created: create one secondary calendar ("MCAT OS study plan")
 *   and manage events in calendars this app created. Your other calendars and
 *   events can't be read or changed.
 * - calendar.freebusy: see when you are busy (start and end times only, no
 *   titles or details).
 * The access token is short-lived and kept in memory only.
 */
import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { DriveError, requestGoogleToken } from './googleDrive'

export const CALENDAR_SCOPES = ['https://www.googleapis.com/auth/calendar.app.created', 'https://www.googleapis.com/auth/calendar.freebusy']
export const CALENDAR_NAME = 'MCAT OS study plan'
const CAL_ID_KEY = 'mcat-os:gcal-calendar-id'
const LAST_SYNC_KEY = 'mcat-os:gcal-last-sync'
const BASE = 'https://www.googleapis.com/calendar/v3'

type Fetch = typeof fetch

export class CalendarError extends Error {
  status?: number
  code?: DriveError['code']
  constructor(message: string, status?: number, code?: DriveError['code']) {
    super(message)
    this.name = 'CalendarError'
    this.status = status
    this.code = code
  }
}

let token: { value: string; at: number } | null = null

/** A token from this visit if one is still fresh (Google's last about an hour), else null. */
export function currentToken(now = Date.now()): string | null {
  return token && now - token.at < 50 * 60_000 ? token.value : null
}

/** Opens Google's consent window (must be called from a click). */
export async function connectCalendar(clientId: string): Promise<string> {
  try {
    const value = await requestGoogleToken(clientId, CALENDAR_SCOPES.join(' '))
    token = { value, at: Date.now() }
    return value
  } catch (e) {
    if (e instanceof DriveError) throw new CalendarError(e.message, e.status, e.code)
    throw e
  }
}

export function forgetToken() {
  token = null
}

export function savedCalendarId(storage: Storage = localStorage): string | null {
  return storage.getItem(CAL_ID_KEY)
}

export function lastSync(storage: Storage = localStorage): string | null {
  return storage.getItem(LAST_SYNC_KEY)
}

async function api<T>(tok: string, method: string, path: string, body: unknown, fetchFn: Fetch): Promise<T> {
  const res = await fetchFn(`${BASE}/${path}`, {
    method,
    headers: { Authorization: `Bearer ${tok}`, ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 204) return undefined as T
  if (!res.ok) {
    let detail = ''
    try {
      detail = ((await res.json()) as { error?: { message?: string } }).error?.message ?? ''
    } catch {
      /* body was not JSON */
    }
    const msg =
      res.status === 401 ? 'Your Google sign-in expired. Connect again.'
      : res.status === 403 && /has not been used|is disabled/i.test(detail) ? 'The Google Calendar API is not enabled for the MCAT OS Google Cloud project yet. Enable it, then try again.'
      : res.status === 403 && /insufficient|scope/i.test(detail) ? 'Google did not give calendar access. Connect again and tick both calendar boxes on the Google screen.'
      : `Google Calendar error ${res.status}${detail ? `: ${detail}` : ''}.`
    throw new CalendarError(msg, res.status)
  }
  return (await res.json()) as T
}

/** The "MCAT OS study plan" calendar: the saved one if it still exists, else a new one. */
export async function ensureCalendar(tok: string, fetchFn: Fetch = fetch, storage: Storage = localStorage): Promise<string> {
  const saved = savedCalendarId(storage)
  if (saved) {
    try {
      await api(tok, 'GET', `calendars/${encodeURIComponent(saved)}`, undefined, fetchFn)
      return saved
    } catch (e) {
      // Deleted in Google Calendar (or made on another device's account): make a new one.
      if (!(e instanceof CalendarError) || (e.status !== 404 && e.status !== 403)) throw e
    }
  }
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const cal = await api<{ id: string }>(tok, 'POST', 'calendars', { summary: CALENDAR_NAME, description: 'Study tasks from MCAT OS. Changes made here are replaced on the next sync.', timeZone }, fetchFn)
  storage.setItem(CAL_ID_KEY, cal.id)
  return cal.id
}

/** Google event ids allow only a–v and 0–9, so the task id is hex-encoded. Same task, same event. */
export function eventIdFor(taskId: string): string {
  return `mcat${[...new TextEncoder().encode(taskId)].map((b) => b.toString(16).padStart(2, '0')).join('')}`
}

type SyncTask = Pick<StudyTask, 'id' | 'title' | 'scheduled_date' | 'estimated_minutes' | 'resource_note' | 'notes' | 'status'>

export interface CalEvent {
  id: string
  summary: string
  description?: string
  start: { date: string }
  end: { date: string }
  transparency: 'transparent'
  status?: string
}

/** An all-day event for a task (tasks have a day, not a time), shown as free time. */
export function taskEvent(t: SyncTask): CalEvent {
  const date = t.scheduled_date!
  const description = [t.estimated_minutes ? `About ${t.estimated_minutes} min.` : '', t.resource_note ?? '', t.notes ?? ''].filter(Boolean).join('\n')
  return {
    id: eventIdFor(t.id),
    summary: `${t.status === 'done' ? '✓ ' : ''}${t.title}`,
    ...(description ? { description } : {}),
    start: { date },
    end: { date: toDateKey(addDays(parseDateKey(date), 1)) },
    transparency: 'transparent',
  }
}

const same = (a: CalEvent, b: Partial<CalEvent>) => a.summary === b.summary && (a.description ?? '') === (b.description ?? '') && a.start.date === b.start?.date && a.end.date === b.end?.date

export interface SyncPlan {
  add: CalEvent[]
  update: CalEvent[]
  remove: string[]
  unchanged: number
}

/** What a sync would change in the study-plan calendar between `from` and `to`. */
export function planSync(tasks: SyncTask[], existing: Partial<CalEvent>[], from: string, to: string, skipFinished: boolean): SyncPlan {
  const want = new Map(
    tasks
      .filter((t) => t.scheduled_date && t.scheduled_date >= from && t.scheduled_date <= to && t.status !== 'skipped' && (!skipFinished || t.status !== 'done'))
      .map((t) => [eventIdFor(t.id), taskEvent(t)]),
  )
  const have = new Map(existing.filter((e) => e.id && e.status !== 'cancelled').map((e) => [e.id!, e]))
  const plan: SyncPlan = { add: [], update: [], remove: [], unchanged: 0 }
  for (const [id, ev] of want) {
    const cur = have.get(id)
    if (!cur) plan.add.push(ev)
    else if (same(ev, cur)) plan.unchanged++
    else plan.update.push(ev)
  }
  for (const id of have.keys()) if (!want.has(id)) plan.remove.push(id)
  return plan
}

/** Every event in the study-plan calendar overlapping [from, to]. */
export async function listEvents(tok: string, calId: string, from: string, to: string, fetchFn: Fetch = fetch): Promise<Partial<CalEvent>[]> {
  const out: Partial<CalEvent>[] = []
  let page: string | undefined
  for (let guard = 0; guard < 20; guard++) {
    const params = new URLSearchParams({ timeMin: parseDateKey(from).toISOString(), timeMax: addDays(parseDateKey(to), 1).toISOString(), singleEvents: 'true', maxResults: '2500', ...(page ? { pageToken: page } : {}) })
    const r = await api<{ items?: Partial<CalEvent>[]; nextPageToken?: string }>(tok, 'GET', `calendars/${encodeURIComponent(calId)}/events?${params}`, undefined, fetchFn)
    out.push(...(r.items ?? []))
    if (!r.nextPageToken) break
    page = r.nextPageToken
  }
  return out
}

/** Applies a sync plan. Only the study-plan calendar is touched. */
export async function applySync(tok: string, calId: string, plan: SyncPlan, fetchFn: Fetch = fetch, onStep?: (done: number, total: number) => void, storage: Storage = localStorage) {
  const cal = `calendars/${encodeURIComponent(calId)}/events`
  const total = plan.add.length + plan.update.length + plan.remove.length
  let done = 0
  const step = () => onStep?.(++done, total)
  for (const ev of plan.add) {
    try {
      await api(tok, 'POST', cal, ev, fetchFn)
    } catch (e) {
      // An event deleted earlier keeps its id: bring it back instead.
      if (e instanceof CalendarError && e.status === 409) await api(tok, 'PUT', `${cal}/${ev.id}`, { ...ev, status: 'confirmed' }, fetchFn)
      else throw e
    }
    step()
  }
  for (const ev of plan.update) {
    await api(tok, 'PUT', `${cal}/${ev.id}`, ev, fetchFn)
    step()
  }
  for (const id of plan.remove) {
    try {
      await api(tok, 'DELETE', `${cal}/${id}`, undefined, fetchFn)
    } catch (e) {
      if (!(e instanceof CalendarError) || (e.status !== 404 && e.status !== 410)) throw e
    }
    step()
  }
  storage.setItem(LAST_SYNC_KEY, new Date().toISOString())
}

export interface Busy {
  start: string
  end: string
}

/** Busy times in your main calendar (times only, no event details). */
export async function busyTimes(tok: string, from: string, days: number, fetchFn: Fetch = fetch): Promise<Busy[]> {
  const r = await api<{ calendars?: Record<string, { busy?: Busy[]; errors?: { reason: string }[] }> }>(
    tok,
    'POST',
    'freeBusy',
    { timeMin: parseDateKey(from).toISOString(), timeMax: addDays(parseDateKey(from), days).toISOString(), items: [{ id: 'primary' }] },
    fetchFn,
  )
  const cal = r.calendars?.primary
  if (cal?.errors?.length) throw new CalendarError(`Google could not read your busy times (${cal.errors.map((e) => e.reason).join(', ')}).`)
  return cal?.busy ?? []
}

/**
 * Free minutes on each weekday (Sunday first) inside your waking window,
 * averaged over the days looked at and rounded down to 30 minutes.
 * `dayStart`/`dayEnd` are hours, e.g. 8 and 22.
 */
export function freeByWeekday(busy: Busy[], from: string, days: number, dayStart: number, dayEnd: number): { week: number[]; sampled: number[] } {
  const total = Array(7).fill(0)
  const sampled = Array(7).fill(0)
  for (let i = 0; i < days; i++) {
    const d = addDays(parseDateKey(from), i)
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), dayStart).getTime()
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), dayEnd).getTime()
    if (end <= start) continue
    // Merge overlapping busy blocks inside the window, then subtract.
    const blocks = busy
      .map((b) => [Math.max(Date.parse(b.start), start), Math.min(Date.parse(b.end), end)] as const)
      .filter(([s, e]) => e > s)
      .sort((a, b) => a[0] - b[0])
    let taken = 0
    let curS = -1
    let curE = -1
    for (const [s, e] of blocks) {
      if (s > curE) {
        if (curE > curS) taken += curE - curS
        curS = s
        curE = e
      } else curE = Math.max(curE, e)
    }
    if (curE > curS) taken += curE - curS
    total[d.getDay()] += (end - start - taken) / 60000
    sampled[d.getDay()]++
  }
  return { week: total.map((m, i) => (sampled[i] ? Math.floor(m / sampled[i] / 30) * 30 : 0)), sampled }
}
