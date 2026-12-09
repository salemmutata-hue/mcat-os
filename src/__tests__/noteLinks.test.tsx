import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateNoteResource } from '@/data/validation'
import { CanvasNotePage } from '@/features/canvas/CanvasNotePage'
import { emptyContent } from '@/features/canvas/model'
import { buildNoteIndex, canvasNoteUrl } from '@/features/notes/noteIndex'
import { NotesPage } from '@/features/notes/NotesPage'
import { ResourcesPage } from '@/features/resources/ResourcesPage'
import { TopicWorkspacePage } from '@/features/topics/TopicWorkspacePage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/notes" element={<NotesPage />} />
              <Route path="/notes/handwritten/:noteId" element={<CanvasNotePage />} />
              <Route path="/subjects/:topicId" element={<TopicWorkspacePage />} />
              <Route path="/resources" element={<ResourcesPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('note links', () => {
  it('checks links and builds the resource → notes index', () => {
    expect(validateNoteResource({ resource_id: 'r' })).toMatch(/exactly one note/)
    expect(validateNoteResource({ resource_id: 'r', canvas_note_id: 'c', note_id: 'n' })).toMatch(/exactly one note/)
    expect(validateNoteResource({ resource_id: 'r', note_id: 'n', page: 0 })).toMatch(/Page/)
    expect(validateNoteResource({ resource_id: 'r', note_id: 'n', page: 3 })).toBeNull()
    expect(canvasNoteUrl({ id: 'c', notebook_id: null })).toBe('/notes/handwritten/c')
    expect(canvasNoteUrl({ id: 'c', notebook_id: 'nb' })).toBe('/notebooks/nb/notes/c')
    const idx = buildNoteIndex(
      [
        { id: 'l1', user_id: 'u', canvas_note_id: 'c', note_id: null, resource_id: 'r', page: 12, created_at: '' },
        { id: 'l2', user_id: 'u', canvas_note_id: null, note_id: 'n', resource_id: 'r', page: null, created_at: '' },
        { id: 'l3', user_id: 'u', canvas_note_id: 'gone', note_id: null, resource_id: 'r', page: null, created_at: '' },
      ],
      [{ id: 'c', user_id: 'u', notebook_id: null, topic_id: null, title: 'Glycolysis', layout: 'portrait', paper: 'lined', created_at: '', updated_at: '' }],
      [{ id: 'n', user_id: 'u', topic_id: 't', title: 'Typed', body: '', created_at: '', updated_at: '' }],
    )
    expect(idx.get('r')).toEqual([
      { key: 'l1', kind: 'handwritten', title: 'Glycolysis', to: '/notes/handwritten/c', page: 12 },
      { key: 'l2', kind: 'typed', title: 'Typed', to: '/subjects/t', page: null },
    ])
  })

  it('cleans up links and notes when things are deleted (local mode)', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Biochemistry' })
    const r = await repo.createResource({ title: 'Kaplan Biochem', kind: 'textbook', url: 'https://example.org/k' })
    const inNb = await repo.createCanvasNote({ notebook_id: nb.id, title: 'In notebook', layout: 'portrait', paper: 'lined' })
    const personal = await repo.createCanvasNote({ title: 'Personal', layout: 'infinite', paper: 'blank' })
    await repo.addNoteResource({ canvas_note_id: inNb.id, resource_id: r.id })
    const again = await repo.addNoteResource({ canvas_note_id: personal.id, resource_id: r.id, page: 4 })
    expect((await repo.addNoteResource({ canvas_note_id: personal.id, resource_id: r.id, page: 9 })).id).toBe(again.id)
    expect((await repo.listNoteResources()).map((l) => l.page).sort()).toEqual([9, null].sort())
    await repo.deleteNotebook(nb.id)
    expect((await repo.listAllCanvasNotes()).map((n) => n.title)).toEqual(['Personal'])
    expect(await repo.listNoteResources()).toHaveLength(1)
    await repo.deleteResource(r.id)
    expect(await repo.listNoteResources()).toHaveLength(0)
  })

  it('writes a handwritten note in Personal notes, links it to a topic and a book, and both show it back', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Glycolysis' })
    await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.org/kaplan.pdf' })
    renderAt(repo, '/notes')
    fireEvent.click(await screen.findByRole('button', { name: 'New handwritten note' }))
    fireEvent.click(screen.getByRole('button', { name: 'Create note' }))
    await screen.findByRole('application', { name: 'Note canvas' })
    const [note] = await repo.listAllCanvasNotes()
    expect(note).toMatchObject({ title: 'Note 1', notebook_id: null, topic_id: null })
    expect(screen.getByRole('link', { name: 'Back to Personal notes' })).toHaveAttribute('href', '/notes')

    fireEvent.click(screen.getByRole('button', { name: 'Topic and books' }))
    const panel = await screen.findByRole('complementary', { name: 'Topic and books' })
    fireEvent.change(await within(panel).findByLabelText('Topic'), { target: { value: topic.id } })
    await waitFor(() => expect(within(panel).getByRole('option', { name: 'Kaplan Biochemistry' })).toBeInTheDocument())
    fireEvent.change(within(panel).getByLabelText('Book or file'), { target: { value: (await repo.listResources())[0].id } })
    fireEvent.change(within(panel).getByLabelText('Page (optional)'), { target: { value: '112' } })
    fireEvent.click(within(panel).getByRole('button', { name: /Link/ }))
    expect(await within(panel).findByText('p. 112')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).topic_id).toBe(topic.id), { timeout: 3000 })
  })

  it('shows linked notes on the topic page and in the library', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Glycolysis' })
    const book = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.org/kaplan.pdf', topic_id: topic.id })
    const note = await repo.createCanvasNote({ title: 'Glycolysis steps', layout: 'portrait', paper: 'lined', topic_id: topic.id, content: emptyContent('portrait') })
    await repo.addNoteResource({ canvas_note_id: note.id, resource_id: book.id, page: 112 })
    const view = renderAt(repo, `/subjects/${topic.id}`)
    expect(await screen.findByRole('link', { name: /Glycolysis steps.*Pages, portrait/ })).toHaveAttribute('href', `/notes/handwritten/${note.id}`)
    expect(await screen.findByRole('link', { name: 'Glycolysis steps (p. 112) ✎' })).toHaveAttribute('href', `/notes/handwritten/${note.id}`)
    view.unmount()
    renderAt(repo, '/resources')
    expect(await screen.findByRole('link', { name: 'Glycolysis steps (p. 112) ✎' })).toBeInTheDocument()
  })
})
