/**
 * Your usual week: how long you can study on each weekday (work, church and
 * other commitments already taken out) plus single days off such as trips.
 * Kept in this browser, like the other planner preferences.
 */
export interface Availability {
  /** Minutes of study on each weekday, Sunday first; 0 = rest day. */
  week: number[]
  /** Dates (YYYY-MM-DD) with no study at all. */
  daysOff: string[]
}

const KEY = 'mcat-os:availability'
const MAX_MINUTES = 16 * 60
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Keeps only sane values, so a hand-edited or old entry cannot break the planner. */
export function cleanAvailability(raw: unknown): Availability | null {
  if (!raw || typeof raw !== 'object') return null
  const { week, daysOff } = raw as Partial<Availability>
  if (!Array.isArray(week) || week.length !== 7) return null
  const w = week.map((m) => (typeof m === 'number' && Number.isFinite(m) ? Math.min(Math.max(Math.round(m), 0), MAX_MINUTES) : 0))
  const off = Array.isArray(daysOff) ? [...new Set(daysOff.filter((d): d is string => typeof d === 'string' && DATE.test(d)))].sort() : []
  return { week: w, daysOff: off }
}

export function loadAvailability(storage: Storage = localStorage): Availability | null {
  try {
    return cleanAvailability(JSON.parse(storage.getItem(KEY) ?? 'null'))
  } catch {
    return null
  }
}

export function saveAvailability(a: Availability, storage: Storage = localStorage) {
  const clean = cleanAvailability(a)
  if (clean) storage.setItem(KEY, JSON.stringify(clean))
}

/** Weekdays with no study time. */
export function restDaysOf(week: number[]): number[] {
  return week.flatMap((m, i) => (m > 0 ? [] : [i]))
}

/** A week with the same time every day except the rest days. */
export function evenWeek(minutes: number, restDays: number[]): number[] {
  return Array.from({ length: 7 }, (_, i) => (restDays.includes(i) ? 0 : minutes))
}

/** Total study minutes in a usual week. */
export function weeklyMinutes(week: number[]): number {
  return week.reduce((a, m) => a + m, 0)
}
