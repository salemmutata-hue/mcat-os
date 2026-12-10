import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { buildBriefing } from '@/features/coach/briefing'
import { weakTopicQueue } from '@/features/review/review'
import { ReviewPage } from '@/features/review/ReviewPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

const a = (code: string, right: boolean, day: string) => ({ category_codes: [code], is_correct: right, answered_at: `${day}T12:00:00` })
const many = (code: string, day: string, right: number, wrong: number) => [
  ...Array.from({ length: right }, () => a(code, true, day)),
  ...Array.from({ length: wrong }, () => a(code, false, day)),
]
const label = (c: string) => `Area ${c}`

beforeEach(() => localStorage.clear())

describe('weak topic queue', () => {
  it('brings weak topics back 1, 3, 7, 14 days apart as good days stack up', () => {
    const q = weakTopicQueue([
      ...many('1A', '2026-12-07', 1, 4), // weak, last day bad: due 12-08
      ...many('1B', '2026-12-01', 0, 5), ...many('1B', '2026-12-06', 3, 1), // recent 3/9 right = 67% wrong, 1 good day: due 12-09
      ...many('1C', '2026-12-01', 0, 8), ...many('1C', '2026-12-05', 10, 0), // last 10 all right: strengthened
      ...many('1D', '2026-12-08', 4, 0), // only 4 answers: not judged
      ...many('1E', '2026-12-01', 5, 1), // fine
    ], '2026-12-08', label)
    expect(q.due.map((t) => [t.code, t.dueOn, t.goodDays])).toEqual([['1A', '2026-12-08', 0]])
    expect(q.upcoming.map((t) => [t.code, t.dueOn, t.goodDays])).toEqual([['1B', '2026-12-09', 1]])
    expect(q.strengthened.map((t) => t.code)).toEqual(['1C'])
    expect(q.due[0].label).toBe('Area 1A')
    expect(q.due[0].recentMissRate).toBe(0.8)
  })

  it('adds a coach step for due weak topics', () => {
    const base = { today: '2026-12-08', examDate: '2027-05-01', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }
    expect(buildBriefing(base).steps.some((s) => s.id === 'weak-topic')).toBe(false)
    const step = buildBriefing({ ...base, weakTopics: [{ code: '1A', label: 'Proteins' }, { code: '1B', label: 'Enzymes' }] }).steps.find((s) => s.id === 'weak-topic')!
    expect(step.title).toBe('Practise Proteins (+1 more weak topic)')
    expect(step.to).toBe('/exam-review#weak-topics')
  })

  it('practises a due weak topic from your past answers when no files have it', async () => {
    const repo = new LocalRepository()
    const nq = (stem: string): NewPracticeQuestion => ({ question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [] })
    const set = await repo.createPracticeSet({ title: 'Earlier' }, ['a', 'b', 'c', 'd', 'e'].map(nq))
    const qs = await repo.listPracticeQuestions(set.id)
    for (const [i, x] of qs.entries()) await repo.answerPracticeQuestion(x.id, { selected: i === 0 ? 1 : 0, confidence: 'mostly', is_correct: i === 0, time_seconds: 40, attempt_id: null, answered_at: new Date(Date.now() - 86_400_000).toISOString() })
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
    expect(await screen.findByText('🧩 Weak topics on repeat')).toBeInTheDocument()
    expect(screen.getByText(/80% wrong in your last 5/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Practise 10' }))
    expect(await screen.findByText('Opened set')).toBeInTheDocument()
    const made = (await repo.listPracticeSets()).find((s) => s.title.startsWith('Weak topic'))!
    expect((await repo.listPracticeQuestions(made.id)).map((q) => q.stem).slice(0, 4).sort()).toEqual(['b', 'c', 'd', 'e'])
  })
})
