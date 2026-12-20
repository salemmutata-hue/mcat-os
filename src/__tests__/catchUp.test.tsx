import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { StudyTask } from '@/data/types'
import { defaultDailyMinutes, planCatchUp, type CatchUpOptions } from '@/features/planner/catchup'
import { PlannerPage } from '@/features/planner/PlannerPage'
import { addDays, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const task = (o: Partial<StudyTask>): StudyTask => ({
  id: `t${n}`, user_id: 'u', title: `Task ${n++}`, subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: null, estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, updated_at: '', ...o,
})

// 2026-12-16 is a Wednesday; Sunday is 2026-12-20.
const opts: CatchUpOptions = { today: '2026-12-16', restDays: [0], mode: 'fit', minutesPerDay: 120, skipRepeating: true }

describe('catch up', () => {
  it('fits missed tasks into days with room, in order, skipping rest days and repeating blocks', () => {
    const tasks = [
      task({ id: 'a', title: 'Read 1A', scheduled_date: '2026-12-14' }),
      task({ id: 'b', title: 'Practice 1A', scheduled_date: '2026-12-15' }),
      task({ id: 'c', title: 'Flashcards', task_type: 'flashcards', scheduled_date: '2026-12-15' }),
      task({ id: 'd', title: 'Done already', status: 'done', scheduled_date: '2026-12-14' }),
      task({ id: 'e', title: 'Today', scheduled_date: '2026-12-16', estimated_minutes: 90 }),
      task({ id: 'f', title: 'Thursday', scheduled_date: '2026-12-17', estimated_minutes: 60 }),
      task({ id: 'g', title: 'Saturday', scheduled_date: '2026-12-19', estimated_minutes: 120 }),
    ]
    const p = planCatchUp(tasks, opts)
    expect(p.moves.map((m) => [m.task.id, m.to])).toEqual([
      ['c', null],
      ['a', '2026-12-17'], // today has 90 of 120 min
      ['b', '2026-12-18'], // Thursday is now full
    ])
    const big = planCatchUp([task({ id: 'x', scheduled_date: '2026-12-15', estimated_minutes: 300 }), task({ scheduled_date: '2026-12-16' })], opts)
    expect(big.moves[0].to).toBe('2026-12-17') // an empty day takes a long task
    const keep = planCatchUp(tasks, { ...opts, skipRepeating: false })
    expect(keep.moves.find((m) => m.task.id === 'c')!.to).not.toBeNull()
  })

  it('pushes the whole plan back by the study days missed, skipping rest days', () => {
    const tasks = [
      task({ id: 'a', scheduled_date: '2026-12-14' }), // Mon (missed)
      task({ id: 'b', scheduled_date: '2026-12-15' }), // Tue (missed)
      task({ id: 'e', scheduled_date: '2026-12-16' }), // Wed (today)
      task({ id: 'g', scheduled_date: '2026-12-19' }), // Sat
    ]
    const p = planCatchUp(tasks, { ...opts, mode: 'shift' })
    expect(p.shiftBy).toBe(2)
    expect(p.moves.map((m) => [m.task.id, m.to])).toEqual([
      ['a', '2026-12-16'],
      ['b', '2026-12-17'],
      ['e', '2026-12-18'],
      ['g', '2026-12-22'], // Sat + 2 study days, skipping Sunday
    ])
    expect(p.lastDay).toBe('2026-12-22')
  })

  it('does nothing without missed tasks and picks a daily limit from the busiest day', () => {
    expect(planCatchUp([task({ scheduled_date: '2026-12-16' })], opts).moves).toEqual([])
    expect(defaultDailyMinutes([task({ scheduled_date: '2026-12-17', estimated_minutes: 200 })], '2026-12-16')).toBe(210)
    expect(defaultDailyMinutes([], '2026-12-16')).toBe(240)
  })
})

describe('Planner catch up', () => {
  it('offers to catch up and moves missed tasks after a preview', async () => {
    const repo = new LocalRepository()
    const today = todayKey()
    const twoAgo = toDateKey(addDays(new Date(), -2))
    await repo.createTask({ title: 'Missed reading', scheduled_date: twoAgo, estimated_minutes: 30 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <PlannerPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Catch up' }))
    expect(await screen.findByText('1 change')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reschedule 1 task' }))
    expect(await screen.findByText(/Done: 1 task rescheduled/)).toBeInTheDocument()
    await waitFor(async () => {
      const [t] = await repo.listTasks()
      expect(t.scheduled_date! >= today).toBe(true)
    })
  })
})

describe('Planner catch up preview', () => {
  it('names the missed day, lets you leave a task out, and undoes the changes', async () => {
    const repo = new LocalRepository()
    const twoAgo = toDateKey(addDays(new Date(), -2))
    await repo.createTask({ title: 'Missed reading', scheduled_date: twoAgo, estimated_minutes: 30 })
    await repo.createTask({ title: 'Review: enzymes', task_type: 'practice_questions', scheduled_date: twoAgo, estimated_minutes: 30 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <PlannerPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/You missed .*: 2 unfinished tasks, 1h of work/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Catch up' }))
    expect(await screen.findByRole('list', { name: 'Missed days' })).toHaveTextContent('2 tasks, 1h left')
    expect(screen.getByText('Due review')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Include Missed reading' }))
    expect(await screen.findByText('Left as is (1)')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reschedule 1 task' }))
    expect(await screen.findByText(/Done: 1 task rescheduled/)).toBeInTheDocument()
    await waitFor(async () => {
      const tasks = await repo.listTasks()
      expect(tasks.find((t) => t.title === 'Missed reading')!.scheduled_date).toBe(twoAgo)
      expect(tasks.find((t) => t.title === 'Review: enzymes')!.scheduled_date! > twoAgo).toBe(true)
    })
    fireEvent.click(screen.getByRole('button', { name: 'Undo these changes' }))
    expect(await screen.findByText(/Undone/)).toBeInTheDocument()
    const tasks = await repo.listTasks()
    expect(tasks.every((t) => t.scheduled_date === twoAgo)).toBe(true)
  })
})

describe('month view', () => {
  it('lays out whole weeks, Monday first, and moves by month', async () => {
    const { monthGrid, shiftMonth } = await import('@/features/planner/month')
    const g = monthGrid('2026-12-15')
    expect(g[0]).toBe('2026-11-30')
    expect(g.at(-1)).toBe('2027-01-03')
    expect(g.length % 7).toBe(0)
    expect(shiftMonth('2027-01-31', 1)).toBe('2027-02-28')
    expect(shiftMonth('2026-12-15', -1)).toBe('2026-11-15')
  })

  it('shows a month and opens a day', async () => {
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Read 1A', scheduled_date: todayKey(), task_type: 'content_review' })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <PlannerPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('tab', { name: 'month' }))
    const cell = await screen.findByRole('button', { name: /: 0 of 1 done$/ })
    fireEvent.click(cell)
    expect(await screen.findByText('Read 1A')).toBeInTheDocument()
  })
})
