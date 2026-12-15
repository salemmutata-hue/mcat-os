import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'
import { addResult, puzzleFor, puzzlePool, puzzleStreak, readPuzzles, shuffled } from '@/features/puzzles/puzzles'
import { PuzzlesPage } from '@/features/puzzles/PuzzlesPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const pq = (stem: string, ok: boolean, at: string): PracticeQuestion => ({
  id: `${stem}-${at}`, user_id: 'u', set_id: 's', position: 1, question_type: 'discrete', passage_title: null, passage: null, stem, options: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'e',
  skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], selected: ok ? 1 : 0, confidence: 'mostly', is_correct: ok, time_seconds: 60, attempt_id: null, answered_at: at, created_at: at,
})

describe('puzzles', () => {
  it('builds the pool from past misses, still-wrong ones first', () => {
    const pool = puzzlePool([pq('A', false, '2026-12-01T10:00:00Z'), pq('A', true, '2026-12-02T10:00:00Z'), pq('B', false, '2026-12-03T10:00:00Z'), pq('C', true, '2026-12-03T10:00:00Z')])
    expect(pool.map((q) => q.stem)).toEqual(['B', 'A'])
  })

  it('keeps one puzzle per day and avoids recent repeats', () => {
    const pool = puzzlePool([pq('A', false, '2026-12-01T10:00:00Z'), pq('B', false, '2026-12-01T10:00:00Z')])
    const p1 = puzzleFor('2026-12-15', pool, [])!
    expect(puzzleFor('2026-12-15', pool, [])!.stem).toBe(p1.stem)
    const log = [{ day: '2026-12-15', key: `t:${p1.stem}|a|b|c|d`, tries: 1, solved: true }]
    expect(puzzleFor('2026-12-16', pool, log)!.stem).not.toBe(p1.stem)
  })

  it('counts a streak of solved days', () => {
    let s = readPuzzles(undefined)
    for (const day of ['2026-12-13', '2026-12-14']) s = addResult(s, { day, key: 'k', tries: 1, solved: true })
    expect(puzzleStreak(s.log, '2026-12-15')).toBe(2)
    s = addResult(s, { day: '2026-12-15', key: 'k', tries: 3, solved: false })
    expect(puzzleStreak(s.log, '2026-12-15')).toBe(2)
    expect(shuffled([1, 2, 3, 4], 7).sort()).toEqual([1, 2, 3, 4])
  })
})

const nq = (stem: string): NewPracticeQuestion => ({ question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'Because x.', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [] })

describe('Puzzles page', () => {
  it('solves today’s puzzle after a wrong try and saves it', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'S' }, [nq('Which one?')])
    const [q] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(q.id, { selected: 0, confidence: 'unsure', is_correct: false, time_seconds: 40, attempt_id: null, answered_at: new Date().toISOString() })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter><PuzzlesPage /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const opts = await screen.findAllByRole('button', { name: /^[A-D]/ })
    fireEvent.click(opts[0])
    expect(await screen.findByText(/2 tries left/)).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /^B/ })[0])
    expect(await screen.findByText(/Solved in 2 tries/)).toBeInTheDocument()
    await waitFor(async () => expect(readPuzzles((await repo.getProfile()).preferences).log).toHaveLength(1))
  })
})
