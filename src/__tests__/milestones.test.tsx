import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { compareMilestones, LocalRepository } from '@/data/localRepository'
import type { Milestone } from '@/data/types'
import { validateMilestone } from '@/data/validation'
import { countdown, daysTo, missed, suggestFromExam, upcoming } from '@/features/planner/milestones'
import { PlannerPage } from '@/features/planner/PlannerPage'
import { addDays, toDateKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const goal = (o: Partial<Milestone>): Milestone => ({
  id: 'm', user_id: 'u', title: 'Goal', kind: 'other', due_date: '2026-12-20', target_score: null, notes: null, done_at: null, created_at: '2026-12-01T00:00:00Z', updated_at: '', ...o,
})

describe('milestones', () => {
  it('counts down in plain words', () => {
    expect(daysTo('2026-12-20', '2026-12-09')).toBe(11)
    expect(countdown('2026-12-09', '2026-12-09')).toBe('Today')
    expect(countdown('2026-12-10', '2026-12-09')).toBe('Tomorrow')
    expect(countdown('2026-12-08', '2026-12-09')).toBe('Yesterday')
    expect(countdown('2026-12-06', '2026-12-09')).toBe('3 days ago')
    expect(countdown('2026-12-20', '2026-12-09')).toBe('In 11 days')
    expect(countdown('2026-12-30', '2026-12-09')).toBe('In 3 weeks')
    // Across the daylight-saving change in March.
    expect(daysTo('2027-03-20', '2027-03-01')).toBe(19)
  })

  it('sorts, splits and validates goals', () => {
    const a = goal({ id: 'a', due_date: '2026-12-30' })
    const b = goal({ id: 'b', due_date: '2026-12-15' })
    const c = goal({ id: 'c', due_date: '2026-12-01' })
    const d = goal({ id: 'd', due_date: '2026-12-31', done_at: '2026-12-31T00:00:00Z' })
    expect([a, d, b, c].sort(compareMilestones).map((m) => m.id)).toEqual(['c', 'b', 'a', 'd'])
    expect(upcoming([a, b, c, d], '2026-12-09').map((m) => m.id)).toEqual(['b', 'a'])
    expect(missed([a, b, c, d], '2026-12-09').map((m) => m.id)).toEqual(['c'])
    expect(validateMilestone({ title: ' ', kind: 'other', due_date: '2026-12-01' })).toBe('Give the goal a name.')
    expect(validateMilestone({ title: 'FL', kind: 'score', due_date: '2026-12-01', target_score: 530 })).toMatch(/between 472 and 528/)
    expect(validateMilestone({ title: 'FL', kind: 'full_length', due_date: '' })).toBe('Pick a date.')
  })

  it('suggests dates counted back from the exam, only ones still ahead', () => {
    const s = suggestFromExam('2027-04-24', '2027-02-01')
    expect(s.map((x) => [x.title, x.due_date])).toEqual([
      ['Finish content review', '2027-02-13'],
      ['Full-length 1', '2027-02-20'],
      ['Full-length 2', '2027-03-06'],
      ['Full-length 3', '2027-03-20'],
      ['Full-length 4', '2027-04-03'],
      ['Full-length 5', '2027-04-17'],
    ])
    expect(suggestFromExam('2027-04-24', '2027-04-10').map((x) => x.title)).toEqual(['Full-length 5'])
  })

  it('stores goals locally, keeps a score only for score goals, and deletes', async () => {
    const repo = new LocalRepository()
    const m = await repo.createMilestone({ title: ' FL 1 ', kind: 'full_length', due_date: '2026-12-20', target_score: 510 })
    expect(m.title).toBe('FL 1')
    expect(m.target_score).toBeNull()
    const s = await repo.updateMilestone(m.id, { kind: 'score', target_score: 512 })
    expect(s.target_score).toBe(512)
    await expect(repo.updateMilestone(m.id, { target_score: 999 })).rejects.toThrow(/between/)
    expect((await repo.exportAll()).milestones).toHaveLength(1)
    await repo.deleteMilestone(m.id)
    expect(await repo.listMilestones()).toEqual([])
  })
})

describe('Goals on the Study Planner', () => {
  it('adds a goal, shows its countdown, adds a suggestion and marks a goal reached', async () => {
    const repo = new LocalRepository()
    await repo.updateProfile({ exam_date: toDateKey(addDays(new Date(), 120)) })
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
    expect(await screen.findByText(/No goals yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Add a goal/ }))
    fireEvent.change(screen.getByLabelText('Goal'), { target: { value: 'Score goal on FL2' } })
    fireEvent.change(screen.getByLabelText('Kind'), { target: { value: 'score' } })
    fireEvent.change(screen.getByLabelText('Date'), { target: { value: toDateKey(addDays(new Date(), 10)) } })
    fireEvent.change(screen.getByLabelText('Target score'), { target: { value: '600' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }))
    expect(await screen.findByText(/Target score must be between/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Target score'), { target: { value: '510' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add goal' }))
    expect(await screen.findByText('In 10 days')).toBeInTheDocument()
    expect(screen.getByText(/aim 510/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Full-length 1 ·/ }))
    await waitFor(async () => expect((await repo.listMilestones()).map((m) => m.title)).toContain('Full-length 1'))
    await waitFor(() => expect(screen.queryByRole('button', { name: /Full-length 1 ·/ })).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('checkbox', { name: 'Mark Score goal on FL2 reached' }))
    await waitFor(async () => expect((await repo.listMilestones()).find((m) => m.title === 'Score goal on FL2')?.done_at).toBeTruthy())
    fireEvent.click(await screen.findByRole('button', { name: /Show 1 reached/ }))
    const row = screen.getByRole('checkbox', { name: 'Mark Score goal on FL2 not reached' }).closest('li')!
    expect(within(row).queryByText('In 10 days')).not.toBeInTheDocument()
  })
})
