import { useEffect, useSyncExternalStore } from 'react'
import type { Repository } from '@/data/repository'
import { savePreference } from '@/lib/preferences'
import { cleanRewards, DEFAULT_REWARDS, THEME_VARS, type RewardPrefs } from './rewards'

/**
 * Your rewards settings: saved in this browser at once and synced to your
 * profile (profiles.preferences.rewards), so every device matches. Same
 * pattern as Show or hide.
 */
const KEY = 'mcat-os:rewards'
export const PREF_KEY = 'rewards'

function read(): RewardPrefs {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? cleanRewards(JSON.parse(raw)) : { ...DEFAULT_REWARDS }
  } catch {
    return { ...DEFAULT_REWARDS }
  }
}

let current: RewardPrefs | null = null
const listeners = new Set<() => void>()
const get = () => (current ??= read())
function set(v: RewardPrefs) {
  current = v
  localStorage.setItem(KEY, JSON.stringify(v))
  listeners.forEach((l) => l())
}

/** Clears the in-memory copy (tests). */
export function resetRewardsStore() {
  current = null
}

export function useRewards(): RewardPrefs {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, get, get)
}

/** For code outside React (e.g. confetti). */
export function getRewards(): RewardPrefs {
  return get()
}

let saveTimer: number | undefined
let pending: { repo: Repository; value: RewardPrefs } | null = null

/** Changes the settings; saves to the profile shortly after (so quick taps make one save). */
export function updateRewards(repo: Repository | null, change: (r: RewardPrefs) => RewardPrefs, onError?: (e: Error) => void) {
  const next = { ...change(get()), at: Date.now() }
  set(next)
  if (!repo) return
  pending = { repo, value: next }
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    const p = pending
    pending = null
    if (p) savePreference(p.repo, PREF_KEY, p.value).catch((e: Error) => onError?.(e))
  }, 500)
}

/** On sign-in, take the profile's copy when it is newer than this device's. */
export function useSyncRewards(repo: Repository | null) {
  useEffect(() => {
    if (!repo) return
    let live = true
    repo.getProfile().then((p) => {
      if (!live) return
      const theirs = (p?.preferences as Record<string, unknown> | undefined)?.[PREF_KEY]
      if (theirs && typeof theirs === 'object') {
        const clean = cleanRewards(theirs)
        if (clean.at > get().at) set(clean)
      }
    }, () => undefined)
    return () => { live = false }
  }, [repo])
}

/** Puts a theme's colors on the page, or clears them (null = classic). */
export function applyTheme(vars: Record<string, string> | null) {
  const el = document.documentElement
  for (const k of THEME_VARS) el.style.removeProperty(k)
  if (vars) for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v)
}
