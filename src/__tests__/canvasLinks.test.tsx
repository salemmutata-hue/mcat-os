import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { CanvasNotePage } from '@/features/canvas/CanvasNotePage'
import { emptyContent, linkSize, normalizeContent, safeUrl } from '@/features/canvas/model'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/notebooks/:notebookId/notes/:noteId" element={<CanvasNotePage />} />
              <Route path="/subjects/:topicId" element={<p>Topic page</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('link chip helpers', () => {
  it('only accepts web addresses', () => {
    expect(safeUrl('khanacademy.org/glycolysis')).toBe('https://khanacademy.org/glycolysis')
    expect(safeUrl('http://example.org')).toBe('http://example.org/')
    expect(safeUrl('javascript:alert(1)')).toBeNull()
    expect(safeUrl('data:text/html,hi')).toBeNull()
    expect(safeUrl('')).toBeNull()
  })

  it('keeps valid chips from stored notes and sizes them by label', () => {
    const c = normalizeContent({ links: [{ id: 'a', x: 1, y: 2, label: 'Kaplan', target: { kind: 'url', url: 'https://x.org' } }, { id: 'bad' }] }, 'infinite')
    expect(c.links?.map((l) => l.id)).toEqual(['a'])
    expect(emptyContent('portrait').links).toEqual([])
    expect(linkSize('ab').w).toBeLessThan(linkSize('a much longer label').w)
    expect(linkSize('x'.repeat(200)).w).toBe(linkSize('x'.repeat(44)).w)
  })
})

describe('link chips on a handwritten note', () => {
  it('places a book chip at a page, lists the book under "Written from", and opens it from a tap', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Biochemistry' })
    const book = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.org/kaplan.pdf' })
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Glycolysis', layout: 'infinite', paper: 'blank', content: emptyContent('infinite') })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)

    fireEvent.click(await screen.findByRole('button', { name: /Add a link/ }))
    fireEvent.pointerDown(screen.getByRole('application', { name: 'Note canvas' }), { pointerId: 1, pointerType: 'mouse', clientX: 124, clientY: 224 })
    const dialog = await screen.findByRole('dialog', { name: 'Add a link' })
    fireEvent.change(await within(dialog).findByRole('combobox', { name: 'Book or file' }), { target: { value: book.id } })
    fireEvent.change(within(dialog).getByLabelText('Page (optional)'), { target: { value: '112' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add link' }))

    const chip = await screen.findByRole('link', { name: 'Open link: Kaplan Biochemistry, p. 112' })
    await waitFor(async () => {
      const [l] = (await repo.getCanvasNote(note.id)).content.links ?? []
      expect(l).toMatchObject({ x: 100, label: 'Kaplan Biochemistry, p. 112', target: { kind: 'resource', id: book.id, page: 112 } })
    }, { timeout: 3000 })
    expect((await repo.listNoteResources()).filter((l) => l.canvas_note_id === note.id)).toMatchObject([{ resource_id: book.id, page: 112 }])

    // With the scroll tool, a short tap shows the book beside the note, at the page.
    const tab = { opener: {}, location: { href: '' }, close: vi.fn() }
    const open = vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window)
    fireEvent.click(screen.getByRole('button', { name: 'Scroll' }))
    fireEvent.pointerDown(chip, { pointerId: 2, pointerType: 'touch', clientX: 130, clientY: 226 })
    fireEvent.pointerUp(chip, { pointerId: 2, pointerType: 'touch', clientX: 131, clientY: 227 })
    const peek = await screen.findByRole('region', { name: 'Preview: Kaplan Biochemistry, p. 112' })
    expect(open).not.toHaveBeenCalled()
    expect(screen.getByRole('application', { name: 'Note canvas' })).toBeInTheDocument()
    expect(within(peek).getByText('p. 112')).toBeInTheDocument()
    // A linked (not uploaded) book shows its saved text; there is none in local mode, which it says honestly.
    expect(await within(peek).findByText(/No saved text for page 112/)).toBeInTheDocument()
    fireEvent.click(within(peek).getByRole('button', { name: 'Next page' }))
    expect(within(peek).getByText('p. 113')).toBeInTheDocument()
    fireEvent.click(within(peek).getByRole('button', { name: 'Back to p. 112' }))

    // Pop-up or side by side, remembered on this device.
    fireEvent.click(within(peek).getByRole('button', { name: 'Show as pop-up' }))
    expect(localStorage.getItem('mcat-os:peek-mode')).toBe('popup')
    expect(within(peek).getByRole('button', { name: 'Show side by side' })).toBeInTheDocument()

    // Expand opens the book fully, at the page.
    fireEvent.click(within(peek).getByRole('button', { name: 'Expand' }))
    await waitFor(() => expect(tab.location.href).toBe('https://example.org/kaplan.pdf#page=112'))
    expect(open).toHaveBeenCalledTimes(1)
    expect(tab.opener).toBeNull()
    fireEvent.click(within(peek).getByRole('button', { name: 'Close preview' }))
    expect(screen.queryByRole('region', { name: /Preview:/ })).toBeNull()

    // A drag that starts on the chip only scrolls.
    fireEvent.pointerDown(chip, { pointerId: 3, pointerType: 'touch', clientX: 130, clientY: 226 })
    fireEvent.pointerMove(chip, { pointerId: 3, pointerType: 'touch', clientX: 200, clientY: 300 })
    fireEvent.pointerUp(chip, { pointerId: 3, pointerType: 'touch', clientX: 200, clientY: 300 })
    expect(screen.queryByRole('region', { name: /Preview:/ })).toBeNull()
  })

  it('changes a chip into a topic link, refuses unsafe web links, and opens the topic', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Biochemistry' })
    const topic = await repo.createTopic({ name: 'Glycolysis' })
    const content = { ...emptyContent('infinite'), links: [{ id: 'c1', x: 0, y: 0, label: 'Old', target: { kind: 'url' as const, url: 'https://example.org/' } }] }
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Energy', layout: 'infinite', paper: 'blank', content })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)

    fireEvent.click(await screen.findByRole('button', { name: /Add a link/ }))
    fireEvent.pointerDown(screen.getByRole('link', { name: 'Open link: Old' }), { pointerId: 1, pointerType: 'mouse', clientX: 30, clientY: 30 })
    let dialog = await screen.findByRole('dialog', { name: 'Change link' })
    fireEvent.change(within(dialog).getByLabelText('Web address'), { target: { value: 'javascript:alert(1)' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(await within(dialog).findByText(/starts with http/)).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: /Topic/ }))
    fireEvent.change(await within(dialog).findByRole('combobox', { name: 'Topic' }), { target: { value: topic.id } })
    fireEvent.change(within(dialog).getByLabelText('Label on the chip'), { target: { value: '' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    const chip = await screen.findByRole('link', { name: 'Open link: Glycolysis' })
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).content.links?.[0].target).toEqual({ kind: 'topic', id: topic.id }), { timeout: 3000 })

    // Remove from the picker, then undo brings it back.
    fireEvent.pointerDown(chip, { pointerId: 2, pointerType: 'mouse', clientX: 30, clientY: 30 })
    dialog = await screen.findByRole('dialog', { name: 'Change link' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Remove' }))
    expect(screen.queryByRole('link', { name: /Open link/ })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))

    // The keyboard opens a chip too: the topic shows beside the note, and Expand goes there.
    await repo.createNote({ topic_id: topic.id, title: 'Net yield', body: '2 ATP per glucose' })
    fireEvent.keyDown(await screen.findByRole('link', { name: 'Open link: Glycolysis' }), { key: 'Enter' })
    const peek = await screen.findByRole('region', { name: 'Preview: Glycolysis' })
    expect(await within(peek).findByText('2 ATP per glucose')).toBeInTheDocument()
    fireEvent.click(within(peek).getByRole('button', { name: 'Expand' }))
    expect(await screen.findByText('Topic page')).toBeInTheDocument()
  })
  it('previews web links and other handwritten notes without leaving the note', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Biochemistry' })
    const other = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Krebs cycle', layout: 'infinite', paper: 'blank', content: emptyContent('infinite') })
    const content = {
      ...emptyContent('infinite'),
      links: [
        { id: 'w', x: 0, y: 0, label: 'Khan Academy', target: { kind: 'url' as const, url: 'https://www.khanacademy.org/' } },
        { id: 'n', x: 0, y: 60, label: 'Krebs cycle', target: { kind: 'note' as const, id: other.id, note: 'handwritten' as const } },
        { id: 'bad', x: 0, y: 120, label: 'Bad', target: { kind: 'url' as const, url: 'javascript:alert(1)' } },
      ],
    }
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Energy', layout: 'infinite', paper: 'blank', content })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)
    fireEvent.keyDown(await screen.findByRole('link', { name: 'Open link: Khan Academy' }), { key: 'Enter' })
    const frame = within(await screen.findByRole('region', { name: 'Preview: Khan Academy' })).getByTitle('Web page: https://www.khanacademy.org/')
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-forms')
    fireEvent.keyDown(screen.getByRole('link', { name: 'Open link: Krebs cycle' }), { key: 'Enter' })
    const peek = await screen.findByRole('region', { name: 'Preview: Krebs cycle' })
    expect(within(peek).getByRole('application', { name: 'Note canvas' })).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('link', { name: 'Open link: Bad' }), { key: 'Enter' })
    expect(await screen.findByText('This link is not a web address.')).toBeInTheDocument()
  })
})
