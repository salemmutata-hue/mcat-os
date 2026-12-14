import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { QuestionAttempt } from '@/data/types'
import { validateAttempt } from '@/data/validation'
import { attemptSummary, mistakePatterns, performanceBy } from '@/features/practice/stats'
import { ThemeProvider } from '@/theme/ThemeProvider'

function renderApp(path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

const attempt = (over: Partial<QuestionAttempt>): QuestionAttempt => ({
  id: Math.random().toString(), user_id: 'u', attempted_at: '2026-12-08T10:00:00Z', source: null, question_ref: null, section_id: null, subject: null,
  topic_id: null, category_code: null, question_type: null, selected_answer: null, correct_answer: null, is_correct: true, confidence: 'certain',
  changed_answer: false, time_seconds: null, my_reasoning: null, what_confused: null, what_learned: null, needs_review: false, created_at: '', updated_at: '', ...over,
})

describe('practice stats', () => {
  it('does not count guessed correct answers as solid', () => {
    const s = attemptSummary([attempt({}), attempt({ confidence: 'guessed' }), attempt({ is_correct: false, confidence: 'mostly' })])
    expect(s).toMatchObject({ total: 3, correct: 2, solid: 1, luckyCorrect: 1, confidentWrong: 1 })
  })
  it('only ranks groups with enough attempts', () => {
    const many = Array.from({ length: 10 }, (_, i) => attempt({ topic_id: 'a', is_correct: i < 3 }))
    const few = Array.from({ length: 3 }, () => attempt({ topic_id: 'b', is_correct: false }))
    const p = performanceBy([...many, ...few], (a) => a.topic_id)
    expect(p.weakest.map((g) => g.key)).toEqual(['a'])
    expect(p.weakest[0]).toMatchObject({ n: 10, correct: 3 })
    expect(p.insufficient.map((g) => g.key)).toEqual(['b'])
  })
  it('counts mistake types', () => {
    const m = (t: string) => ({ mistake_type: t }) as never
    expect(mistakePatterns([m('careless'), m('conceptual'), m('careless')])).toEqual([{ type: 'careless', n: 2 }, { type: 'conceptual', n: 1 }])
  })
  it('rejects a result that contradicts the answers', () => {
    expect(validateAttempt({ selected_answer: 'A', correct_answer: 'A', is_correct: false })).not.toBeNull()
    expect(validateAttempt({ selected_answer: 'A', correct_answer: 'B', is_correct: false })).toBeNull()
  })
})

describe('question bank and mistake notebook', () => {
  it('logs a wrong answer, adds it to the notebook, and shows it on the dashboard', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/questions')
    expect(await screen.findByText('No questions logged yet')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Log a question/ }))
    await user.type(screen.getByLabelText('Source'), 'UWorld')
    await user.click(within(screen.getByRole('radiogroup', { name: 'My answer' })).getByRole('radio', { name: 'B' }))
    await user.click(within(screen.getByRole('radiogroup', { name: 'Correct answer' })).getByRole('radio', { name: 'C' }))
    expect(screen.getByRole('radio', { name: 'incorrect' })).toHaveAttribute('aria-checked', 'true')
    await user.click(screen.getByRole('radio', { name: 'Between two answers' }))
    await user.click(screen.getByRole('button', { name: 'Save attempt' }))

    expect(await screen.findByText('Add this to your Mistake Notebook?')).toBeInTheDocument()
    await user.type(screen.getByLabelText('What went wrong'), 'Confused oxidation with reduction')
    await user.click(screen.getByRole('button', { name: 'Add to notebook' }))
    expect(await screen.findByText('In notebook')).toBeInTheDocument()
    expect(screen.getByText(/chose B, answer C/)).toBeInTheDocument()
    unmount()

    const second = renderApp('/mistakes')
    expect((await screen.findAllByText('Confused oxidation with reduction')).length).toBeGreaterThan(0)
    second.unmount()

    renderApp('/')
    expect(await screen.findByText('From questions you logged')).toBeInTheDocument()
    expect(screen.getByText('0%')).toBeInTheDocument()
    expect(screen.getByText(/Needs at least 10 logged questions/)).toBeInTheDocument()
  })

  it('requires confidence before saving', async () => {
    const user = userEvent.setup()
    renderApp('/questions')
    await user.click(await screen.findByRole('button', { name: /Log a question/ }))
    await user.click(screen.getByRole('radio', { name: 'correct' }))
    await user.click(screen.getByRole('button', { name: 'Save attempt' }))
    expect(await screen.findByText('Choose how confident you were.')).toBeInTheDocument()
    expect(await new LocalRepository(localStorage).listAttempts()).toHaveLength(0)
  })
})
