import type { FlashcardReview } from '@/data/types'
import { addDays, toDateKey } from '@/lib/dates'
import { startOfDay } from './schedule'

/** Flashcard-only statistics from the review log: streak, heatmap, today, true retention. */

type R = Pick<FlashcardReview, 'review' | 'rating' | 'state' | 'scheduled_days' | 'duration_ms'>

/** Reviews per local day (YYYY-MM-DD). */
export function reviewsPerDay(reviews: Pick<FlashcardReview, 'review'>[]): Map<string, number> {
  const out = new Map<string, number>()
  for (const r of reviews) {
    const k = toDateKey(new Date(r.review))
    out.set(k, (out.get(k) ?? 0) + 1)
  }
  return out
}

/** Days in a row with at least one review, ending today (or yesterday, when today has none yet). */
export function streak(perDay: Map<string, number>, at: Date = new Date()): { days: number; today: boolean } {
  const today = perDay.has(toDateKey(at))
  let d = today ? at : addDays(at, -1)
  let days = 0
  while (perDay.has(toDateKey(d))) {
    days++
    d = addDays(d, -1)
  }
  return { days, today }
}

/** The longest run of consecutive study days. */
export function longestStreak(perDay: Map<string, number>): number {
  const keys = [...perDay.keys()].sort()
  let best = 0
  let run = 0
  let prev: string | null = null
  for (const k of keys) {
    run = prev && toDateKey(addDays(new Date(`${prev}T12:00:00`), 1)) === k ? run + 1 : 1
    best = Math.max(best, run)
    prev = k
  }
  return best
}

/** "Studied N cards in M minutes today". */
export function todaySummary(reviews: R[], at: Date = new Date()): { cards: number; seconds: number; perCard: number | null } {
  const start = startOfDay(at).toISOString()
  const today = reviews.filter((r) => r.review >= start)
  const seconds = Math.round(today.reduce((s, r) => s + (r.duration_ms ?? 0), 0) / 1000)
  return { cards: today.length, seconds, perCard: today.length ? Math.round((seconds / today.length) * 10) / 10 : null }
}

export interface Retention {
  label: string
  /** Young: interval under 21 days. Mature: 21 days or more. */
  young: { passed: number; total: number }
  mature: { passed: number; total: number }
  total: { passed: number; total: number }
}

/**
 * True retention, like the Anki add-on: of the review cards you were shown
 * (not new or learning ones), the share you passed (anything but Again).
 */
export function trueRetention(reviews: R[], at: Date = new Date()): Retention[] {
  const today = startOfDay(at)
  const periods: { label: string; from: Date; to: Date }[] = [
    { label: 'Today', from: today, to: addDays(today, 1) },
    { label: 'Yesterday', from: addDays(today, -1), to: today },
    { label: 'Last week', from: addDays(today, -6), to: addDays(today, 1) },
    { label: 'Last month', from: addDays(today, -29), to: addDays(today, 1) },
    { label: 'Last year', from: addDays(today, -364), to: addDays(today, 1) },
  ]
  return periods.map(({ label, from, to }) => {
    const f = from.toISOString()
    const t = to.toISOString()
    const shown = reviews.filter((r) => r.state === 2 && r.review >= f && r.review < t)
    const tally = (list: R[]) => ({ passed: list.filter((r) => r.rating > 1).length, total: list.length })
    return { label, young: tally(shown.filter((r) => r.scheduled_days < 21)), mature: tally(shown.filter((r) => r.scheduled_days >= 21)), total: tally(shown) }
  })
}

export function rate(x: { passed: number; total: number }): number | null {
  return x.total ? x.passed / x.total : null
}

/** Weeks of days for a heatmap, oldest first; each week runs Sunday to Saturday. */
export function heatmapWeeks(weeks: number, at: Date = new Date()): string[][] {
  const end = startOfDay(at)
  const start = addDays(end, -end.getDay() - (weeks - 1) * 7)
  const out: string[][] = []
  for (let w = 0; w < weeks; w++) out.push(Array.from({ length: 7 }, (_, d) => toDateKey(addDays(start, w * 7 + d))))
  return out
}

/** 0 (none) to 4 (busiest), relative to your own busiest days. */
export function heatLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (!count || !max) return 0
  const r = count / max
  return r > 0.75 ? 4 : r > 0.5 ? 3 : r > 0.25 ? 2 : 1
}
