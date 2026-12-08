import { isConfident } from '@/data/catalog'
import type { Mistake, QuestionAttempt } from '@/data/types'

/**
 * Pure analysis of logged question attempts and mistakes. Nothing here
 * estimates mastery from a single attempt; group results carry their sample
 * size and anything below the minimum is reported as "not enough data".
 */

export const MIN_ATTEMPTS_FOR_INSIGHT = 10

export function attemptSummary(attempts: QuestionAttempt[]) {
  const total = attempts.length
  const correct = attempts.filter((a) => a.is_correct).length
  const solid = attempts.filter((a) => a.is_correct && isConfident(a.confidence)).length
  const luckyCorrect = attempts.filter((a) => a.is_correct && !isConfident(a.confidence)).length
  const confidentWrong = attempts.filter((a) => !a.is_correct && isConfident(a.confidence)).length
  const timed = attempts.filter((a) => a.time_seconds != null)
  return {
    total,
    correct,
    accuracy: total ? correct / total : null,
    /** Correct AND confident: the only kind that counts as evidence of mastery. */
    solid,
    solidRate: total ? solid / total : null,
    luckyCorrect,
    confidentWrong,
    avgSeconds: timed.length ? timed.reduce((s, a) => s + (a.time_seconds ?? 0), 0) / timed.length : null,
  }
}

export interface GroupPerformance {
  key: string
  n: number
  correct: number
  accuracy: number
  solidRate: number
}

/** Accuracy per group. Groups with fewer than `min` attempts are excluded from rankings and counted separately. */
export function performanceBy(attempts: QuestionAttempt[], keyOf: (a: QuestionAttempt) => string | null, min = MIN_ATTEMPTS_FOR_INSIGHT) {
  const groups = new Map<string, QuestionAttempt[]>()
  for (const a of attempts) {
    const k = keyOf(a)
    if (!k) continue
    groups.set(k, [...(groups.get(k) ?? []), a])
  }
  const all: GroupPerformance[] = [...groups.entries()].map(([key, list]) => {
    const s = attemptSummary(list)
    return { key, n: s.total, correct: s.correct, accuracy: s.accuracy ?? 0, solidRate: s.solidRate ?? 0 }
  })
  const reliable = all.filter((g) => g.n >= min)
  return {
    weakest: [...reliable].sort((a, b) => a.solidRate - b.solidRate || b.n - a.n),
    strongest: [...reliable].sort((a, b) => b.solidRate - a.solidRate || b.n - a.n),
    insufficient: all.filter((g) => g.n < min),
  }
}

export function mistakePatterns(mistakes: Mistake[]) {
  const counts = new Map<string, number>()
  for (const m of mistakes) counts.set(m.mistake_type, (counts.get(m.mistake_type) ?? 0) + 1)
  return [...counts.entries()].map(([type, n]) => ({ type, n })).sort((a, b) => b.n - a.n)
}

export function mistakesDue(mistakes: Mistake[], today: string) {
  return mistakes.filter((m) => m.status === 'open' && m.review_on != null && m.review_on <= today)
}
