import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import type { PracticeQuestion } from '@/data/types'
import { questionKey } from './review'

export const QUIZ_MAX = 10

/**
 * Yesterday's misses for a quick morning quiz: questions you got wrong on the
 * day before `today` and haven't answered right since. One per question.
 */
export function yesterdaysMisses(answered: PracticeQuestion[], today: string): PracticeQuestion[] {
  const yesterday = toDateKey(addDays(parseDateKey(today), -1))
  const latest = new Map<string, PracticeQuestion>()
  const missedYesterday = new Map<string, PracticeQuestion>()
  for (const q of answered) {
    if (!q.answered_at) continue
    const k = questionKey(q)
    const prev = latest.get(k)
    if (!prev || prev.answered_at! < q.answered_at) latest.set(k, q)
    if (q.is_correct === false && toDateKey(new Date(q.answered_at)) === yesterday) missedYesterday.set(k, q)
  }
  return [...missedYesterday.entries()]
    .filter(([k]) => latest.get(k)!.is_correct === false)
    .map(([, q]) => q)
    .sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
}

const KEY = (day: string) => `mcat-os:morning-quiz:${day}`

/** How today's quiz went, kept in this browser (it doesn't count as a redo or change your scores). */
export function savedQuiz(day: string): { right: number; total: number } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY(day)) ?? 'null')
    return v && typeof v.right === 'number' && typeof v.total === 'number' ? v : null
  } catch {
    return null
  }
}

export function saveQuiz(day: string, right: number, total: number) {
  localStorage.setItem(KEY(day), JSON.stringify({ right, total }))
}
