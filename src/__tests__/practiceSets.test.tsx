import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { AiLimitError, type Repository } from '@/data/repository'
import type { GenerateRequest, GenerateResult, Resource, ResourceSection } from '@/data/types'
import { buildPracticeSet, isTeachingSource, pickSections, setScore, sourceCounts } from '@/features/practice-sets/generate'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { PracticeSetsPage } from '@/features/practice-sets/PracticeSetsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

/** Local repository with the server-only AI pieces faked. */
class FakeRepo extends LocalRepository {
  requests: GenerateRequest[] = []
  failures: Error[] = []
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => ({ page: start + i, text: `Enzyme kinetics page ${start + i}` }))
  }
  override async generateQuestions(request: GenerateRequest): Promise<GenerateResult> {
    const fail = this.failures.shift()
    if (fail) throw fail
    this.requests.push(request)
    const page = request.source.pages[0].page
    return {
      model: 'gemini-3.5-flash-lite',
      questions: [
        { question_type: 'passage', passage_title: 'Kinetics study', passage: 'Researchers measured…', stem: 'Which change lowers Km?', options: ['W', 'X', 'Y', 'Z'], answer: 1, explanation: 'X because…', skill: 2, category_codes: ['1A'], cited_pages: [page] },
        { question_type: 'discrete', passage_title: null, passage: null, stem: 'Which residue is basic?', options: ['Asp', 'Lys', 'Gly', 'Ser'], answer: 1, explanation: 'Lys is basic.', skill: 1, category_codes: ['1A'], cited_pages: [page] },
      ],
    }
  }
}

async function addBook(repo: FakeRepo, title: string, kind: Resource['kind'] = 'textbook', codes = ['1A'], start = 1): Promise<Resource> {
  const r = await repo.createResource({ title, kind, url: `https://example.org/${encodeURIComponent(title)}` })
  await repo.saveSections(r.id, [{ start_page: start, end_page: start + 2, heading: 'Ch. 1', category_codes: codes, tagged_by: 'ai', model: 'm' }])
  return r
}

const section = (id: string, resource_id: string, codes: string[]): ResourceSection => ({ id, resource_id, user_id: 'u', start_page: 1, end_page: 3, heading: null, category_codes: codes, tagged_by: 'ai', model: null, created_at: '' })
const res = (id: string, title: string, kind: Resource['kind'] = 'textbook') => ({ id, title, kind, folder_path: null }) as Resource

beforeEach(() => localStorage.clear())

describe('choosing sources', () => {
  it('never uses question banks, practice exams or answer keys as sources', () => {
    expect(isTeachingSource(res('a', 'Kaplan Biochemistry Review'))).toBe(true)
    expect(isTeachingSource(res('b', 'UWorld MCAT Biology', 'question_bank'))).toBe(true) // UWorld's review book
    expect(isTeachingSource(res('b2', 'Examkrackers Complete MCAT Study Pkg_ 5 Book Package'))).toBe(true)
    expect(isTeachingSource(res('b3', 'Block 2', 'question_bank'))).toBe(false)
    expect(isTeachingSource(res('b4', '2.答案Identity and Social Interaction 【题目72】', 'question_bank'))).toBe(false)
    expect(isTeachingSource(res('c', '5.题目Metabolic Reactions'))).toBe(false)
    expect(isTeachingSource(res('d', 'Notes', 'question_bank'))).toBe(false)
    expect(isTeachingSource(res('e', 'AAMC FL 1', 'practice_exam'))).toBe(false)
    expect(isTeachingSource(res('e2', '1. (Q) Demographics and Social Structure 【55】', 'pdf'))).toBe(false)
    expect(isTeachingSource({ ...res('f', 'Chapter 3'), folder_path: '2025 uworld MCAT QBANK' })).toBe(false)
  })

  it('spreads picks over different books and counts usable chapters', () => {
    const resources = [res('k', 'Kaplan'), res('p', 'Princeton'), res('u', 'UWorld QBank export', 'question_bank')]
    const sections = [section('1', 'k', ['1A']), section('2', 'k', ['1A']), section('3', 'p', ['1A', '5E']), section('4', 'u', ['1A']), section('5', 'p', ['9A'])]
    const picks = pickSections(sections, resources, ['1A'], 2, () => 0)
    expect(new Set(picks.map((p) => p.resource.id))).toEqual(new Set(['k', 'p']))
    expect(pickSections(sections, resources, ['1A'], 5).length).toBe(3) // the UWorld section is never used
    expect(sourceCounts(sections, resources).get('1A')).toBe(3)
  })

  it('gives a raw score only', () => {
    expect(setScore([{ is_correct: true }, { is_correct: false }, { is_correct: null }])).toEqual({ answered: 2, correct: 1, total: 3, percent: 50 })
    expect(setScore([{ is_correct: null }]).percent).toBeNull()
  })
})

describe('building a practice set', () => {
  it('writes questions from saved page text and keeps the cited pages and book', async () => {
    const repo = new FakeRepo()
    const book = await addBook(repo, 'Kaplan Biochem', 'textbook', ['1A'], 10)
    await addBook(repo, '4.题目Enzymes 【题目114】', 'question_bank', ['1A'])
    const { set } = await buildPracticeSet({ codes: ['1A'], size: 5 }, { repo })
    expect(repo.requests).toHaveLength(1)
    expect(repo.requests[0].source.title).toBe('Kaplan Biochem')
    expect(repo.requests[0].source.pages.map((p) => p.page)).toEqual([10, 11, 12])
    const qs = await repo.listPracticeQuestions(set.id)
    expect(qs.map((q) => [q.position, q.resource_id, q.cited_pages])).toEqual([
      [1, book.id, [10]],
      [2, book.id, [10]],
    ])
    expect(set).toMatchObject({ category_codes: ['1A'], model: 'gemini-3.5-flash-lite', status: 'in_progress' })
  })

  it('can write from one chosen book only', async () => {
    const repo = new FakeRepo()
    await addBook(repo, 'Kaplan Biochem', 'textbook', ['1A'], 1)
    const uworld = await addBook(repo, 'UWorld MCAT Biology', 'question_bank', ['1A'], 50)
    const { set } = await buildPracticeSet({ codes: ['1A'], size: 5, resourceId: uworld.id }, { repo })
    expect(repo.requests[0].source.title).toBe('UWorld MCAT Biology')
    expect(set.title).toMatch(/^UWorld MCAT Biology · 1A/)
    await expect(buildPracticeSet({ codes: ['9A'], size: 5, resourceId: uworld.id }, { repo })).rejects.toThrow(/This book has no read chapters/)
  })

  it('explains when no read book covers the topics', async () => {
    const repo = new FakeRepo()
    await expect(buildPracticeSet({ codes: ['9A'], size: 5 }, { repo })).rejects.toThrow(/Read & tag/)
  })

  it('retries busy errors and keeps what was written when the daily limit hits', async () => {
    const repo = new FakeRepo()
    await addBook(repo, 'Kaplan', 'textbook', ['1A'], 1)
    await addBook(repo, 'Princeton', 'textbook', ['1A'], 20)
    repo.failures = [new AiLimitError('busy', 'busy', 5)]
    const waits: number[] = []
    const first = await buildPracticeSet({ codes: ['1A'], size: 10 }, { repo, sleep: async (ms) => void waits.push(ms) })
    expect(waits).toEqual([5000])
    expect(await repo.listPracticeQuestions(first.set.id)).toHaveLength(4)

    repo.requests = []
    let calls = 0
    const orig = repo.generateQuestions.bind(repo)
    repo.generateQuestions = async (r) => (++calls === 2 ? Promise.reject(new AiLimitError("Today's free Gemini limit is used up.", 'day')) : orig(r))
    const second = await buildPracticeSet({ codes: ['1A'], size: 10 }, { repo })
    expect(second.note).toMatch(/Stopped after 2 questions/)
    expect(await repo.listPracticeQuestions(second.set.id)).toHaveLength(2)
  })
})

function renderSet(repo: Repository, setId: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[`/practice/${setId}`]}>
            <Routes>
              <Route path="/practice/:setId" element={<PracticeSetPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('practice sets page', () => {
  it('writes a set for the topics in the link and opens it', async () => {
    const repo = new FakeRepo()
    await addBook(repo, 'Kaplan Biochem', 'textbook', ['1A'], 3)
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/practice?codes=1A']}>
              <Routes>
                <Route path="/practice" element={<PracticeSetsPage />} />
                <Route path="/practice/:setId" element={<PracticeSetPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/Selected: 1A\. 1 chapter in your read books covers these/)).toBeInTheDocument()
    expect(screen.getByText('No practice sets yet')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Number of questions'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: /Write 5 questions/ }))
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    expect(await screen.findByText('Researchers measured…')).toBeInTheDocument()
    expect((await repo.listPracticeSets())[0].category_codes).toEqual(['1A'])
  })
})

describe('taking a practice set', () => {
  it('answers in tutor mode, shows the explanation and pages, and logs the attempt', async () => {
    const repo = new FakeRepo()
    await addBook(repo, 'Kaplan Biochem', 'textbook', ['1A'], 3)
    const { set } = await buildPracticeSet({ codes: ['1A'], size: 5, title: 'Enzymes' }, { repo })
    renderSet(repo, set.id)

    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    expect(await screen.findByText('Researchers measured…')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('radio')[0])
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))

    // A miss offers the Socratic tutor first and keeps the answer hidden.
    expect(await screen.findByText(/Want to find the mistake yourself/)).toBeInTheDocument()
    expect(screen.queryByText('Incorrect: the answer is B')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Just show me the answer' }))
    expect(await screen.findByText('Incorrect: the answer is B')).toBeInTheDocument()
    expect(screen.getByText('X because…')).toBeInTheDocument()
    expect(screen.getByText('Kaplan Biochem')).toBeInTheDocument()
    expect(screen.getByText(/p\. 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add to Mistake Notebook' })).toBeInTheDocument()

    const attempts = await repo.listAttempts()
    expect(attempts[0]).toMatchObject({ source: 'MCAT OS practice set (AI-written)', question_ref: 'Enzymes · Q1', selected_answer: 'A', correct_answer: 'B', is_correct: false, confidence: 'unsure', category_code: '1A', section_id: 'bb', question_type: 'passage' })
    const [q1] = await repo.listPracticeQuestions(set.id)
    expect(q1).toMatchObject({ selected: 0, is_correct: false, attempt_id: attempts[0].id })

    fireEvent.click(screen.getByRole('button', { name: /Next/ }))
    expect(await screen.findByText('Which residue is basic?')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('radio')[1])
    fireEvent.click(screen.getByRole('radio', { name: /Completely confident/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    expect(await screen.findByText('Correct')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listPracticeSets())[0].status).toBe('done'))
    expect(screen.getByText('50%')).toBeInTheDocument()
  })
})
