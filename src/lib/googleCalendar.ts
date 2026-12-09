/**
 * Google Calendar sync, entirely in the browser.
 *
 * Two narrow scopes only:
 * - calendar.app.created: create one secondary calendar ("MCAT OS study plan")
 *   and manage events in calendars this app created. Your other calendars and
 *   events can't be read or changed.
 * - calendar.freebusy: see when you are busy (start and end times only, no
 *   titles or details).
 * - calendar.calendarlist.readonly: the names of your calendars, so busy times
 *   come from every calendar you show (work, shared, subscribed), not only
 *   the main one.
 * The access token is short-lived and kept in memory only.
 */
import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { DriveError, requestGoogleToken } from './googleDrive'

export const CALENDAR_SCOPES = [
  'https://www.googleapis.com/auth/calendar.app.created',
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.calendarlist.readonly',
]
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
  start: { date?: string; dateTime?: string; timeZone?: string }
  end: { date?: string; dateTime?: string; timeZone?: string }
  transparency: 'transparent' | 'opaque'
  status?: string
}

/** A time for a task: start/end as ISO strings. */
export interface Slot {
  start: string
  end: string
}

/**
 * The event for a task. With a slot it is a timed block (shown as busy);
 * without one it is an all-day event shown as free.
 */
export function taskEvent(t: SyncTask, slot?: Slot): CalEvent {
  const date = t.scheduled_date!
  const description = [t.estimated_minutes ? `About ${t.estimated_minutes} min.` : '', t.resource_note ?? '', t.notes ?? ''].filter(Boolean).join('\n')
  const base = { id: eventIdFor(t.id), summary: `${t.status === 'done' ? '✓ ' : ''}${t.title}`, ...(description ? { description } : {}) }
  if (slot) {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    return { ...base, start: { dateTime: slot.start, timeZone }, end: { dateTime: slot.end, timeZone }, transparency: 'opaque' }
  }
  return { ...base, start: { date }, end: { date: toDateKey(addDays(parseDateKey(date), 1)) }, transparency: 'transparent' }
}

/** Same moment (Google answers with an offset, we send UTC) or same day. */
const sameEdge = (a: CalEvent['start'], b?: Partial<CalEvent['start']>) =>
  a.dateTime ? Boolean(b?.dateTime) && Date.parse(a.dateTime) === Date.parse(b!.dateTime!) : !b?.dateTime && a.date === b?.date

const same = (a: CalEvent, b: Partial<CalEvent>) =>
  a.summary === b.summary && (a.description ?? '') === (b.description ?? '') && sameEdge(a.start, b.start) && sameEdge(a.end, b.end) && a.transparency === (b.transparency ?? 'opaque')

export interface SyncPlan {
  add: CalEvent[]
  update: CalEvent[]
  remove: string[]
  unchanged: number
}

/** The tasks a sync puts in the calendar. */
export function syncable<T extends SyncTask>(tasks: T[], from: string, to: string, skipFinished: boolean): T[] {
  return tasks.filter((t) => t.scheduled_date && t.scheduled_date >= from && t.scheduled_date <= to && t.status !== 'skipped' && (!skipFinished || t.status !== 'done'))
}

/** What a sync would change in the study-plan calendar between `from` and `to`. */
export function planSync(tasks: SyncTask[], existing: Partial<CalEvent>[], from: string, to: string, skipFinished: boolean, slots?: Map<string, Slot>): SyncPlan {
  const want = new Map(
    syncable(tasks, from, to, skipFinished).map((t) => [eventIdFor(t.id), taskEvent(t, slots?.get(t.id))]),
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

export interface CalendarInfo {
  id: string
  name: string
}

/**
 * The calendars you show in Google Calendar, except the MCAT OS study plan
 * itself. Null when the token can't list calendars (an older sign-in), so the
 * caller falls back to the main calendar.
 */
export async function listCalendars(tok: string, fetchFn: Fetch = fetch, storage: Storage = localStorage): Promise<CalendarInfo[] | null> {
  try {
    const r = await api<{ items?: { id: string; summary?: string; summaryOverride?: string; selected?: boolean; primary?: boolean; hidden?: boolean }[] }>(
      tok, 'GET', 'users/me/calendarList?minAccessRole=freeBusyReader&maxResults=250', undefined, fetchFn,
    )
    const own = savedCalendarId(storage)
    return (r.items ?? [])
      .filter((c) => c.id !== own && c.summary !== CALENDAR_NAME && !c.hidden && (c.selected || c.primary))
      .map((c) => ({ id: c.id, name: c.summaryOverride || c.summary || c.id }))
  } catch (e) {
    if (e instanceof CalendarError && e.status === 403) return null
    throw e
  }
}

const DAY_MS = 86_400_000

/**
 * Busy times (start and end only) from the given calendars, merged. Asks in
 * 4-week pieces. Calendars Google can't read are named in `failed`; it only
 * fails outright when none could be read.
 */
export async function busyTimes(tok: string, from: string, days: number, fetchFn: Fetch = fetch, ids: string[] = ['primary']): Promise<Busy[]> {
  return (await readBusy(tok, from, days, fetchFn, ids)).busy
}

export async function readBusy(tok: string, from: string, days: number, fetchFn: Fetch = fetch, ids: string[] = ['primary']): Promise<{ busy: Busy[]; failed: string[] }> {
  const busy: Busy[] = []
  const failed = new Set<string>()
  const reasons = new Set<string>()
  let read = 0
  const start = parseDateKey(from).getTime()
  for (let off = 0; off < days; off += 28) {
    const timeMin = new Date(start + off * DAY_MS)
    const timeMax = addDays(parseDateKey(from), Math.min(days, off + 28))
    for (let i = 0; i < ids.length; i += 50) {
      const r = await api<{ calendars?: Record<string, { busy?: Busy[]; errors?: { reason: string }[] }> }>(
        tok, 'POST', 'freeBusy', { timeMin: timeMin.toISOString(), timeMax: timeMax.toISOString(), items: ids.slice(i, i + 50).map((id) => ({ id })) }, fetchFn,
      )
      // Google may key the answer by the calendar's address rather than "primary", so read every entry.
      for (const [id, cal] of Object.entries(r.calendars ?? {})) {
        if (cal.errors?.length) {
          failed.add(id)
          cal.errors.forEach((e) => reasons.add(e.reason))
        } else {
          read++
          busy.push(...(cal.busy ?? []))
        }
      }
    }
  }
  if (read === 0 && failed.size) throw new CalendarError(`Google could not read your busy times (${[...reasons].join(', ')}).`)
  busy.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
  return { busy, failed: [...failed] }
}

/**
 * Gives each task a time on its day: the first free gap inside the waking
 * window (dayStart–dayEnd hours) long enough for it, with a 10-minute break
 * between tasks. Tasks that don't fit get no slot (they stay all-day).
 */
export function placeTasks(tasks: SyncTask[], busy: Busy[], dayStart: number, dayEnd: number, gapMin = 10): Map<string, Slot> {
  const out = new Map<string, Slot>()
  const byDay = new Map<string, SyncTask[]>()
  for (const t of tasks) if (t.scheduled_date) byDay.set(t.scheduled_date, [...(byDay.get(t.scheduled_date) ?? []), t])
  const blocks = busy.map((b) => [Date.parse(b.start), Date.parse(b.end)] as const).filter(([s, e]) => e > s)
  for (const [day, list] of byDay) {
    const d = parseDateKey(day)
    const winS = new Date(d.getFullYear(), d.getMonth(), d.getDate(), dayStart).getTime()
    const winE = new Date(d.getFullYear(), d.getMonth(), d.getDate(), dayEnd).getTime()
    const taken = blocks.filter(([s, e]) => e > winS && s < winE).map(([s, e]) => [s, e] as [number, number])
    let cursor = winS
    for (const t of list) {
      const len = Math.max(15, t.estimated_minutes ?? 30) * 60_000
      let s = cursor
      for (let guard = 0; guard < 500; guard++) {
        const clash = taken.find(([bs, be]) => bs < s + len && be > s)
        if (!clash) break
        s = clash[1]
      }
      if (s + len > winE) continue
      out.set(t.id, { start: new Date(s).toISOString(), end: new Date(s + len).toISOString() })
      taken.push([s, s + len])
      cursor = s + len + gapMin * 60_000
    }
  }
  return out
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
