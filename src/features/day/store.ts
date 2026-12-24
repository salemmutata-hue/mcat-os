import { useSyncExternalStore } from 'react'
import { todayKey } from '@/lib/dates'

export type DayStepId = 'lesson' | 'explain' | 'cards' | 'questions' | 'cars'
export const DAY_STEPS: DayStepId[] = ['lesson', 'explain', 'cards', 'questions', 'cars']

/**
 * Which step the routine is on and what you skipped, for one day, in this
 * browser. What you did comes from your records, so another device shows the
 * same ticks. A new day starts clean.
 */
export interface DayState { day: string; current: DayStepId | null; skipped: DayStepId[] }

const KEY = 'mcat-os:start-my-day'
const isStep = (x: unknown): x is DayStepId => DAY_STEPS.includes(x as DayStepId)
const fresh = (day: string): DayState => ({ day, current: null, skipped: [] })

function read(): DayState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<DayState> | null
    if (typeof s?.day === 'string') return { day: s.day, current: isStep(s.current) ? s.current : null, skipped: Array.isArray(s.skipped) ? s.skipped.filter(isStep) : [] }
  } catch { /* unreadable: start clean */ }
  return fresh(todayKey())
}

let state: DayState | null = null
const listeners = new Set<() => void>()

/** Today's state; yesterday's is dropped. */
function get(): DayState {
  state ??= read()
  if (state.day !== todayKey()) state = fresh(todayKey())
  return state
}

function set(change: Partial<DayState>) {
  state = { ...get(), ...change }
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}

export const useDayState = () => useSyncExternalStore(subscribe, get, get)
/** Moves the guide to a step; a skipped one counts again. */
export const goToStep = (id: DayStepId) => set({ current: id, skipped: get().skipped.filter((s) => s !== id) })
export const skipStep = (id: DayStepId) => set({ skipped: [...get().skipped.filter((s) => s !== id), id] })
/** Puts the guide away. Ticks and skips stay. */
export const stopDay = () => set({ current: null })

/** Clears the in-memory copy (tests). */
export function resetDay() {
  state = null
}
