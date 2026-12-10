import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { loadScratch, saveScratch, strokesHit, toCanvasContent, toPad } from '@/features/scratch/scratch'
import { ScratchPad } from '@/features/scratch/ScratchPad'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const stroke = (id: string, pts: number[], color = 'ink') => ({ id, tool: 'pen' as const, color, size: 6, points: pts })

describe('scratch pad logic', () => {
  it('maps pointer positions to pad units and finds strokes under the eraser', () => {
    expect(toPad(150, 85, { left: 50, top: 50, width: 200, height: 140 })).toEqual([500, 175])
    const s = [stroke('a', [10, 10, 0.5, 20, 20, 0.5]), stroke('b', [500, 500, 0.5])]
    expect([...strokesHit(s, 22, 18, 5)]).toEqual(['a'])
    expect(strokesHit(s, 300, 300, 5).size).toBe(0)
  })

  it('keeps the sheet in this browser and saves notes with fixed colors', () => {
    saveScratch({ v: 1, strokes: [stroke('a', [1, 2, 0.5], 'danger')] })
    expect(loadScratch().strokes).toHaveLength(1)
    const c = toCanvasContent(loadScratch().strokes)
    expect(c.strokes[0].color).toBe('#c53030')
    expect(c.pages).toEqual([{ w: 1056, h: 816 }])
  })
})

describe('scratch pad', () => {
  it('opens from the side tab, saves a sheet as a handwritten note, and minimizes', async () => {
    saveScratch({ v: 1, strokes: [stroke('a', [10, 10, 0.5, 40, 40, 0.5])] })
    const repo = new LocalRepository()
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><ScratchPad /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open the scratch pad' }))
    expect(screen.getByRole('dialog', { name: 'Scratch pad' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Save as a note/ }))
    expect(await screen.findByText('Saved · open note')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listAllCanvasNotes()).some((n) => n.title.startsWith('Scratch'))).toBe(true))
    fireEvent.click(screen.getByRole('button', { name: 'Minimize the scratch pad' }))
    expect(screen.getByRole('button', { name: 'Open the scratch pad' })).toBeInTheDocument()
    expect(loadScratch().strokes).toHaveLength(1)
  })
})
