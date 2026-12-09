import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { AiLimitError } from '@/data/repository'
import type { ExtractRequest, ExtractResult, Resource } from '@/data/types'
import { QuestionBankPage } from '@/features/practice/QuestionBankPage'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { aiChunks, buildFileSet, countInTitle, numberRanges, estimateExtractCost, expectedAnswerName, explainGaps, findAnswerCopy, groupQuestionFiles, importWithAi, importWithReader, pickBankQuestions } from '@/features/question-bank/importFiles'
import { ThemeProvider } from '@/theme/ThemeProvider'

/** Local repository with saved page text and the server-side AI faked. */
class FakeRepo extends LocalRepository {
  pages = new Map<string, string[]>()
  extractCalls: ExtractRequest[] = []
  extractFailures: Error[] = []
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  override async listPages(id: string) {
    return this.pages.get(id) ?? []
  }
  override async extractQuestions(request: ExtractRequest): Promise<ExtractResult> {
    const fail = this.extractFailures.shift()
    if (fail) throw fail
    this.extractCalls.push(request)
    const page = request.pages[0].page
    return { model: 'gemini-3.5-flash-lite', questions: [{ ref: `Question Id: ${900 + page}`, passage: null, stem: `Messy question on page ${page}?`, options: ['a', 'b', 'c', 'd'], answer: -1, explanation: null, page }] }
  }
}

const PASSAGE = 'Lipopolysaccharides (LPS) found in gram-negative bacterial cells can elicit a lethal degree of adjuvanticity. '.repeat(3)
const page = (stem: string, opts: string[], marked = -1) =>
  `${PASSAGE}\n微信Mai_ange\n${stem}\n${opts.map((o, i) => `${i === marked ? '✔ ' : ''}${'ABCD'[i]}. ${o}${marked >= 0 ? ' [25%]' : ''}`).join('\n')}`

async function addFile(repo: FakeRepo, title: string, pages: string[]): Promise<Resource> {
  const r = await repo.createResource({ title, kind: 'question_bank', url: `https://example.org/${encodeURIComponent(title)}` })
  repo.pages.set(r.id, pages)
  return repo.updateResource(r.id, { text_status: 'read', page_count: pages.length })
}

async function addUWorldPair(repo: FakeRepo) {
  const q = await addFile(repo, '2.题目Identity and Social Interaction 【题目2】', [page('Which quality is shown?', ['Codominance', 'Recessivity', 'Penetrance', 'Expressivity']), page('Which cell type responds?', ['T cells', 'B cells', 'Macrophages', 'Neutrophils'])])
  const a = await addFile(repo, '2.答案Identity and Social Interaction 【题目2】', [page('Which quality is shown?', ['Codominance', 'Recessivity', 'Penetrance', 'Expressivity'], 0), page('Which cell type responds?', ['T cells', 'B cells', 'Macrophages', 'Neutrophils'], 2)])
  await repo.saveSections(q.id, [{ start_page: 1, end_page: 2, heading: 'Immunity', category_codes: ['3B'], tagged_by: 'ai', model: 'm' }])
  return { q, a }
}

beforeEach(() => localStorage.clear())

describe('importing question files', () => {
  it('pairs a 题目 file with its 答案 file and takes answers from the check marks', async () => {
    const repo = new FakeRepo()
    const { q, a } = await addUWorldPair(repo)
    const groups = groupQuestionFiles(await repo.listResources())
    expect(groups).toHaveLength(1)
    expect(groups[0]).toMatchObject({ questions: { id: q.id }, answers: { id: a.id } })
    const out = await importWithReader(groups[0], repo)
    expect(out).toMatchObject({ count: 2, answered: 2, status: 'imported' })
    const bank = await repo.getBankQuestions((await repo.listBankSummaries()).map((s) => s.id))
    expect(bank.map((b) => b.answer)).toEqual([0, 2])
    // The 答案 file holds the whole questions with their answers, so it is the source.
    expect(bank[0]).toMatchObject({ resource_id: a.id, category_codes: ['3B'], source_pages: [1], parsed_by: 'parser' })
    const files = await repo.listResources()
    expect(files.find((r) => r.id === a.id)).toMatchObject({ bank_status: 'imported', bank_count: 2 })
    expect(files.find((r) => r.id === q.id)?.bank_status).toBe('paired')
  })

  it('matches 题目/答案/(Q)/(Q&A) copies of one set, skips duplicates and flags sets with no answers file', async () => {
    const repo = new FakeRepo()
    const q1 = await addFile(repo, '1.题目Demographics and Social Structure 【题目55】.pdf', [page('Which?', ['a', 'b', 'c', 'd'])])
    const a1 = await addFile(repo, '1.答案Demographics and Social Structure 【题目55】.pdf', [page('Which?', ['a', 'b', 'c', 'd'], 3)])
    const q2 = await addFile(repo, '1. (Q) Demographics and Social Structure 【55】', [page('Which?', ['a', 'b', 'c', 'd'])])
    const a2 = await addFile(repo, '1. (Q&A) Demographics and Social Structure 【55】', [page('Which?', ['a', 'b', 'c', 'd'], 3)])
    await addFile(repo, '1. (Q) Electrostatics and Circuits 【题目82】', [page('Which circuit?', ['a', 'b', 'c', 'd'])])
    const groups = groupQuestionFiles(await repo.listResources())
    expect(groups).toHaveLength(2)
    const demo = groups.find((g) => g.duplicates.length)!
    expect([demo.questions.id, demo.answers?.id, ...demo.duplicates.map((d) => d.id)].sort()).toEqual([q1.id, a1.id, q2.id, a2.id].sort())
    expect(demo.missingAnswers).toBe(false)
    expect(groups.find((g) => g.questions.title.includes('Electrostatics'))?.missingAnswers).toBe(true)

    // A duplicate that was imported earlier is cleared so the set is in the bank once.
    await repo.saveBankQuestions(demo.duplicates[0].id, [{ question_ref: null, passage: null, stem: 'old', options: ['a', 'b', 'c', 'd'], answer: null, explanation: null, source_pages: [1], category_codes: [], parsed_by: 'parser', answer_resource_id: null }])
    await importWithReader(demo, repo)
    const bank = await repo.listBankSummaries()
    expect(bank).toHaveLength(1)
    expect(bank[0].answer).toBe(3)
  })

  it('says whether a missing answers file is unread, filed under another type, or has to be downloaded again', async () => {
    const repo = new FakeRepo()
    await addFile(repo, '3.题目Light and Sound 【题目100】', [page('Which wave?', ['a', 'b', 'c', 'd'])])
    await addFile(repo, '4. (Q) Atomic Theory', [page('Which atom?', ['a', 'b', 'c', 'd'])])
    await addFile(repo, '5. (Q) Fluids 【40】', [page('Which fluid?', ['a', 'b', 'c', 'd'])])
    const unread = await repo.createResource({ title: '3.答案Light and Sound 【题目100】', kind: 'question_bank', url: 'https://example.org/a3' })
    const filed = await repo.createResource({ title: '4. Atomic Theory solutions', kind: 'textbook', url: 'https://example.org/a4' })
    await repo.updateResource(filed.id, { text_status: 'read' })
    const resources = await repo.listResources()
    const groups = groupQuestionFiles(resources)
    const of = (name: string) => findAnswerCopy(groups.find((g) => g.questions.title.includes(name))!, resources)
    expect(of('Light')).toEqual({ state: 'unread', file: expect.objectContaining({ id: unread.id }) })
    expect(of('Atomic')).toEqual({ state: 'elsewhere', file: expect.objectContaining({ id: filed.id }) })
    expect(of('Fluids')).toEqual({ state: 'absent', expected: '5. (Q&A) Fluids 【40】' })
    expect(expectedAnswerName('3.题目Light and Sound 【题目100】')).toBe('3.答案Light and Sound 【题目100】')
    expect(expectedAnswerName('1. (Q) Electrostatics 【题目82】')).toBe('1. (Q&A) Electrostatics 【题目82】')
  })

  it('explains in plain words why questions have no answer, without guessing any', () => {
    expect(numberRanges([20, 3, 7, 8, 9])).toBe('3, 7–9, 20')
    expect(countInTitle('3.题目Light and Sound 【题目100】')).toBe(100)
    expect(countInTitle('1. (Q) Demographics 【55】')).toBe(55)
    expect(countInTitle('300 High-Yield MCAT Questions')).toBeNull()
    const q = (answer: number | null, explanation: string | null) => ({ number: null, qid: null, ref: null, passage: null, stem: 's', options: ['a', 'b', 'c', 'd'], answer, explanation, pages: [1] })
    const text = explainGaps({ questions: [], pictureChoices: 3, answerHeadingPages: [], keyEntries: 0 }, [q(1, 'x'), q(null, 'teaching text'), q(null, null)], '3.题目Light and Sound 【题目100】')
    expect(text).toContain('The file name says 100 questions; the reader found 3.')
    expect(text).toContain('3 questions have picture-only choices')
    expect(text).toContain("1 has an explanation that doesn't make clear which choice is right.")
    expect(text).toContain('1 has no answer mark or explanation')
    const book = explainGaps({ questions: [], pictureChoices: 0, answerHeadingPages: [85], keyEntries: 0 }, [q(null, null)], '300 High-Yield MCAT Questions')
    expect(book).toBe("There's an answer section from page 85, but the reader couldn't match its answers to the questions.")
  })

  it('says so when the reader finds nothing, and Gemini copies questions without inventing answers', async () => {
    const repo = new FakeRepo()
    await addFile(repo, 'Scanned question bank', Array.from({ length: 7 }, (_, i) => `garbled page ${i + 1}`))
    const [group] = groupQuestionFiles(await repo.listResources())
    expect((await importWithReader(group, repo)).status).toBe('failed')
    expect(aiChunks(await repo.listPages(group.questions.id)).map((c) => c.map((p) => p.page))).toEqual([[1, 2, 3, 4, 5, 6], [6, 7]])
    expect(estimateExtractCost([await repo.listPages(group.questions.id)]).calls).toBe(2)

    repo.extractFailures.push(new AiLimitError('busy', 'busy', 1))
    const steps: string[] = []
    const out = await importWithAi(group, { repo, sleep: async () => {} }, (s) => steps.push(s))
    expect(steps.some((s) => /busy/.test(s))).toBe(true)
    expect(out).toMatchObject({ count: 2, answered: 0, status: 'partial' })
    const bank = await repo.getBankQuestions((await repo.listBankSummaries()).map((s) => s.id))
    expect(bank.every((b) => b.answer === null && b.parsed_by === 'ai')).toBe(true)
    expect(bank[0].question_ref).toBe('Question Id: 901')
  })

  it('keeps what Gemini already read when the daily limit stops it', async () => {
    const repo = new FakeRepo()
    await addFile(repo, 'Big qbank', Array.from({ length: 11 }, (_, i) => `p${i + 1}`))
    const [group] = groupQuestionFiles(await repo.listResources())
    const orig = repo.extractQuestions.bind(repo)
    let calls = 0
    repo.extractQuestions = async (r) => {
      if (++calls === 2) throw new AiLimitError('day', 'day')
      return orig(r)
    }
    const out = await importWithAi(group, { repo, sleep: async () => {} }, () => {})
    expect(out.status).toBe('partial')
    expect(out.count).toBe(1)
    expect((await repo.listResources())[0].bank_error).toMatch(/daily|today/i)
  })

  it('only practises questions with four choices and a known answer, skipping done ones', () => {
    const s = (id: string, answer: number | null, n = 4, codes = ['1A']) => ({ id, resource_id: 'r', position: 1, answer, category_codes: codes, options: Array(n).fill('x') })
    const all = [s('a', 0), s('b', null), s('c', 1, 5), s('d', 2, 4, ['5E']), s('e', 3)]
    expect(pickBankQuestions(all, new Set(), { resourceIds: [], codes: [], size: 10, unusedOnly: true }).map((q) => q.id).sort()).toEqual(['a', 'd', 'e'])
    expect(pickBankQuestions(all, new Set(['a']), { resourceIds: [], codes: ['1A'], size: 10, unusedOnly: true }).map((q) => q.id)).toEqual(['e'])
  })
})

describe('Question Bank page', () => {
  it('reads files for free, then practises them labelled with the source file', async () => {
    const repo = new FakeRepo()
    const { a } = await addUWorldPair(repo)
    await addFile(repo, '3.题目Light and Sound 【题目100】', [page('Which wave?', ['a', 'b', 'c', 'd'])])
    await repo.createResource({ title: '3.答案Light and Sound 【题目100】', kind: 'question_bank', url: 'https://example.org/a3' })
    await addFile(repo, '5. (Q) Fluids 【40】', [page('Which fluid?', ['a', 'b', 'c', 'd'])])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/questions']}>
              <Routes>
                <Route path="/questions" element={<QuestionBankPage />} />
                <Route path="/practice/:setId" element={<PracticeSetPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/2 missing an answers file \(1 to download again, 1 already in your library\)/)).toBeInTheDocument()
    expect(screen.getByText(/“3.答案Light and Sound 【题目100】” is in your library, but it hasn't been read yet/)).toBeInTheDocument()
    expect(screen.getByText(/Download “5. \(Q&A\) Fluids 【40】” again from Drive \(any copy/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Read 3 new sets \(free\)/ }))
    expect(await screen.findByText('2 questions')).toBeInTheDocument()
    expect(await screen.findByText(/2 of 4 imported questions can be practised/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Start 2 questions/ }))
    expect(await screen.findByText('Questions from your own question files', { exact: false })).toBeInTheDocument()
    const set = (await repo.listPracticeSets())[0]
    expect(set.origin).toBe('files')
    const questions = await repo.listPracticeQuestions(set.id)
    expect(questions.every((x) => x.resource_id === a.id && x.bank_question_id)).toBe(true)
    expect(questions[0].explanation).toBe('Your file has no explanation for this question.')
  })

  it('builds sets only from playable questions', async () => {
    const repo = new FakeRepo()
    await addUWorldPair(repo)
    await importWithReader(groupQuestionFiles(await repo.listResources())[0], repo)
    const set = await buildFileSet(repo, { resourceIds: [], codes: ['3B'], size: 1, unusedOnly: true }, 'Mine')
    await waitFor(async () => expect(await repo.listPracticeQuestions(set.id)).toHaveLength(1))
    await expect(buildFileSet(repo, { resourceIds: [], codes: ['9A'], size: 5, unusedOnly: true }, 'None')).rejects.toThrow(/No questions match/)
  })
})
