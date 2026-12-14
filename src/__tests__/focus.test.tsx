import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { points, sessionPoints } from '@/features/fun/fun'
import { blockSession, cleanPlan, clock, focusMinutes, left, newState, pause, PRESETS, resume, skipBreak, startFocus, stop, tick } from '@/features/focus/focus'
import { FocusPage } from '@/features/focus/FocusPage'
import { FocusRunner } from '@/features/focus/FocusRunner'
import { noiseSamples } from '@/features/focus/sound'
import { getFocus, resetFocusStore, setFocus } from '@/features/focus/store'

const MIN = 60_000
const plan = { focus: 25, short: 5, long: 15, every: 2 }
const day = '2026-12-13'

beforeEach(() => {
  localStorage.clear()
  resetFocusStore()
})
afterEach(() => vi.restoreAllMocks())

describe('focus timer logic', () => {
  it('counts down, pauses without losing time and resumes', () => {
    let s = startFocus(newState(plan, day), 0)
    expect(left(s, 10 * MIN)).toBe(15 * MIN)
    s = pause(s, 10 * MIN)
    expect(left(s, 50 * MIN)).toBe(15 * MIN)
    s = resume(s, 50 * MIN)
    expect(left(s, 55 * MIN)).toBe(10 * MIN)
    expect(focusMinutes(s, 55 * MIN)).toBe(15)
  })

  it('logs a finished block, then takes a break, and a long break every N blocks', () => {
    let s = startFocus(newState(plan, day), 0)
    let r = tick(s, 25 * MIN, day)
    expect(r.finished).toEqual({ startedAt: 0, endedAt: 25 * MIN, minutes: 25 })
    expect(r.state).toMatchObject({ phase: 'short', done: 1 })
    r = tick(r.state, 30 * MIN, day)
    expect(r.state.phase).toBe('idle')
    s = startFocus(r.state, 31 * MIN)
    r = tick(s, 56 * MIN, day)
    expect(r.state).toMatchObject({ phase: 'long', done: 2 })
    expect(left(r.state, 56 * MIN)).toBe(15 * MIN)
  })

  it('never starts a focus block by itself after a break, even if you were away', () => {
    const s = startFocus(newState(plan, day), 0)
    const a = tick(s, 3 * 60 * MIN, day)
    expect(a.finished?.minutes).toBe(25)
    const b = tick(a.state, 3 * 60 * MIN, day)
    expect(b.state.phase).toBe('idle')
    expect(tick(b.state, 4 * 60 * MIN, day).finished).toBeNull()
  })

  it('stops early with only the minutes that ran; skips breaks; resets the count each day', () => {
    const s = startFocus(newState(plan, day), 0)
    expect(stop(s, 12 * MIN + 20_000).block).toEqual({ startedAt: 0, endedAt: 12 * MIN + 20_000, minutes: 12 })
    expect(stop(s, 20_000).block).toBeNull()
    expect(skipBreak({ ...s, phase: 'short' }).phase).toBe('idle')
    expect(tick({ ...newState(plan, '2026-12-12'), done: 3 }, 0, day).state.done).toBe(0)
  })

  it('keeps plans sensible and formats the clock', () => {
    expect(cleanPlan({ focus: 0, short: 7, long: 1000, every: 3.4 })).toEqual({ focus: 25, short: 7, long: 15, every: 3 })
    expect(clock(25 * MIN)).toBe('25:00')
    expect(clock(90 * MIN)).toBe('1:30:00')
    expect(clock(1)).toBe('00:01')
  })

  it('makes a tagged study session', () => {
    const s = blockSession({ startedAt: 0, endedAt: 25 * MIN, minutes: 25 }, { activity: 'reading', subject: 'orgo', taskId: 't1', timer: newState(PRESETS[0].plan, day) })
    expect(s).toMatchObject({ activity_type: 'reading', subject: 'orgo', task_id: 't1', actual_minutes: 25, planned_minutes: 25, notes: 'Focus timer' })
  })

  it('earns 1 point per full 10 minutes of a logged session', () => {
    expect(sessionPoints([{ actual_minutes: 25 }, { actual_minutes: 9 }, { actual_minutes: 50 }])).toBe(7)
    const p = points({ answers: [], reviews: [], tasks: [], exams: [], checkIns: [], sessions: [{ started_at: `${day}T10:00:00`, actual_minutes: 30 }] }, day)
    expect(p).toMatchObject({ total: 3, today: 3 })
  })

  it('makes noise samples in range', () => {
    for (const k of ['white', 'pink', 'brown', 'rain'] as const) {
      let seed = 7
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
      const x = noiseSamples(k, 20000, rand)
      expect(x.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true)
    }
  })
})

function wrap(ui: React.ReactNode, repo: LocalRepository, path = '/focus') {
  return render(<MemoryRouter initialEntries={[path]}><AuthProvider><DataProvider repository={repo}>{ui}</DataProvider></AuthProvider></MemoryRouter>)
}

describe('focus timer page', () => {
  it('starts a block and logs the minutes that ran when you stop', async () => {
    const repo = new LocalRepository()
    let now = Date.parse('2026-12-13T10:00:00')
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    wrap(<FocusPage />, repo)
    const user = userEvent.setup()
    await user.selectOptions(screen.getByLabelText('Activity'), 'reading')
    await user.click(screen.getByRole('button', { name: /Start 25-min focus/ }))
    expect(getFocus().timer.phase).toBe('focus')
    now += 14 * MIN
    await user.click(screen.getByRole('button', { name: /Stop and log/ }))
    expect(await screen.findByText('Logged 14 min to your Study Log.')).toBeInTheDocument()
    const sessions = await repo.listSessions()
    expect(sessions).toHaveLength(1)
    expect(sessions[0]).toMatchObject({ activity_type: 'reading', actual_minutes: 14, notes: 'Focus timer' })
  })

  it('logs a block that finished in the background once, and shows the break in the top bar', async () => {
    const repo = new LocalRepository()
    const start = Date.now() - 26 * MIN
    setFocus((s) => ({ ...s, timer: startFocus({ ...s.timer, plan }, start) }))
    wrap(<FocusRunner />, repo, '/')
    await waitFor(async () => expect(await repo.listSessions()).toHaveLength(1))
    expect(getFocus().timer.phase).toBe('short')
    expect(await screen.findByRole('link', { name: /Short break: .* left/ })).toBeInTheDocument()
    await new Promise((r) => setTimeout(r, 1100))
    expect(await repo.listSessions()).toHaveLength(1)
  })
})
