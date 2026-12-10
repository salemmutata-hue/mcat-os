import type { NewMistake, PracticeQuestion, ReasoningReview } from '@/data/types'
import { LETTERS } from '@/features/practice-sets/generate'
import { addDays, toDateKey } from '@/lib/dates'

/** The Mistake Notebook entry made from a reasoning review: your words, where it went wrong, and the fix; review again in 3 days. */
export function mistakeFromReview(q: Pick<PracticeQuestion, 'stem' | 'answer' | 'selected'>, reasoning: string, r: ReasoningReview, today = new Date()): NewMistake {
  const stem = q.stem.replace(/\s+/g, ' ').trim()
  const picked = q.selected == null ? 'no answer' : LETTERS[q.selected]
  return {
    mistake_type: r.mistake_type,
    description: [
      `Question: ${stem.length > 300 ? `${stem.slice(0, 299)}…` : stem}`,
      `I picked ${picked}; the answer is ${LETTERS[q.answer]}.`,
      `My reasoning: ${reasoning.trim()}`,
      `Where it went wrong (AI review): ${r.where}`,
    ].join('\n'),
    lesson: [r.next_time, ...(r.correct_path.length ? ['Correct path:', ...r.correct_path.map((s, i) => `${i + 1}. ${s}`)] : [])].join('\n'),
    review_on: toDateKey(addDays(today, 3)),
    status: 'open',
  }
}
