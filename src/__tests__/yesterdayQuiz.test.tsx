import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { PracticeQuestion } from '@/data/types'
import { YesterdayQuiz } from '@/features/review/YesterdayQuiz'
import { savedQuiz, yesterdaysMisses } from '@/features/review/yesterday'
import { todayKey, addDays, toDateKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const ans = (stem: string, is_correct: boolean, answered_at: string) =>
  ({ id: `q${n++}`, stem, options: ['a', 'b', 'c', 'd'], answer: 1, selected: is_correct ? 1 : 0, is_correct, answered_at, bank_question_id: null, category_codes: [], passage: null, explanation: 'Because b.' }) as unknown as PracticeQuestion

describe('yesterday’s misses', () => {
  it('keeps misses from yesterday you have not got right since', () => {
    const list = [
      ans('A', false, '2026-12-09T10:00:00'),
      ans('B', false, '2026-12-09T11:00:00'),
      ans('B', true, '2026-12-09T20:00:00'),
      ans('C', false, '2026-12-08T10:00:00'),
      ans('D', true, '2026-12-09T10:00:00'),
    ]
    expect(yesterdaysMisses(list, '2026-12-10').map((q) => q.stem)).toEqual(['A'])
  })

  it('runs a quiz without saving answers', async () => {
    const repo = new LocalRepository()
    const y = toDateKey(addDays(new Date(), -1))
    repo.listAnsweredPracticeQuestions = async () => [ans('What is b?', false, `${y}T10:00:00`)]
    render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><YesterdayQuiz /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
    fireEvent.click(await screen.findByRole('button', { name: 'Start the quiz' }))
    fireEvent.click(screen.getByRole('button', { name: /B\. b/ }))
    expect(screen.getByText(/Got it this time/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(await screen.findByText(/Clean sweep/)).toBeInTheDocument()
    expect(savedQuiz(todayKey())).toEqual({ right: 1, total: 1 })
  })
})
