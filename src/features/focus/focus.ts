import type { ActivityType, SubjectId } from '@/data/catalog'
import type { NewStudySession } from '@/data/types'

/**
 * Focus timer logic (Pomodoro-style): focus blocks with short breaks and a
 * longer break every few rounds. Pure functions over a small state object
 * that lives in localStorage, so the timer survives reloads and leaving the
 * page. Only focus time that really ran is logged as study time; breaks never
 * start the next focus block by themselves.
 */

export interface FocusPlan {
  /** Minutes per focus block. */
  focus: number
  short: number
  long: number
  /** A long break after this many focus blocks. */
  every: number
}

export const PRESETS: { id: string; name: string; plan: FocusPlan }[] = [
  { id: 'classic', name: 'Classic 25 / 5', plan: { focus: 25, short: 5, long: 15, every: 4 } },
  { id: 'deep', name: 'Deep 50 / 10', plan: { focus: 50, short: 10, long: 30, every: 3 } },
  { id: 'section', name: 'MCAT section 90 / 10', plan: { focus: 90, short: 10, long: 30, every: 2 } },
]

export type Phase = 'idle' | 'focus' | 'short' | 'long'

export interface FocusState {
  plan: FocusPlan
  phase: Phase
  /** While running: when the phase ends, ms since epoch. */
  endsAt: number | null
  /** While paused: ms left in the phase. */
  pausedLeft: number | null
  /** When the current focus block first started (for the log). */
  blockStart: number | null
  /** Focus blocks finished today (resets on a new day). */
  done: number
  day: string
}

export function newState(plan: FocusPlan, day: string): FocusState {
  return { plan, phase: 'idle', endsAt: null, pausedLeft: null, blockStart: null, done: 0, day }
}

export function cleanPlan(p: Partial<FocusPlan>): FocusPlan {
  const n = (v: unknown, lo: number, hi: number, d: number) => {
    const x = Math.round(Number(v))
    return Number.isFinite(x) && x >= lo && x <= hi ? x : d
  }
  return { focus: n(p.focus, 1, 180, 25), short: n(p.short, 1, 60, 5), long: n(p.long, 1, 90, 15), every: n(p.every, 1, 10, 4) }
}

export function phaseMs(s: FocusState, phase: Phase = s.phase): number {
  const m = phase === 'focus' ? s.plan.focus : phase === 'short' ? s.plan.short : phase === 'long' ? s.plan.long : 0
  return m * 60_000
}

export function left(s: FocusState, now: number): number {
  if (s.phase === 'idle') return phaseMs(s, 'focus')
  if (s.pausedLeft != null) return s.pausedLeft
  return Math.max(0, (s.endsAt ?? now) - now)
}

export function startFocus(s: FocusState, now: number): FocusState {
  return { ...s, phase: 'focus', endsAt: now + phaseMs(s, 'focus'), pausedLeft: null, blockStart: now }
}

export function pause(s: FocusState, now: number): FocusState {
  if (s.phase === 'idle' || s.pausedLeft != null) return s
  return { ...s, pausedLeft: left(s, now), endsAt: null }
}

export function resume(s: FocusState, now: number): FocusState {
  if (s.pausedLeft == null) return s
  return { ...s, endsAt: now + s.pausedLeft, pausedLeft: null }
}

/** Whole minutes of focus that really ran in the current block (pauses don't count). */
export function focusMinutes(s: FocusState, now: number): number {
  if (s.phase !== 'focus') return 0
  return Math.max(0, Math.round((phaseMs(s) - left(s, now)) / 60_000))
}

/** A finished (or stopped) focus block to log as a study session. */
export interface FocusBlock {
  startedAt: number
  endedAt: number
  minutes: number
}

/**
 * Moves on when the current phase has run out. A finished focus block is
 * returned so it can be logged, and a break starts. A finished break goes
 * back to idle ("ready for the next block") rather than starting focus.
 */
export function tick(s: FocusState, now: number, today: string): { state: FocusState; finished: FocusBlock | null; changed: boolean } {
  let state = s.day !== today ? { ...s, day: today, done: 0 } : s
  if (state.phase === 'idle' || state.pausedLeft != null || left(state, now) > 0) return { state, finished: null, changed: state !== s }
  const end = state.endsAt ?? now
  if (state.phase === 'focus') {
    const finished = { startedAt: state.blockStart ?? end - phaseMs(state), endedAt: end, minutes: state.plan.focus }
    const done = state.done + 1
    const phase: Phase = done % state.plan.every === 0 ? 'long' : 'short'
    // The break starts when the focus block ended, even if you were away.
    state = { ...state, phase, endsAt: end + phaseMs(state, phase), pausedLeft: null, blockStart: null, done }
    return { state, finished, changed: true }
  }
  return { state: { ...state, phase: 'idle', endsAt: null, pausedLeft: null }, finished: null, changed: true }
}

/** Stops the current block; returns what ran so far (if a minute or more) to log. */
export function stop(s: FocusState, now: number): { state: FocusState; block: FocusBlock | null } {
  const minutes = focusMinutes(s, now)
  const block = s.phase === 'focus' && minutes >= 1 ? { startedAt: s.blockStart ?? now - minutes * 60_000, endedAt: now, minutes } : null
  return { state: { ...s, phase: 'idle', endsAt: null, pausedLeft: null, blockStart: null }, block }
}

/** Skips a break (or ends it early). */
export function skipBreak(s: FocusState): FocusState {
  return s.phase === 'short' || s.phase === 'long' ? { ...s, phase: 'idle', endsAt: null, pausedLeft: null } : s
}

export function clock(ms: number): string {
  const total = Math.ceil(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const sec = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${String(m).padStart(2, '0')}:${sec}`
}

export const PHASE_LABEL: Record<Phase, string> = { idle: 'Ready', focus: 'Focus', short: 'Short break', long: 'Long break' }

/** Focus points: 1 per 10 minutes of logged study time (real sessions only). */
export const FOCUS_POINTS_PER_10_MIN = 1

/** The note on study sessions the focus timer logs (used to find them again). */
export const FOCUS_NOTE = 'Focus timer'

export function blockSession(b: FocusBlock, s: { activity: ActivityType; subject: SubjectId | null; taskId: string | null; timer: FocusState }): NewStudySession {
  return {
    activity_type: s.activity,
    subject: s.subject,
    task_id: s.taskId,
    started_at: new Date(b.startedAt).toISOString(),
    ended_at: new Date(b.endedAt).toISOString(),
    actual_minutes: b.minutes,
    planned_minutes: s.timer.plan.focus,
    notes: FOCUS_NOTE,
  }
}

