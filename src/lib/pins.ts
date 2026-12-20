import { useEffect, useSyncExternalStore } from 'react'
import type { Repository } from '@/data/repository'
import { savePreference } from './preferences'

/**
 * Pinned pages: your favourites at the top of the menu and on Home.
 * Saved in this browser at once and synced to your profile
 * (profiles.preferences.pins), so every device matches — same pattern as
 * visibility.ts. Until you change them, a starter set is shown.
 */
export interface Pins { v: 1; at: number; paths: string[] }

export const DEFAULT_PINS = ['/planner', '/flashcards', '/practice', '/exam-review', '/brain']
export const MAX_PINS = 12

const KEY = 'mcat-os:pins'
const RECENT_KEY = 'mcat-os:recent-pages'
const fresh = (): Pins => ({ v: 1, at: 0, paths: DEFAULT_PINS })
const isPins = (x: unknown): x is Pins =>
  !!x && typeof x === 'object' && (x as Pins).v === 1 && Array.isArray((x as Pins).paths) && (x as Pins).paths.every((p) => typeof p === 'string')

function read(): Pins {
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : null
    return isPins(p) ? p : fresh()
  } catch {
    return fresh()
  }
}

let current: Pins | null = null
const listeners = new Set<() => void>()
const get = () => (current ??= read())
function set(p: Pins) {
  current = p
  localStorage.setItem(KEY, JSON.stringify(p))
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}

/** Clears the in-memory copy (tests). */
export function resetPins() {
  current = null
  recent = null
}

export function usePins(): string[] {
  return useSyncExternalStore(subscribe, () => get().paths, () => get().paths)
}

/** Adds or removes one page; the newest pin goes last. */
export function withPinned(p: Pins, path: string, pinned: boolean, at = Date.now()): Pins {
  const rest = p.paths.filter((x) => x !== path)
  return { v: 1, at, paths: pinned ? [...rest, path].slice(-MAX_PINS) : rest }
}

/** Moves a pin one place earlier (-1) or later (1). */
export function withMoved(p: Pins, path: string, delta: -1 | 1, at = Date.now()): Pins {
  const paths = [...p.paths]
  const i = paths.indexOf(path)
  const j = i + delta
  if (i < 0 || j < 0 || j >= paths.length) return p
  ;[paths[i], paths[j]] = [paths[j], paths[i]]
  return { v: 1, at, paths }
}

let saveTimer: number | undefined
function commit(repo: Repository | null, next: Pins) {
  set(next)
  if (!repo) return
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    savePreference(repo, 'pins', next).catch(() => undefined)
  }, 600)
}

export function setPinned(repo: Repository | null, path: string, pinned: boolean) {
  commit(repo, withPinned(get(), path, pinned))
}

export function movePin(repo: Repository | null, path: string, delta: -1 | 1) {
  commit(repo, withMoved(get(), path, delta))
}

/** On sign-in, take the profile's copy when it is newer than this device's. */
export function useSyncPins(repo: Repository | null) {
  useEffect(() => {
    if (!repo) return
    let live = true
    repo.getProfile().then((p) => {
      if (!live) return
      const theirs = (p?.preferences as { pins?: unknown } | undefined)?.pins
      if (isPins(theirs) && theirs.at > get().at) set(theirs)
    }, () => undefined)
    return () => { live = false }
  }, [repo])
}

// ---------------------------------------------------------------------------
// Recently opened pages (this browser only), for search with an empty box.

let recent: string[] | null = null
const recentListeners = new Set<() => void>()
function readRecent(): string[] {
  try {
    const p = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(p) ? p.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}
const getRecent = () => (recent ??= readRecent())

export function pushRecent(list: string[], path: string, max = 6): string[] {
  return [path, ...list.filter((p) => p !== path)].slice(0, max)
}

export function noteVisit(path: string) {
  const next = pushRecent(getRecent(), path)
  if (next.join() === getRecent().join()) return
  recent = next
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
  recentListeners.forEach((l) => l())
}

export function useRecentPages(): string[] {
  return useSyncExternalStore((l) => { recentListeners.add(l); return () => { recentListeners.delete(l) } }, getRecent, getRecent)
}
