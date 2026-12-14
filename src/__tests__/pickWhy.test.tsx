import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { emptyPick, formatPickWhy, parsePickWhy, pickOutcome, pickPattern, toggleBetween } from '@/features/practice/pickWhy'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { ReviewPage } from '@/features/review/ReviewPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('why did I pick that', () => {
  it('keeps two choices, round-trips through text and sorts misses', () => {
    expect(toggleBetween([], 2)).toEqual([2])
    expect(toggleBetween([2], 0)).toEqual([0, 2])
    expect(toggleBetween([0, 2], 3)).toEqual([2, 3])
    expect(toggleBetween([0, 2], 2)).toEqual([0])
    expect(formatPickWhy(emptyPick())).toBe('')
    const p = { between: [1, 3], decided: 'D matched the graph', line: 'The author "doubts" it' }
    const text = formatPickWhy(p)
    expect(text).toBe('Torn between: B and D\nWhat decided it: D matched the graph\nLine in the passage: “The author "doubts" it”')
    expect(parsePickWhy(text)).toEqual(p)
    expect(parsePickWhy('my own words')).toBeNull()
    expect(pickOutcome(p, 3, 3)).toBe('right')
    expect(pickOutcome(p, 3, 1)).toBe('runner-up')
    expect(pickOutcome(p, 3, 0)).toBe('outside')
    const a = (my_reasoning: string | null, is_correct: boolean, correct_answer: string) => ({ my_reasoning, is_correct, selected_answer: 'D', correct_answer })
    expect(pickPattern([a(text, false, 'B'), a(text, false, 'A'), a(text, true, 'D'), a(null, false, 'B')])).toEqual({ runnerUp: 1, outside: 1, right: 1 })
  })
})

const cars = (stem: string): NewPracticeQuestion => ({
  question_type: 'passage', passage_title: 'On gardens', passage: 'Gardens are argued over. The author doubts that order is natural.', stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'Because', skill: null, category_codes: ['CARS-2'], resource_id: null, cited_pages: [],
})

describe('pick reasons in a CARS set', () => {
  it('asks for the two choices, what decided it and the line, then shows them after the answer', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'CARS passage · gardens' }, [cars('Main idea?')])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/practice/${set.id}`]}>
              <Routes>
                <Route path="/practice/:setId" element={<PracticeSetPage />} />
                <Route path="/exam-review" element={<ReviewPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    fireEvent.click(screen.getAllByRole('radio')[2])
    fireEvent.click(screen.getByRole('button', { name: 'B', pressed: false }))
    fireEvent.click(screen.getByRole('button', { name: 'C', pressed: false }))
    fireEvent.change(screen.getByLabelText('What decided it?'), { target: { value: 'C sounded stronger' } })
    fireEvent.change(screen.getByLabelText('Which line in the passage supports your choice?'), { target: { value: 'Gardens are argued over.' } })
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Just show me the answer' }))
    expect(await screen.findByText(/was the other choice you were weighing/)).toBeInTheDocument()
    expect(screen.getByText('“Gardens are argued over.”')).toBeInTheDocument()
    const [attempt] = await repo.listAttempts()
    expect(parsePickWhy(attempt.my_reasoning)).toEqual({ between: [1, 2], decided: 'C sounded stronger', line: 'Gardens are argued over.' })
    fireEvent.change(screen.getByLabelText('Why did the wrong answer look convincing?'), { target: { value: 'It reused passage words' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(async () => expect((await repo.listAttempts())[0].what_confused).toBe('It reused passage words'))
  })
})
