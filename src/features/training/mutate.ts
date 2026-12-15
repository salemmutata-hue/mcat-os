import type { Repository } from '@/data/repository'
import type { MutationKind, PracticeQuestion, PracticeSet } from '@/data/types'
import { isTeachingSource } from '@/features/practice-sets/generate'

/**
 * Question Mutation Engine: original AI variations of a question you
 * struggled with, testing the same principle. They are saved as a practice
 * set whose title starts with MUTATION_PREFIX, so the app can label them as
 * AI-generated everywhere.
 */
export const MUTATION_PREFIX = '🧬 Variations · '

export const isMutationSet = (s: Pick<PracticeSet, 'title'>) => s.title.startsWith(MUTATION_PREFIX)

export const KIND_LABEL: Record<MutationKind, { label: string; emoji: string }> = {
  numbers: { label: 'Different numbers', emoji: '🔢' },
  context: { label: 'Different context', emoji: '🌍' },
  graph: { label: 'Data table / graph', emoji: '📈' },
  reverse: { label: 'Reverse reasoning', emoji: '🔁' },
  cross_subject: { label: 'Cross-subject', emoji: '🔗' },
  experiment: { label: 'Experiment passage', emoji: '🧪' },
  harder: { label: 'One step harder', emoji: '🧗' },
}
export const KINDS = Object.keys(KIND_LABEL) as MutationKind[]
export const DEFAULT_KINDS: MutationKind[] = ['numbers', 'context', 'reverse']

/** Pages per reference: enough to check facts, small enough to keep the request cheap. */
const REF_PAGES = 4

/**
 * Trusted reference pages for checking facts: the pages the question itself
 * cites, else the first read chapter of one of your textbooks tagged to the
 * question's AAMC category. Empty when no read book covers it.
 */
export async function referencePages(repo: Repository, q: Pick<PracticeQuestion, 'resource_id' | 'cited_pages' | 'category_codes'>): Promise<{ resourceId: string | null; pages: { page: number; title: string; text: string }[] }> {
  const resources = await repo.listResources()
  const title = (id: string) => resources.find((r) => r.id === id)?.title ?? 'Textbook'
  if (q.resource_id && q.cited_pages.length) {
    const start = Math.min(...q.cited_pages)
    const pages = await repo.getPageRange(q.resource_id, start, start + REF_PAGES - 1)
    if (pages.length) return { resourceId: q.resource_id, pages: pages.map((p) => ({ ...p, title: title(q.resource_id!) })) }
  }
  if (!q.category_codes.length) return { resourceId: null, pages: [] }
  const teaching = new Set(resources.filter(isTeachingSource).map((r) => r.id))
  const section = (await repo.listSections({ codes: q.category_codes.slice(0, 2) })).find((s) => teaching.has(s.resource_id))
  if (!section) return { resourceId: null, pages: [] }
  const pages = await repo.getPageRange(section.resource_id, section.start_page, Math.min(section.end_page, section.start_page + REF_PAGES - 1))
  return { resourceId: pages.length ? section.resource_id : null, pages: pages.map((p) => ({ ...p, title: title(section.resource_id) })) }
}

const short = (t: string, n = 60) => {
  const one = t.replace(/\$[^$]*\$/g, '…').replace(/\s+/g, ' ').trim()
  return one.length > n ? `${one.slice(0, n - 1)}…` : one
}

export interface MutationOutcome {
  set: PracticeSet
  kept: number
  dropped: { copied: number; invalid: number; disagreed: number }
  principle: string
  checkedAgainstBook: boolean
}

/** Asks the AI for variations and saves the ones that pass its checks as a labelled practice set. */
export async function makeVariations(repo: Repository, q: PracticeQuestion, kinds: MutationKind[], count: number): Promise<MutationOutcome> {
  const ref = await referencePages(repo, q)
  const result = await repo.mutateQuestion({
    question: { passage: q.passage, stem: q.stem, options: q.options, answer: q.answer, explanation: q.explanation },
    kinds,
    count,
    codes: q.category_codes,
    sources: ref.pages,
  })
  const set = await repo.createPracticeSet(
    { title: `${MUTATION_PREFIX}${short(q.stem)}`.slice(0, 200), category_codes: q.category_codes, model: result.model, origin: 'ai' },
    result.questions.map(({ kind, ...x }) => ({
      ...x,
      explanation: `${x.explanation}\n\n🧬 ${KIND_LABEL[kind]?.label ?? 'Variation'} · tests: ${result.principle || 'the same principle as the original question'}`.slice(0, 10000),
      category_codes: x.category_codes.length ? x.category_codes : q.category_codes.slice(0, 1),
      resource_id: x.cited_pages.length ? ref.resourceId : null,
    })),
  )
  return { set, kept: result.questions.length, dropped: result.dropped, principle: result.principle, checkedAgainstBook: ref.pages.length > 0 }
}
