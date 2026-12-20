import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import type { CarsPassage } from '@/features/cars/cars'
import { dailyResults, difficultyScore, ladderLevel, levelBands, passagesAtLevel, readingFromTest, readingSummary, recommendations, type ReadingData } from '@/features/cars/reading'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { choose, newDraft, type TestDraft } from '@/features/practice-sets/testMode'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())
afterEach(() => vi.useRealTimers())

const P1 = 'One short line. Another one here.'
const rec = (over: Partial<ReadingData> = {}): ReadingData => ({ setId: 's', setTitle: 'CARS', words: 500, readSeconds: 150, totalSeconds: 600, revisits: 0, highlights: 3, questions: [{ seconds: 60, correct: true, visits: 1, highlights: 0 }, { seconds: 60, correct: true, visits: 1, highlights: 0 }], daily: false, ...over })

describe('reading performance logic', () => {
  it('records the first-pick time and builds one record per passage', () => {
    let d: TestDraft = { ...newDraft('s', 600), timeOn: { a: 120, b: 30, c: 40 } }
    d = choose(d, 'a', 1)
    d = { ...d, timeOn: { ...d.timeOn, a: 150 } }
    d = choose(d, 'a', 2)
    expect(d.firstPickAt).toEqual({ a: 120 })
    d = choose(d, 'b', 0)
    const out = readingFromTest({ id: 's', title: 'CARS · Daily passage · 2026-12-20' }, [{ id: 'a', passage: P1, answer: 2 }, { id: 'b', passage: P1, answer: 1 }, { id: 'c', passage: 'Other passage text', answer: 0 }], { ...d, visits: { a: 3, b: 1 }, highlights: { a: ['One short'], b: ['One short', 'Another'] } }, 2)
    expect(out).toHaveLength(2)
    expect(out[0]).toMatchObject({ words: 6, readSeconds: 120, totalSeconds: 180, revisits: 2, highlights: 2, daily: true, level: 2 })
    expect(out[0].questions.map((q) => q.correct)).toEqual([true, false])
    expect(out[1].questions[0].correct).toBeNull()
  })

  it('makes no recommendation below 3 passages, then explains its numbers', () => {
    expect(recommendations([rec(), rec()])).toEqual([])
    const slowReader = recommendations([rec({ readSeconds: 300 }), rec({ readSeconds: 300 }), rec({ readSeconds: 300 })])
    expect(slowReader.map((r) => r.id)).toContain('read-slow')
    expect(slowReader[0].detail).toMatch(/60 s per 100 words/)
    const wrong = { seconds: 30, correct: false, visits: 1, highlights: 0 }
    const rushed = recommendations([rec({ readSeconds: 60, questions: [wrong, wrong] }), rec({ readSeconds: 60, questions: [wrong, wrong] }), rec({ readSeconds: 60, questions: [wrong, wrong] })])
    expect(rushed.map((r) => r.id)).toContain('read-fast')
    const jumpy = recommendations([rec({ revisits: 3, questions: [wrong, wrong] }), rec({ revisits: 4, questions: [wrong, wrong] }), rec()])
    expect(jumpy.map((r) => r.id)).toContain('revisits')
    expect(recommendations([rec(), rec(), rec()]).map((r) => r.id)).toEqual(['steady'])
    expect(readingSummary([rec(), rec({ readSeconds: null })])).toMatchObject({ passages: 2, readSeconds: 150, readPer100: 30, questionSeconds: 60 })
  })

  it('climbs the daily ladder on strong results and steps down on weak ones', () => {
    const r = (right: number, seconds = 500) => ({ day: 'd', right, n: 4, seconds, limitSeconds: 600 })
    expect(ladderLevel([])).toBe(1)
    expect(ladderLevel([r(4), r(3), r(4)])).toBe(4)
    expect(ladderLevel([r(4), r(4), r(1)])).toBe(2)
    expect(ladderLevel([r(4), r(4), r(4, 700)])).toBe(2)
    expect(ladderLevel([r(4), r(2)])).toBe(2)
    expect(ladderLevel(Array(9).fill(r(4)))).toBe(5)
    const sets = [{ id: 'x', title: 'CARS · Daily passage · 2026-12-18', status: 'done' as const }, { id: 'y', title: 'CARS · Daily passage · 2026-12-20', status: 'done' as const }]
    const answered = [{ set_id: 'x', is_correct: true, time_seconds: 100 }, { set_id: 'y', is_correct: true, time_seconds: 100 }]
    expect(dailyResults(sets, answered, [{ ...rec({ setId: 'x', level: 5 }), at: '' }], '2026-12-20')).toEqual([{ day: '2026-12-18', right: 1, n: 1, seconds: 100, limitSeconds: 540 }])
  })

  it('bands passages by estimated difficulty', () => {
    expect(difficultyScore('Short words. Very short.')).toBeLessThan(difficultyScore('Epistemological considerations notwithstanding, institutional arrangements perpetuate extraordinarily complicated hierarchies.'))
    const p = (key: string, text: string): CarsPassage => ({ key, resourceId: 'r', passage: text, questions: [] })
    const list = [p('hard', 'Epistemological considerations notwithstanding, institutional arrangements perpetuate complicated hierarchies.'), p('easy', 'The cat sat. The dog ran. We had fun.'), p('mid', 'The museum keeps old violins that musicians would like to play again someday.')]
    const bands = levelBands(list)
    expect(bands.get('easy')).toBeLessThan(bands.get('hard')!)
    expect(passagesAtLevel(list, 1).map((x) => x.key)).toEqual(['easy'])
    expect(passagesAtLevel([list[0]], 1)).toHaveLength(1)
  })
})

const q = (stem: string): NewPracticeQuestion => ({ question_type: 'passage', passage_title: null, passage: 'The author argues that gardens need no plan at all, and says so twice.', stem, options: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'Because.', skill: null, category_codes: ['CARS-1'], resource_id: null, cited_pages: [] })

describe('reading performance in a timed CARS test', () => {
  it('saves reading time, revisits and answer times for the passage', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'CARS · 1 passage from your files' }, [q('Main idea?'), q('Tone?')])
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}>
        <MemoryRouter initialEntries={[`/practice/${set.id}`]}><Routes><Route path="/practice/:setId" element={<PracticeSetPage />} /></Routes></MemoryRouter>
      </DataProvider></AuthProvider></ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Timed test/ }))
    await act(async () => { vi.advanceTimersByTime(5000) })
    fireEvent.click(screen.getAllByRole('radio')[1])
    fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
    fireEvent.click(screen.getAllByRole('radio')[0])
    fireEvent.click(screen.getByRole('button', { name: /Previous/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    fireEvent.click(screen.getByRole('button', { name: 'End test' }))
    for (const r of screen.getAllByRole('radio', { name: 'Guessed' })) fireEvent.click(r)
    fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))
    await waitFor(async () => expect(await repo.listTraining('reading')).toHaveLength(1))
    const [entry] = await repo.listTraining('reading')
    expect(entry.data).toMatchObject({ words: 14, revisits: 2, daily: false })
    expect((entry.data as unknown as ReadingData).readSeconds).toBeGreaterThanOrEqual(4)
    expect((entry.data as unknown as ReadingData).questions.map((x) => x.correct)).toEqual([true, false])
  })
})
