import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Milestone, StudyTask } from '@/data/types'
import { buildBriefing } from '@/features/coach/briefing'
import { CoachPage } from '@/features/coach/CoachPage'
import { addDays, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const TODAY = '2026-12-09'
const task = (o: Partial<StudyTask>): StudyTask => ({
  id: Math.random().toString(36), user_id: 'u', title: 'Read 1A', subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: TODAY, estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: '', updated_at: '', ...o,
})
const goal: Milestone = { id: 'g', user_id: 'u', title: 'Full-length 1', kind: 'full_length', due_date: '2026-12-23', target_score: null, notes: null, done_at: null, created_at: '', updated_at: '' }

describe('AI Study Coach briefing', () => {
  it('counts real tasks, cards and goals, and orders the steps', () => {
    const b = buildBriefing({
      today: TODAY,
      examDate: '2027-05-01',
      tasks: [task({ title: 'Read 1A' }), task({ title: 'Do 10 questions', status: 'done', estimated_minutes: 30 }), task({ scheduled_date: '2026-12-08' }), task({ scheduled_date: '2026-12-08', status: 'done' })],
      topics: [],
      milestones: [goal],
      dueCards: 12,
      findings: [{ id: 'unreviewed', weight: 'high', emoji: '📚', title: 'Weak areas you haven’t reviewed yet', evidence: '1A: missed 4 of 6', advice: '' }],
    })
    expect(b.daysToExam).toBe(143)
    expect(b.phase?.name).toBe('Content review')
    expect(b.today).toEqual({ count: 2, minutes: 90, done: 1 })
    expect(b.yesterday).toEqual({ planned: 2, done: 1 })
    expect(b.overdue).toBe(1)
    expect(b.nextGoal).toMatchObject({ title: 'Full-length 1', when: 'In 14 days' })
    expect(b.steps.map((s) => s.id)).toEqual(['catchup', 'today', 'cards', 'roadmap', 'finding-unreviewed', 'checkin'])
    expect(b.steps.find((s) => s.id === 'roadmap')?.title).toMatch(/^Next on your road map: 4E /)
  })

  it('asks for an exam date and a plan when there is none, and switches phase near the exam', () => {
    const empty = buildBriefing({ today: TODAY, examDate: null, tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] })
    expect(empty.daysToExam).toBeNull()
    expect(empty.phase).toBeNull()
    expect(empty.steps.map((s) => s.id)).toEqual(['exam', 'roadmap', 'plan', 'checkin'])
    // Once 4E is checked off, the road map moves on and says its groundwork is done.
    const next = buildBriefing({ today: TODAY, examDate: null, tasks: [], topics: [{ category_codes: ['4E'], learned_at: '2026-12-01' }], milestones: [], dueCards: 0, findings: [] })
    expect(next.steps.find((s) => s.id === 'roadmap')).toMatchObject({ title: expect.stringMatching(/road map: 5B /), why: 'Step 2 of 31. Its groundwork (4E) is checked off.' })
    expect(buildBriefing({ today: TODAY, examDate: '2027-01-20', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }).phase?.name).toBe('Practice phase')
    expect(buildBriefing({ today: TODAY, examDate: '2026-12-14', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }).phase?.name).toBe('Final week')
  })

  it('shows the briefing page with honest empty values', async () => {
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Read 4B', task_type: 'content_review', scheduled_date: todayKey(), estimated_minutes: 45 })
    await repo.createTask({ title: 'Old task', task_type: 'content_review', scheduled_date: toDateKey(addDays(new Date(), -3)) })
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
    expect(await screen.findByText('Today’s focus')).toBeInTheDocument()
    expect(screen.getByText('No exam date yet')).toBeInTheDocument()
    expect(screen.getByText('Catch up on 1 missed task')).toBeInTheDocument()
    expect(screen.getByText('Do today\'s 1 task')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open today/ })).toHaveAttribute('href', `/planner?day=${todayKey()}`)
  })
})

describe('Coach on the Dashboard', () => {
  it('shows today’s first steps at the top of the dashboard', async () => {
    const { DashboardPage } = await import('@/features/dashboard/DashboardPage')
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Read 4B', task_type: 'content_review', scheduled_date: todayKey(), estimated_minutes: 45 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <DashboardPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('Your coach today')).toBeInTheDocument()
    expect(await screen.findByText('Set your exam date')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Full briefing' })).toHaveAttribute('href', '/coach')
    expect(await screen.findByText(/No finished exams yet/)).toBeInTheDocument()
  })
})

describe('Coach and the study plan', () => {
  it('says which areas this week’s schedule covers', async () => {
    const { buildBriefing: build, weekPlanLine } = await import('@/features/coach/briefing')
    const { SCHEDULE_NOTE } = await import('@/features/planner/schedule')
    // 2026-12-09 is a Wednesday; the week runs Mon 7th to Sun 13th.
    const b = build({
      today: TODAY, examDate: null, topics: [], milestones: [], dueCards: 0, findings: [],
      tasks: [
        task({ title: 'Read 1A: Proteins', scheduled_date: '2026-12-07', status: 'done', notes: SCHEDULE_NOTE }),
        task({ title: '10 practice questions on 1A', scheduled_date: '2026-12-08', notes: SCHEDULE_NOTE }),
        task({ title: 'Read 4A: Motion', scheduled_date: '2026-12-12', notes: SCHEDULE_NOTE }),
        task({ title: 'Flashcards: due reviews and new cards', scheduled_date: '2026-12-10', notes: SCHEDULE_NOTE }),
        task({ title: 'Read 6A: Sensing', scheduled_date: '2026-12-14', notes: SCHEDULE_NOTE }),
        task({ title: 'Read 5A: my own', scheduled_date: '2026-12-10' }),
      ],
    })
    expect(b.weekPlan).toEqual({ codes: ['1A', '4A'], done: 1, total: 4 })
    expect(weekPlanLine(b.weekPlan!)).toMatch(/^1A .+ · 4A /)
    expect(build({ today: TODAY, examDate: null, tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }).weekPlan).toBeNull()
  })
})
