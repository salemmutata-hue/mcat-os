import { beforeEach, describe, expect, it } from 'vitest'
import { firstTime, level, points, QUOTES, quoteFor, smallGoals, type Activity } from '@/features/fun/fun'

beforeEach(() => localStorage.clear())

const today = '2026-12-10'
const at = (day: string) => `${day}T12:00:00`
const activity: Activity = {
  answers: [
    { is_correct: true, answered_at: at(today) },
    { is_correct: false, answered_at: at(today) },
    { is_correct: true, answered_at: at('2026-12-01') },
    { is_correct: null, answered_at: null },
  ],
  reviews: [{ review: at(today) }, { review: at('2026-12-02') }],
  tasks: [{ status: 'done', completed_at: at(today) }, { status: 'todo', completed_at: null }],
  exams: [{ status: 'done', completed_at: at('2026-12-05') }, { status: 'in_progress', completed_at: null }],
  checkIns: [{ day: today }],
}

describe('fun layer', () => {
  it('counts points only from real activity', () => {
    const p = points(activity, today)
    // 3 answers + 2 right + 2 cards + 5 task + 50 exam + 3 check-in
    expect(p.total).toBe(65)
    // today: 2 answers + 1 right + 1 card + 5 task + 3 check-in
    expect(p.today).toBe(12)
  })

  it('levels get further apart', () => {
    expect(level(0)).toMatchObject({ level: 1, into: 0, span: 100 })
    expect(level(100)).toMatchObject({ level: 2, into: 0, span: 150 })
    expect(level(260)).toMatchObject({ level: 3, into: 10, span: 200 })
  })

  it('tracks three small goals for today', () => {
    const g = smallGoals(activity, today)
    expect(g.map((x) => [x.id, x.done, x.target])).toEqual([['questions', 2, 20], ['cards', 1, 30], ['task', 1, 1]])
  })

  it('picks a steady quote per day and slot, and celebrates once', () => {
    expect(quoteFor(today)).toBe(quoteFor(today))
    expect(QUOTES).toContain(quoteFor(today, 3))
    expect(firstTime('x')).toBe(true)
    expect(firstTime('x')).toBe(false)
  })
})
