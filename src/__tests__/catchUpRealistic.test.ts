import { describe, expect, it } from 'vitest'
import type { StudyTask } from '@/data/types'
import { missedDays, planCatchUp, remainingMinutes, type CatchUpOptions } from '@/features/planner/catchup'

let n = 0
const task = (o: Partial<StudyTask>): StudyTask => ({
  id: `t${n}`, user_id: 'u', title: `Task ${n++}`, subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: null, estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, updated_at: '', ...o,
})

// 2026-12-16 is a Wednesday; Sunday 2026-12-20 is a rest day.
const opts: CatchUpOptions = { today: '2026-12-16', restDays: [0], mode: 'priority', minutesPerDay: 120, skipRepeating: true, horizonDays: 14 }

describe('realistic catch up', () => {
  it('lists the days you missed with what is left to do', () => {
    const tasks = [
      task({ scheduled_date: '2026-12-14', estimated_minutes: 60 }),
      task({ scheduled_date: '2026-12-14', estimated_minutes: 90, status: 'in_progress', actual_minutes: 60 }),
      task({ scheduled_date: '2026-12-15', estimated_minutes: 45 }),
      task({ scheduled_date: '2026-12-15', status: 'done' }),
      task({ scheduled_date: '2026-12-16' }),
    ]
    expect(missedDays(tasks, '2026-12-16')).toEqual([
      { date: '2026-12-14', tasks: 2, minutes: 90 },
      { date: '2026-12-15', tasks: 1, minutes: 45 },
    ])
    expect(remainingMinutes({ status: 'in_progress', estimated_minutes: 60, actual_minutes: 55 })).toBe(15)
    expect(remainingMinutes({ status: 'todo', estimated_minutes: 60, actual_minutes: 30 })).toBe(60)
  })

  it('spreads missed work over several days instead of piling it on one', () => {
    const missed = ['a', 'b', 'c'].map((id) => task({ id, scheduled_date: '2026-12-15' }))
    const piled = planCatchUp(missed, { ...opts, minutesPerDay: 240 })
    expect(piled.moves.map((m) => m.to)).toEqual(['2026-12-16', '2026-12-16', '2026-12-16'])
    const spread = planCatchUp(missed, { ...opts, minutesPerDay: 240, maxExtraPerDay: 60 })
    expect(spread.moves.map((m) => m.to)).toEqual(['2026-12-16', '2026-12-17', '2026-12-18'])
    // A day with no catch-up yet still takes one longer task.
    const long = planCatchUp([task({ id: 'x', scheduled_date: '2026-12-15', estimated_minutes: 90 })], { ...opts, maxExtraPerDay: 60 })
    expect(long.moves[0].to).toBe('2026-12-16')
  })

  it('counts only what is left of a started task', () => {
    const p = planCatchUp(
      [task({ id: 'half', scheduled_date: '2026-12-15', estimated_minutes: 120, status: 'in_progress', actual_minutes: 90 }), task({ scheduled_date: '2026-12-16', estimated_minutes: 90 })],
      opts,
    )
    expect(p.moves[0]).toMatchObject({ to: '2026-12-16', minutes: 30 })
  })

  it('moves ordinary upcoming work later to make room for a due review', () => {
    const full = ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22'].map((d) => task({ scheduled_date: d, estimated_minutes: 120, priority: 'high' }))
    const tasks = [
      task({ id: 'rev', title: 'Review: amino acids', task_type: 'other', scheduled_date: '2026-12-15', estimated_minutes: 60 }),
      task({ id: 'read', title: 'Read 2B', priority: 'low', scheduled_date: '2026-12-16', estimated_minutes: 120 }),
      ...full,
    ]
    const without = planCatchUp(tasks, opts)
    expect(without.moves).toEqual([expect.objectContaining({ task: expect.objectContaining({ id: 'rev' }), to: '2026-12-23', late: true })])
    const p = planCatchUp(tasks, { ...opts, makeRoom: true })
    const by = Object.fromEntries(p.moves.map((m) => [m.task.id, m]))
    expect(by.read).toMatchObject({ to: '2026-12-23', reason: 'made-room' })
    expect(by.rev).toMatchObject({ to: '2026-12-16', reason: 'review' })
    expect(by.rev.late).toBeUndefined()
    expect(p.days).toEqual([
      { date: '2026-12-16', before: 120, after: 60, cap: 120 },
      { date: '2026-12-23', before: 0, after: 120, cap: 120 },
    ])
  })

  it('never moves reviews, exams or high-priority work to make room', () => {
    const tasks = [
      task({ id: 'rev', task_type: 'exam_review', scheduled_date: '2026-12-15', estimated_minutes: 60 }),
      ...['2026-12-16', '2026-12-17', '2026-12-18'].map((d) => task({ scheduled_date: d, estimated_minutes: 120, priority: 'high' })),
    ]
    const p = planCatchUp(tasks, { ...opts, makeRoom: true })
    expect(p.moves.map((m) => [m.task.id, m.to])).toEqual([['rev', '2026-12-19']])
  })

  it('places a missed exam review after its missed practice exam, and leaves kept tasks alone', () => {
    const week = [0, 120, 120, 120, 120, 120, 480] // Saturdays are long
    const tasks = [
      task({ id: 'fl', task_type: 'practice_exam', scheduled_date: '2026-12-14', estimated_minutes: 420 }),
      task({ id: 'rev', task_type: 'exam_review', scheduled_date: '2026-12-15', estimated_minutes: 120 }),
      task({ id: 'old', task_type: 'exam_review', scheduled_date: '2026-12-11', estimated_minutes: 60 }),
    ]
    const p = planCatchUp(tasks, { ...opts, week })
    const by = Object.fromEntries(p.moves.map((m) => [m.task.id, m.to]))
    expect(by).toEqual({ fl: '2026-12-19', rev: '2026-12-21', old: '2026-12-16' })
    const kept = planCatchUp(tasks, { ...opts, week, keep: ['old'] })
    expect(kept.moves.map((m) => m.task.id).sort()).toEqual(['fl', 'rev'])
  })
})
