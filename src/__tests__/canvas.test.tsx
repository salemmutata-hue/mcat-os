import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { CanvasStroke } from '@/data/types'
import { validateCanvasNote } from '@/data/validation'
import { CanvasNotePage } from '@/features/canvas/CanvasNotePage'
import { emptyContent, erase, eraseParts, fitView, normalizeContent, packPoints, pageOrigins, PAGE_GAP, pushHistory, strokeHit } from '@/features/canvas/model'
import { hasPressure, strokePath } from '@/features/canvas/strokePath'
import { NotebookPage } from '@/features/notebooks/NotebookPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

const stroke = (id: string, points: number[]): CanvasStroke => ({ id, tool: 'pen', color: '#000', size: 4, points })

beforeEach(() => localStorage.clear())

describe('canvas model', () => {
  it('lays pages out top to bottom and fits them to the screen', () => {
    const c = emptyContent('portrait', 2)
    expect(c.pages).toEqual([{ w: 816, h: 1056 }, { w: 816, h: 1056 }])
    expect(pageOrigins(c.pages)).toEqual([{ x: 0, y: 0 }, { x: 0, y: 1056 + PAGE_GAP }])
    expect(fitView('portrait', c, { w: 440, h: 800 }).zoom).toBeCloseTo(408 / 816)
    expect(emptyContent('infinite').pages).toEqual([])
  })

  it('reads damaged content safely and adds a first page to paged notes', () => {
    const c = normalizeContent({ strokes: [stroke('a', [1, 2, 0.5]), { id: 'bad' }], texts: 'x' }, 'landscape')
    expect(c.strokes.map((s) => s.id)).toEqual(['a'])
    expect(c.texts).toEqual([])
    expect(c.pages).toEqual([{ w: 1056, h: 816 }])
  })

  it('erases strokes the eraser touches', () => {
    const line = stroke('line', [0, 0, 0.5, 100, 0, 0.5])
    const dot = stroke('dot', [300, 300, 0.5])
    expect(strokeHit(line, 50, 5, 4)).toBe(true) // within radius + half the stroke width
    expect(strokeHit(line, 50, 20, 4)).toBe(false)
    expect(erase([line, dot], 301, 301, 3)).toEqual(new Set(['dot']))
  })

  it('rubs out only the part of a stroke under the eraser', () => {
    let n = 0
    const id = () => `new${++n}`
    const line = stroke('line', [0, 0, 0.5, 100, 0, 0.5])
    const dot = stroke('dot', [300, 300, 0.5])
    const out = eraseParts([line, dot], 50, 0, 5, id)
    // The line is split into a left and a right piece; the dot is untouched.
    expect(out.map((s) => s.id)).toEqual(['new1', 'new2', 'dot'])
    const [left, right] = out
    expect(Math.max(...left.points.filter((_, i) => i % 3 === 0))).toBeLessThan(50 - 5)
    expect(Math.min(...right.points.filter((_, i) => i % 3 === 0))).toBeGreaterThan(50 + 5)
    // Rubbing one end keeps the rest under the same id.
    expect(eraseParts([line], 0, 0, 5, id).map((s) => s.id)).toEqual(['line'])
    // Nothing touched: the same array comes back.
    const all = [line, dot]
    expect(eraseParts(all, 200, 200, 5, id)).toBe(all)
  })

  it('stores points compactly and spots real pen pressure', () => {
    expect(packPoints([1.234, 5.678, 0.4567])).toEqual([1.2, 5.7, 0.46])
    expect(hasPressure([0, 0, 0.5, 1, 1, 0.5])).toBe(false)
    expect(hasPressure([0, 0, 0.31, 1, 1, 0.72])).toBe(true)
    expect(strokePath(stroke('s', [0, 0, 0.5, 10, 10, 0.5, 20, 5, 0.5]), false)).toMatch(/^M.*Z$/)
    expect(pushHistory([1, 2, 3], 4, 3)).toEqual([2, 3, 4])
    expect(validateCanvasNote({ title: 'x', layout: 'spiral' })).toMatch(/layout/)
  })
})

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/notebooks/:notebookId" element={<NotebookPage />} />
              <Route path="/notebooks/:notebookId/notes/:noteId" element={<CanvasNotePage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('handwritten notes', () => {
  it('creates a note from the notebook, draws, saves, and undoes', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Biochemistry' })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.click(await screen.findByRole('button', { name: 'New handwritten note' }))
    fireEvent.change(screen.getByLabelText('Paper'), { target: { value: 'grid' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create note' }))

    const canvas = await screen.findByRole('application', { name: 'Note canvas' })
    fireEvent.pointerDown(canvas, { pointerId: 1, pointerType: 'pen', clientX: 10, clientY: 10, pressure: 0.4 })
    fireEvent.pointerMove(canvas, { pointerId: 1, pointerType: 'pen', clientX: 40, clientY: 30, pressure: 0.6 })
    fireEvent.pointerUp(canvas, { pointerId: 1, pointerType: 'pen', clientX: 40, clientY: 30 })

    const [summary] = await repo.listCanvasNotes(nb.id)
    expect(summary).toMatchObject({ title: 'Note 1', layout: 'portrait', paper: 'grid' })
    await waitFor(async () => expect((await repo.getCanvasNote(summary.id)).content.strokes).toHaveLength(1), { timeout: 3000 })
    expect(screen.getByRole('status')).toHaveTextContent('Saved')

    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.getByRole('status')).toHaveTextContent('Not saved yet')
    await waitFor(async () => expect((await repo.getCanvasNote(summary.id)).content.strokes).toHaveLength(0), { timeout: 3000 })
  })

  it('lets fingers scroll instead of drawing when "Apple Pencil only" is on', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Physics' })
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Forces', layout: 'infinite', paper: 'dotted', content: emptyContent('infinite') })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)
    fireEvent.click(await screen.findByLabelText(/Draw with Apple Pencil only/))
    const canvas = screen.getByRole('application', { name: 'Note canvas' })
    // A finger and a mouse only scroll.
    for (const [pointerId, pointerType] of [[2, 'touch'], [3, 'mouse'], [4, '']] as const) {
      fireEvent.pointerDown(canvas, { pointerId, pointerType, clientX: 10, clientY: 10 })
      fireEvent.pointerMove(canvas, { pointerId, pointerType, clientX: 60, clientY: 10 })
      fireEvent.pointerUp(canvas, { pointerId, pointerType, clientX: 60, clientY: 10 })
    }
    await new Promise((r) => setTimeout(r, 1400))
    expect((await repo.getCanvasNote(note.id)).content.strokes).toHaveLength(0)
    expect(localStorage.getItem('mcat-os:pencil-only')).toBe('1')
    // The Pencil draws, and a resting palm doesn't cancel or move the stroke.
    fireEvent.pointerDown(canvas, { pointerId: 5, pointerType: 'pen', clientX: 10, clientY: 10, pressure: 0.5 })
    fireEvent.pointerDown(canvas, { pointerId: 6, pointerType: 'touch', clientX: 200, clientY: 200 })
    fireEvent.pointerMove(canvas, { pointerId: 6, pointerType: 'touch', clientX: 260, clientY: 260 })
    fireEvent.pointerMove(canvas, { pointerId: 5, pointerType: 'pen', clientX: 50, clientY: 40, pressure: 0.5 })
    fireEvent.pointerUp(canvas, { pointerId: 6, pointerType: 'touch', clientX: 260, clientY: 260 })
    fireEvent.pointerUp(canvas, { pointerId: 5, pointerType: 'pen', clientX: 50, clientY: 40 })
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).content.strokes).toHaveLength(1), { timeout: 3000 })
  })

  it('rubs out part of a stroke with the partial eraser, as one undo step', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Physics' })
    const content = { ...emptyContent('infinite'), strokes: [stroke('line', [0, 100, 0.5, 400, 100, 0.5])] }
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Waves', layout: 'infinite', paper: 'blank', content })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)
    fireEvent.click(await screen.findByRole('button', { name: 'Eraser' }))
    expect(screen.getByRole('button', { name: 'Rub out part' })).toHaveAttribute('aria-pressed', 'true')
    const canvas = screen.getByRole('application', { name: 'Note canvas' })
    // The view starts offset by 24px; world x = 200 is client x = 224.
    fireEvent.pointerDown(canvas, { pointerId: 1, pointerType: 'pen', clientX: 224, clientY: 124 })
    fireEvent.pointerMove(canvas, { pointerId: 1, pointerType: 'pen', clientX: 226, clientY: 124 })
    fireEvent.pointerUp(canvas, { pointerId: 1, pointerType: 'pen', clientX: 226, clientY: 124 })
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).content.strokes).toHaveLength(2), { timeout: 3000 })
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).content.strokes.map((s) => s.id)).toEqual(['line']), { timeout: 3000 })
    fireEvent.click(screen.getByRole('button', { name: 'Whole stroke' }))
    expect(localStorage.getItem('mcat-os:eraser-mode')).toBe('stroke')
  })

  it('adds typed text with the text tool', async () => {
    const repo = new LocalRepository()
    const nb = await repo.createNotebook({ title: 'Psych' })
    const note = await repo.createCanvasNote({ notebook_id: nb.id, title: 'Memory', layout: 'landscape', paper: 'lined' })
    renderAt(repo, `/notebooks/${nb.id}/notes/${note.id}`)
    fireEvent.click(await screen.findByRole('button', { name: 'Text' }))
    fireEvent.pointerDown(screen.getByRole('application', { name: 'Note canvas' }), { pointerId: 3, pointerType: 'mouse', clientX: 50, clientY: 50 })
    const box = await screen.findByLabelText('Note text')
    fireEvent.change(box, { target: { value: 'Encoding specificity' } })
    fireEvent.blur(box)
    await waitFor(async () => expect((await repo.getCanvasNote(note.id)).content.texts.map((t) => t.text)).toEqual(['Encoding specificity']), { timeout: 3000 })
  })
})
