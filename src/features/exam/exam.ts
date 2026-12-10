import { EXAM_SECTIONS } from '@/data/catalog'
import { CONTENT_CATEGORIES, sectionOfCategory, type SectionId } from '@/data/curriculum'
import { withAiRetry } from '@/data/aiRetry'
import { AiLimitError } from '@/data/repository'
import { QUESTIONS_PER_CALL, writeQuestions, type BuildDeps } from '@/features/practice-sets/generate'
import type { Repository } from '@/data/repository'
import type { BankQuestionSummary, Exam, NewPracticeQuestion, PracticeQuestion, Resource } from '@/data/types'
import { isPlayable } from '@/features/question-bank/importFiles'

/** AAMC order of the sections on test day. */
export const SECTION_ORDER: SectionId[] = ['cp', 'cars', 'bb', 'ps']

/** Questions per section: the real exam, or about half for a shorter sitting. */
export const LENGTHS = {
  full: { label: 'Full length', counts: { cp: 59, cars: 53, bb: 59, ps: 59 } },
  half: { label: 'Half length', counts: { cp: 30, cars: 27, bb: 30, ps: 30 } },
} as const
export type ExamLength = keyof typeof LENGTHS

/** Optional breaks on test day, after sections 1, 2 and 3 (minutes). */
export const BREAK_MINUTES = [10, 30, 10]

export function sectionShort(id: SectionId): string {
  return EXAM_SECTIONS.find((s) => s.id === id)?.short ?? id
}

const BY_NAME: [RegExp, SectionId][] = [
  [/\bcars\b|critical analysis|verbal|reading comprehension/i, 'cars'],
  [/psych|sociolog|behavio/i, 'ps'],
  [/biochem|biology|\bbio\b|anatomy|physiology|genetics|cell/i, 'bb'],
  [/chem|physics|organic|orgo|\bphys\b|chem\/phys|c\/p/i, 'cp'],
]

/**
 * Which exam section a question from the user's files belongs to: its AAMC
 * categories when it has them, otherwise the file's subject or name (e.g.
 * "UWorld Psych/Soc"). Null when nothing says.
 */
export function sectionOfQuestion(q: Pick<BankQuestionSummary, 'category_codes'>, resource: Pick<Resource, 'title' | 'subject' | 'folder_path'> | undefined): SectionId | null {
  const votes = new Map<SectionId, number>()
  for (const c of q.category_codes) {
    const s = sectionOfCategory(c)
    if (s) votes.set(s, (votes.get(s) ?? 0) + 1)
  }
  if (votes.size) return [...votes].sort((a, b) => b[1] - a[1])[0][0]
  if (!resource) return null
  const subject = resource.subject
  if (subject === 'cars') return 'cars'
  if (subject === 'psychology' || subject === 'sociology') return 'ps'
  if (subject === 'biology' || subject === 'biochem') return 'bb'
  if (subject === 'gen_chem' || subject === 'orgo' || subject === 'physics') return 'cp'
  const name = `${resource.title} ${resource.folder_path ?? ''}`
  for (const [re, s] of BY_NAME) if (re.test(name)) return s
  return null
}

export interface ExamPlan {
  /** Questions chosen for each section, in file order so passage sets stay together. */
  picks: Record<SectionId, BankQuestionSummary[]>
  /** Playable questions available per section. */
  available: Record<SectionId, number>
  /** Playable questions whose section could not be told. */
  unsorted: number
}

/** Chooses questions for each section from the user's own files. */
export function planExam(summaries: BankQuestionSummary[], resources: Resource[], used: Set<string>, length: ExamLength, unusedOnly: boolean, rand: () => number = Math.random): ExamPlan {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const pools: Record<SectionId, BankQuestionSummary[]> = { cp: [], cars: [], bb: [], ps: [] }
  let unsorted = 0
  for (const q of summaries) {
    if (!isPlayable(q) || (unusedOnly && used.has(q.id))) continue
    const s = sectionOfQuestion(q, byId.get(q.resource_id))
    if (s) pools[s].push(q)
    else unsorted++
  }
  const picks = { cp: [], cars: [], bb: [], ps: [] } as Record<SectionId, BankQuestionSummary[]>
  const available = { cp: 0, cars: 0, bb: 0, ps: 0 } as Record<SectionId, number>
  for (const s of SECTION_ORDER) {
    const pool = [...pools[s]]
    available[s] = pool.length
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }
    picks[s] = pool.slice(0, LENGTHS[length].counts[s]).sort((a, b) => a.resource_id.localeCompare(b.resource_id) || a.position - b.position)
  }
  return { picks, available, unsorted }
}

/**
 * Makes the exam: one practice set per section that has questions, in AAMC
 * order, then the exam that ties them together. Sections without questions
 * are left out (the page says so).
 */
export async function buildExam(repo: Repository, plan: ExamPlan, title: string, fill: Partial<Record<SectionId, NewPracticeQuestion[]>> = {}): Promise<Exam> {
  const sections = SECTION_ORDER.filter((s) => plan.picks[s].length > 0 || (fill[s]?.length ?? 0) > 0)
  if (sections.length === 0) throw new Error('No questions to build an exam from. Import question files in the Question Bank first.')
  const setIds: string[] = []
  for (const s of sections) {
    const full = plan.picks[s].length ? await repo.getBankQuestions(plan.picks[s].map((q) => q.id)) : []
    const byId = new Map(full.map((q) => [q.id, q]))
    const questions: NewPracticeQuestion[] = plan.picks[s]
      .map((p) => byId.get(p.id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q && q.answer != null))
      .map((q) => ({
        question_type: q.passage ? 'passage' : 'discrete',
        passage_title: null,
        passage: q.passage,
        stem: q.stem,
        options: q.options,
        answer: q.answer!,
        explanation: (q.explanation?.trim() || 'Your file has no explanation for this question.').slice(0, 10000),
        skill: null,
        category_codes: q.category_codes.slice(0, 5),
        resource_id: q.resource_id,
        cited_pages: q.source_pages,
        bank_question_id: q.id,
      }))
    // AI-written questions come after the file questions; each keeps its own source.
    const extra = fill[s] ?? []
    questions.push(...extra)
    const codes = [...new Set(questions.flatMap((q) => q.category_codes))].slice(0, 40)
    const origin = questions.some((q) => q.bank_question_id) ? 'files' : 'ai'
    const set = await repo.createPracticeSet({ title: `${title} · ${sectionShort(s)}${extra.length ? ' (with AI-written)' : ''}`.slice(0, 200), category_codes: codes, origin }, questions)
    setIds.push(set.id)
  }
  return repo.createExam({ title, sections, set_ids: setIds })
}

export interface SectionScore {
  section: SectionId
  total: number
  answered: number
  correct: number
  /** Raw percent of all questions in the section (omitted count as not correct). */
  percent: number | null
}

/** Raw scores only: questions from files have no validated conversion to the 118–132 scale. */
export function sectionScore(section: SectionId, questions: Pick<PracticeQuestion, 'is_correct' | 'selected'>[]): SectionScore {
  const answered = questions.filter((q) => q.selected != null).length
  const correct = questions.filter((q) => q.is_correct === true).length
  return { section, total: questions.length, answered, correct, percent: questions.length ? Math.round((correct / questions.length) * 100) : null }
}

export function totalScore(scores: SectionScore[]): { total: number; correct: number; percent: number | null } {
  const total = scores.reduce((n, s) => n + s.total, 0)
  const correct = scores.reduce((n, s) => n + s.correct, 0)
  return { total, correct, percent: total ? Math.round((correct / total) * 100) : null }
}

/** Where a break ends, kept in this browser so a reload doesn't restart it. */
const breakKey = (examId: string, after: number) => `mcat-os:exam-break:${examId}:${after}`

export function startBreak(examId: string, after: number, minutes: number, now = Date.now()): number {
  const end = now + minutes * 60_000
  localStorage.setItem(breakKey(examId, after), String(end))
  return end
}

export function breakEnd(examId: string, after: number): number | null {
  const v = Number(localStorage.getItem(breakKey(examId, after)))
  return Number.isFinite(v) && v > 0 ? v : null
}

export function endBreak(examId: string, after: number) {
  localStorage.setItem(breakKey(examId, after), '1')
}

/** Questions each section still needs after the file questions. */
export function shortfall(plan: ExamPlan, length: ExamLength): Record<SectionId, number> {
  const out = {} as Record<SectionId, number>
  for (const s of SECTION_ORDER) out[s] = Math.max(0, LENGTHS[length].counts[s] - plan.picks[s].length)
  return out
}

/** Questions per AI CARS passage. */
export const CARS_PER_CALL = 6

/** How many AI requests filling would take (science: one passage + one discrete per call). */
export function fillCalls(need: Record<SectionId, number>, sections: SectionId[] = SECTION_ORDER): number {
  return sections.reduce((n, s) => n + Math.ceil(need[s] / (s === 'cars' ? CARS_PER_CALL : QUESTIONS_PER_CALL)), 0)
}

/** Humanities and social science themes for original CARS passages (varied like the real exam). */
export const CARS_THEMES = [
  'whether museums should return artifacts to their countries of origin',
  'the rise of the novel and changing ideas of private life',
  'how architecture shapes civic behavior',
  'debates over authenticity in folk music revivals',
  'the ethics of biography and writing about private lives',
  'why some ancient languages died while others survived',
  'the role of patrons in Renaissance art',
  'competing theories of why the Bronze Age collapsed',
  'whether economic growth makes societies happier',
  'the philosophy of personal identity over time',
  'translation and whether poetry can be translated',
  'the history of public parks in industrial cities',
  'jazz improvisation as a form of composition',
  'the moral status of promises',
  'photography and the claim to show the truth',
  'ritual and community in small religious groups',
  'the politics of standardized spelling',
  'how maps have expressed power',
  'skepticism about expertise in democracies',
  'the meaning of tragedy in Greek theater',
  'craft knowledge versus academic knowledge',
  'the preservation of endangered crafts',
  'urban legends and how stories spread',
  'film adaptation and fidelity to books',
]

function shuffled<T>(xs: readonly T[], rand: () => number): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function sectionCodes(s: SectionId): string[] {
  return CONTENT_CATEGORIES.map((c) => c.code).filter((c) => sectionOfCategory(c) === s)
}

export interface FillResult {
  questions: Partial<Record<SectionId, NewPracticeQuestion[]>>
  /** What could not be filled, and why (shown to the student). */
  notes: string[]
}

/**
 * Writes original questions for sections that are short: science sections
 * from the user's own read chapters (citing pages), CARS as original
 * passages. Stops a section early on a limit and keeps what was written.
 */
export async function fillSections(need: Record<SectionId, number>, deps: BuildDeps, onStep: (label: string) => void = () => {}): Promise<FillResult> {
  const out: FillResult = { questions: {}, notes: [] }
  const rand = deps.rand ?? Math.random
  for (const s of SECTION_ORDER) {
    const n = need[s]
    if (n <= 0) continue
    const name = sectionShort(s)
    if (s === 'cars') {
      const qs: NewPracticeQuestion[] = []
      const themes = shuffled(CARS_THEMES, rand)
      for (let i = 0; qs.length < n && i < Math.ceil(n / CARS_PER_CALL) + 2; i++) {
        onStep(`CARS: writing passage ${i + 1} (${qs.length} of ${n} questions)…`)
        try {
          const r = await withAiRetry(() => deps.repo.generateCars({ theme: themes[i % themes.length] }), { sleep: deps.sleep, onStep })
          qs.push(...r.questions.slice(0, n - qs.length).map((q) => ({ ...q, resource_id: null })))
        } catch (e) {
          if (e instanceof AiLimitError && e.limit === 'day') {
            out.notes.push(`CARS: stopped at ${qs.length} of ${n} AI questions (${e.message})`)
            break
          }
          if (i > 0 && qs.length > 0) {
            out.notes.push(`CARS: stopped at ${qs.length} of ${n} AI questions (${e instanceof Error ? e.message : String(e)})`)
            break
          }
          throw e
        }
      }
      out.questions.cars = qs
      continue
    }
    try {
      const r = await writeQuestions({ codes: sectionCodes(s), size: n }, deps, (l) => onStep(`${name}: ${l}`))
      out.questions[s] = r.questions
      if (r.note) out.notes.push(`${name}: ${r.note}`)
      else if (r.questions.length < n) out.notes.push(`${name}: ${r.questions.length} of ${n} AI questions (not enough read chapters for more)`)
    } catch (e) {
      out.notes.push(`${name}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  return out
}

/** Test-day mode for one exam, kept in this browser: no pause, breaks run on the clock, exam-style screen. */
const testDayKey = (examId: string) => `mcat-os:exam-test-day:${examId}`

export function isTestDayMode(examId: string): boolean {
  return localStorage.getItem(testDayKey(examId)) === '1'
}

export function setTestDayMode(examId: string, on: boolean) {
  if (on) localStorage.setItem(testDayKey(examId), '1')
  else localStorage.removeItem(testDayKey(examId))
}

/** Seconds past the end of a break (0 while it's still running or when it was ended early). */
export function breakOverrun(end: number | null, now = Date.now()): number {
  if (end == null || end <= 1) return 0
  return Math.max(0, Math.floor((now - end) / 1000))
}

/**
 * Section clock in test-day mode: on test day, the next section starts when
 * the break ends whether you're back or not, so time past the break comes off
 * the section. Never less than a minute, so the section still opens.
 */
export function sectionLimitAfterBreak(limit: number, overrun: number): number {
  return Math.max(60, limit - overrun)
}

export interface DayStep {
  label: string
  minutes: number
  kind: 'admin' | 'section' | 'break'
}

/** The test-day sequence around the four sections (AAMC timing; the admin steps are the optional tutorial and the end-of-day questions). */
export function testDaySteps(sections: SectionId[], sectionMinutes: number[]): DayStep[] {
  const out: DayStep[] = [{ label: 'Optional tutorial', minutes: 10, kind: 'admin' }]
  sections.forEach((s, i) => {
    out.push({ label: sectionShort(s), minutes: sectionMinutes[i] ?? 0, kind: 'section' })
    if (i < sections.length - 1) out.push({ label: BREAK_MINUTES[i] === 30 ? 'Lunch break' : 'Break', minutes: BREAK_MINUTES[i] ?? 10, kind: 'break' })
  })
  out.push({ label: 'Void or score question + survey', minutes: 5, kind: 'admin' })
  return out
}
