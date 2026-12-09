import { isConfident } from '@/data/catalog'
import { sectionOfCategory } from '@/data/curriculum'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'

/** One question as you last answered it, with how often you have tried it. */
export interface ReviewItem {
  latest: PracticeQuestion
  tries: number
  misses: number
}

export type ReviewFilter = 'missed' | 'unsure' | 'all'

/** The same question asked again (in a redo set) is matched by its file question or by its wording and choices. */
export function questionKey(q: Pick<PracticeQuestion, 'bank_question_id' | 'stem' | 'options'>): string {
  return q.bank_question_id ? `b:${q.bank_question_id}` : `t:${q.stem.trim()}|${q.options.join('|')}`
}

/** Groups answered questions so each appears once, judged by your latest answer. */
export function reviewItems(answered: PracticeQuestion[]): ReviewItem[] {
  const sorted = [...answered].sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? ''))
  const byKey = new Map<string, ReviewItem>()
  for (const q of sorted) {
    const k = questionKey(q)
    const item = byKey.get(k)
    if (item) {
      item.tries++
      if (q.is_correct === false) item.misses++
    } else byKey.set(k, { latest: q, tries: 1, misses: q.is_correct === false ? 1 : 0 })
  }
  return [...byKey.values()]
}

export function matchesFilter(item: ReviewItem, filter: ReviewFilter): boolean {
  const q = item.latest
  if (filter === 'missed') return q.is_correct === false
  if (filter === 'unsure') return q.is_correct === true && q.confidence != null && !isConfident(q.confidence)
  return true
}

export function sectionOf(q: Pick<PracticeQuestion, 'category_codes'>): string | null {
  for (const c of q.category_codes) {
    const s = sectionOfCategory(c)
    if (s) return s
  }
  return null
}

/** Fresh, unanswered copies of these questions for a redo set. */
export function redoQuestions(items: ReviewItem[]): NewPracticeQuestion[] {
  return items.map(({ latest: q }) => ({
    question_type: q.question_type,
    passage_title: q.passage_title,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
    skill: q.skill,
    category_codes: q.category_codes,
    resource_id: q.resource_id,
    cited_pages: q.cited_pages,
    ...(q.bank_question_id ? { bank_question_id: q.bank_question_id } : {}),
  }))
}
