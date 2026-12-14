import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { WeeklyDebrief } from '@/features/coach/WeeklyDebrief'
import { adjustmentFor, improvedThing, nextWeekDay, recurringMistake, type DebriefInput } from '@/features/coach/weeklyDebrief'
import { formatPickWhy } from '@/features/practice/pickWhy'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

const W = '2026-12-07' // a Monday
const at = (day: string) => `${day}T15:00:00.000Z`
const ans = (day: string, ok: boolean, skill: number | null = 4, code = '1A', attempt_id: string | null = null) => ({ is_correct: ok, answered_at: at(day), category_codes: [code], skill, attempt_id })
const none: DebriefInput = { answered: [], mistakes: [], attempts: [] }

describe('weekly debrief', () => {
  it('finds what improved against the 4 weeks before, else the strongest group', () => {
    const before = [ans('2026-11-20', false), ans('2026-11-21', false), ans('2026-11-22', true), ans('2026-11-23', false), ans('2026-11-24', true)]
    const week = [ans('2026-12-08', true), ans('2026-12-08', true), ans('2026-12-09', false), ans('2026-12-10', true), ans('2026-12-11', true), ans('2026-12-12', false)]
    const imp = improvedThing({ ...none, answered: [...before, ...week] }, W)
    expect(imp?.text).toMatch(/^You got 4 of 6 (1A .* questions|data and graph questions \(Skill 4\)) right this week, up from 40% over the 4 weeks before\.$/)
    expect(improvedThing({ ...none, answered: week.slice(0, 5) }, W)?.text).toMatch(/You got 4 of 5 .* right this week\.$/)
    expect(improvedThing({ ...none, answered: week.slice(0, 2) }, W)).toBeNull()
  })

  it('picks the recurring mistake and turns it into a planner task', () => {
    const mistakes: DebriefInput['mistakes'] = [
      { mistake_type: 'graph_interpretation', description: 'Read the wrong axis', created_at: at('2026-12-08'), attempt_id: null },
      { mistake_type: 'graph_interpretation', description: 'Wrong axis again', created_at: at('2026-12-10'), attempt_id: null },
      { mistake_type: 'graph_interpretation', description: 'old', created_at: at('2026-11-10'), attempt_id: null },
    ]
    const r = recurringMistake({ ...none, mistakes }, W)!
    // Blank-page recall misses don't count as question mistakes.
    const recall: DebriefInput['mistakes'] = [1, 2, 3].map((i) => ({ mistake_type: 'knowledge_gap', description: `Blank-page recall (1A.${i}): couldn't recall “x”`, created_at: at('2026-12-09'), attempt_id: null }))
    expect(recurringMistake({ ...none, mistakes: recall }, W)).toBeNull()
    expect(recurringMistake({ ...none, mistakes: [...mistakes, ...recall] }, W)?.key).toBe('graph_interpretation')
    expect(r).toMatchObject({ kind: 'mistake-type', text: 'Both mistakes you logged this week were graph interpretation.', quotes: ['Read the wrong axis', 'Wrong axis again'] })
    const adj = adjustmentFor(r, W, null)!
    expect(adj.text).toBe('Add a 15-minute graph and experiment drill next week?')
    expect(adj.task).toMatchObject({ title: '15-min data drill (graphs and experiments)', scheduled_date: '2026-12-14', estimated_minutes: 15, task_type: 'practice_questions' })
    expect(adj.to).toBe('/data-drills')

    const area = recurringMistake({ ...none, answered: [ans('2026-12-08', false, null, '5E', 'a1'), ans('2026-12-09', false, null, '5E'), ans('2026-12-09', true, null, '5E')], attempts: [{ id: 'a1', my_reasoning: null, what_confused: 'Mixed up Keq and Q', is_correct: false, correct_answer: 'B', attempted_at: at('2026-12-08') }] }, W)!
    expect(area).toMatchObject({ kind: 'area', key: '5E', quotes: ['Mixed up Keq and Q'] })
    expect(area.text).toMatch(/^You missed 2 of 3 5E .* questions this week\.$/)
    expect(adjustmentFor(area, W, null)!.to).toBe('/practice?codes=5E')

    const why = formatPickWhy({ between: [1, 2], decided: 'C sounded right', line: '' })
    const ru = recurringMistake({ ...none, attempts: ['x', 'y'].map((id) => ({ id, my_reasoning: why, what_confused: null, is_correct: false, correct_answer: 'B', attempted_at: at('2026-12-09') })) }, W)!
    expect(ru.kind).toBe('runner-up')
    expect(recurringMistake(none, W)).toBeNull()
    expect(adjustmentFor(null, W, null)).toBeNull()
  })

  it('schedules on the first study day of next week', () => {
    // Sunday first: Mon off, Tue has time; the 15th is a day off.
    expect(nextWeekDay(W, { week: [0, 0, 60, 60, 60, 60, 0], daysOff: ['2026-12-15'] })).toBe('2026-12-16')
    expect(nextWeekDay(W, null)).toBe('2026-12-14')
  })
})

describe('Weekly debrief card', () => {
  beforeEach(() => localStorage.clear())
  it('adds the suggested drill to the planner with one tap', async () => {
    const repo = new LocalRepository()
    await repo.createMistake({ mistake_type: 'graph_interpretation', description: 'Chose the wrong axis' })
    await repo.createMistake({ mistake_type: 'graph_interpretation', description: 'Wrong axis on Figure 2' })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <WeeklyDebrief today={todayKey()} />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: 'This week' }))
    expect(await screen.findByText('Both mistakes you logged this week were graph interpretation.')).toBeInTheDocument()
    expect(screen.getByText('“Wrong axis on Figure 2”')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Add to planner/ }))
    await waitFor(async () => expect((await repo.listTasks()).map((t) => t.title)).toEqual(['15-min data drill (graphs and experiments)']))
    expect(await screen.findByText(/In your plan for/)).toBeInTheDocument()
  })
})
