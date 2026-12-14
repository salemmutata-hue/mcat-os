import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { byArea, byLevel, calibrationGap, luckyGuesses, sureButWrong, type Rated } from '@/features/calibration/calibration'
import { CalibrationPage } from '@/features/calibration/CalibrationPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const r = (o: Partial<Rated>): Rated => ({
  id: `q${n++}`, set_id: 's', stem: 'Q?', options: ['a', 'b', 'c', 'd'], answer: 0, selected: 0, category_codes: ['1A'], is_correct: true, confidence: 'certain', answered_at: `2026-12-1${n % 10}T10:00:00Z`, ...o,
})

describe('confidence calibration', () => {
  it('compares each feeling with how often it was right', () => {
    const list = [
      ...Array.from({ length: 6 }, (_, i) => r({ confidence: 'certain', is_correct: i < 3 })),
      ...Array.from({ length: 5 }, () => r({ confidence: 'guessed', is_correct: true })),
      r({ confidence: 'mostly', is_correct: true }),
      r({ confidence: null, is_correct: false }),
    ]
    const rows = byLevel(list)
    const certain = rows.find((x) => x.id === 'certain')!
    expect([certain.n, certain.correct, certain.verdict]).toEqual([6, 3, 'over'])
    expect(rows.find((x) => x.id === 'guessed')!.verdict).toBe('under')
    // Fewer than 5 answers: no verdict.
    expect(rows.find((x) => x.id === 'mostly')!.verdict).toBeNull()
    expect(rows.find((x) => x.id === 'unsure')!.rate).toBeNull()
    expect(calibrationGap(rows)).toBeGreaterThan(0.3)
    expect(calibrationGap(rows.map((x) => ({ ...x, n: 0 })))).toBeNull()
  })

  it('finds lucky guesses, sure-but-wrong misses and under/over-rated areas', () => {
    const list = [
      ...Array.from({ length: 5 }, () => r({ category_codes: ['5A'], confidence: 'unsure', is_correct: true })),
      ...Array.from({ length: 4 }, () => r({ category_codes: ['1D'], confidence: 'certain', is_correct: false, selected: 1 })),
      r({ category_codes: ['1D'], confidence: 'mostly', is_correct: true }),
    ]
    expect(luckyGuesses(list)).toHaveLength(5)
    expect(sureButWrong(list)).toHaveLength(4)
    const areas = byArea(list)
    expect(areas.find((a) => a.code === '5A')!.kind).toBe('underrated')
    expect(areas.find((a) => a.code === '1D')!.kind).toBe('overconfident')
    expect(byArea(list, 6)).toHaveLength(0)
  })
})

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1D'], resource_id: null, cited_pages: [],
})

function renderAt(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={['/calibration']}>
            <Routes>
              <Route path="/calibration" element={<CalibrationPage />} />
              <Route path="/practice/:setId" element={<p>Redo set opened</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Confidence Calibration page', () => {
  it('shows an honest empty state with no rated answers', async () => {
    renderAt(new LocalRepository())
    expect(await screen.findByText('No rated answers yet')).toBeInTheDocument()
  })

  it('lists a lucky guess, reveals it and makes a redo set', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Set' }, [nq('Which enzyme?'), nq('Which bond?')])
    const [a, b] = await repo.listPracticeQuestions(set.id)
    const now = new Date().toISOString()
    await repo.answerPracticeQuestion(a.id, { selected: 1, confidence: 'guessed', is_correct: true, time_seconds: 30, attempt_id: null, answered_at: now })
    await repo.answerPracticeQuestion(b.id, { selected: 0, confidence: 'certain', is_correct: false, time_seconds: 30, attempt_id: null, answered_at: now })
    renderAt(repo)
    fireEvent.click(await screen.findByRole('button', { name: /Which enzyme\?/ }))
    expect(screen.getByText(/You picked/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Which bond\?/ })).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /Redo 1 as a set/ })[0])
    expect(await screen.findByText('Redo set opened')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listPracticeSets()).some((s) => s.title.startsWith('Lucky guesses redo'))).toBe(true))
  })
})
