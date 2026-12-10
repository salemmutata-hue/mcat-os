import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { RoutineCard } from '@/features/coach/RoutineCard'
import { cleanRoutine, hoursSlept, routineChecks, routineSummary } from '@/features/coach/routine'
import { DEFAULT_TEST_DAY } from '@/features/coach/testDay'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('sleep and test-day routine', () => {
  it('works out hours slept across midnight and checks against the test-day clock', () => {
    expect(hoursSlept({ bed: '22:30', wake: '06:00' })).toBe(7.5)
    expect(hoursSlept({ bed: '00:30', wake: '06:00' })).toBe(5.5)
    // Default rhythm: start 8:00, up 120 min before → 6:00, 8 h sleep.
    const r = cleanRoutine({ nights: { '2026-12-10': { bed: '22:00', wake: '06:15' }, '2026-12-09': { bed: '01:00', wake: '09:00' }, bad: { bed: 'x', wake: 'y' } }, prep: { id: true, nope: true } })
    expect(Object.keys(r.nights)).toEqual(['2026-12-10', '2026-12-09'])
    expect(r.prep).toEqual({ id: true })
    const checks = routineChecks(r, DEFAULT_TEST_DAY, '2026-12-10', 3)
    expect(checks.map((c) => c.day)).toEqual(['2026-12-08', '2026-12-09', '2026-12-10'])
    expect(checks[2]).toMatchObject({ hours: 8.3, onTime: true, enoughSleep: true })
    expect(checks[1]).toMatchObject({ hours: 8, onTime: false })
    expect(checks[0].night).toBeNull()
    expect(routineSummary(checks)).toEqual({ logged: 2, onTime: 1, enough: 2, avgHours: 8.2 })
  })

  it('logs last night and saves the checklist to the profile', async () => {
    const repo = new LocalRepository()
    render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><RoutineCard today="2026-12-10" /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
    fireEvent.click(await screen.findByRole('button', { name: 'Log last night' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /photo ID/ }))
    await waitFor(async () => {
      const r = (await repo.getProfile())?.preferences?.routine as { nights: Record<string, unknown>; prep: Record<string, boolean> }
      expect(r.nights['2026-12-10']).toEqual({ bed: '22:00', wake: '06:00' })
      expect(r.prep).toEqual({ id: true })
    })
    expect(screen.getByText(/1 of 14 mornings logged/)).toBeInTheDocument()
  })
})
