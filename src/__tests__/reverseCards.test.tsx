import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import katex from 'katex'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { ALL_CATEGORY_CODES } from '@/data/curriculum'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard } from '@/data/types'
import { fromFlashcard, keyHits, lastGrades, REVERSE_CARDS, reverseQueue, reversible } from '@/features/training/reverseCards'
import { ReversePage } from '@/features/training/ReversePage'
import { TrainingPage } from '@/features/training/TrainingPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider><AuthProvider><DataProvider repository={repo}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/training" element={<TrainingPage />} />
          <Route path="/training/reverse" element={<ReversePage />} />
        </Routes>
      </MemoryRouter>
    </DataProvider></AuthProvider></ThemeProvider>,
  )
}

describe('reverse cards', () => {
  it('has unique built-in cards with valid codes and key ideas', () => {
    expect(new Set(REVERSE_CARDS.map((c) => c.id)).size).toBe(REVERSE_CARDS.length)
    for (const c of REVERSE_CARDS) {
      expect(c.code === null || ALL_CATEGORY_CODES.includes(c.code), c.id).toBe(true)
      expect(c.keys.length, c.id).toBeGreaterThan(0)
      for (const t of [c.answer, c.mechanism, c.why]) for (const m of t.matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true })
    }
  })

  it('matches key ideas, reverses own cards and orders the queue', () => {
    const comp = REVERSE_CARDS.find((c) => c.id === 'comp-inhib')!
    expect(keyHits('A Competitive inhibitor at the active site; more substrate outcompetes it', comp.keys)).toEqual([true, true, true])
    expect(keyHits('noncompetitive', comp.keys)[0]).toBe(true) // word match only: the page says so
    const card = { id: 'c1', front: 'What raises Km?', back: 'Competitive inhibitors', category_code: '1A', suspended: false } as Flashcard
    expect(reversible([card, { ...card, id: 'c2', back: '<img src="x">' }, { ...card, id: 'c3', suspended: true }]).map((c) => c.id)).toEqual(['c1'])
    expect(fromFlashcard(card)).toMatchObject({ id: 'card:c1', answer: 'Competitive inhibitors', mechanism: 'What raises Km?' })
    const grades = lastGrades([
      { kind: 'reverse', question_ref: 'sn1', data: { grade: 'nailed' }, created_at: '2026-12-14T02:00:00Z' },
      { kind: 'reverse', question_ref: 'sn1', data: { grade: 'missed' }, created_at: '2026-12-14T01:00:00Z' },
      { kind: 'reverse', question_ref: 'sn2', data: { grade: 'missed' }, created_at: '2026-12-14T03:00:00Z' },
    ])
    expect(grades.get('sn1')?.grade).toBe('nailed')
    const q = reverseQueue(REVERSE_CARDS, grades)
    expect(q.at(-1)!.id).toBe('sn1')
    expect(q.at(-2)!.id).toBe('sn2')
  })

  it('plays a card, saves the grade and shows it on Question Training', async () => {
    const repo = new LocalRepository()
    const view = renderAt(repo, '/training/reverse')
    expect(await screen.findByText('Apparent Km increases; Vmax is unchanged.')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'Your question and mechanism' }), { target: { value: 'Competitive inhibitor binds the active site' } })
    fireEvent.click(screen.getByRole('button', { name: 'Show the mechanism' }))
    expect(screen.getByText('A competitive inhibitor.')).toBeInTheDocument()
    expect(screen.getByText(/✓ competitive/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Partly/ }))
    await waitFor(async () => expect(await repo.listTraining('reverse')).toHaveLength(1))
    const [e] = await repo.listTraining('reverse')
    expect(e).toMatchObject({ question_ref: 'comp-inhib', data: { source: 'builtin', grade: 'partly', keyHits: 2, keyTotal: 3, code: '1A' } })
    expect(await screen.findByText('Vmax decreases; Km is unchanged.')).toBeInTheDocument()
    view.unmount()
    renderAt(repo, '/training')
    expect(await screen.findByText(/1 of 30 built-in cards tried/)).toBeInTheDocument()
  })
})
