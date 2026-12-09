import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Reflection } from '@/data/types'
import { validateReflection } from '@/data/validation'
import { buildBriefing, clip } from '@/features/coach/briefing'
import { CoachPage } from '@/features/coach/CoachPage'
import { addDays, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const TODAY = '2026-12-09'
const reflection = (o: Partial<Reflection>): Reflection => ({
  id: Math.random().toString(36), user_id: 'u', day: '2026-12-08', mood: 3, learned: null, confused: null, to_review: null, focus: null, created_at: '', updated_at: '', ...o,
})
const brief = (reflections: Reflection[]) => buildBriefing({ today: TODAY, examDate: '2027-05-01', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [], reflections })

describe('Daily check-in in the briefing', () => {
  it('turns yesterday’s focus, confusion and review into steps, and asks for today’s check-in', () => {
    const b = brief([reflection({ focus: 'Finish chapter 5', confused: 'Why Vmax stays the same', to_review: 'Enzyme kinetics graphs' })])
    expect(b.lastCheckIn?.day).toBe('2026-12-08')
    expect(b.checkedInToday).toBe(false)
    expect(b.steps.map((s) => s.id)).toEqual(['focus', 'roadmap', 'confused', 'to-review', 'plan', 'checkin'])
    expect(b.steps[0]).toMatchObject({ title: 'Your focus: Finish chapter 5', why: 'You chose this in your check-in yesterday.' })
    const confused = b.steps.find((s) => s.id === 'confused')!
    expect(confused.title).toBe('Clear up: Why Vmax stays the same')
    expect(new URLSearchParams(confused.to.split('?')[1]).get('ask')).toBe('Explain this, it confused me: Why Vmax stays the same')
    expect(b.steps.find((s) => s.id === 'to-review')?.to).toMatch(/^\/tutor\?ask=Quiz%20me%20on/)
  })

  it('drops the check-in step once today’s is saved, and ignores check-ins older than 3 days', () => {
    expect(brief([reflection({ day: TODAY })]).steps.map((s) => s.id)).not.toContain('checkin')
    const old = brief([reflection({ day: '2026-12-05', focus: 'Old focus' })])
    expect(old.lastCheckIn).toBeNull()
    expect(old.steps.map((s) => s.id)).not.toContain('focus')
  })

  it('clips long answers for step titles', () => {
    expect(clip('a  b\n c')).toBe('a b c')
    expect(clip('x'.repeat(100), 10)).toBe('xxxxxxxxx…')
  })

  it('needs a mood or at least one answer, and limits lengths', () => {
    expect(validateReflection({ day: TODAY })).toMatch(/Pick how you felt/)
    expect(validateReflection({ day: TODAY, learned: '  ' })).toMatch(/Pick how you felt/)
    expect(validateReflection({ day: TODAY, mood: 6 })).toMatch(/five faces/)
    expect(validateReflection({ day: TODAY, focus: 'x'.repeat(2001) })).toMatch(/2000/)
    expect(validateReflection({ day: TODAY, mood: 5 })).toBeNull()
  })
})

describe('Check-in on the Coach page', () => {
  it('saves today’s check-in once per day and adds the review to tomorrow’s plan', async () => {
    const repo = new LocalRepository()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <CoachPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('Today’s check-in')).toBeInTheDocument()
    expect(screen.getByText('Do your 2-minute check-in')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save check-in' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: /Good/ }))
    expect(screen.getByRole('button', { name: /Good/ })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.change(screen.getByLabelText(/What did I learn today/), { target: { value: 'Glycolysis' } })
    fireEvent.change(screen.getByLabelText(/What should I review/), { target: { value: 'Enzyme kinetics graphs' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save check-in' }))
    await waitFor(async () => expect(await repo.listReflections()).toHaveLength(1))
    expect((await repo.listReflections())[0]).toMatchObject({ day: todayKey(), mood: 4, learned: 'Glycolysis', confused: null, to_review: 'Enzyme kinetics graphs' })
    await waitFor(() => expect(screen.queryByText('Do your 2-minute check-in')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /Add review to tomorrow’s plan/ }))
    expect(await screen.findByText(/Added to tomorrow’s plan/)).toBeInTheDocument()
    const tasks = await repo.listTasks()
    expect(tasks).toHaveLength(1)
    expect(tasks[0]).toMatchObject({ title: 'Review: Enzyme kinetics graphs', scheduled_date: toDateKey(addDays(parseDateKey(todayKey()), 1)), notes: 'From your daily check-in.' })

    // Saving again changes today's check-in rather than adding a second one.
    fireEvent.change(screen.getByLabelText(/What confused me/), { target: { value: 'Km' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(async () => expect((await repo.listReflections())[0].confused).toBe('Km'))
    expect(await repo.listReflections()).toHaveLength(1)
  })

  it('shows earlier check-ins in the two-week strip and lets you delete one after confirming', async () => {
    const repo = new LocalRepository()
    const yesterday = toDateKey(addDays(parseDateKey(todayKey()), -1))
    await repo.saveReflection({ day: yesterday, mood: 1, confused: 'Lens equations' })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <CoachPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('Clear up: Lens equations')).toBeInTheDocument()
    expect(screen.getByText('1 of 14 days with a mood. Only days you checked in are coloured.')).toBeInTheDocument()
    expect(screen.getAllByText(/Rough/).length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete this check-in' }))
    await waitFor(async () => expect(await repo.listReflections()).toHaveLength(0))
  })
})
