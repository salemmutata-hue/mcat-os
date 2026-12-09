import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, Resource, ResourceSection } from '@/data/types'
import { coverageByCode, coverageGaps, coverageLevel, suggestTopics } from '@/features/topics/coverage'
import { TopicsPage } from '@/features/topics/TopicsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

const res = (id: string, title: string, kind: Resource['kind'] = 'textbook', subject: Resource['subject'] = 'biology') => ({ id, title, kind, subject, folder_path: null }) as Resource
const sec = (resource_id: string, start: number, end: number, codes: string[]) => ({ id: `${resource_id}-${start}`, resource_id, start_page: start, end_page: end, category_codes: codes }) as ResourceSection
const q = (id: string, codes: string[], answer: number | null = 1, n = 4): BankQuestionSummary => ({ id, resource_id: 'qb', position: 1, answer, category_codes: codes, options: Array(n).fill('x') })

beforeEach(() => localStorage.clear())

describe('outline coverage', () => {
  it('counts reading (not question files) and practisable questions per area, and flags thin areas', () => {
    const resources = [res('k', 'Kaplan Biology'), res('n', 'My notes', 'notes'), res('qb', '1.题目Biology 【题目20】', 'question_bank')]
    const sections = [sec('k', 1, 10, ['2A', '2B']), sec('k', 11, 12, ['2A']), sec('n', 1, 1, ['2A']), sec('qb', 1, 5, ['2A'])]
    const bank = [...Array(25)].map((_, i) => q(`a${i}`, ['2A'])).concat([q('b1', ['2B']), q('b2', ['2B'], null), q('b3', ['2B'], 1, 5)])
    const cov = coverageByCode(sections, resources, bank)
    expect(cov.get('2A')).toMatchObject({ pages: 13, questions: 25 })
    expect(cov.get('2A')!.teaching.map((r) => r.id)).toEqual(['k', 'n'])
    expect(cov.get('2B')).toMatchObject({ pages: 10, questions: 1 })
    expect(coverageLevel(cov.get('2A'))).toBe('ok')
    expect(coverageLevel(cov.get('2B'))).toBe('thin')
    expect(coverageLevel(cov.get('4A'))).toBe('none')
    expect(coverageGaps(cov.get('2B'))).toEqual(['Only 1 practice questions'])
    expect(coverageGaps(undefined)).toEqual(['No reading material tagged here yet', 'No practice questions from your files'])

    const topics = suggestTopics(cov, [{ category_codes: ['2B'] } as never])
    expect(topics).toHaveLength(1)
    expect(topics[0]).toMatchObject({ category_codes: ['2A'], subject: 'biology', kind: 'topic' })
    expect(topics[0].name).toMatch(/^Assemblies of molecules|cells/i)
  })

  it('shows coverage on the outline, filters it, and adds linked topics from the library', async () => {
    const repo = new LocalRepository()
    const book = await repo.createResource({ title: 'Kaplan Biology', kind: 'textbook', url: 'https://example.org/k' })
    await repo.saveSections(book.id, [{ start_page: 1, end_page: 30, heading: 'Cells', category_codes: ['2A'], tagged_by: 'ai', model: 'm' }])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter><TopicsPage /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/0 of \d+ areas have reading and 20\+ practice questions · 1 need more/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'thin' } })
    expect(screen.queryByText(/Translational motion/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByText('2A'))
    expect(screen.getByText(/Reading \(30 pages\): Kaplan Biology/)).toBeInTheDocument()
    expect(screen.getByText(/No practice questions from your files/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Make new questions from your reading/ })).toHaveAttribute('href', '/practice?codes=2A')

    fireEvent.click(screen.getByRole('button', { name: /Add topics from my library \(1\)/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Add 1 topic' }))
    expect(await screen.findByText(/Added 1 topic/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listTopics()).map((t) => t.category_codes)).toEqual([['2A']]))
  })

  it('checks topics off as learned and shows progress per area', async () => {
    const repo = new LocalRepository()
    const t = await repo.createTopic({ name: 'Cell membranes', category_codes: ['2A'] })
    await repo.createTopic({ name: 'Organelles', category_codes: ['2A'] })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter><TopicsPage /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('0/2')).toBeInTheDocument()
    fireEvent.click(screen.getByText('2A'))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mark Cell membranes as learned' }))
    expect(await screen.findByText('1/2')).toBeInTheDocument()
    expect((await repo.listTopics()).find((x) => x.id === t.id)!.learned_at).toBeTruthy()
    expect(screen.getAllByText('1/2 learned').length).toBeGreaterThan(0)
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'unlearned' } })
    expect(screen.getByText('2A')).toBeInTheDocument()
    expect(screen.queryByText('4A')).not.toBeInTheDocument()
  })
})
