import type { Mistake, MistakeUpdate } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Mistake to mastery. A mistake climbs four rungs:
 * 0 Logged → write the rule that fixes it →
 * 1 Fixed → get a fresh try right (due the next day) →
 * 2 Redone → get it right again a week later →
 * 3 Mastered.
 * A miss drops it back to Fixed and brings the next try to tomorrow.
 */
export const STAGES = [
  { step: 0, label: 'Logged', emoji: '📝', next: 'Write the fix', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7' },
  { step: 1, label: 'Fixed', emoji: '💡', next: 'Redo it', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6' },
  { step: 2, label: 'Redone', emoji: '🔁', next: 'Retest in a week', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1' },
  { step: 3, label: 'Mastered', emoji: '🏆', next: 'Done', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5' },
] as const

export const REDO_DAYS = 1
export const RETEST_DAYS = 7
const MAX_LOG = 100

const plus = (today: string, days: number) => toDateKey(addDays(parseDateKey(today), days))

/** Where a mistake stands. Older mistakes: resolved = mastered; with a written lesson = fixed. */
export function stageOf(m: Pick<Mistake, 'status' | 'lesson' | 'mastery_step'>): 0 | 1 | 2 | 3 {
  if (m.status === 'resolved') return 3
  const s = m.mastery_step ?? 0
  if (s > 0) return Math.min(s, 3) as 1 | 2 | 3
  return m.lesson?.trim() ? 1 : 0
}

/** A fixed or redone mistake whose next try is due (no date = due now). */
export function checkDue(m: Pick<Mistake, 'status' | 'lesson' | 'mastery_step' | 'review_on'>, today: string): boolean {
  const s = stageOf(m)
  return (s === 1 || s === 2) && (!m.review_on || m.review_on <= today)
}

/** You wrote the rule that would have stopped the mistake: first try tomorrow. */
export function writeFix(lesson: string, today: string): MistakeUpdate {
  return { lesson: lesson.trim(), mastery_step: 1, status: 'reviewed', review_on: plus(today, REDO_DAYS) }
}

/** Result of a fresh try. Right moves up a rung (a week later, then mastered); a miss goes back to Fixed for tomorrow. */
export function recordTry(m: Mistake, ok: boolean, today: string, now: Date = new Date()): MistakeUpdate {
  const s = stageOf(m)
  const log = [...(m.mastery_log ?? []), { at: now.toISOString(), step: s, ok }].slice(-MAX_LOG)
  if (!ok) return { mastery_step: 1, status: 'reviewed', review_on: plus(today, REDO_DAYS), mastery_log: log }
  if (s >= 2) return { mastery_step: 3, status: 'resolved', review_on: null, mastery_log: log }
  return { mastery_step: 2, status: 'reviewed', review_on: plus(today, RETEST_DAYS), mastery_log: log }
}

export function masteryCounts(mistakes: Mistake[]): number[] {
  const out = [0, 0, 0, 0]
  for (const m of mistakes) out[stageOf(m)]++
  return out
}

/** Tries so far, for a small streak of dots. */
export const triesOf = (m: Pick<Mistake, 'mastery_log'>) => m.mastery_log ?? []
