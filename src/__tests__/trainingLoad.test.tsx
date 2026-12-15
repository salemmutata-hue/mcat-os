import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { addRecovery, loadDays, loadStatus, readiness, weeklyAccuracy, type LoadInput } from '@/features/load/load'
import { TrainingLoadPage } from '@/features/load/TrainingLoadPage'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const TODAY = '2026-12-15'
const ago = (n: number) => toDateKey(addDays(parseDateKey(TODAY), -n))
const at = (day: string) => { const d = parseDateKey(day); d.setHours(12); return d.toISOString() }
const sess = (n: number, min: number, kind = 'reading') => ({ started_at: at(ago(n)), actual_minutes: min, activity_type: kind as never })
const input = (o: Partial<LoadInput>): LoadInput => ({ today: TODAY, sessions: [], reviews: [], attempts: [], ...o })

describe('training load', () => {
  it('adds session minutes, card time and question time without double counting', () => {
    const days = loadDays(input({
      sessions: [sess(0, 30), sess(1, 20, 'practice_questions')],
      reviews: [{ review: at(ago(0)), duration_ms: 60_000 }],
      attempts: [{ attempted_at: at(ago(0)), time_seconds: 120, is_correct: true }, { attempted_at: at(ago(1)), time_seconds: 600, is_correct: false }],
    }))
    expect(days).toHaveLength(28)
    expect(days[27]).toEqual({ day: TODAY, minutes: 33, questions: 1 })
    expect(days[26].minutes).toBe(20)
  })

  it('waits for a baseline, then compares this week with the usual week', () => {
    expect(loadStatus(loadDays(input({ sessions: [sess(3, 60)] }))).zone).toBe('baseline')
    const steady = Array.from({ length: 28 }, (_, i) => sess(i, 60))
    const s = loadStatus(loadDays(input({ sessions: steady })))
    expect(s.ratio).toBe(1)
    expect(s.zone).toBe('productive')
    const spike = [...steady, ...Array.from({ length: 7 }, (_, i) => sess(i, 120))]
    expect(loadStatus(loadDays(input({ sessions: spike }))).zone).toBe('overreaching')
  })

  it('lets the weakest part decide readiness, falling back to check-in mood', () => {
    const s = loadStatus(loadDays(input({ sessions: Array.from({ length: 28 }, (_, i) => sess(i, 60)) })))
    expect(readiness(TODAY, [], [], { ...s, zone: 'baseline' }).verdict).toBe('unknown')
    expect(readiness(TODAY, [{ day: TODAY, sleep: 8, energy: 5 }], [], s).verdict).toBe('go')
    expect(readiness(TODAY, [{ day: TODAY, sleep: 5, energy: 5 }], [], s).verdict).toBe('light')
    const r = readiness(TODAY, [{ day: TODAY, sleep: 7.5, energy: null }], [{ day: ago(1), mood: 3 }], s)
    expect(r.energy.from).toBe('check-in')
    expect(r.verdict).toBe('normal')
  })

  it('keeps one recovery entry per day and groups accuracy by week', () => {
    const log = addRecovery(addRecovery([], { day: TODAY, sleep: 6, energy: 2 }), { day: TODAY, sleep: 8, energy: 4 })
    expect(log).toEqual([{ day: TODAY, sleep: 8, energy: 4 }])
    const w = weeklyAccuracy([{ attempted_at: at(TODAY), time_seconds: null, is_correct: true }, { attempted_at: at(TODAY), time_seconds: null, is_correct: false }], TODAY)
    expect(w).toHaveLength(8)
    expect(w[7].p.n).toBe(2)
  })
})

describe('Training Load page', () => {
  it('saves sleep and energy and gives a readiness call', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={new LocalRepository()}>
            <MemoryRouter>
              <TrainingLoadPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('Not enough to go on')).toBeInTheDocument()
    expect(screen.getByText(/Building your baseline/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/Sleep last night/), { target: { value: '8' } })
    fireEvent.click(screen.getByRole('radio', { name: 'Energy 5 of 5' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(screen.getByText('Ready to push')).toBeInTheDocument())
  })
})
