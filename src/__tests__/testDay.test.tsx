import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { buildBriefing } from '@/features/coach/briefing'
import { REHEARSAL_NOTE, TestDayCard } from '@/features/coach/TestDayCard'
import { cleanTestDay, EXAM_MINUTES, loadTestDay, rehearsalDays, rhythm } from '@/features/coach/testDay'
import { addDays, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('test-day rhythm', () => {
  it('works out wake-up, bedtime and finish from the start time', () => {
    expect(EXAM_MINUTES).toBe(425)
    expect(rhythm({ start: '08:00', wakeBefore: 120, sleepHours: 8, weeks: 4 })).toEqual({ wake: '06:00', bed: '22:00', start: '08:00', finish: '15:05' })
    expect(rhythm({ start: '07:30', wakeBefore: 90, sleepHours: 7.5, weeks: 4 })).toMatchObject({ wake: '06:00', bed: '22:30' })
    expect(cleanTestDay({ start: '25:00' })).toBeNull()
    expect(cleanTestDay({ start: '08:00', wakeBefore: 5, sleepHours: 20, weeks: 'x' })).toEqual({ start: '08:00', wakeBefore: 30, sleepHours: 11, weeks: 4 })
  })

  it('plans rehearsals on a weekday and leaves the last week free', () => {
    // 2027-03-01 is a Monday; exam Saturday 2027-04-03, so the last rehearsal day is 2027-03-27.
    expect(rehearsalDays('2027-03-01', '2027-04-03', 6, 1)).toEqual(['2027-03-06', '2027-03-13', '2027-03-20', '2027-03-27'])
    expect(rehearsalDays('2027-03-01', '2027-04-03', 6, 2)).toEqual(['2027-03-06', '2027-03-20'])
    expect(rehearsalDays('2027-03-30', '2027-04-03', 6, 1)).toEqual([])
  })

  it('adds coach steps near the exam', () => {
    const base = { today: '2027-03-01', examDate: '2027-04-03', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }
    expect(buildBriefing(base).steps.some((s) => s.id === 'rhythm')).toBe(false)
    expect(buildBriefing({ ...base, testDay: null }).steps.find((s) => s.id === 'rhythm')?.title).toBe('Set your test-day times')
    expect(buildBriefing({ ...base, examDate: '2027-06-01', testDay: null }).steps.some((s) => s.id === 'rhythm')).toBe(false)
    const t = { start: '08:00', wakeBefore: 120, sleepHours: 8, weeks: 6 }
    expect(buildBriefing({ ...base, testDay: t }).steps.find((s) => s.id === 'rhythm')?.title).toMatch(/^Keep test-day hours: up by 6:00/)
    expect(buildBriefing({ ...base, testDay: { ...t, weeks: 2 } }).steps.some((s) => s.id === 'rhythm')).toBe(false)
  })

  it('saves the times and adds rehearsals once', async () => {
    const repo = new LocalRepository()
    await repo.updateProfile({ exam_date: toDateKey(addDays(new Date(), 30)) })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter><TestDayCard today={todayKey()} /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.change(screen.getByLabelText('Exam starts'), { target: { value: '07:30' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save my times' }))
    expect(loadTestDay()).toMatchObject({ start: '07:30', wakeBefore: 120 })
    const button = await screen.findByRole('button', { name: /^Add \d rehearsals? to my plan$/ })
    const n = Number(button.textContent!.match(/\d/)![0])
    expect(n).toBeGreaterThanOrEqual(3)
    fireEvent.click(button)
    await waitFor(() => expect(document.body.textContent).toContain(`Added ${n} rehearsals`), { timeout: 3000 })
    const tasks = await repo.listTasks()
    expect(tasks).toHaveLength(n)
    expect(tasks[0]).toMatchObject({ task_type: 'practice_exam', estimated_minutes: 425 })
    expect(tasks[0].notes).toContain(REHEARSAL_NOTE)
    fireEvent.click(button)
    expect(await screen.findByText('They were already in your plan.')).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listTasks()).toHaveLength(n))
  })
})
