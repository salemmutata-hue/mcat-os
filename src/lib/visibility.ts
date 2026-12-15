import { useEffect, useSyncExternalStore } from 'react'
import type { Repository } from '@/data/repository'
import { savePreference } from './preferences'

/**
 * What you've switched off: sidebar pages (by path) and extras such as the
 * pop-up pencil. Saved in this browser at once and synced to your profile
 * (profiles.preferences.visibility), so every device matches. Hidden pages
 * leave the sidebar only; links to them still work.
 */
export const FEATURES = [
  { id: 'scratch', label: '✏️ Pop-up pencil', detail: 'The floating scratch pad button on every page.' },
  { id: 'music', label: '🎵 Music player', detail: 'The Spotify button on every page: play your playlists while you study.' },
  { id: 'levels', label: '⭐ Points and levels', detail: 'Your level at the top of every page and the wins card on the Dashboard.' },
  { id: 'daily-quote', label: '💬 Daily line', detail: 'A pep talk or science joke a day, with the countdown to test day, on the Dashboard.' },
  { id: 'confetti', label: '🎉 Confetti', detail: 'When you finish a set, test or exam.' },
] as const
export type FeatureId = (typeof FEATURES)[number]['id']

export interface Visibility { v: 1; at: number; hidden: string[] }

const KEY = 'mcat-os:visibility'
const empty = (): Visibility => ({ v: 1, at: 0, hidden: [] })
const isVisibility = (x: unknown): x is Visibility => !!x && typeof x === 'object' && (x as Visibility).v === 1 && Array.isArray((x as Visibility).hidden)

function read(): Visibility {
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : null
    return isVisibility(p) ? p : empty()
  } catch {
    return empty()
  }
}

let current: Visibility | null = null
const listeners = new Set<() => void>()
const get = () => (current ??= read())
function set(v: Visibility) {
  current = v
  localStorage.setItem(KEY, JSON.stringify(v))
  listeners.forEach((l) => l())
}

/** Clears the in-memory copy (tests). */
export function resetVisibility() {
  current = null
}

export function useVisibility(): Visibility {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, get, get)
}

/** True unless you switched it off. */
export function useShown(id: string): boolean {
  return !useVisibility().hidden.includes(id)
}

/** For code outside React (e.g. confetti). */
export function isShown(id: string): boolean {
  return !get().hidden.includes(id)
}

export function withShown(v: Visibility, id: string, shown: boolean, at = Date.now()): Visibility {
  const hidden = v.hidden.filter((h) => h !== id)
  return { v: 1, at, hidden: shown ? hidden : [...hidden, id] }
}

let saveTimer: number | undefined
export function setShown(repo: Repository | null, id: string, shown: boolean) {
  const next = withShown(get(), id, shown)
  set(next)
  if (!repo) return
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    savePreference(repo, 'visibility', next).catch(() => undefined)
  }, 600)
}

/** On sign-in, take the profile's copy when it is newer than this device's. */
export function useSyncVisibility(repo: Repository | null) {
  useEffect(() => {
    if (!repo) return
    let live = true
    repo.getProfile().then((p) => {
      if (!live) return
      const theirs = (p?.preferences as { visibility?: unknown } | undefined)?.visibility
      if (isVisibility(theirs) && theirs.at > get().at) set(theirs)
    }, () => undefined)
    return () => { live = false }
  }, [repo])
}
