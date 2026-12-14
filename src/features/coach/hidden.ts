import { useSyncExternalStore } from 'react'

/**
 * Coach steps you chose to hide (this device only): 'always' until you show
 * them again, or a day key to hide them for that day only.
 */
export type HiddenSteps = Record<string, string>

const KEY = 'mcat-os:coach-hidden'
export const ALWAYS = 'always'

function load(): HiddenSteps {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}') as unknown
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
    return Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === 'string')) as HiddenSteps
  } catch {
    return {}
  }
}

let state: HiddenSteps | null = null
const listeners = new Set<() => void>()

export function getHidden(): HiddenSteps {
  if (!state) state = load()
  return state
}

function save(next: HiddenSteps) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(next))
  for (const l of listeners) l()
}

/** Hide a step for today only, or until you show it again. */
export function hideStep(id: string, until: 'today' | 'always', today: string) {
  save({ ...getHidden(), [id]: until === 'always' ? ALWAYS : today })
}

export function showStep(id: string) {
  const { [id]: _gone, ...rest } = getHidden()
  void _gone
  save(rest)
}

export function showAllSteps() {
  save({})
}

export function isHidden(hidden: HiddenSteps, id: string, today: string): boolean {
  const v = hidden[id]
  return v === ALWAYS || v === today
}

/** Ids hidden right now (today's and the always-hidden ones). */
export function hiddenNow(hidden: HiddenSteps, today: string): string[] {
  return Object.keys(hidden).filter((id) => isHidden(hidden, id, today))
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load()
      l()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener('storage', onStorage)
  }
}

export function useHiddenSteps(): HiddenSteps {
  return useSyncExternalStore(subscribe, getHidden, getHidden)
}

/** Test helper: forget the cached state so the next read comes from storage. */
export function resetHiddenCache() {
  state = null
}
