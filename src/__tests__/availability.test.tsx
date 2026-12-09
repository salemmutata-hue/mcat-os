import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { ResourceSection, StudyTask } from '@/data/types'
import { planCatchUp } from '@/features/planner/catchup'
import { ReviewSchedulePage } from '@/features/planner/ReviewSchedulePage'
import { buildSchedule, minutesOn, type BookResource, type ScheduleOptions } from '@/features/planner/schedule'
import { cleanAvailability, evenWeek, loadAvailability, restDaysOf, saveAvailability, weeklyMinutes } from '@/lib/availability'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const sec = (o: Partial<ResourceSection>): ResourceSection => ({
  id: 'x', resource_id: 'k', user_id: 'u', start_page: 1, end_page: 20, heading: null, category_codes: ['1A'], tagged_by: 'ai', model: null, created_at: '', ...o,
})
const book: BookResource = { id: 'k', title: 'Kaplan Biochemistry', kind: 'textbook', folder_path: null, subject: null }

// 2026-12-14 is a Monday.
const base: ScheduleOptions = { start: '2026-12-14', days: 7, restDays: [0], minutesPerDay: 120, pagesPerHour: 20, codes: ['1A'], order: 'mixed', publisher: 'any', cars: false, flashcards: false }

describe('weekly availability', () => {
  it('keeps only sane saved values and round-trips through storage', () => {
    expect(cleanAvailability(null)).toBeNull()
    expect(cleanAvailability({ week: [1, 2] })).toBeNull()
    expect(cleanAvailability({ week: [0, -5, 90.4, 'x', 2000, 60, 60], daysOff: ['2026-12-25', 'soon', '2026-12-24', '2026-12-25'] })).toEqual({
      week: [0, 0, 90, 0, 960, 60, 60],
      daysOff: ['2026-12-24', '2026-12-25'],
    })
    saveAvailability({ week: [0, 60, 60, 60, 60, 60, 240], daysOff: ['2026-12-25'] })
    expect(loadAvailability()).toEqual({ week: [0, 60, 60, 60, 60, 60, 240], daysOff: ['2026-12-25'] })
    expect(restDaysOf([0, 60, 0, 60, 60, 60, 60])).toEqual([0, 2])
    expect(evenWeek(120, [0, 6])).toEqual([0, 120, 120, 120, 120, 120, 0])
    expect(weeklyMinutes([0, 60, 60, 60, 60, 60, 240])).toBe(540)
  })

  it('plans each day with its own hours and skips days off', () => {
    const week = [0, 60, 60, 60, 60, 60, 240] // weekday evenings, long Saturday
    expect(minutesOn({ ...base, weekMinutes: week }, '2026-12-19')).toBe(240)
    expect(minutesOn({ ...base, weekMinutes: week, daysOff: ['2026-12-15'] }, '2026-12-15')).toBe(0)
    expect(minutesOn(base, '2026-12-20')).toBe(0) // Sunday rest day

    // 100 pages = 300 min of reading, then 25 min of practice.
    const s = buildSchedule({ ...base, weekMinutes: week, daysOff: ['2026-12-15'] }, [sec({ end_page: 100 })], [book], [])
    const byDay = new Map<string, number>()
    for (const t of s.tasks) byDay.set(t.task.scheduled_date, (byDay.get(t.task.scheduled_date) ?? 0) + (t.task.estimated_minutes ?? 0))
    expect(s.usedDays).toEqual(['2026-12-14', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19'])
    expect(byDay.get('2026-12-14')).toBe(60)
    expect(byDay.get('2026-12-15')).toBeUndefined()
    expect(byDay.get('2026-12-19')).toBe(85) // the last 60 min of reading + 25 min practice
    expect(s.tasks.find((t) => t.task.scheduled_date === '2026-12-14')!.task.resource_note).toBe('Kaplan Biochemistry pp. 1–20')
  })

  it('leaves days free when the daily blocks fill them, and waits for a longer day for practice', () => {
    const week = [0, 60, 60, 60, 60, 60, 240]
    const s = buildSchedule({ ...base, weekMinutes: week, cars: true, flashcards: true }, [sec({ end_page: 3 })], [book], [])
    // Weekdays leave 10 min after 50 min of cards and CARS, so only Saturday is used.
    expect(s.shortDays).toBe(5)
    expect(s.usedDays).toEqual(['2026-12-19'])

    // A 25-min practice set doesn't fit a 20-min day, so it moves to the next longer one.
    const t = buildSchedule({ ...base, weekMinutes: [0, 30, 20, 120, 120, 120, 0] }, [sec({ end_page: 3 })], [book], [])
    expect(t.tasks.map((x) => [x.task.title.split(':')[0], x.task.scheduled_date])).toEqual([
      ['Read 1A', '2026-12-14'],
      ['10 practice questions on 1A', '2026-12-16'],
    ])
  })

  it('lets Catch up skip days off', () => {
    const task = (o: Partial<StudyTask>): StudyTask => ({
      id: 'a', user_id: 'u', title: 'Read 1A', subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
      scheduled_date: '2026-12-14', estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: '2026-12-01T00:00:00Z', updated_at: '', ...o,
    })
    const p = planCatchUp([task({})], { today: '2026-12-16', restDays: [0], daysOff: ['2026-12-16', '2026-12-17'], mode: 'fit', minutesPerDay: 120, skipRepeating: true })
    expect(p.moves.map((m) => m.to)).toEqual(['2026-12-18'])
  })
})

describe('Content review schedule availability', () => {
  it('switches to hours by day, remembers them, and adds a day off', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.com/k' })
    await repo.saveSections(r.id, [{ start_page: 3, end_page: 12, heading: 'Amino acids', category_codes: ['1A'] }])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/planner/review-schedule']}>
              <Routes>
                <Route path="/planner/review-schedule" element={<ReviewSchedulePage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('checkbox', { name: /Different hours on different days/ }))
    expect(screen.queryByLabelText('Study a day')).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Sat study time'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Mon study time'), { target: { value: '90' } })
    expect(loadAvailability()!.week).toEqual([0, 90, 240, 240, 240, 240, 0])
    expect(screen.getByText('· 17h 30m a week')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Add a day off'), { target: { value: '2099-01-02' } })
    fireEvent.click(screen.getByRole('button', { name: /Add$/ }))
    expect(screen.getByRole('button', { name: /^Remove / })).toBeInTheDocument()
    expect(loadAvailability()!.daysOff).toEqual(['2099-01-02'])
  })
})
