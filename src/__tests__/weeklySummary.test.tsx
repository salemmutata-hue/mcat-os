import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Reflection, StudyTask } from '@/data/types'
import { WeeklySummary } from '@/features/coach/WeeklySummary'
import { weekStartOf, weekStats, weeklySummary, type WeekInput } from '@/features/coach/weekly'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const at = (day: string, hour = 10) => new Date(`${day}T${String(hour).padStart(2, '0')}:00:00`).toISOString()
const task = (o: Partial<StudyTask>): StudyTask => ({
  id: Math.random().toString(36), user_id: 'u', title: 'T', subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: '2026-12-08', estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: '', updated_at: '', ...o,
})
const refl = (day: string, mood: number | null, confused: string | null = null): Reflection => ({ id: day, user_id: 'u', day, mood, learned: null, confused, to_review: null, focus: null, created_at: '', updated_at: '' })

// Week of Mon 2026-12-07 .. Sun 2026-12-13; the week before starts 2026-11-30.
const input: WeekInput = {
  tasks: [
    task({ status: 'done', completed_at: at('2026-12-08') }), task({}), task({}), task({}), task({}), task({ status: 'skipped' }),
    task({ scheduled_date: '2026-12-01', status: 'done', completed_at: at('2026-12-01') }),
  ],
  sessions: [{ started_at: at('2026-12-07'), actual_minutes: 90 }, { started_at: at('2026-12-09'), actual_minutes: 30 }, { started_at: at('2026-12-02'), actual_minutes: 60 }],
  answered: [
    ...Array.from({ length: 20 }, (_, i) => ({ is_correct: i < 10, answered_at: at('2026-12-09') })),
    { is_correct: null, answered_at: null },
    ...Array.from({ length: 10 }, (_, i) => ({ is_correct: i < 8, answered_at: at('2026-12-03') })),
  ],
  reviews: [],
  topics: [{ category_codes: ['1A'], learned_at: at('2026-12-10') }, { category_codes: ['4A'], learned_at: at('2026-11-20') }],
  reflections: [refl('2026-12-07', 2, 'Lens equations'), refl('2026-12-08', 1), refl('2026-12-09', 4), refl('2026-12-01', 5)],
}

describe('weekly summary', () => {
  it('counts only real records in the Monday–Sunday week', () => {
    expect(weekStartOf('2026-12-09')).toBe('2026-12-07')
    const w = weekStats(input, '2026-12-07')
    expect(w).toMatchObject({ start: '2026-12-07', end: '2026-12-13', tasksPlanned: 5, tasksDone: 1, minutes: 120, answered: 20, correct: 10, cardsReviewed: 0, learnedAreas: ['1A'], checkIns: 3, moods: [2, 1, 4] })
    expect(w.studyDays).toBe(4) // 7th (log), 8th (task), 9th (log + answers), 10th (learned)
    expect(w.confused).toEqual([{ day: '2026-12-07', text: 'Lens equations' }])
  })

  it('compares with the week before and suggests next steps from the numbers', () => {
    const { happened, next } = weeklySummary(weekStats(input, '2026-12-07'), weekStats(input, '2026-11-30'))
    const text = Object.fromEntries(happened.map((l) => [l.id, l.text]))
    expect(text.days).toBe('You studied on 4 days of 7 (3 days the week before).')
    expect(text.tasks).toBe('1 of 5 planned tasks done (20%); 100% the week before.')
    expect(text.minutes).toBe('2 h in the Study Log (1 h the week before).')
    expect(text.answers).toBe('20 questions answered, 50% correct (80% on 10 the week before).')
    expect(text.learned).toBe('Checked off 1 AAMC area as learned: 1A.')
    expect(text.mood).toBe('3 check-ins; mood averaged 2.3 of 5.')
    expect(next.map((l) => l.id)).toEqual(['too-much', 'accuracy', 'cards', 'rest', 'confused'])
  })

  it('says so honestly when nothing was recorded', () => {
    const empty: WeekInput = { tasks: [], sessions: [], answered: [], reviews: [], topics: [], reflections: [] }
    const { happened, next } = weeklySummary(weekStats(empty, '2026-12-07'), weekStats(empty, '2026-11-30'))
    expect(happened.map((l) => l.text)).toEqual(['Nothing recorded for this week.'])
    expect(next).toEqual([])
  })

  it('shows this week and last week on the Coach page', async () => {
    const repo = new LocalRepository()
    await repo.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 45 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <WeeklySummary today={todayKey()} />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('45 min in the Study Log.')).toBeInTheDocument()
    expect(screen.getByText('You studied on 1 day of 7.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Last week' }))
    expect(await screen.findByText('Nothing recorded for this week.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Last week' })).toHaveAttribute('aria-pressed', 'true')
  })
})
