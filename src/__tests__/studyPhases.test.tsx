import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { StudyTask } from '@/data/types'
import { importance, planCatchUp, type CatchUpOptions } from '@/features/planner/catchup'
import { cleanPhasePlan, currentPhase, phaseBlocks, phaseTimeline, PHASES, PHASE_NOTE, suggestDays, type PhasePlan } from '@/features/planner/phases'
import { StudyPhasesPage } from '@/features/planner/StudyPhasesPage'
import { addDays, toDateKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const task = (o: Partial<StudyTask>): StudyTask => ({
  id: `t${n}`, user_id: 'u', title: `Task ${n++}`, subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: null, estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, updated_at: '', ...o,
})
const avail = { week: [0, 240, 240, 240, 240, 240, 480], daysOff: [] as string[] }

describe('study phases', () => {
  it('splits the days to the exam into six phases that end the day before', () => {
    const days = suggestDays('2026-12-15', '2027-05-15') // 151 days
    expect(days).toHaveLength(6)
    expect(days.reduce((a, b) => a + b, 0)).toBe(151)
    expect(days[0]).toBe(7)
    expect(days[5]).toBe(7)
    expect(days[1]).toBeGreaterThan(days[2]) // content review is the longest
    expect(suggestDays('2026-12-15', '2026-12-18')).toEqual([0, 0, 0, 0, 0, 3]) // too close: final review only
  })

  it('works out dates, study days and capacity from your week', () => {
    const plan: PhasePlan = { v: 1, start: '2026-12-14', days: [7, 14, 0, 0, 0, 7], capacity: 0.5, maxDaily: 180 }
    const t = phaseTimeline(plan, avail, '2027-01-11')
    expect(t.spans[0]).toMatchObject({ from: '2026-12-14', to: '2026-12-20', studyDays: 6 })
    // Mon–Fri 4h × 50% = 2h, Saturday 8h × 50% = 4h capped at 3h, Sunday rest.
    expect(t.spans[0].minutes).toBe(5 * 120 + 180)
    expect(t.spans[1].from).toBe('2026-12-21')
    expect(t.slack).toBe(0)
    expect(currentPhase(t, '2026-12-22')!.phase.id).toBe('content')
    expect(currentPhase(t, '2027-01-11')).toBeNull()
    expect(cleanPhasePlan({ start: 'x' })).toBeNull()
    expect(cleanPhasePlan({ ...plan, capacity: 9 })!.capacity).toBe(0.8)
  })

  it('proposes blocks only in the time existing tasks leave free', () => {
    const plan: PhasePlan = { v: 1, start: '2026-12-14', days: [0, 28, 0, 0, 0, 0], capacity: 1, maxDaily: 480 }
    const busy = [task({ scheduled_date: '2026-12-15', estimated_minutes: 240 }), task({ scheduled_date: '2026-12-16', estimated_minutes: 120 })]
    const blocks = phaseBlocks(plan, avail, busy, '2026-12-15', '2026-12-16')
    expect(blocks.every((b) => b.date === '2026-12-16')).toBe(true) // Tuesday is full
    expect(blocks.reduce((a, b) => a + (b.task.estimated_minutes ?? 0), 0)).toBeLessThanOrEqual(120)
    expect(blocks[0].task.notes).toBe(PHASE_NOTE)
    // 10% of 2 h is under 15 minutes, so the CARS sliver is dropped.
    expect(blocks.map((b) => b.task.task_type)).toEqual(PHASES[1].mix.map((m) => m.type).filter((t) => t !== 'cars_passages'))
  })
})

// 2026-12-16 is a Wednesday.
const opts: CatchUpOptions = { today: '2026-12-16', restDays: [0], mode: 'priority', minutesPerDay: 120, skipRepeating: true, horizonDays: 7 }

describe('emergency catch up', () => {
  it('ranks due reviews and exams above ordinary work', () => {
    expect(importance(task({ task_type: 'exam_review' })).reason).toBe('review')
    expect(importance(task({ title: 'Redo: missed · Dec 10', task_type: 'practice_questions' })).reason).toBe('review')
    expect(importance(task({ task_type: 'practice_exam' })).reason).toBe('exam')
    expect(importance(task({ priority: 'high' })).reason).toBe('high')
    expect(importance(task({ priority: 'low' })).score).toBe(0)
  })

  it('places important work first and skips low-priority work that finds no room in time', () => {
    const tasks = [
      task({ id: 'read', title: 'Read 1A', scheduled_date: '2026-12-14', priority: 'low' }),
      task({ id: 'fl', title: 'FL 1', task_type: 'practice_exam', scheduled_date: '2026-12-15', estimated_minutes: 120 }),
      task({ id: 'rev', title: 'Review FL', task_type: 'exam_review', scheduled_date: '2026-12-15', estimated_minutes: 120 }),
      // The next 7 days are already full.
      ...['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22'].map((d) => task({ scheduled_date: d, estimated_minutes: 120 })),
    ]
    const p = planCatchUp(tasks, opts)
    const by = Object.fromEntries(p.moves.map((m) => [m.task.id, m]))
    expect(by.fl).toMatchObject({ to: '2026-12-23', reason: 'exam', late: true }) // kept past the horizon
    expect(by.rev).toMatchObject({ to: '2026-12-24', reason: 'review', late: true }) // the review follows its exam
    expect(by.read).toMatchObject({ to: null, reason: 'no-room' })
    expect(p.days.map((d) => d.date)).toEqual(['2026-12-23', '2026-12-24'])
  })

  it('uses your weekly hours and never lands on or after the exam', () => {
    const tasks = [task({ id: 'a', title: 'Review: enzymes', task_type: 'other', scheduled_date: '2026-12-15', estimated_minutes: 60 })]
    const week = [0, 0, 0, 0, 120, 0, 0] // Thursdays only
    expect(planCatchUp(tasks, { ...opts, week }).moves[0].to).toBe('2026-12-17')
    expect(planCatchUp(tasks, { ...opts, week, examDate: '2026-12-17' }).moves[0]).toMatchObject({ to: null, reason: 'after-exam' })
  })

  it('waits for a day long enough for a full-length', () => {
    const fl = [task({ id: 'fl', task_type: 'practice_exam', scheduled_date: '2026-12-15', estimated_minutes: 450 })]
    expect(planCatchUp(fl, { ...opts, week: avail.week }).moves[0].to).toBe('2026-12-19') // Saturday has 8 h
  })
})

describe('Study phases page', () => {
  it('shows six phases, fits them to the exam and saves them', async () => {
    const repo = new LocalRepository()
    const exam = toDateKey(addDays(new Date(), 120))
    await repo.updateProfile({ exam_date: exam })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <StudyPhasesPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('1. Diagnostic and baseline')).toBeInTheDocument()
    expect(screen.getByText('6. Final review and readiness')).toBeInTheDocument()
    expect(screen.getByText(/Today you are in/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'One week more of Content review' }))
    expect(await screen.findByText(/run 7 days past your exam/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Fit to my exam date/ }))
    expect(screen.queryByText(/past your exam/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Save my phases/ }))
    await waitFor(async () => expect(cleanPhasePlan((await repo.getProfile()).preferences?.phases)).not.toBeNull())
  })
})

describe('phase blocks with exams', () => {
  it('puts the full-length once a week on the roomiest day, not in daily slices', () => {
    const plan: PhasePlan = { v: 1, start: '2026-12-14', days: [0, 0, 0, 0, 28, 0], capacity: 1, maxDaily: 480 }
    const blocks = phaseBlocks(plan, avail, [], '2026-12-14', '2026-12-20')
    const exams = blocks.filter((b) => b.task.task_type === 'practice_exam')
    expect(exams).toHaveLength(1)
    expect(exams[0]).toMatchObject({ date: '2026-12-19' }) // Saturday has 8 h
    expect(exams[0].task.estimated_minutes).toBe(450)
  })
})
