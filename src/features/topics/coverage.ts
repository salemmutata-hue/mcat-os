import { CARS_SKILLS, CONTENT_CATEGORIES } from '@/data/curriculum'
import type { SubjectId } from '@/data/catalog'
import type { BankQuestionSummary, NewTopic, Resource, ResourceSection, Topic } from '@/data/types'
import { isQuestionFile } from '@/features/practice-sets/generate'
import { isPlayable } from '@/features/question-bank/importFiles'

/** What the user's own library holds for one AAMC content category. */
export interface Coverage {
  code: string
  /** Books, notes and slides (not question files) with a section tagged with this category. */
  teaching: Resource[]
  /** Pages of those sections. */
  pages: number
  /** Questions from the user's files tagged with this category that can be practised (4 choices, known answer). */
  questions: number
}

export type CoverageLevel = 'none' | 'thin' | 'ok'

/** Fewer practisable questions than this, and the area is flagged as needing more questions. */
export const FEW_QUESTIONS = 20

export function coverageLevel(c: Coverage | undefined): CoverageLevel {
  if (!c || (c.teaching.length === 0 && c.questions === 0)) return 'none'
  if (c.teaching.length === 0 || c.questions < FEW_QUESTIONS) return 'thin'
  return 'ok'
}

/** What an area lacks, in plain words (empty when it is well covered). */
export function coverageGaps(c: Coverage | undefined): string[] {
  const gaps: string[] = []
  if (!c || c.teaching.length === 0) gaps.push('No reading material tagged here yet')
  if (!c || c.questions < FEW_QUESTIONS) gaps.push(c && c.questions > 0 ? `Only ${c.questions} practice questions` : 'No practice questions from your files')
  return gaps
}

export const ALL_CODES: string[] = [...CONTENT_CATEGORIES.map((c) => c.code), ...CARS_SKILLS.map((s) => s.code)]

/** Counts, per category, what the user's read and tagged materials and imported questions cover. */
export function coverageByCode(sections: ResourceSection[], resources: Resource[], bank: BankQuestionSummary[]): Map<string, Coverage> {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const out = new Map<string, Coverage>()
  const get = (code: string) => {
    let c = out.get(code)
    if (!c) out.set(code, (c = { code, teaching: [], pages: 0, questions: 0 }))
    return c
  }
  for (const s of sections) {
    const r = byId.get(s.resource_id)
    if (!r || isQuestionFile(r)) continue
    for (const code of s.category_codes) {
      const c = get(code)
      if (!c.teaching.includes(r)) c.teaching.push(r)
      c.pages += s.end_page - s.start_page + 1
    }
  }
  for (const q of bank) if (isPlayable(q)) for (const code of q.category_codes) get(code).questions++
  return out
}

/** The subject most of an area's materials are filed under, if any. */
function mainSubject(c: Coverage): SubjectId | null {
  const counts = new Map<SubjectId, number>()
  for (const r of c.teaching) if (r.subject) counts.set(r.subject, (counts.get(r.subject) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

/**
 * One topic for each outline area that has material in the library but no topic yet. Each topic is
 * linked to its area, so its workspace lists where to read and what to practise.
 */
export function suggestTopics(coverage: Map<string, Coverage>, topics: Topic[]): NewTopic[] {
  const titles = new Map<string, string>([...CONTENT_CATEGORIES.map((c) => [c.code, c.title] as const), ...CARS_SKILLS.map((s) => [s.code, s.title] as const)])
  const out: NewTopic[] = []
  for (const code of ALL_CODES) {
    const c = coverage.get(code)
    if (!c || (c.teaching.length === 0 && c.questions === 0)) continue
    if (topics.some((t) => t.category_codes.includes(code))) continue
    const title = titles.get(code) ?? code
    const name = title.length > 110 ? `${title.slice(0, 109).trimEnd()}…` : title
    out.push({
      name,
      kind: 'topic',
      subject: mainSubject(c),
      category_codes: [code],
    })
  }
  return out
}
