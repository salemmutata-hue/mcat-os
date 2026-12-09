import { describe, expect, it } from 'vitest'
import { LocalRepository } from '@/data/localRepository'
import { validateProfile, validateSession, validateTask } from '@/data/validation'
import { daysUntil, formatMinutes, startOfWeek, toDateKey } from '@/lib/dates'
import { questionTotals, studyStreak, todaysTasks, weekSummary } from '@/features/dashboard/stats'
import { reconcileLayout } from '@/features/dashboard/useWidgetLayout'
import type { StudySession } from '@/data/types'

function session(started: Date, minutes: number, extra: Partial<StudySession> = {}): StudySession {
  return {
    id: Math.random().toString(),
    user_id: 'u',
    task_id: null,
    subject: null,
    topic: null,
    topic_id: null,
    activity_type: 'practice_questions',
    started_at: started.toISOString(),
    ended_at: null,
    planned_minutes: null,
    actual_minutes: minutes,
    questions_completed: null,
    questions_correct: null,
    focus_level: null,
    resource_note: null,
    notes: null,
    learning_outcome: null,
    created_at: '',
    updated_at: '',
    ...extra,
  }
}

describe('dates', () => {
  it('counts days until a date', () => {
    expect(daysUntil('2026-12-18', new Date(2026, 11, 8, 23, 30))).toBe(10)
    expect(daysUntil('2026-12-01', new Date(2026, 11, 8))).toBe(-7)
  })
  it('starts weeks on Monday', () => {
    expect(toDateKey(startOfWeek(new Date(2026, 11, 13)))).toBe('2026-12-07') // Sunday -> previous Monday
    expect(toDateKey(startOfWeek(new Date(2026, 11, 7)))).toBe('2026-12-07')
  })
  it('formats minutes', () => {
    expect(formatMinutes(45)).toBe('45m')
    expect(formatMinutes(120)).toBe('2h')
    expect(formatMinutes(95)).toBe('1h 35m')
  })
})

describe('validation', () => {
  it('enforces the 472-528 score range', () => {
    expect(validateProfile({ target_score: 515 })).toBeNull()
    expect(validateProfile({ target_score: 471 })).toMatch(/472/)
    expect(validateProfile({ target_score: 529 })).toMatch(/528/)
    expect(validateProfile({ target_score: 510.5 })).not.toBeNull()
  })
  it('requires a task title', () => {
    expect(validateTask({ title: '   ' })).not.toBeNull()
    expect(validateTask({ title: 'Review buffers' })).toBeNull()
  })
  it('rejects more correct answers than questions', () => {
    expect(validateSession({ actual_minutes: 30, questions_completed: 10, questions_correct: 11 })).not.toBeNull()
    expect(validateSession({ actual_minutes: 30, questions_correct: 3 })).not.toBeNull()
    expect(validateSession({ actual_minutes: 0 })).not.toBeNull()
    expect(validateSession({ actual_minutes: 30, questions_completed: 10, questions_correct: 7 })).toBeNull()
  })
})

describe('dashboard stats', () => {
  const now = new Date(2026, 11, 10, 12) // Thursday
  it('returns null accuracy when nothing is graded (no fake 0%)', () => {
    expect(questionTotals([]).accuracy).toBeNull()
    expect(questionTotals([session(now, 30, { questions_completed: 10 })]).accuracy).toBeNull()
  })
  it('computes accuracy only from graded sessions', () => {
    const q = questionTotals([
      session(now, 30, { questions_completed: 10, questions_correct: 7 }),
      session(now, 30, { questions_completed: 5 }),
    ])
    expect(q).toMatchObject({ completed: 15, graded: 10, correct: 7, accuracy: 0.7 })
  })
  it('computes streaks ending today or yesterday', () => {
    const d = (offset: number) => new Date(2026, 11, 10 + offset, 9)
    expect(studyStreak([session(d(0), 10), session(d(-1), 10), session(d(-2), 10), session(d(-4), 10)], now)).toBe(3)
    expect(studyStreak([session(d(-1), 10), session(d(-2), 10)], now)).toBe(2)
    expect(studyStreak([session(d(-3), 10)], now)).toBe(0)
  })
  it('sums this week only and splits active time', () => {
    const w = weekSummary(
      [session(new Date(2026, 11, 8, 9), 60), session(new Date(2026, 11, 9, 9), 30, { activity_type: 'reading' }), session(new Date(2026, 11, 1, 9), 90)],
      now,
    )
    expect(w.totalMinutes).toBe(90)
    expect(w.activeMinutes).toBe(60)
    expect(w.days).toHaveLength(7)
  })
})

describe('todaysTasks', () => {
  it('splits today, overdue and planned minutes', () => {
    const base = { user_id: 'u', subject: null, topic: null, topic_id: null, task_type: 'other', priority: 'medium', actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: '', updated_at: '' } as const
    const t = todaysTasks(
      [
        { ...base, id: '1', title: 'a', status: 'done', scheduled_date: '2026-12-08', estimated_minutes: 30 },
        { ...base, id: '2', title: 'b', status: 'todo', scheduled_date: '2026-12-08', estimated_minutes: 45 },
        { ...base, id: '3', title: 'c', status: 'todo', scheduled_date: '2026-12-01', estimated_minutes: null },
        { ...base, id: '4', title: 'd', status: 'done', scheduled_date: '2026-12-01', estimated_minutes: null },
      ],
      '2026-12-08',
    )
    expect(t.forToday).toHaveLength(2)
    expect(t.done).toBe(1)
    expect(t.plannedMinutes).toBe(75)
    expect(t.overdue.map((x) => x.id)).toEqual(['3'])
  })
})

describe('widget layout', () => {
  it('adds new widgets and drops removed ones', () => {
    expect(reconcileLayout({ order: ['b', 'gone', 'a'], hidden: ['gone', 'a'] }, ['a', 'b', 'c'])).toEqual({ order: ['b', 'a', 'c'], hidden: ['a'] })
    // A new first widget lands at the top of a saved layout, not the bottom.
    expect(reconcileLayout({ order: ['b', 'a'], hidden: [] }, ['coach', 'a', 'b']).order).toEqual(['coach', 'b', 'a'])
  })
})

describe('LocalRepository', () => {
  it('creates, lists, updates and deletes tasks', async () => {
    const repo = new LocalRepository(localStorage)
    const t = await repo.createTask({ title: '  Buffers  ', scheduled_date: '2026-12-08', priority: 'high' })
    expect(t.title).toBe('Buffers')
    expect(t.status).toBe('todo')
    await repo.updateTask(t.id, { status: 'done' })
    expect((await repo.listTasks())[0].status).toBe('done')
    expect(await repo.listTasks({ from: '2026-12-09' })).toHaveLength(0)
    const s = await repo.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 20, task_id: t.id })
    await repo.deleteTask(t.id)
    expect(await repo.listTasks()).toHaveLength(0)
    expect((await repo.listSessions())[0]).toMatchObject({ id: s.id, task_id: null })
  })
  it('rejects invalid data instead of saving it', async () => {
    const repo = new LocalRepository(localStorage)
    await expect(repo.updateProfile({ target_score: 999 })).rejects.toThrow(/528/)
    await expect(repo.createTask({ title: '' })).rejects.toThrow()
    expect(await repo.listTasks()).toHaveLength(0)
  })
  it('persists profile updates', async () => {
    await new LocalRepository(localStorage).updateProfile({ exam_date: '2027-04-10', target_score: 515 })
    expect(await new LocalRepository(localStorage).getProfile()).toMatchObject({ exam_date: '2027-04-10', target_score: 515 })
  })
})
