import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, ReasoningRequest } from '@/data/types'
import { mistakeFromReview } from '@/features/review/reasoning'
import { ReviewPage } from '@/features/review/ReviewPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['Km up', 'Km down', 'Vmax down', 'No change'], answer: 0, explanation: 'Competitive inhibitors raise apparent Km; Vmax is unchanged.', skill: 2, category_codes: ['1A'], resource_id: null, cited_pages: [],
})
const review = { mistake_type: 'conceptual' as const, where: 'You said inhibitors always lower Vmax.', correct_path: ['Competitive = binds active site', 'More substrate outcompetes it', 'So Km rises, Vmax same'], next_time: 'Next time, ask which inhibitor type first.', right_parts: 'You knew it binds the enzyme.' }

describe('reasoning review', () => {
  it('turns a review into a Mistake Notebook entry with your words, the fix and a review date', () => {
    const m = mistakeFromReview({ stem: 'What does a competitive inhibitor do?', answer: 0, selected: 2 }, ' I thought Vmax drops ', review, new Date(2026, 11, 10))
    expect(m.mistake_type).toBe('conceptual')
    expect(m.description).toContain('I picked C; the answer is A.')
    expect(m.description).toContain('My reasoning: I thought Vmax drops')
    expect(m.description).toContain('Where it went wrong (AI review): You said inhibitors always lower Vmax.')
    expect(m.lesson).toBe('Next time, ask which inhibitor type first.\nCorrect path:\n1. Competitive = binds active site\n2. More substrate outcompetes it\n3. So Km rises, Vmax same')
    expect(m.review_on).toBe('2026-12-13')
  })

  it('asks the AI about a missed question in Exam Review and saves the result', async () => {
    const repo = new LocalRepository()
    const sent: ReasoningRequest[] = []
    repo.reviewReasoning = async (r) => {
      sent.push(r)
      return { model: 'test-model', review }
    }
    const set = await repo.createPracticeSet({ title: 'Bio' }, [nq('What does a competitive inhibitor do?')])
    const [q] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(q.id, { selected: 2, confidence: 'certain', is_correct: false, time_seconds: 40, attempt_id: null, answered_at: new Date().toISOString() })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/exam-review']}>
              <Routes><Route path="/exam-review" element={<ReviewPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByText('What does a competitive inhibitor do?'))
    expect(screen.getByRole('button', { name: /Check my reasoning/ })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('How I chose my answer'), { target: { value: 'Inhibitors lower Vmax, so C.' } })
    fireEvent.click(screen.getByRole('button', { name: /Check my reasoning/ }))
    expect(await screen.findByText('You said inhibitors always lower Vmax.')).toBeInTheDocument()
    expect(screen.getByText('Conceptual misunderstanding')).toBeInTheDocument()
    expect(screen.getByText(/AI review \(test-model\)/)).toBeInTheDocument()
    expect(sent[0]).toMatchObject({ stem: 'What does a competitive inhibitor do?', answer: 0, selected: 2, reasoning: 'Inhibitors lower Vmax, so C.' })
    fireEvent.click(screen.getByRole('button', { name: /Save to Mistake Notebook/ }))
    expect(await screen.findByText(/Saved to your/)).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listMistakes()).toHaveLength(1))
    expect((await repo.listMistakes())[0].mistake_type).toBe('conceptual')
  })
})
