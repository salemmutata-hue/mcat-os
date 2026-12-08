import { withAiRetry } from '@/data/aiRetry'
import { AiLimitError, type Repository } from '@/data/repository'
import type { NewPracticeQuestion, PracticeSet, Resource, ResourceSection } from '@/data/types'

/** Each AI call writes one passage with 4 questions plus 1 discrete question. */
export const QUESTIONS_PER_CALL = 5
export const SET_SIZES = [5, 10, 15, 20] as const

/** Question banks and practice exams are never used as sources, so their questions can't be copied. */
const NOT_TEACHING_KINDS = new Set(['question_bank', 'practice_exam'])
const QUESTION_SOURCE_NAME = /uworld|q-?bank|question bank|题目|答案|answer key|answers|section bank|full[- ]?length|practice (exam|test)|sample test/i

/** True for textbooks, notes and slides; false for question banks, practice exams and answer keys. */
export function isTeachingSource(r: Resource): boolean {
  return !NOT_TEACHING_KINDS.has(r.kind) && !QUESTION_SOURCE_NAME.test(`${r.title} ${r.folder_path ?? ''}`)
}

export interface SourcePick {
  section: ResourceSection
  resource: Resource
}

/**
 * Picks `count` tagged sections that teach the chosen categories, spreading
 * the picks over different books before reusing one.
 */
export function pickSections(sections: ResourceSection[], resources: Resource[], codes: string[], count: number, rand: () => number = Math.random): SourcePick[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const candidates = sections
    .filter((s) => s.category_codes.some((c) => codes.includes(c)))
    .map((section) => ({ section, resource: byId.get(section.resource_id) }))
    .filter((p): p is SourcePick => Boolean(p.resource && isTeachingSource(p.resource)))
  // Shuffle (Fisher–Yates).
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[candidates[i], candidates[j]] = [candidates[j], candidates[i]]
  }
  const picks: SourcePick[] = []
  const used = new Set<string>()
  for (const p of candidates) {
    if (picks.length >= count) break
    if (!used.has(p.resource.id)) {
      picks.push(p)
      used.add(p.resource.id)
    }
  }
  for (const p of candidates) {
    if (picks.length >= count) break
    if (!picks.includes(p)) picks.push(p)
  }
  return picks
}

/** How many usable source sections each category has (for the picker). */
export function sourceCounts(sections: ResourceSection[], resources: Resource[]): Map<string, number> {
  const teaching = new Set(resources.filter(isTeachingSource).map((r) => r.id))
  const counts = new Map<string, number>()
  for (const s of sections) {
    if (!teaching.has(s.resource_id)) continue
    for (const c of s.category_codes) counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  return counts
}

export function defaultTitle(codes: string[], date = new Date()): string {
  const day = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  const list = codes.length > 4 ? `${codes.slice(0, 4).join(', ')} +${codes.length - 4}` : codes.join(', ')
  return `${list} · ${day}`
}

export interface BuildDeps {
  repo: Repository
  sleep?: (ms: number) => Promise<void>
  rand?: () => number
}

export interface BuildResult {
  set: PracticeSet
  /** Set when the run stopped early (for example the daily AI limit); the questions written so far were saved. */
  note?: string
}

/**
 * Writes a practice set: picks sections of the user's own books that teach the
 * chosen categories, sends their saved page text to the AI, and saves the
 * original questions it returns with the pages they cite.
 */
export async function buildPracticeSet(
  opts: { codes: string[]; size: number; title?: string },
  deps: BuildDeps,
  onStep: (label: string) => void = () => {},
): Promise<BuildResult> {
  const { repo } = deps
  if (opts.codes.length === 0) throw new Error('Choose at least one topic.')
  onStep('Finding chapters in your books…')
  const [sections, resources] = await Promise.all([repo.listSections({ codes: opts.codes }), repo.listResources()])
  const calls = Math.max(1, Math.ceil(opts.size / QUESTIONS_PER_CALL))
  const picks = pickSections(sections, resources, opts.codes, calls, deps.rand)
  if (picks.length === 0) {
    throw new Error('None of your read textbooks has chapters tagged with these topics yet. Run Read & tag in the Library, or choose other topics.')
  }

  const questions: NewPracticeQuestion[] = []
  let model: string | null = null
  let note: string | undefined
  for (let i = 0; i < picks.length; i++) {
    const { section, resource } = picks[i]
    const label = `${resource.title}, p. ${section.start_page}–${section.end_page}`
    onStep(`Writing questions ${i + 1} of ${picks.length} from ${label}…`)
    const pages = await repo.getPageRange(resource.id, section.start_page, section.end_page)
    if (pages.length === 0) continue
    const codes = section.category_codes.filter((c) => opts.codes.includes(c))
    try {
      const result = await withAiRetry(() => repo.generateQuestions({ codes: codes.length ? codes : opts.codes, source: { title: resource.title, pages } }), {
        sleep: deps.sleep,
        onStep,
      })
      model = result.model
      questions.push(...result.questions.map((q) => ({ ...q, resource_id: resource.id })))
    } catch (e) {
      // Keep what was written so far when a limit stops the run part-way.
      if (questions.length > 0 && (e instanceof AiLimitError || i > 0)) {
        note = `Stopped after ${questions.length} questions: ${e instanceof Error ? e.message : String(e)}`
        break
      }
      throw e
    }
  }
  if (questions.length === 0) throw new Error('No questions could be written from those chapters. Try other topics.')

  onStep('Saving…')
  const set = await repo.createPracticeSet({ title: opts.title?.trim() || defaultTitle(opts.codes), category_codes: opts.codes, model }, questions)
  return { set, note }
}

export const LETTERS = ['A', 'B', 'C', 'D'] as const

/** Raw score only: AI-written sets have no validated conversion to the 472–528 scale. */
export function setScore(questions: { is_correct: boolean | null }[]): { answered: number; correct: number; total: number; percent: number | null } {
  const answered = questions.filter((q) => q.is_correct !== null).length
  const correct = questions.filter((q) => q.is_correct === true).length
  return { answered, correct, total: questions.length, percent: answered ? Math.round((correct / answered) * 100) : null }
}
