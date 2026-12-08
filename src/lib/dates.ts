/** Date helpers. All "day" values are local calendar dates in YYYY-MM-DD form. */

export function toDateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayKey(now: Date = new Date()): string {
  return toDateKey(now)
}

/** Parses YYYY-MM-DD as a local date (not UTC). */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Whole calendar days from `from` until `dateKey`. Negative if in the past. */
export function daysUntil(dateKey: string, from: Date = new Date()): number {
  const target = parseDateKey(dateKey)
  const start = parseDateKey(toDateKey(from))
  return Math.round((target.getTime() - start.getTime()) / 86_400_000)
}

/** Monday-based start of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const dow = (copy.getDay() + 6) % 7
  copy.setDate(copy.getDate() - dow)
  return copy
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + n)
  return copy
}

export function formatMinutes(total: number): string {
  const mins = Math.max(0, Math.round(total))
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export function formatLongDate(key: string): string {
  return parseDateKey(key).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function greetingFor(now: Date = new Date()): string {
  const h = now.getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}
