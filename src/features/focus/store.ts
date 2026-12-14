import { useSyncExternalStore } from 'react'
import type { ActivityType, SubjectId } from '@/data/catalog'
import { todayKey } from '@/lib/dates'
import { cleanPlan, newState, PRESETS, type FocusState } from './focus'
import { FocusSound, SOUNDS, type SoundId } from './sound'

/** What the focus timer remembers between pages and reloads (this device only). */
export interface FocusSaved {
  timer: FocusState
  /** What the logged sessions are tagged with. */
  activity: ActivityType
  subject: SubjectId | null
  taskId: string | null
  sound: SoundId
  volume: number
  /** blockStart of the last block logged, so two tabs never log it twice. */
  lastLogged: number | null
}

const KEY = 'mcat-os:focus'

function load(): FocusSaved {
  const fresh: FocusSaved = { timer: newState(PRESETS[0].plan, todayKey()), activity: 'practice_questions', subject: null, taskId: null, sound: 'off', volume: 0.5, lastLogged: null }
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<FocusSaved> | null
    if (!raw?.timer) return fresh
    const t = raw.timer
    return {
      ...fresh,
      ...raw,
      timer: { ...fresh.timer, ...t, plan: cleanPlan(t.plan ?? {}) },
      sound: SOUNDS.some((s) => s.id === raw.sound) ? (raw.sound as SoundId) : 'off',
      volume: Math.max(0, Math.min(1, Number(raw.volume ?? 0.5))),
    }
  } catch {
    return fresh
  }
}

let state: FocusSaved | null = null
const listeners = new Set<() => void>()

export function getFocus(): FocusSaved {
  if (!state) state = load()
  return state
}

export function setFocus(next: FocusSaved | ((s: FocusSaved) => FocusSaved)) {
  state = typeof next === 'function' ? next(getFocus()) : next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

/** Re-reads storage (another tab may have changed it). */
export function reloadFocus() {
  state = load()
  listeners.forEach((l) => l())
}

/** For tests. */
export function resetFocusStore() {
  state = null
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useFocus(): FocusSaved {
  return useSyncExternalStore(subscribe, getFocus, getFocus)
}

/** One sound player for the whole app, so it keeps playing as you move between pages. */
export const focusSound = new FocusSound()
