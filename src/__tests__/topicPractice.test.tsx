import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, GenerateRequest, GenerateResult, NewBankQuestion, Resource, ResourceSection } from '@/data/types'
import { ContentTopicPage } from '@/features/content-map/ContentTopicPage'
import { loadDraft } from '@/features/practice-sets/testMode'
import { teachingChapters, topicBank, topicRecord } from '@/features/practice-sets/topicPractice'
import { TopicWorkspacePage } from '@/features/topics/TopicWorkspacePage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const sum = (id: string, codes: string[], file = 'f1', answer: number | null = 0): BankQuestionSummary => ({ id, resource_id: file, position: 0, answer, options: ['a', 'b', 'c', 'd'], category_codes: codes })

describe('topic practice numbers', () => {
  it('counts only playable questions tagged with the topic, split into new and done, by file', () => {
    const summaries = [sum('a', ['4E']), sum('b', ['4E', '4D'], 'f2'), sum('c', ['4E'], 'f2'), sum('d', ['1A']), sum('e', ['4E'], 'f1', null)]
    const bank = topicBank(summaries, new Set(['b']), [{ id: 'f1', title: 'Light and Sound' }, { id: 'f2', title: 'Optics' }], ['4E'])
    expect(bank).toMatchObject({ tagged: 4, playable: 3, fresh: 2, done: 1 })
    expect(bank.files).toEqual([{ id: 'f2', title: 'Optics', count: 2 }, { id: 'f1', title: 'Light and Sound', count: 1 }])
    expect(topicBank(summaries, new Set(), [], []).tagged).toBe(0)
  })

  it('gives no percentage without answers', () => {
    expect(topicRecord([], ['4E'])).toEqual({ answered: 0, correct: 0, percent: null })
    const answered = [
      { category_codes: ['4E'], is_correct: true },
      { category_codes: ['4E'], is_correct: false },
      { category_codes: ['4E'], is_correct: null },
      { category_codes: ['1A'], is_correct: true },
    ]
    expect(topicRecord(answered, ['4E'])).toEqual({ answered: 2, correct: 1, percent: 50 })
  })

  it('counts chapters from review books only, never question files', () => {
    const resources = [{ id: 'book', title: 'Physics Review', kind: 'textbook', folder_path: null }, { id: 'qs', title: '3.题目Light and Sound', kind: 'question_bank', folder_path: null }] as Resource[]
    const s = (id: string, resource_id: string, codes: string[]) => ({ id, resource_id, category_codes: codes }) as ResourceSection
    expect(teachingChapters([s('1', 'book', ['4E']), s('2', 'qs', ['4E']), s('3', 'book', ['1A'])], resources, ['4E'])).toBe(1)
    expect(teachingChapters([s('1', 'book', ['CARS-1'])], resources, ['CARS-1'])).toBe(0)
  })
})

class AiRepo extends LocalRepository {
  requests: GenerateRequest[] = []
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => ({ page: start + i, text: `Optics page ${start + i}` }))
  }
  override async generateQuestions(request: GenerateRequest): Promise<GenerateResult> {
    this.requests.push(request)
    const page = request.source.pages[0].page
    return {
      model: 'm',
      questions: Array.from({ length: 5 }, (_, i) => ({ question_type: 'discrete' as const, passage_title: null, passage: null, stem: `Lens question ${i}`, options: ['W', 'X', 'Y', 'Z'], answer: 1, explanation: 'Because.', skill: 1, category_codes: ['4E'], cited_pages: [page] })),
    }
  }
}

const bq = (stem: string, code: string): NewBankQuestion => ({ question_ref: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', source_pages: [1], category_codes: [code], parsed_by: 'parser', answer_resource_id: null })

function renderAt(repo: LocalRepository, url: string) {
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[url]}>
            <Routes>
              <Route path="/subjects/:topicId" element={<TopicWorkspacePage />} />
              <Route path="/content-map/:code" element={<ContentTopicPage />} />
              <Route path="/practice/:setId" element={<p>Set opened</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Practice this topic', () => {
  it('replaces the old placeholder and starts a timed set from questions tagged with the topic', async () => {
    const repo = new LocalRepository()
    const file = await repo.createResource({ title: '3.题目Light and Sound', kind: 'question_bank', url: 'https://example.org/q' })
    await repo.saveBankQuestions(file.id, [bq('Lens 1', '4E'), bq('Lens 2', '4E'), bq('Lens 3', '4E'), bq('Enzyme', '1A')])
    const topic = await repo.createTopic({ name: 'Light and optics', kind: 'topic', subject: 'physics', category_codes: ['4E'] } as never)
    renderAt(repo, `/subjects/${topic.id}`)

    expect(await screen.findByText('📚 From your question banks')).toBeInTheDocument()
    expect(screen.queryByText('Not built yet')).not.toBeInTheDocument()
    expect(screen.getByText('No answers here yet')).toBeInTheDocument()
    expect(screen.getByTitle('3.题目Light and Sound')).toHaveTextContent(/^3 · /)
    // Local mode: AI writing is explained, not offered; nothing tagged in books yet.
    expect(screen.getByText(/None of your read review books has chapters tagged 4E/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Ask the AI tutor about Light and optics/ })).toHaveAttribute('href', expect.stringContaining('/tutor?ask='))

    fireEvent.click(screen.getByRole('button', { name: /Timed/ }))
    fireEvent.click(screen.getByRole('button', { name: /Practice 3 questions timed/ }))
    expect(await screen.findByText('Set opened')).toBeInTheDocument()
    const set = (await repo.listPracticeSets())[0]
    expect(set.title).toMatch(/^🎯 Light and optics/)
    const qs = await repo.listPracticeQuestions(set.id)
    expect(qs.map((q) => q.stem).sort()).toEqual(['Lens 1', 'Lens 2', 'Lens 3'])
    await waitFor(() => expect(loadDraft(set.id)?.limitSeconds).toBeGreaterThan(0))
  })

  it('says honestly when no question is tagged with the topic', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Optics', kind: 'topic', subject: 'physics', category_codes: ['4E'] } as never)
    renderAt(repo, `/subjects/${topic.id}`)
    expect(await screen.findByText(/None of your imported questions is tagged 4E yet/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Practice \d+ question/ })).not.toBeInTheDocument()
  })

  it('writes AI questions from the tagged book pages on a Content Map topic, labelled as AI', async () => {
    const repo = new AiRepo()
    const book = await repo.createResource({ title: 'Physics Review', kind: 'textbook', url: 'https://example.org/b' })
    await repo.saveSections(book.id, [{ start_page: 61, end_page: 72, heading: 'Lenses', category_codes: ['4E'], tagged_by: 'ai', model: 'm' }])
    renderAt(repo, '/content-map/4E.4')
    expect(await screen.findByText('AI-written')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Write 5 questions/ }))
    expect(await screen.findByText('Set opened')).toBeInTheDocument()
    expect(repo.requests[0].source.title).toBe('Physics Review')
    const set = (await repo.listPracticeSets())[0]
    expect(set.title).toMatch(/^✨ AI · /)
    expect(set.origin).toBe('ai')
  })
})
