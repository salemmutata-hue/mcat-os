import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { StudyTask } from '@/data/types'
import { AAMC_NOTE } from '@/features/aamc/materials'
import { CoachPage } from '@/features/coach/CoachPage'
import { ALWAYS, hiddenNow, isHidden, resetHiddenCache } from '@/features/coach/hidden'
import { PLAN_SOURCES, openTasksFrom } from '@/features/planner/planSources'
import { SCHEDULE_NOTE } from '@/features/planner/schedule'
import { ClearPlanCard } from '@/features/settings/ClearPlanCard'
import { addDays, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => {
  localStorage.clear()
  resetHiddenCache()
})

function wrap(repo: LocalRepository, ui: React.ReactNode) {
  return render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter>{ui}</MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
}

describe('hidden coach steps', () => {
  it('hides for a day or for good', () => {
    const h = { a: ALWAYS, b: '2026-12-14', c: '2026-12-13' }
    expect(isHidden(h, 'a', '2026-12-14')).toBe(true)
    expect(isHidden(h, 'b', '2026-12-14')).toBe(true)
    expect(isHidden(h, 'b', '2026-12-15')).toBe(false)
    expect(hiddenNow(h, '2026-12-14')).toEqual(['a', 'b'])
  })

  it('hides a step on the coach page and shows it again', async () => {
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Old task', task_type: 'content_review', scheduled_date: toDateKey(addDays(new Date(), -3)) })
    wrap(repo, <CoachPage />)
    const user = userEvent.setup()
    expect(await screen.findByText('Catch up on 1 missed task')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hide “Catch up on 1 missed task”' }))
    await user.click(screen.getByRole('button', { name: 'Stop showing' }))
    await waitFor(() => expect(screen.queryByText('Catch up on 1 missed task')).not.toBeInTheDocument())
    expect(JSON.parse(localStorage.getItem('mcat-os:coach-hidden')!)).toEqual({ catchup: ALWAYS })
    expect(screen.getByText(/1 step hidden/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'See them' }))
    await user.click(screen.getByRole('button', { name: 'Show again' }))
    expect(await screen.findByText('Catch up on 1 missed task')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hide “Set your exam date”' }))
    await user.click(screen.getByRole('button', { name: 'Hide today' }))
    await waitFor(() => expect(screen.queryByText('Set your exam date')).not.toBeInTheDocument())
    expect(JSON.parse(localStorage.getItem('mcat-os:coach-hidden')!)).toEqual({ exam: todayKey() })
  })
})

describe('clear a plan', () => {
  const t = (o: Partial<StudyTask>) => ({ notes: null, status: 'todo', ...o }) as StudyTask
  it('recognises each plan by its note', () => {
    const byId = Object.fromEntries(PLAN_SOURCES.map((s) => [s.id, s]))
    expect(byId['review-schedule'].match(t({ notes: SCHEDULE_NOTE }))).toBe(true)
    expect(byId.aamc.match(t({ notes: AAMC_NOTE }))).toBe(true)
    expect(byId['content-map'].match(t({ notes: 'AAMC 1A.2 · Amino acids' }))).toBe(true)
    expect(byId['content-map'].match(t({ notes: 'My own note\nAAMC 1A.2 · Amino acids' }))).toBe(false)
    expect(byId.debrief.match(t({ notes: 'From your weekly debrief (week of 2026-12-07): more CARS' }))).toBe(true)
    expect(openTasksFrom([t({ notes: AAMC_NOTE }), t({ notes: AAMC_NOTE, status: 'done' }), t({ notes: 'mine' })], byId.aamc)).toHaveLength(1)
  })

  it('removes only the open tasks of the chosen plan', async () => {
    const repo = new LocalRepository()
    const day = todayKey()
    await repo.createTask({ title: 'AAMC FL 1', task_type: 'practice_exam', scheduled_date: day, notes: AAMC_NOTE })
    await repo.createTask({ title: 'AAMC FL 2', task_type: 'practice_exam', scheduled_date: day, notes: AAMC_NOTE })
    const done = await repo.createTask({ title: 'AAMC Q pack', task_type: 'practice_questions', scheduled_date: day, notes: AAMC_NOTE })
    await repo.updateTask(done.id, { status: 'done' })
    await repo.createTask({ title: 'Read 1A', task_type: 'content_review', scheduled_date: day, notes: SCHEDULE_NOTE })
    await repo.createTask({ title: 'My own task', task_type: 'other', scheduled_date: day })
    wrap(repo, <ClearPlanCard />)
    const user = userEvent.setup()
    expect(await screen.findByText(/2 open · 1 done/)).toBeInTheDocument()
    const buttons = screen.getAllByRole('button', { name: 'Remove open tasks' })
    await user.click(buttons[1])
    await user.click(screen.getByRole('button', { name: 'Yes, remove 2' }))
    expect(await screen.findByText(/Removed 2 open tasks from “AAMC materials schedule”. 1 done task kept./)).toBeInTheDocument()
    expect((await repo.listTasks()).map((x) => x.title).sort()).toEqual(['AAMC Q pack', 'My own task', 'Read 1A'])
  })
})
