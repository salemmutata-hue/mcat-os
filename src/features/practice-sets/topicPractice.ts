import { CONTENT_CATEGORIES } from '@/data/curriculum'
import type { BankQuestionSummary, PracticeQuestion, Resource, ResourceSection } from '@/data/types'
import { isPlayable } from '@/features/question-bank/importFiles'
import { isTeachingSource } from './generate'

/**
 * Numbers for a topic page's Practice card, all counted from the user's own
 * data: questions in their imported files tagged with the topic's AAMC
 * categories, their answers on those categories, and the read chapters the
 * AI could write new questions from.
 */

const SCIENCE = new Set(CONTENT_CATEGORIES.map((c) => c.code))

export const scienceCodes = (codes: string[]) => codes.filter((c) => SCIENCE.has(c))

const overlaps = (a: string[], codes: string[]) => a.some((c) => codes.includes(c))

export interface FileCount {
  id: string
  title: string
  count: number
}

export interface TopicBank {
  /** Questions in your files tagged with these categories, playable or not. */
  tagged: number
  /** Ones that have four choices and a known answer. */
  playable: number
  /** Playable ones you haven't done yet. */
  fresh: number
  /** Playable ones you have done. */
  done: number
  /** Which files they come from, most first. */
  files: FileCount[]
}

export function topicBank(summaries: BankQuestionSummary[], used: Set<string>, resources: Pick<Resource, 'id' | 'title'>[], codes: string[]): TopicBank {
  const tagged = codes.length ? summaries.filter((q) => overlaps(q.category_codes, codes)) : []
  const playable = tagged.filter(isPlayable)
  const fresh = playable.filter((q) => !used.has(q.id)).length
  const title = new Map(resources.map((r) => [r.id, r.title]))
  const perFile = new Map<string, number>()
  for (const q of playable) perFile.set(q.resource_id, (perFile.get(q.resource_id) ?? 0) + 1)
  const files = [...perFile.entries()]
    .map(([id, count]) => ({ id, title: title.get(id) ?? 'A question file', count }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
  return { tagged: tagged.length, playable: playable.length, fresh, done: playable.length - fresh, files }
}

export interface TopicRecord {
  answered: number
  correct: number
  /** null until there is at least one answer. */
  percent: number | null
}

/** Your answers in practice sets on questions tagged with these categories. */
export function topicRecord(answered: Pick<PracticeQuestion, 'category_codes' | 'is_correct'>[], codes: string[]): TopicRecord {
  const mine = codes.length ? answered.filter((q) => q.is_correct !== null && overlaps(q.category_codes, codes)) : []
  const correct = mine.filter((q) => q.is_correct).length
  return { answered: mine.length, correct, percent: mine.length ? Math.round((correct / mine.length) * 100) : null }
}

/** Read chapters (from review books, never question files) the AI could write questions from for these categories. */
export function teachingChapters(sections: ResourceSection[], resources: Resource[], codes: string[]): number {
  const science = scienceCodes(codes)
  if (!science.length) return 0
  const teaching = new Set(resources.filter(isTeachingSource).map((r) => r.id))
  return sections.filter((s) => teaching.has(s.resource_id) && overlaps(s.category_codes, science)).length
}
