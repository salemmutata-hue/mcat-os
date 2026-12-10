import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BookMark } from '@/data/types'
import { validateBookMark } from '@/data/validation'
import { canOpenInReader, loadBook, NeedsDriveSignIn, readerUrl } from '@/features/reader/bookFile'
import { addPoint, byPage, cardFromHighlight, cleanQuote, eraseAt, highlightAt, safeColor, selectionRects, startPage } from '@/features/reader/marks'
import { ThemeProvider } from '@/theme/ThemeProvider'

vi.mock('@/features/reader/pdfDoc', () => {
  const page = { getViewport: ({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale, scale }), getTextContent: async () => ({ items: [] }), cleanup() {} }
  return {
    openBook: async () => ({ numPages: 3, getPage: async () => page, destroy: async () => {} }),
    drawPage: () => ({ done: Promise.resolve(), cancel() {} }),
  }
})
vi.mock('@/features/reader/bookFile', async (orig) => {
  const real = await orig<typeof import('@/features/reader/bookFile')>()
  return { ...real, loadBook: vi.fn(async () => new ArrayBuffer(8)) }
})

beforeEach(() => localStorage.clear())

describe('reader logic', () => {
  it('turns selection boxes into page fractions and joins a line', () => {
    const page = { left: 100, top: 50, width: 600, height: 800 }
    const rects = selectionRects(
      [
        { left: 160, top: 130, width: 120, height: 16 },
        { left: 281, top: 131, width: 60, height: 15 },
        { left: 160, top: 150, width: 300, height: 16 },
        { left: 0, top: 0, width: 0.5, height: 10 },
        { left: 160, top: 1000, width: 100, height: 16 },
      ],
      page,
    )
    expect(rects).toHaveLength(2)
    expect(rects[0]).toEqual([0.1, 0.1, 0.3017, 0.02])
    expect(highlightAt([{ id: 'h', kind: 'highlight', data: { rects } } as BookMark], 0.2, 0.11)?.id).toBe('h')
    expect(highlightAt([{ id: 'h', kind: 'highlight', data: { rects } } as BookMark], 0.9, 0.9)).toBeNull()
  })

  it('cleans quotes, thins ink and erases strokes', () => {
    expect(cleanQuote('Michaelis-\n  Menten   kinetics\n')).toBe('MichaelisMenten kinetics')
    let pts = addPoint([], 0.1, 0.1, 0.7)
    pts = addPoint(pts, 0.1001, 0.1001, 0.7)
    expect(pts).toEqual([0.1, 0.1, 0.7])
    pts = addPoint(pts, 0.2, 0.2, 0)
    expect(pts).toEqual([0.1, 0.1, 0.7, 0.2, 0.2, 0.5])
    const strokes = [{ points: pts, size: 0.004, color: '#1f2933', tool: 'pen' as const }, { points: [0.8, 0.8, 0.5], size: 0.004, color: '#1f2933', tool: 'pen' as const }]
    expect(eraseAt(strokes, 0.2, 0.2, 0.01)).toHaveLength(1)
  })

  it('picks the start page and makes a card from a highlight', () => {
    expect(startPage('12', 4, 300)).toBe(12)
    expect(startPage(null, 4, 300)).toBe(4)
    expect(startPage('999', null, 300)).toBe(300)
    expect(startPage(null, null, 300)).toBe(1)
    expect(cardFromHighlight({ quote: 'Km is the substrate concentration at half Vmax', note: null, page: 7 }, 'Kaplan Biochem')).toEqual({
      front: 'Explain: “Km is the substrate concentration at half Vmax”', back: 'Km is the substrate concentration at half Vmax', extra: 'From Kaplan Biochem, p. 7',
    })
    expect(cardFromHighlight({ quote: 'x', note: 'What is Km?', page: 1 }, 'B').front).toBe('What is Km?')
    expect(safeColor('red')).toBe('#f6e05e')
    expect(safeColor('#123456')).toBe('#123456')
    expect(validateBookMark({ page: 0 })).toMatch(/page/)
    expect(validateBookMark({ kind: 'highlight', page: 3, quote: 'ok' })).toBeNull()
  })

  it('opens only PDFs from Drive or uploads', () => {
    const base = { mime_type: 'application/pdf', title: 'Book.pdf', url: null, source: 'google_drive' as const, external_id: 'abc', storage_path: null }
    expect(canOpenInReader(base)).toBe(true)
    expect(canOpenInReader({ ...base, external_id: null })).toBe(false)
    expect(canOpenInReader({ ...base, source: 'upload', storage_path: 'u/x.pdf' })).toBe(true)
    expect(canOpenInReader({ ...base, mime_type: 'video/mp4', title: 'Lecture' })).toBe(false)
    expect(readerUrl('r1', 5)).toBe('/library/r1/read?page=5')
  })
})

describe('book marks storage', () => {
  it('keeps marks per book in reading order and drops them with the book', async () => {
    const repo = new LocalRepository()
    const book = await repo.createResource({ title: 'Kaplan Biochem.pdf', url: 'https://drive.google.com/file/d/abc/view', source: 'google_drive', external_id: 'abc', mime_type: 'application/pdf' })
    await repo.createBookMark({ resource_id: book.id, page: 9, kind: 'note', data: { x: 0.5, y: 0.2 }, note: 'Review this' })
    const h = await repo.createBookMark({ resource_id: book.id, page: 3, kind: 'highlight', color: '#9ae6b4', data: { rects: [[0.1, 0.4, 0.3, 0.02]] }, quote: 'Glycolysis' })
    await repo.createBookMark({ resource_id: book.id, page: 3, kind: 'highlight', data: { rects: [[0.1, 0.1, 0.3, 0.02]] }, quote: 'ATP' })
    const all = await repo.listBookMarks(book.id)
    expect(all.map((m) => m.quote ?? m.note)).toEqual(['ATP', 'Glycolysis', 'Review this'])
    expect(byPage(all).get(3)).toHaveLength(2)
    await repo.updateBookMark(h.id, { note: 'Net 2 ATP' })
    expect((await repo.listBookMarks()).find((m) => m.id === h.id)?.note).toBe('Net 2 ATP')
    await expect(repo.createBookMark({ resource_id: 'nope', page: 1, kind: 'note' })).rejects.toThrow(/no longer in your library/)
    await repo.deleteResource(book.id)
    expect(await repo.listBookMarks()).toEqual([])
  })
})

function renderReader(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/library/:resourceId/read" element={<ReaderPageLazy />} />
              <Route path="/tutor" element={<p>Tutor page</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}
import { ReaderPage as ReaderPageLazy } from '@/features/reader/ReaderPage'

describe('reader page', () => {
  it('opens the book in the app, lists marks and turns a highlight into a flashcard', async () => {
    const repo = new LocalRepository()
    const book = await repo.createResource({ title: 'Kaplan Biochem.pdf', url: 'https://drive.google.com/file/d/abc/view', source: 'google_drive', external_id: 'abc', mime_type: 'application/pdf' })
    await repo.createBookMark({ resource_id: book.id, page: 2, kind: 'highlight', data: { rects: [[0.1, 0.1, 0.3, 0.02]] }, quote: 'Km is the substrate concentration at half Vmax' })
    renderReader(repo, `/library/${book.id}/read?page=2`)
    expect(await screen.findByText('/ 3')).toBeInTheDocument()
    expect(screen.getAllByRole('group', { name: /^Page \d$/ })).toHaveLength(3)
    // Wide screens show the marks list beside the pages.
    const panel = await screen.findByRole('complementary', { name: 'Highlights and notes' })
    fireEvent.click(within(panel).getByText(/Km is the substrate/))
    const card = await screen.findByRole('dialog', { name: 'Highlight' })
    fireEvent.change(within(card).getByLabelText('Your note'), { target: { value: 'What is Km?' } })
    fireEvent.click(within(card).getByRole('button', { name: 'Save note' }))
    await waitFor(async () => expect((await repo.listBookMarks(book.id))[0].note).toBe('What is Km?'))
    fireEvent.click(within(card).getByRole('button', { name: /Make flashcard/ }))
    expect(await within(card).findByText('✓ Card made')).toBeInTheDocument()
    const [fc] = await repo.listFlashcards()
    expect(fc).toMatchObject({ front: 'What is Km?', back: 'Km is the substrate concentration at half Vmax', deck: 'Book highlights' })
    fireEvent.click(within(card).getByRole('button', { name: /Ask tutor/ }))
    expect(await screen.findByText('Tutor page')).toBeInTheDocument()
  })

  it('asks for Google sign-in when a Drive book is not on this device yet', async () => {
    vi.mocked(loadBook).mockRejectedValueOnce(new NeedsDriveSignIn())
    const repo = new LocalRepository()
    const book = await repo.createResource({ title: 'Physics.pdf', url: 'https://drive.google.com/file/d/p/view', source: 'google_drive', external_id: 'p', mime_type: 'application/pdf' })
    renderReader(repo, `/library/${book.id}/read`)
    expect(await screen.findByRole('button', { name: /Sign in to Google/ })).toBeInTheDocument()
  })

  it('explains files the reader cannot open', async () => {
    const repo = new LocalRepository()
    const vid = await repo.createResource({ title: 'Lecture', url: 'https://youtu.be/x', kind: 'video' })
    renderReader(repo, `/library/${vid.id}/read`)
    expect(await screen.findByText("This file can't open in the reader")).toBeInTheDocument()
  })
})
