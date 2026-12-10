import { BREAK_MINUTES } from '@/features/exam/exam'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Your test-day times, so full-length rehearsals and sleep can match them.
 * Kept in this browser, like the other planner preferences.
 */
export interface TestDay {
  /** When the exam starts, "HH:MM" (24-hour). */
  start: string
  /** How long before the start you get up (minutes). */
  wakeBefore: number
  /** Hours of sleep you aim for. */
  sleepHours: number
  /** Weeks before the exam to start keeping these hours. */
  weeks: number
}

const KEY = 'mcat-os:test-day'
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
export const DEFAULT_TEST_DAY: TestDay = { start: '08:00', wakeBefore: 120, sleepHours: 8, weeks: 4 }

const clamp = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(Math.round(v * 2) / 2, lo), hi) : d)

export function cleanTestDay(raw: unknown): TestDay | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<TestDay>
  if (typeof r.start !== 'string' || !TIME.test(r.start)) return null
  return {
    start: r.start,
    wakeBefore: Math.round(clamp(r.wakeBefore, 30, 300, DEFAULT_TEST_DAY.wakeBefore)),
    sleepHours: clamp(r.sleepHours, 5, 11, DEFAULT_TEST_DAY.sleepHours),
    weeks: Math.round(clamp(r.weeks, 1, 12, DEFAULT_TEST_DAY.weeks)),
  }
}

export function loadTestDay(storage: Storage = localStorage): TestDay | null {
  try {
    return cleanTestDay(JSON.parse(storage.getItem(KEY) ?? 'null'))
  } catch {
    return null
  }
}

export function saveTestDay(t: TestDay, storage: Storage = localStorage) {
  const clean = cleanTestDay(t)
  if (clean) storage.setItem(KEY, JSON.stringify(clean))
}

/** Section times on the real exam (AAMC: 95, 90, 95, 95 minutes; see testMode.ts). */
const SECTION_MINUTES = [95, 90, 95, 95]
/** Testing time on the real exam: the four sections plus the optional breaks (minutes). */
export const EXAM_MINUTES = SECTION_MINUTES.reduce((n, m) => n + m, 0) + BREAK_MINUTES.reduce((n, m) => n + m, 0)

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3))
const fromMin = (m: number) => {
  const x = ((Math.round(m) % 1440) + 1440) % 1440
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`
}

/** Wake-up, bedtime (the night before) and finish, as "HH:MM". */
export function rhythm(t: TestDay): { wake: string; bed: string; start: string; finish: string } {
  const start = toMin(t.start)
  const wake = start - t.wakeBefore
  return { wake: fromMin(wake), bed: fromMin(wake - t.sleepHours * 60), start: t.start, finish: fromMin(start + EXAM_MINUTES) }
}

/** "8:00 AM" style, in the browser's own format. */
export function clock(hhmm: string): string {
  const d = new Date(2000, 0, 1, Number(hhmm.slice(0, 2)), Number(hhmm.slice(3)))
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/**
 * Days for full-length rehearsals: on `weekday` (0 = Sunday), every
 * `everyWeeks` weeks from tomorrow, stopping a week before the exam (the
 * last week is for rest). At most `max`.
 */
export function rehearsalDays(today: string, examDate: string, weekday: number, everyWeeks: number, max = 8): string[] {
  const last = toDateKey(addDays(parseDateKey(examDate), -7))
  let d = addDays(parseDateKey(today), 1)
  while (d.getDay() !== weekday) d = addDays(d, 1)
  const out: string[] = []
  while (toDateKey(d) <= last && out.length < max) {
    out.push(toDateKey(d))
    d = addDays(d, 7 * everyWeeks)
  }
  return out
}
