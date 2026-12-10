import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'
import { buildBriefing } from '@/features/coach/briefing'
import { redoQueue } from '@/features/review/review'
import { ReviewPage } from '@/features/review/ReviewPage'
import { addDays, toDateKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [],
})
const at = (stem: string, correct: boolean, day: string) =>
  ({ ...nq(stem), id: stem + day, set_id: 's', user_id: 'u', position: 1, selected: correct ? 1 : 0, is_correct: correct, confidence: 'certain', time_seconds: 30, attempt_id: null, answered_at: `${day}T12:00:00` }) as PracticeQuestion

beforeEach(() => localStorage.clear())

describe('spaced redo', () => {
  it('brings misses back after 3 and 7 days and locks them in after two right redos', () => {
    const q = redoQueue([
      at('A', false, '2026-12-01'), // first redo due 12-04
      at('B', false, '2026-12-01'), at('B', true, '2026-12-04'), // second redo due 12-08
      at('C', false, '2026-12-01'), at('C', true, '2026-12-04'), at('C', true, '2026-12-08'), // locked in
      at('D', true, '2026-12-01'), // never missed
      at('E', false, '2026-12-01'), at('E', true, '2026-12-04'), at('E', false, '2026-12-05'), // missed again: 12-08
      at('F', false, '2026-12-01'), at('F', true, '2026-12-09'), // late first redo: second not the same day
    ], '2026-12-08')
    expect(q.due.map((e) => [e.item.latest.stem, e.stage, e.dueOn])).toEqual([['A', 1, '2026-12-04'], ['B', 2, '2026-12-08'], ['E', 1, '2026-12-08']])
    expect(q.upcoming.map((e) => [e.item.latest.stem, e.stage, e.dueOn])).toEqual([['F', 2, '2026-12-10']])
    expect(q.lockedIn).toBe(1)
    expect(q.due[2].item.misses).toBe(2)
  })

  it('adds a coach step only when redos are due', () => {
    const base = { today: '2026-12-08', examDate: '2027-05-01', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }
    expect(buildBriefing(base).steps.some((s) => s.id === 'redo')).toBe(false)
    const step = buildBriefing({ ...base, dueRedos: 2 }).steps.find((s) => s.id === 'redo')!
    expect(step.title).toBe('Redo 2 missed questions')
    expect(step.to).toBe('/exam-review')
  })

  it('makes a redo set of the due questions on Exam Review', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Earlier' }, [nq('Which enzyme?'), nq('Which bond?')])
    const [q1, q2] = await repo.listPracticeQuestions(set.id)
    const fourDaysAgo = addDays(new Date(), -4)
    await repo.answerPracticeQuestion(q1.id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 40, attempt_id: null, answered_at: fourDaysAgo.toISOString() })
    await repo.answerPracticeQuestion(q2.id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 40, attempt_id: null, answered_at: new Date().toISOString() })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/exam-review']}>
              <Routes>
                <Route path="/exam-review" element={<ReviewPage />} />
                <Route path="/practice/:setId" element={<p>Opened set</p>} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('🔁 Spaced redo')).toBeInTheDocument()
    expect(screen.getByText(`Next on ${new Date(`${toDateKey(addDays(new Date(), 3))}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}`)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Redo 1 due question/ }))
    expect(await screen.findByText('Opened set')).toBeInTheDocument()
    const sets = await repo.listPracticeSets()
    const redo = sets.find((s) => s.title.startsWith('Spaced redo'))!
    expect((await repo.listPracticeQuestions(redo.id)).map((q) => q.stem)).toEqual(['Which enzyme?'])
  })
})
