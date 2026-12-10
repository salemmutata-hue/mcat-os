import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Repository } from '@/data/repository'
import type { PageRange, Resource, TeachRequest, TeachResult } from '@/data/types'
import { TutorPage } from '@/features/tutor/TutorPage'
import { findTutorNotebook, styledPrompt, tutorRanges } from '@/features/tutor/tutor'
import { ThemeProvider } from '@/theme/ThemeProvider'

const PAGES: Record<number, string> = {
  1: 'Enzymes lower the activation energy of a reaction.',
  2: 'Competitive inhibitors raise the apparent Km; Vmax is unchanged.',
}

class FakeRepo extends LocalRepository {
  teachRequests: TeachRequest[] = []
  searches: PageRange[][] = []
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i).filter((p) => PAGES[p]).map((page) => ({ page, text: PAGES[page] }))
  }
  override async searchPages(ranges: PageRange[], query: string) {
    this.searches.push(ranges)
    const words = query.toLowerCase().match(/\w+/g) ?? []
    return ranges.flatMap((r) =>
      Object.entries(PAGES)
        .map(([p, text]) => ({ resource_id: r.resource_id, page: Number(p), text, rank: words.filter((w) => w.length > 3 && text.toLowerCase().includes(w)).length }))
        .filter((h) => h.page >= r.start && h.page <= r.end && h.rank > 0),
    )
  }
  override async teach(request: TeachRequest): Promise<TeachResult> {
    this.teachRequests.push(request)
    if (request.mode === 'explain_back') {
      return { model: 'm', title: 'Inhibition', body: '', cited: [1], not_covered: '', recall: {
        rating: 2,
        right: [{ point: 'Competitive inhibitors raise Km', sources: [1, 99] }],
        missing: [{ point: 'Vmax stays the same', sources: [1] }],
        wrong: [{ said: 'Vmax falls', fix: 'Vmax is unchanged', sources: [1] }],
        follow_up: 'Why can more substrate overcome it?',
      } }
    }
    return { model: 'm', title: '', body: `A competitive inhibitor raises **Km** [1].`, cited: [1], not_covered: '' }
  }
}

async function readBook(repo: Repository, title: string, codes: string[], kind: Resource['kind'] = 'textbook') {
  const r = await repo.createResource({ title, kind, url: `https://example.org/${encodeURIComponent(title)}` })
  await repo.saveSections(r.id, [{ start_page: 1, end_page: 2, heading: 'Ch. 1', category_codes: codes, tagged_by: 'ai', model: 'm' }])
  return repo.updateResource(r.id, { text_status: 'tagged', page_count: 2 })
}

function renderTutor(repo: Repository, url = '/tutor') {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[url]}>
            <Routes>
              <Route path="/tutor" element={<TutorPage sleep={async () => {}} />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

beforeEach(() => localStorage.clear())

describe('AI Tutor', () => {
  it('searches whole read books for "All my books" and only tagged chapters for a subject, never question files', async () => {
    const repo = new FakeRepo()
    const bio = await readBook(repo, 'Kaplan Biochemistry', ['1A'])
    const phys = await readBook(repo, 'Physics Review', ['4A'])
    await readBook(repo, 'UWorld 题目 Biochem', ['1A'])
    const [resources, sections] = await Promise.all([repo.listResources(), repo.listSections()])
    const all = tutorRanges('all', resources, sections)
    expect(all.map((r) => r.resource.id).sort()).toEqual([bio.id, phys.id].sort())
    expect(tutorRanges('biochem', resources, sections).map((r) => r.resource.id)).toEqual([bio.id])
  })

  it('puts the chosen style in front of the question', () => {
    expect(styledPrompt('plain', ' Km? ')).toBe('Km?')
    expect(styledPrompt('simple', 'Km?')).toMatch(/^Explain simply.*Km\?$/)
  })

  it('answers from read books in the chosen style, saves the chat, and shows the cited page', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry', ['1A'])
    renderTutor(repo)
    expect(await screen.findByText('1 read book')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /MCAT depth/ }))
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'What do competitive inhibitors do to Km?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('1 page cited')).toBeInTheDocument()
    expect(repo.teachRequests[0].prompt).toMatch(/^Explain at MCAT depth.*competitive inhibitors/)
    expect(repo.teachRequests[0].sources[0].text).toBe(PAGES[2])
    expect(findTutorNotebook(await repo.listNotebooks())).not.toBeNull()
    fireEvent.click(screen.getAllByRole('button', { name: 'Source 1, page 2' })[0])
    const dialog = await screen.findByRole('dialog', { name: 'Kaplan Biochemistry, page 2' })
    expect(await within(dialog).findByText(PAGES[2])).toBeInTheDocument()
  })

  it('starts the question box with a question from the coach, without sending it', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry', ['1A'])
    renderTutor(repo, `/tutor?ask=${encodeURIComponent('Quiz me on: enzyme kinetics')}`)
    expect(await screen.findByText('1 read book')).toBeInTheDocument()
    expect(screen.getByLabelText('Your question')).toHaveValue('Quiz me on: enzyme kinetics')
    expect(repo.teachRequests).toHaveLength(0)
  })

  it('says honestly when no book has been read', async () => {
    renderTutor(new FakeRepo())
    expect(await screen.findByText('No read books here yet')).toBeInTheDocument()
    expect(screen.getByText(/Run Read & tag on your books/)).toBeInTheDocument()
  })

  it('checks an explanation from memory against the pages and saves it in the chat', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry', ['1A'])
    renderTutor(repo, '/tutor?mode=recall')
    fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'Competitive inhibitors' } })
    fireEvent.change(screen.getByLabelText(/Your explanation/), { target: { value: 'They raise Km and Vmax falls because the enzyme is blocked.' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check my explanation' }))
    expect(await screen.findByText(/2\/4 · About half/)).toBeInTheDocument()
    expect(screen.getByText(/You said: Vmax falls/)).toBeInTheDocument()
    const req = repo.teachRequests.at(-1)!
    expect(req).toMatchObject({ mode: 'explain_back', prompt: 'Competitive inhibitors', explanation: 'They raise Km and Vmax falls because the enzyme is blocked.' })
    // only page chips for sources that were really sent
    expect(screen.getAllByRole('button', { name: /^Source 1, page/ }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /^Source 99/ })).toBeNull()
    const nb = findTutorNotebook(await repo.listNotebooks())!
    const items = await repo.listNotebookItems(nb.id)
    expect(items.map((i) => i.kind)).toEqual(['question', 'answer'])
    expect(items[0].body).toMatch(/^🗣️ Explain it back: Competitive inhibitors/)
    expect(items[1].body).toMatch(/2\/4[\s\S]*What to fix/)
  })
})
