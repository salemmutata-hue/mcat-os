import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { readerUrl } from '@/features/reader/bookFile'
import { sectionOf } from '@/features/reader/marks'
import { WhereToRead } from '@/features/reading/WhereToRead'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { SplitScreen } from '@/features/split/SplitScreen'
import { clampRatio, labelFor, MSG_OPEN, MSG_WHERE, OPEN_EVENT, openBeside, readSplit, safePath, SPLIT_KEY, writeSplit, type SplitState } from '@/features/split/split'
import { ThemeProvider } from '@/theme/ThemeProvider'

function wrap(ui: React.ReactNode, repository?: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repository}>
          <MemoryRouter>{ui}</MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

async function bookWithSections() {
  const repo = new LocalRepository()
  await repo.createResource({ title: 'Kaplan Physics.pdf', source: 'upload', storage_path: 'u/kaplan.pdf', mime_type: 'application/pdf' })
  await repo.createResource({ title: 'Light notes (web)', url: 'https://example.org/light' })
  const [book, web] = (await repo.listResources()).sort((a, b) => a.title.localeCompare(b.title))
  await repo.saveSections(book.id, [
    { start_page: 13, end_page: 24, heading: 'Positron Emission Tomography', category_codes: ['4E'] },
    { start_page: 25, end_page: 36, heading: 'Lenses', category_codes: ['4B'] },
  ])
  await repo.saveSections(web.id, [{ start_page: 3, end_page: 3, heading: 'Photons', category_codes: ['4E'] }])
  return { repo, book, web }
}

afterEach(() => localStorage.removeItem(SPLIT_KEY))

describe('opening tagged book pages', () => {
  it('builds reader links at a page or a whole section', () => {
    expect(readerUrl('b1')).toBe('/library/b1/read')
    expect(readerUrl('b1', 13)).toBe('/library/b1/read?page=13')
    expect(readerUrl('b1', 13, 24)).toBe('/library/b1/read?page=13&end=24')
    expect(readerUrl('b1', 7, 7)).toBe('/library/b1/read?page=7')
    expect(sectionOf(new URLSearchParams('page=13&end=24'))).toEqual({ start: 13, end: 24 })
    expect(sectionOf(new URLSearchParams('page=13'))).toBeNull()
    expect(sectionOf(new URLSearchParams('page=13&end=5'))).toBeNull()
  })

  it('makes each tagged section open the book at its first page', async () => {
    const { repo, book } = await bookWithSections()
    wrap(<WhereToRead codes={['4E']} />, repo)
    const link = await screen.findByRole('link', { name: /Open Kaplan Physics\.pdf at page 13: Positron Emission Tomography/ })
    expect(link).toHaveAttribute('href', `/library/${book.id}/read?page=13&end=24`)
    expect(screen.queryByText('Lenses')).not.toBeInTheDocument()
    // A web link can't open in the reader: it opens where it lives.
    expect(screen.getByText('Photons').closest('a')).toHaveAttribute('href', 'https://example.org/light')
    expect(screen.getByRole('button', { name: /Open Kaplan Physics\.pdf p\. 13 side by side/ })).toBeInTheDocument()
  })

  it('adds "Read it" tiles for tagged pages in the See it panel', async () => {
    const { repo, book } = await bookWithSections()
    wrap(<SeeItPanel codes={['4E.1']} videos={false} topics={false} />, repo)
    const tile = await screen.findByRole('link', { name: /Read it · p\. 13–24/ })
    expect(tile).toHaveAttribute('href', `/library/${book.id}/read?page=13&end=24`)
  })
})

describe('side by side', () => {
  it('keeps sizes and addresses safe', () => {
    expect(clampRatio(0.1)).toBe(0.25)
    expect(clampRatio(0.9)).toBe(0.75)
    expect(clampRatio(Number.NaN)).toBe(0.5)
    expect(safePath('/notes')).toBe('/notes')
    expect(safePath('https://evil.example')).toBeNull()
    expect(safePath('//evil.example')).toBeNull()
    expect(safePath('/login')).toBeNull()
  })

  it('remembers the split', () => {
    writeSplit({ left: '/notes', right: '/library/b1/read?page=4', ratio: 2 })
    expect(readSplit()).toEqual({ left: '/notes', right: '/library/b1/read?page=4', ratio: 0.75 })
    writeSplit(null)
    expect(readSplit()).toBeNull()
  })

  it('names pages for the side menus', () => {
    expect(labelFor('/library/b1/read?page=13&end=24')).toBe('📖 Book · p. 13')
    expect(labelFor('/notes/handwritten/x')).toBe('✍️ Handwritten note')
    expect(labelFor('/videos?play=abc')).toBe('▶️ Videos')
    expect(labelFor('/content-map/4E.1')).toBe('🗺️ Content Map')
  })

  it('asks the page around it to open a split when not inside one', () => {
    const seen = vi.fn()
    const on = (e: Event) => seen((e as CustomEvent).detail.url)
    window.addEventListener(OPEN_EVENT, on)
    openBeside('/notes')
    openBeside('https://evil.example')
    window.removeEventListener(OPEN_EVENT, on)
    expect(seen).toHaveBeenCalledTimes(1)
    expect(seen).toHaveBeenCalledWith('/notes')
  })

  it('shows two sides, follows where they go, swaps and closes', () => {
    let state: SplitState = { left: '/notes', right: '/library/b1/read?page=13&end=24', ratio: 0.5 }
    const onChange = vi.fn((s: SplitState) => { state = s })
    const onClose = vi.fn()
    const { rerender } = render(<SplitScreen state={state} onChange={onChange} onClose={onClose} />)
    const frames = () => screen.getAllByTitle(/side:/) as HTMLIFrameElement[]
    expect(frames().map((f) => f.getAttribute('src'))).toEqual(['/notes', '/library/b1/read?page=13&end=24'])

    // The right side moved to page 15: remembered without reloading it.
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin: window.location.origin, source: frames()[1].contentWindow, data: { type: MSG_WHERE, url: '/library/b1/read?page=15&end=24' } }))
    })
    expect(state.right).toBe('/library/b1/read?page=15&end=24')
    rerender(<SplitScreen state={state} onChange={onChange} onClose={onClose} />)
    expect(frames()[1].getAttribute('src')).toBe('/library/b1/read?page=13&end=24')

    // The left side asks to open something beside it: the right side changes.
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin: window.location.origin, source: frames()[0].contentWindow, data: { type: MSG_OPEN, url: '/videos' } }))
    })
    rerender(<SplitScreen state={state} onChange={onChange} onClose={onClose} />)
    expect(frames()[1].getAttribute('src')).toBe('/videos')

    // Messages from other sites are ignored.
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin: 'https://evil.example', source: frames()[0].contentWindow, data: { type: MSG_OPEN, url: '/settings' } }))
    })
    expect(state.right).toBe('/videos')

    fireEvent.click(screen.getByRole('button', { name: 'Swap sides' }))
    rerender(<SplitScreen state={state} onChange={onChange} onClose={onClose} />)
    expect(frames().map((f) => f.getAttribute('src'))).toEqual(['/videos', '/notes'])

    fireEvent.change(screen.getByLabelText('Show on the first side'), { target: { value: '/flashcards' } })
    expect(state.left).toBe('/flashcards')

    fireEvent.keyDown(screen.getByRole('separator'), { key: 'ArrowRight' })
    expect(state.ratio).toBeCloseTo(0.55)

    fireEvent.click(screen.getByRole('button', { name: /Close split/ }))
    expect(onClose).toHaveBeenCalledWith('left')
    fireEvent.click(screen.getByRole('button', { name: /Full screen: keep only the second side/ }))
    expect(onClose).toHaveBeenCalledWith('right')
  })
})
