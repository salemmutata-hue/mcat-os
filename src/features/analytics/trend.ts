import { sectionOfCategory, type SectionId } from '@/data/curriculum'
import { addDays, startOfWeek, toDateKey } from '@/lib/dates'
import type { Answered } from './analysis'

export const TREND_SECTIONS: SectionId[] = ['cp', 'cars', 'bb', 'ps']

export interface TrendWeek {
  /** Monday, YYYY-MM-DD. */
  start: string
  n: number
  correct: number
  bySection: Record<SectionId, { n: number; correct: number }>
}

const empty = () => ({ cp: { n: 0, correct: 0 }, cars: { n: 0, correct: 0 }, bb: { n: 0, correct: 0 }, ps: { n: 0, correct: 0 } })

/** Answers and raw percent per week for the last `weeks` weeks (oldest first), overall and by exam section. */
export function weeklyTrend(answers: Pick<Answered, 'category_codes' | 'is_correct' | 'answered_at'>[], now: Date = new Date(), weeks = 8): TrendWeek[] {
  const first = startOfWeek(addDays(now, -7 * (weeks - 1)))
  const list: TrendWeek[] = Array.from({ length: weeks }, (_, i) => ({ start: toDateKey(addDays(first, i * 7)), n: 0, correct: 0, bySection: empty() }))
  for (const q of answers) {
    if (q.is_correct == null || !q.answered_at) continue
    const d = toDateKey(new Date(q.answered_at))
    if (d < list[0].start) continue
    let w = list.length - 1
    while (w > 0 && d < list[w].start) w--
    const week = list[w]
    week.n++
    if (q.is_correct) week.correct++
    for (const s of new Set(q.category_codes.map(sectionOfCategory).filter((x): x is SectionId => x != null))) {
      week.bySection[s].n++
      if (q.is_correct) week.bySection[s].correct++
    }
  }
  return list
}

/**
 * Change in raw percent between the last two weeks with at least `min`
 * answers each; null when there are not two such weeks.
 */
export function recentChange(weeks: TrendWeek[], min = 10): { from: number; to: number } | null {
  const ok = weeks.filter((w) => w.n >= min)
  if (ok.length < 2) return null
  const [a, b] = ok.slice(-2)
  return { from: a.correct / a.n, to: b.correct / b.n }
}
