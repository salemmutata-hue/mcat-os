import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, ResourceSection } from '@/data/types'
import { analyse, isRushed, isSlow, scopeToSets, type Answered } from '@/features/analytics/analysis'
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage'
import { buildPlan, readingFor } from '@/features/analytics/plan'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const ans = (o: Partial<Answered>): Answered => ({
  id: `q${n++}`, set_id: 's1', question_type: 'discrete', skill: 2, category_codes: ['1D'], is_correct: false, confidence: null, time_seconds: null, answered_at: '2026-12-09T10:00:00Z', ...o,
})

describe('miss analysis', () => {
  it('ranks areas with enough answers, keeps small ones apart and counts kinds of misses', () => {
    const list = [
      ...Array.from({ length: 6 }, (_, i) => ans({ category_codes: ['1D'], is_correct: i >= 4, confidence: 'certain', time_seconds: 200 })),
      ...Array.from({ length: 5 }, (_, i) => ans({ category_codes: ['4B'], is_correct: i > 0, confidence: 'guessed', time_seconds: 10, question_type: 'passage' })),
      ans({ category_codes: ['CARS-3'], is_correct: false }),
      ans({ category_codes: ['5A'], is_correct: null }),
    ]
    const a = analyse(list)
    expect(a.answered).toBe(12)
    expect(a.missed).toBe(6)
    expect(a.areas.map((g) => [g.key, g.missed, g.n])).toEqual([['1D', 4, 6], ['4B', 1, 5]])
    expect(a.fewAreas.map((g) => g.key)).toEqual(['CARS-3'])
    expect(a.kinds.find((k) => k.id === 'confident')!.count).toBe(4)
    expect(a.kinds.find((k) => k.id === 'unsure')!.count).toBe(1)
    expect(a.kinds.find((k) => k.id === 'slow')!.count).toBe(4)
    expect(a.kinds.find((k) => k.id === 'rushed')!.count).toBe(1)
    expect(a.ratedMisses).toBe(5)
    expect(a.luckyRight).toBe(4)
    expect(a.formats.map((g) => g.key)).toEqual(['discrete', 'passage'])
    expect(a.sections.map((g) => g.key)).toContain('cars')
  })

  it('judges pace by section and scopes to an exam', () => {
    expect(isSlow({ category_codes: ['1A'], time_seconds: 150 })).toBe(true)
    expect(isSlow({ category_codes: ['CARS-1'], time_seconds: 150 })).toBe(false)
    expect(isSlow({ category_codes: ['1A'], time_seconds: null })).toBe(false)
    expect(isRushed({ time_seconds: 12 })).toBe(true)
    const list = [ans({ set_id: 'a' }), ans({ set_id: 'b' })]
    expect(scopeToSets(list, ['b']).map((q) => q.set_id)).toEqual(['b'])
    expect(scopeToSets(list, null)).toHaveLength(2)
  })
})

const section = (o: Partial<ResourceSection>): ResourceSection => ({
  id: 'x', resource_id: 'r1', user_id: 'u', start_page: 10, end_page: 20, heading: 'Glycolysis', category_codes: ['1D'], tagged_by: 'ai', model: null, created_at: '', ...o,
})

describe('study plan', () => {
  it('suggests chapters from your books only, never from question files', () => {
    const resources = [{ id: 'r1', title: 'Kaplan Biochem', kind: 'textbook' as const }, { id: 'qb', title: 'UWorld 题目', kind: 'question_bank' as const }]
    const sections = [section({ resource_id: 'qb' }), section({}), section({ id: 'y', start_page: 30, end_page: 40, heading: null })]
    expect(readingFor('1D', sections, resources)).toEqual(['Kaplan Biochem pp. 10–20 (Glycolysis)', 'Kaplan Biochem pp. 30–40'])
    expect(readingFor('2A', sections, resources)).toEqual([])
  })

  it('spreads review, cards and practice over the chosen days, with the redo first', () => {
    const plan = buildPlan({
      areas: [
        { key: '1D', label: 'Bioenergetics', n: 10, missed: 6, missRate: 0.6 },
        { key: 'CARS-3', label: 'Reasoning Beyond the Text', n: 8, missed: 2, missRate: 0.25 },
      ],
      missedToRedo: 7,
      sections: [section({})],
      resources: [{ id: 'r1', title: 'Kaplan Biochem', kind: 'textbook' }],
      topics: [{ id: 't1', name: 'Metabolism', subject: 'biochem', category_codes: ['1D'] }],
      start: '2026-12-09',
      days: 2,
      scope: 'your exam',
    })
    expect(plan.map((p) => [p.task.scheduled_date, p.task.task_type])).toEqual([
      ['2026-12-09', 'exam_review'],
      ['2026-12-09', 'content_review'],
      ['2026-12-10', 'flashcards'],
      ['2026-12-10', 'practice_questions'],
      ['2026-12-10', 'cars_passages'],
      ['2026-12-10', 'cars_passages'],
    ])
    const review = plan.find((p) => p.key === '1D:review')!.task
    expect(review).toMatchObject({ topic_id: 't1', subject: 'biochem', priority: 'high', resource_note: 'Read: Kaplan Biochem pp. 10–20 (Glycolysis)' })
    expect(review.notes).toBe('Missed 6 of 10 (60%) in your exam.')
    expect(plan[0].task.title).toBe('Redo 7 missed questions')
    expect(plan.find((p) => p.key === 'CARS-3:cars1')!.task.priority).toBe('medium')
  })
})

const nq = (stem: string, codes = ['1D']): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: codes, resource_id: null, cited_pages: [],
})

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/analytics" element={<AnalyticsPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Performance Analytics page', () => {
  it('shows an honest empty state with no answers', async () => {
    renderAt(new LocalRepository(), '/analytics')
    expect(await screen.findByText('Nothing to analyse yet')).toBeInTheDocument()
  })

  it('analyses an exam and adds the study plan to the planner', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Exam · B/B' }, Array.from({ length: 6 }, (_, i) => nq(`Q${i}?`)))
    const other = await repo.createPracticeSet({ title: 'Other' }, [nq('Elsewhere?', ['5A'])])
    const qs = await repo.listPracticeQuestions(set.id)
    const now = new Date().toISOString()
    for (const [i, q] of qs.entries()) await repo.answerPracticeQuestion(q.id, { selected: i < 4 ? 0 : 1, confidence: 'certain', is_correct: i >= 4, time_seconds: 60, attempt_id: null, answered_at: now })
    const [o] = await repo.listPracticeQuestions(other.id)
    await repo.answerPracticeQuestion(o.id, { selected: 0, confidence: 'guessed', is_correct: false, time_seconds: 60, attempt_id: null, answered_at: now })
    const exam = await repo.createExam({ title: 'FL 1', sections: ['bb'], set_ids: [set.id] })

    renderAt(repo, `/analytics?exam=${exam.id}`)
    expect(await screen.findByText(/Sure, but wrong: 4 of 4/)).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Plan for 1D' })).toBeChecked()
    expect(screen.queryByText(/5A/)).not.toBeInTheDocument()
    expect(screen.getByText('Redo 4 missed questions')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Add 4 tasks to my planner/ }))
    expect(await screen.findByText(/Added 4 tasks to your planner/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listTasks()).map((t) => t.title).sort()).toEqual(['10 practice questions on 1D', 'Flashcards for 1D', 'Redo 4 missed questions', expect.stringMatching(/^Review 1D: /)]))
  })
})
