import { describe, expect, it } from 'vitest'
import { analyse, type Answered } from '@/features/analytics/analysis'
import { diagnose, type DiagnoseInput } from '@/features/analytics/diagnose'

let n = 0
const ans = (o: Partial<Answered>): Answered => ({
  id: `q${n++}`, set_id: 's', question_type: 'discrete', skill: 2, category_codes: ['1D'], is_correct: true, confidence: null, time_seconds: null, answered_at: '2026-12-09T10:00:00Z', ...o,
})
const base = (answers: Answered[], o: Partial<DiagnoseInput> = {}): DiagnoseInput => ({
  analysis: analyse(answers), learned: new Set(), missedNow: 0, tasks: [], reviews: [], dueCards: 0, today: '2026-12-16', now: new Date('2026-12-16T12:00:00Z'), ...o,
})
const ids = (i: DiagnoseInput) => diagnose(i).map((d) => d.id)

describe('why am I stuck', () => {
  it('says nothing without enough data', () => {
    expect(diagnose(base([ans({ is_correct: false })]))).toEqual([])
  })

  it('separates weak areas not reviewed yet from ones reviewed but still missed, strongest first', () => {
    const answers = [
      ...Array.from({ length: 6 }, (_, i) => ans({ category_codes: ['1D'], is_correct: i > 3, confidence: 'certain' })),
      ...Array.from({ length: 5 }, (_, i) => ans({ category_codes: ['4B'], is_correct: i > 2, confidence: 'certain' })),
      ...Array.from({ length: 5 }, () => ans({ category_codes: ['5A'], is_correct: true })),
    ]
    const d = diagnose(base(answers, { learned: new Set(['4B']) }))
    expect(d.map((x) => x.id)).toEqual(['unreviewed', 'reviewed-weak', 'confident'])
    expect(d[0].evidence).toBe('1D: missed 4 of 6')
    expect(d[0].action?.to).toBe('/planner/review-schedule')
    expect(d[1].evidence).toBe('4B: missed 3 of 5')
    expect(d[2].evidence).toMatch(/^7 of 7 rated misses/)
  })

  it('finds passage and data gaps, pace problems, unredone misses and rating gaps', () => {
    const answers = [
      ...Array.from({ length: 10 }, (_, i) => ans({ question_type: 'passage', skill: 4, is_correct: i >= 6, time_seconds: 10, category_codes: [`X${i}`] })),
      ...Array.from({ length: 10 }, (_, i) => ans({ question_type: 'discrete', is_correct: i >= 1, category_codes: [`Y${i}`] })),
    ]
    const got = ids(base(answers, { missedNow: 25 }))
    expect(got).toEqual(expect.arrayContaining(['passages', 'data', 'rushed', 'redo']))
    expect(got).not.toContain('slow')
  })

  it('reads the planner and flashcards', () => {
    const tasks = [
      ...Array.from({ length: 4 }, () => ({ scheduled_date: '2026-12-10', status: 'todo' as const })),
      { scheduled_date: '2026-12-11', status: 'done' as const },
      { scheduled_date: '2026-11-01', status: 'todo' as const }, // too old to count
    ]
    const reviews = Array.from({ length: 60 }, (_, i) => ({ state: 2 as const, review: '2026-12-10T10:00:00Z', rating: (i < 20 ? 1 : 3) as 1 | 3, scheduled_days: 5 }))
    const d = diagnose(base([], { tasks, reviews, dueCards: 250 }))
    expect(d.map((x) => x.id)).toEqual(['retention', 'plan', 'backlog'])
    expect(d.find((x) => x.id === 'plan')!.evidence).toBe('You finished 1 of 5 tasks planned for the last two weeks (20%).')
    expect(d[0].evidence).toMatch(/^True retention 67%/)
  })
})

describe('weekly trend', () => {
  it('counts answers per week and section, and the change between the last two busy weeks', async () => {
    const { weeklyTrend, recentChange } = await import('@/features/analytics/trend')
    const now = new Date('2026-12-16T12:00:00')
    const answers = [
      ...Array.from({ length: 10 }, (_, i) => ans({ category_codes: ['1A'], is_correct: i < 5, answered_at: '2026-12-08T10:00:00' })),
      ...Array.from({ length: 10 }, (_, i) => ans({ category_codes: ['CARS-1'], is_correct: i < 8, answered_at: '2026-12-15T10:00:00' })),
      ans({ answered_at: '2026-01-01T10:00:00' }),
      ans({ is_correct: null, answered_at: '2026-12-15T10:00:00' }),
    ]
    const w = weeklyTrend(answers, now)
    expect(w).toHaveLength(8)
    expect(w.at(-1)).toMatchObject({ start: '2026-12-14', n: 10, correct: 8 })
    expect(w.at(-1)!.bySection.cars).toEqual({ n: 10, correct: 8 })
    expect(w.at(-2)!.bySection.bb).toEqual({ n: 10, correct: 5 })
    expect(w.reduce((a, x) => a + x.n, 0)).toBe(20)
    expect(recentChange(w)).toEqual({ from: 0.5, to: 0.8 })
    expect(recentChange(w.slice(-1))).toBeNull()
  })
})
