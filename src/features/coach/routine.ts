import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import type { TestDay } from './testDay'
import { rhythm } from './testDay'

/**
 * Sleep and test-day routine checks for the last weeks before the exam. You
 * log when you went to bed and got up; the app compares that with your
 * test-day rhythm. Nothing is guessed: a night you didn't log stays empty.
 */
export interface Night { bed: string; wake: string }
export interface Routine { nights: Record<string, Night>; prep: Record<string, boolean> }

export const ROUTINE_DAYS = 14
/** Within this many minutes of your test-day wake-up counts as on time. */
export const WAKE_SLACK = 30

export const PREP = [
  { id: 'registration', label: 'Checked my exam confirmation email (date, time, test center)' },
  { id: 'id', label: 'Valid photo ID ready, name matches my registration' },
  { id: 'route', label: 'Know the route to the test center and how long it takes' },
  { id: 'snacks', label: 'Snacks and water planned for each break' },
  { id: 'layers', label: 'Comfortable layers to wear (rooms can be cold)' },
  { id: 'rest', label: 'Planned a light day before the exam (no full-length)' },
  { id: 'alarm', label: 'Two alarms set for test-day wake-up' },
] as const

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/
export function cleanRoutine(raw: unknown): Routine {
  const r = (raw ?? {}) as Partial<Routine>
  const nights: Record<string, Night> = {}
  for (const [day, n] of Object.entries(r.nights ?? {})) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day) && HHMM.test(n?.bed ?? '') && HHMM.test(n?.wake ?? '')) nights[day] = { bed: n.bed, wake: n.wake }
  }
  const prep: Record<string, boolean> = {}
  for (const p of PREP) if ((r.prep as Record<string, unknown> | undefined)?.[p.id] === true) prep[p.id] = true
  return { nights, prep }
}

const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3))

/** Hours slept from bedtime to wake-up (bedtime after noon counts as the evening before). */
export function hoursSlept(n: Night): number {
  let bed = toMin(n.bed)
  const wake = toMin(n.wake)
  if (bed > wake) bed -= 1440
  return Math.round(((wake - bed) / 60) * 10) / 10
}

/** Minutes between two clock times, the short way round. */
function gap(a: string, b: string): number {
  const d = Math.abs(toMin(a) - toMin(b))
  return Math.min(d, 1440 - d)
}

export interface NightCheck { day: string; night: Night | null; hours: number | null; enoughSleep: boolean; onTime: boolean }

/** The last `days` mornings (newest last), checked against your test-day rhythm. */
export function routineChecks(r: Routine, t: TestDay, today: string, days = ROUTINE_DAYS): NightCheck[] {
  const target = rhythm(t)
  return Array.from({ length: days }, (_, i) => {
    const day = toDateKey(addDays(parseDateKey(today), i - days + 1))
    const night = r.nights[day] ?? null
    if (!night) return { day, night, hours: null, enoughSleep: false, onTime: false }
    const hours = hoursSlept(night)
    return { day, night, hours, enoughSleep: hours >= t.sleepHours - 0.5, onTime: gap(night.wake, target.wake) <= WAKE_SLACK }
  })
}

export function routineSummary(checks: NightCheck[]) {
  const logged = checks.filter((c) => c.night)
  return {
    logged: logged.length,
    onTime: logged.filter((c) => c.onTime).length,
    enough: logged.filter((c) => c.enoughSleep).length,
    avgHours: logged.length ? Math.round((logged.reduce((n, c) => n + c.hours!, 0) / logged.length) * 10) / 10 : null,
  }
}

/** Whole days until the exam, or null. */
export function daysToExam(examDate: string | null, today: string): number | null {
  if (!examDate) return null
  return Math.round((parseDateKey(examDate).getTime() - parseDateKey(today).getTime()) / 86_400_000)
}
