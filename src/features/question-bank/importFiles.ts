import { withAiRetry } from '@/data/aiRetry'
import { AiLimitError, type Repository } from '@/data/repository'
import type { BankQuestion, BankQuestionSummary, NewBankQuestion, NewPracticeQuestion, PracticeSet, Resource, ResourceSection } from '@/data/types'
import { MODEL_PRICES } from '@/features/settings/aiCost'
import { isQuestionFile } from '@/features/practice-sets/generate'
import { isAnswerFile, isQuestionsOnlyFile, mergeAnswers, pairKey, parseAnswers, parseWithReport, type ParseReport, type ParsedAnswer, type ParsedQuestion } from './parse'

/** A question file, with its separate answers file when there is one (UWorld 题目 + 答案, (Q) + (Q&A)). */
export interface FileGroup {
  key: string
  questions: Resource
  answers: Resource | null
  /** Other copies of the same set (renamed or re-uploaded); skipped so questions aren't doubled. */
  duplicates: Resource[]
  /** A questions-only file (题目 / (Q)) with no answers file found for its set. */
  missingAnswers: boolean
}

const BANK_RANK: Record<Resource['bank_status'], number> = { imported: 4, partial: 3, paired: 2, failed: 1, none: 0 }

/** The copy to keep: already imported first, then the one with more pages, then the oldest. */
function pickPrimary(files: Resource[]): { primary: Resource; rest: Resource[] } {
  const sorted = [...files].sort(
    (a, b) => BANK_RANK[b.bank_status] - BANK_RANK[a.bank_status] || (b.page_count ?? 0) - (a.page_count ?? 0) || a.created_at.localeCompare(b.created_at),
  )
  return { primary: sorted[0], rest: sorted.slice(1) }
}

/**
 * Files whose text was read and that look like question banks, answer keys or
 * practice exams, matched by set: 题目/(Q) questions with their 答案/(Q&A)
 * answers, extra copies of the same set marked as duplicates.
 */
export function groupQuestionFiles(resources: Resource[]): FileGroup[] {
  const files = resources.filter((r) => isQuestionFile(r) && (r.text_status === 'read' || r.text_status === 'tagged'))
  const byKey = new Map<string, { q: Resource[]; a: Resource[] }>()
  for (const r of files) {
    const k = pairKey(r.title) || r.id
    const g = byKey.get(k) ?? { q: [], a: [] }
    ;(isAnswerFile(r.title) ? g.a : g.q).push(r)
    byKey.set(k, g)
  }
  const out: FileGroup[] = []
  for (const [key, g] of byKey) {
    const q = g.q.length ? pickPrimary(g.q) : null
    const a = g.a.length ? pickPrimary(g.a) : null
    const duplicates = [...(q?.rest ?? []), ...(a?.rest ?? [])]
    if (q) out.push({ key, questions: q.primary, answers: a?.primary ?? null, duplicates, missingAnswers: !a && isQuestionsOnlyFile(q.primary.title) })
    else if (a) out.push({ key, questions: a.primary, answers: null, duplicates, missingAnswers: false })
  }
  return out.sort((x, y) => x.questions.title.localeCompare(y.questions.title))
}

/** The file of a group that holds its imported questions (the answers file when it had the full questions). */
export function bankHolder(g: FileGroup): Resource {
  if (g.answers && BANK_RANK[g.answers.bank_status] > BANK_RANK[g.questions.bank_status] && g.answers.bank_status !== 'paired') return g.answers
  return g.questions
}

export type AnswerSearch =
  | { state: 'unread'; file: Resource }
  | { state: 'elsewhere'; file: Resource }
  | { state: 'absent'; expected: string }

/**
 * For a set with no answers file: looks through the whole library (any type, read or not) for its
 * 答案 / (Q&A) copy, so the app can say whether it just needs reading or has to be downloaded again.
 */
export function findAnswerCopy(group: FileGroup, resources: Resource[]): AnswerSearch {
  const matches = resources.filter((r) => r.id !== group.questions.id && isAnswerFile(r.title) && pairKey(r.title) === group.key)
  const unread = matches.find((r) => r.text_status !== 'read' && r.text_status !== 'tagged')
  if (unread) return { state: 'unread', file: unread }
  // Read, but not grouped: it is filed under a type that isn't treated as a question file.
  if (matches[0]) return { state: 'elsewhere', file: matches[0] }
  return { state: 'absent', expected: expectedAnswerName(group.questions.title) }
}

/** The name the answers copy most likely has, e.g. "2.题目X" → "2.答案X", "1. (Q) X" → "1. (Q&A) X". */
export function expectedAnswerName(title: string): string {
  if (/\(\s*Q\s*\)/i.test(title)) return title.replace(/\(\s*Q\s*\)/i, '(Q&A)')
  // "【题目72】" is a question count, not the file's role: only the 题目 before it marks the role.
  const role = title.replace(/【[^】]*】/g, (m) => '\u0000'.repeat(m.length)).indexOf('题目')
  if (role >= 0) return title.slice(0, role) + '答案' + title.slice(role + 2)
  return `${title} (answers)`
}

/** Files that look like question files but have no readable text (scanned) or have not been read yet. */
export function unreadQuestionFiles(resources: Resource[]): Resource[] {
  return resources.filter((r) => isQuestionFile(r) && r.text_status !== 'read' && r.text_status !== 'tagged')
}

export interface ImportOutcome {
  resourceId: string
  count: number
  answered: number
  status: 'imported' | 'partial' | 'failed'
  message: string
}

/** Categories of the tagged sections that cover a page. */
function codesFor(sections: ResourceSection[], pages: number[]): string[] {
  const codes = new Set<string>()
  for (const s of sections) if (pages.some((p) => p >= s.start_page && p <= s.end_page)) s.category_codes.forEach((c) => codes.add(c))
  return [...codes].slice(0, 10)
}

function toRows(questions: ParsedQuestion[], sections: ResourceSection[], parsedBy: 'parser' | 'ai', answerResourceId: string | null): NewBankQuestion[] {
  return questions.map((q) => ({
    question_ref: q.ref ? q.ref.slice(0, 100) : null,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
    source_pages: q.pages.slice(0, 30),
    category_codes: codesFor(sections, q.pages),
    parsed_by: parsedBy,
    answer_resource_id: answerResourceId,
  }))
}

async function finish(
  repo: Repository,
  resource: Resource,
  rows: NewBankQuestion[],
  paired: Resource | null,
  failText: string,
  notes = '',
): Promise<ImportOutcome> {
  await repo.saveBankQuestions(resource.id, rows)
  const count = rows.length
  const answered = rows.filter((r) => r.answer != null).length
  const status = count === 0 ? 'failed' : answered >= count * 0.8 ? 'imported' : 'partial'
  const base =
    status === 'failed' ? failText : status === 'partial' ? `${count - answered} of ${count} questions have no answer in the file, so they can't be practised yet.` : ''
  const message = [base, notes].filter(Boolean).join(' ').slice(0, 500)
  await repo.updateResource(resource.id, { bank_status: status, bank_count: count, bank_error: message || null })
  if (paired && count > 0) await repo.updateResource(paired.id, { bank_status: 'paired', bank_count: 0, bank_error: null })
  return { resourceId: resource.id, count, answered, status, message }
}

/** The question count a file name promises, e.g. "【题目72】" or "[72]" → 72. */
export function countInTitle(title: string): number | null {
  const m = title.match(/[【[]\s*(?:题目|questions?|Q)?\s*(\d{1,4})\s*[】\]]/i)
  return m ? Number(m[1]) : null
}

/**
 * Plain-language reasons why questions are missing or have no answer, from what the reader noticed.
 * Only says what the reader actually saw; never guesses an answer.
 */
export function explainGaps(report: ParseReport, questions: ParsedQuestion[], title: string, answerReport?: ParseReport): string {
  const notes: string[] = []
  const expected = countInTitle(title)
  const found = questions.length
  if (expected && found < expected) notes.push(`The file name says ${expected} questions; the reader found ${found}.`)
  const pictures = report.pictureChoices
  if (pictures > 0) notes.push(`${pictures} question${pictures === 1 ? ' has' : 's have'} picture-only choices the free reader can't see (Gemini can read those).`)
  const missing = questions.filter((q) => q.answer == null)
  const withExplanation = missing.filter((q) => q.explanation && q.explanation.trim()).length
  const bare = missing.length - withExplanation
  if (withExplanation > 0) {
    notes.push(`${withExplanation} ${withExplanation === 1 ? 'has an explanation that doesn\'t' : 'have explanations that don\'t'} make clear which choice is right.`)
  }
  if (bare > 0) {
    const headings = [...report.answerHeadingPages, ...(answerReport?.answerHeadingPages ?? [])]
    const keys = report.keyEntries + (answerReport?.keyEntries ?? 0)
    if (headings.length && keys === 0) notes.push(`There's an answer section from page ${Math.min(...headings)}, but the reader couldn't match its answers to the questions.`)
    else if (headings.length) notes.push(`${bare} weren't in the answer section the reader found (page ${Math.min(...headings)}).`)
    else notes.push(`${bare} ${bare === 1 ? 'has' : 'have'} no answer mark or explanation in the text the reader gets (the mark may be a picture).`)
  }
  const numbers = missing.map((q) => q.number).filter((n): n is number => n != null)
  if (numbers.length) notes.push(`Without answers: ${numberRanges(numbers)}.`)
  return notes.join(' ')
}

/** "3, 7–9, 20" (at most 8 groups, then "…"). */
export function numberRanges(numbers: number[]): string {
  const sorted = [...new Set(numbers)].sort((a, b) => a - b)
  const groups: string[] = []
  for (let i = 0; i < sorted.length; ) {
    let j = i
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++
    groups.push(j > i ? `${sorted[i]}–${sorted[j]}` : `${sorted[i]}`)
    i = j + 1
  }
  return groups.length > 8 ? `${groups.slice(0, 8).join(', ')}…` : groups.join(', ')
}

/** Clears questions saved from duplicate copies, so each set is in the bank once. */
async function clearDuplicates(repo: Repository, group: FileGroup) {
  for (const d of group.duplicates) {
    await repo.saveBankQuestions(d.id, [])
    await repo.updateResource(d.id, { bank_status: 'none', bank_count: 0, bank_error: null })
  }
}

/** Reads one question file (and its answers file) in the browser, with no AI, and saves its questions. */
export async function importWithReader(group: FileGroup, repo: Repository): Promise<ImportOutcome> {
  const pages = await repo.listPages(group.questions.id)
  let source = group.questions
  let other: Resource | null = null
  const report = parseWithReport(pages)
  let questions = report.questions
  let used = report
  let answerReport: ParseReport | undefined
  let paired: Resource | null = null
  if (group.answers) {
    const answerPages = await repo.listPages(group.answers.id)
    answerReport = parseWithReport(answerPages)
    const full = answerReport.questions
    const fullAnswered = full.filter((x) => x.answer != null).length
    const answered = (xs: ParsedQuestion[]) => xs.filter((x) => x.answer != null).length
    const merged = mergeAnswers(questions, parseAnswers(answerPages)).merged
    if (full.length && fullAnswered >= answered(merged)) {
      // The answers file has the whole questions with their answers (e.g. a (Q&A) export): use it.
      source = group.answers
      other = group.questions
      questions = full
      used = answerReport
      answerReport = undefined
    } else {
      questions = merged
      paired = group.answers
    }
  }
  let sections = await repo.listSections({ resourceId: source.id })
  // Copies of one set share their page layout, so the other file's topic labels fit too.
  const twin = source === group.questions ? group.answers : group.questions
  if (sections.length === 0 && twin) sections = await repo.listSections({ resourceId: twin.id })
  const outcome = await finish(repo, source, toRows(questions, sections, 'parser', paired?.id ?? null), paired,
    'The reader could not find questions in this file. You can try reading it with Gemini.',
    explainGaps(used, questions, group.questions.title, answerReport),
  )
  if (paired) await repo.saveBankQuestions(paired.id, [])
  if (other) {
    await repo.saveBankQuestions(other.id, [])
    await repo.updateResource(other.id, { bank_status: 'paired', bank_count: 0, bank_error: null })
  }
  await clearDuplicates(repo, group)
  return outcome
}

/** Pages sent to Gemini per call; one page overlaps so questions split across pages are not lost. */
export const AI_CHUNK_PAGES = 6
const AI_STEP = AI_CHUNK_PAGES - 1

export function aiChunks(pages: string[]): { page: number; text: string }[][] {
  const withText = pages.map((text, i) => ({ page: i + 1, text })).filter((p) => p.text.trim())
  const chunks: { page: number; text: string }[][] = []
  for (let i = 0; i < withText.length; i += AI_STEP) {
    chunks.push(withText.slice(i, i + AI_CHUNK_PAGES))
    if (i + AI_CHUNK_PAGES >= withText.length) break
  }
  return chunks
}

export interface CostEstimate {
  calls: number
  inputTokens: number
  outputTokens: number
  /** USD at the paid Gemini price of the default model. */
  usd: number
}

/** Rough cost of reading files with Gemini: ~4 characters per token; the answer copies most of the text back. */
export function estimateExtractCost(pageSets: string[][], model = 'gemini-3.5-flash-lite'): CostEstimate {
  let calls = 0
  let inputTokens = 0
  let outputTokens = 0
  for (const pages of pageSets) {
    for (const chunk of aiChunks(pages)) {
      calls++
      const chars = chunk.reduce((n, p) => n + Math.min(p.text.length, 40000 / chunk.length), 0)
      inputTokens += Math.ceil(chars / 4) + 600
      outputTokens += Math.ceil((chars / 4) * 0.9)
    }
  }
  const [inPrice, outPrice] = MODEL_PRICES[model] ?? MODEL_PRICES['gemini-3.5-flash-lite']
  return { calls, inputTokens, outputTokens, usd: (inputTokens * inPrice + outputTokens * outPrice) / 1_000_000 }
}

function norm(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
}

function refParts(ref: string | null): { qid: string | null; number: number | null } {
  if (!ref) return { qid: null, number: null }
  const id = /Question\s*Id\D*(\d{2,9})/i.exec(ref)
  if (id) return { qid: id[1], number: null }
  const n = /(\d{1,4})/.exec(ref)
  return { qid: null, number: n ? Number(n[1]) : null }
}

export interface AiDeps {
  repo: Repository
  sleep?: (ms: number) => Promise<void>
}

/**
 * Reads a question file with Gemini, a few pages per call, for files the
 * in-browser reader can't handle. Keeps what it has if a limit stops it.
 */
export async function importWithAi(group: FileGroup, deps: AiDeps, onStep: (text: string) => void): Promise<ImportOutcome> {
  const { repo } = deps
  const pages = await repo.listPages(group.questions.id)
  const chunks = aiChunks(pages)
  const found: ParsedQuestion[] = []
  const seen = new Set<string>()
  let stopped: string | null = null
  for (let i = 0; i < chunks.length; i++) {
    onStep(`Reading pages ${chunks[i][0].page}–${chunks[i][chunks[i].length - 1].page} with Gemini (${i + 1} of ${chunks.length})…`)
    try {
      const result = await withAiRetry(() => repo.extractQuestions({ title: group.questions.title, pages: chunks[i] }), { sleep: deps.sleep, onStep })
      for (const q of result.questions) {
        const k = norm(q.stem) + '|' + norm(q.options[0] ?? '')
        if (seen.has(k)) continue
        seen.add(k)
        const { qid, number } = refParts(q.ref)
        found.push({
          ref: qid ? `Question Id: ${qid}` : q.ref,
          qid,
          number,
          passage: q.passage,
          stem: q.stem,
          options: q.options,
          answer: q.answer >= 0 && q.answer < q.options.length ? q.answer : null,
          explanation: q.explanation,
          pages: [q.page],
        })
      }
    } catch (e) {
      if (found.length === 0) throw e
      stopped = e instanceof AiLimitError && e.limit === 'day' ? "Stopped early: today's Gemini limit is used up." : `Stopped early: ${e instanceof Error ? e.message : 'unknown error'}`
      break
    }
  }
  let merged = found
  let paired: Resource | null = null
  if (group.answers) {
    const answers: Map<string, ParsedAnswer> = parseAnswers(await repo.listPages(group.answers.id))
    const m = mergeAnswers(found, answers)
    merged = m.merged
    if (m.matched) paired = group.answers
  }
  const sections = await repo.listSections({ resourceId: group.questions.id })
  const outcome = await finish(repo, group.questions, toRows(merged, sections, 'ai', paired?.id ?? null), paired, 'Gemini found no multiple-choice questions in this file.')
  await clearDuplicates(repo, group)
  if (stopped) {
    await repo.updateResource(group.questions.id, { bank_status: 'partial', bank_error: `${stopped} Run it again to read the rest.` })
    return { ...outcome, status: 'partial', message: stopped }
  }
  return outcome
}

/** Questions that can be practised: four choices and a known answer. */
export function isPlayable(q: Pick<BankQuestionSummary, 'options' | 'answer'>): boolean {
  return q.options.length === 4 && q.answer != null && q.answer >= 0 && q.answer < 4
}

export interface FilePick {
  resourceIds: string[]
  codes: string[]
  size: number
  unusedOnly: boolean
}

/** Chooses questions from the bank for a practice set. */
export function pickBankQuestions(
  summaries: BankQuestionSummary[],
  used: Set<string>,
  pick: FilePick,
  rand: () => number = Math.random,
): BankQuestionSummary[] {
  const files = new Set(pick.resourceIds)
  const pool = summaries.filter(
    (q) =>
      isPlayable(q) &&
      (files.size === 0 || files.has(q.resource_id)) &&
      (pick.codes.length === 0 || q.category_codes.some((c) => pick.codes.includes(c))) &&
      (!pick.unusedOnly || !used.has(q.id)),
  )
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, pick.size)
}

/** Makes a practice set from questions in the user's own files. */
export async function buildFileSet(repo: Repository, pick: FilePick, title: string, rand?: () => number): Promise<PracticeSet> {
  const [summaries, used] = await Promise.all([repo.listBankSummaries(), repo.listUsedBankQuestionIds()])
  const chosen = pickBankQuestions(summaries, new Set(used), pick, rand)
  if (chosen.length === 0) throw new Error('No questions match. Import more files, choose other files or categories, or include questions you have already done.')
  return setFromBank(repo, chosen, title)
}

/** Makes a practice set from these bank questions, in this order. */
/** A fresh practice question copied from one of your file questions. */
export function bankToPractice(q: BankQuestion): NewPracticeQuestion {
  return {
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
  }
}

export async function setFromBank(repo: Repository, chosen: Pick<BankQuestionSummary, 'id'>[], title: string): Promise<PracticeSet> {
  const full = await repo.getBankQuestions(chosen.map((c) => c.id))
  const byId = new Map(full.map((q) => [q.id, q]))
  const questions: NewPracticeQuestion[] = chosen
    .map((c) => byId.get(c.id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q))
    .map(bankToPractice)
  const codes = [...new Set(questions.flatMap((q) => q.category_codes))].slice(0, 40)
  return repo.createPracticeSet({ title, category_codes: codes, origin: 'files' }, questions)
}
