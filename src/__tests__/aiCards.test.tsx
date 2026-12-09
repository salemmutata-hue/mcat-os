import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { CardRequest, CardResult, Resource, ResourceSection } from '@/data/types'
import { chapterParts, codesWithChapters, toNewCards, usedParts } from '@/features/flashcards/aiCards'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const res = (id: string, title: string, kind: Resource['kind'] = 'textbook') => ({ id, title, kind, folder_path: null }) as Resource
const sec = (id: string, resource_id: string, start: number, end: number, codes: string[], heading: string | null = null): ResourceSection => ({ id, resource_id, user_id: 'u', start_page: start, end_page: end, heading, category_codes: codes, tagged_by: 'ai', model: null, created_at: '' })

describe('chapter parts for AI cards', () => {
  it('splits long chapters into 15-page parts, skips question files, and counts areas', () => {
    const resources = [res('k', 'Kaplan Biochem'), res('u', '1.题目Enzymes', 'question_bank')]
    const sections = [sec('s1', 'k', 10, 40, ['1D'], 'Glycolysis'), sec('s2', 'u', 1, 5, ['1D']), sec('s3', 'k', 41, 44, ['1A'])]
    const parts = chapterParts(sections, resources, '1D')
    expect(parts.map((p) => [p.start, p.end])).toEqual([[10, 24], [25, 39], [40, 40]])
    expect(parts[0].label).toBe('Kaplan Biochem · Glycolysis · p. 10–24')
    expect(parts[2].label).toBe('Kaplan Biochem · Glycolysis · p. 40')
    expect(codesWithChapters(sections, resources)).toEqual([{ code: '1A', count: 1 }, { code: '1D', count: 1 }])
    const cards = toNewCards([{ front: 'Q?', back: 'A.', code: '1D', pages: [12, 13] }], parts[0], 'Glycolysis')
    expect(cards[0]).toMatchObject({ back: 'A.\n\n(Kaplan Biochem, pp. 12, 13)', source: 'ai', source_ref: 'section:s1:10', category_code: '1D', deck: 'Glycolysis' })
    expect(usedParts([{ source: 'ai', source_ref: 'section:s1:10' }, { source: 'mistake', source_ref: 'x' }])).toEqual(new Set(['section:s1:10']))
  })
})

class FakeRepo extends LocalRepository {
  requests: CardRequest[] = []
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => ({ page: start + i, text: `Glycolysis page ${start + i}` }))
  }
  override async generateCards(request: CardRequest): Promise<CardResult> {
    this.requests.push(request)
    const p = request.source.pages[0].page
    return {
      model: 'gemini-test',
      cards: [
        { front: 'Rate-limiting enzyme of glycolysis?', back: 'PFK-1', code: '1D', pages: [p] },
        { front: 'Net ATP from glycolysis?', back: '2 ATP per glucose', code: '1D', pages: [p + 1] },
        { front: 'Where does glycolysis happen?', back: 'Cytosol', code: '1D', pages: [p] },
      ],
    }
  }
}

describe('Write cards with AI', () => {
  it('writes cards from a read chapter, lets you leave some out, and saves the rest with the page', async () => {
    const repo = new FakeRepo()
    const book = await repo.createResource({ title: 'Kaplan Biochem', kind: 'textbook', url: 'https://example.org/k' })
    await repo.saveSections(book.id, [{ start_page: 5, end_page: 8, heading: 'Glycolysis', category_codes: ['1D'], tagged_by: 'ai', model: 'm' }])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/flashcards']}>
              <Routes><Route path="/flashcards" element={<FlashcardsPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByRole('option', { name: /1D · .*\(1 chapter\)/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Kaplan Biochem · Glycolysis · p. 5–8' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('How many'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: /Write cards/ }))
    expect(await screen.findByText('Rate-limiting enzyme of glycolysis?')).toBeInTheDocument()
    expect(repo.requests[0]).toMatchObject({ codes: ['1D'], count: 10, source: { title: 'Kaplan Biochem' } })
    expect(repo.requests[0].source.pages.map((p) => p.page)).toEqual([5, 6, 7, 8])
    fireEvent.click(screen.getByText('Where does glycolysis happen?'))
    fireEvent.click(screen.getByRole('button', { name: 'Save 2 cards' }))
    expect(await screen.findByText('Saved 2 cards to "Glycolysis".')).toBeInTheDocument()
    const cards = await repo.listFlashcards()
    expect(cards.map((c) => c.back)).toEqual(['PFK-1\n\n(Kaplan Biochem, p. 5)', '2 ATP per glucose\n\n(Kaplan Biochem, p. 6)'])
    expect(cards.every((c) => c.source === 'ai' && c.category_code === '1D')).toBe(true)
    await waitFor(() => expect(screen.getByRole('option', { name: '✓ Kaplan Biochem · Glycolysis · p. 5–8' })).toBeInTheDocument())
  })
})
