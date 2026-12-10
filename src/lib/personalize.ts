import { useEffect, useSyncExternalStore } from 'react'
import type { Repository } from '@/data/repository'
import { savePreference } from './preferences'

/**
 * Your own look: a color and an icon for task types, decks, notes and
 * notebooks. Saved in this browser right away and synced to your profile
 * (profiles.preferences, migration 002500) so other devices get it too.
 */

export const COLORS = ['tint-1', 'tint-10', 'tint-9', 'tint-2', 'tint-3', 'danger', 'tint-7', 'tint-4', 'accent', 'tint-6', 'tint-8', 'primary', 'tint-5', 'tint-11', 'tint-12'] as const
export type ColorId = (typeof COLORS)[number]

/** Literal class names (Tailwind needs them spelled out). */
export const COLOR_CLASS: Record<ColorId, { dot: string; chip: string; border: string; name: string }> = {
  'tint-1': { dot: 'bg-tint-1', chip: 'bg-tint-1-soft text-tint-1', border: 'border-l-tint-1', name: 'Blue' },
  'tint-2': { dot: 'bg-tint-2', chip: 'bg-tint-2-soft text-tint-2', border: 'border-l-tint-2', name: 'Purple' },
  'tint-3': { dot: 'bg-tint-3', chip: 'bg-tint-3-soft text-tint-3', border: 'border-l-tint-3', name: 'Pink' },
  'tint-4': { dot: 'bg-tint-4', chip: 'bg-tint-4-soft text-tint-4', border: 'border-l-tint-4', name: 'Orange' },
  'tint-5': { dot: 'bg-tint-5', chip: 'bg-tint-5-soft text-tint-5', border: 'border-l-tint-5', name: 'Teal' },
  'tint-6': { dot: 'bg-tint-6', chip: 'bg-tint-6-soft text-tint-6', border: 'border-l-tint-6', name: 'Yellow' },
  accent: { dot: 'bg-accent', chip: 'bg-accent-soft text-accent', border: 'border-l-accent', name: 'Gold' },
  primary: { dot: 'bg-primary', chip: 'bg-primary-soft text-primary', border: 'border-l-primary', name: 'Green' },
  danger: { dot: 'bg-danger', chip: 'bg-danger-soft text-danger', border: 'border-l-danger', name: 'Red' },
  'tint-7': { dot: 'bg-tint-7', chip: 'bg-tint-7-soft text-tint-7', border: 'border-l-tint-7', name: 'Coral' },
  'tint-8': { dot: 'bg-tint-8', chip: 'bg-tint-8-soft text-tint-8', border: 'border-l-tint-8', name: 'Lime' },
  'tint-9': { dot: 'bg-tint-9', chip: 'bg-tint-9-soft text-tint-9', border: 'border-l-tint-9', name: 'Indigo' },
  'tint-10': { dot: 'bg-tint-10', chip: 'bg-tint-10-soft text-tint-10', border: 'border-l-tint-10', name: 'Sky' },
  'tint-11': { dot: 'bg-tint-11', chip: 'bg-tint-11-soft text-tint-11', border: 'border-l-tint-11', name: 'Brown' },
  'tint-12': { dot: 'bg-tint-12', chip: 'bg-tint-12-soft text-tint-12', border: 'border-l-tint-12', name: 'Slate' },
}

/** Emoji to pick from, by theme. ICONS is all of them. */
export const ICON_GROUPS: { label: string; icons: string[] }[] = [
  { label: 'Study', icons: ['📖', '📚', '✍️', '📝', '🃏', '🏁', '🔍', '📜', '🎬', '🎧', '💡', '🎯', '📊', '📈', '🗂️', '📌', '⏱️', '🧩'] },
  { label: 'Science', icons: ['🧬', '⚗️', '🧪', '⚛️', '🔬', '🧫', '🦠', '💊', '🩺', '🫀', '🫁', '🧠', '🦴', '🩸', '👁️', '🧲', '⚡', '🌡️', '🔭', '🌍'] },
  { label: 'Mood', icons: ['⭐', '🔥', '🚀', '💪', '🏆', '🎉', '✨', '🌈', '😴', '☕', '🧘', '🍀', '💖', '😎', '🤓', '😅'] },
  { label: 'Nature', icons: ['🌱', '🌸', '🌻', '🍂', '🌊', '🌙', '☀️', '❄️', '🐢', '🐇', '🦉', '🐝', '🦋', '🐙'] },
  { label: 'Fun', icons: ['🎵', '🎨', '🎮', '🍕', '🍩', '🍎', '🧁', '🎈', '💎', '👑', '🪐', '🗝️'] },
]
export const ICONS = ICON_GROUPS.flatMap((g) => g.icons)

/** The first character a person typed (keeps multi-part emoji like 👩‍⚕️ whole). */
export function firstEmoji(text: string): string {
  const t = text.trim()
  if (!t) return ''
  const Seg = (Intl as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter
  if (Seg) for (const s of new Seg(undefined, { granularity: 'grapheme' }).segment(t)) return s.segment
  return [...t].slice(0, 2).join('')
}

export interface Look { color?: ColorId; icon?: string }
export type LookKind = 'taskType' | 'deck' | 'note' | 'notebook'
export interface Personal {
  v: 1
  /** When this was last changed (ms), so the newer copy wins when syncing. */
  at: number
  looks: Partial<Record<LookKind, Record<string, Look>>>
}

/** Built-in look for task types until you pick your own. */
export const TASK_TYPE_DEFAULTS: Record<string, Look> = {
  content_review: { color: 'tint-1', icon: '📖' },
  practice_questions: { color: 'tint-2', icon: '✍️' },
  flashcards: { color: 'tint-3', icon: '🃏' },
  cars_passages: { color: 'tint-4', icon: '📜' },
  practice_exam: { color: 'danger', icon: '🏁' },
  exam_review: { color: 'accent', icon: '🔍' },
  video: { color: 'tint-5', icon: '🎬' },
  rest: { color: 'tint-6', icon: '😴' },
  other: { color: 'primary', icon: '⭐' },
}

const KEY = 'mcat-os:personal'
const empty = (): Personal => ({ v: 1, at: 0, looks: {} })

function isPersonal(x: unknown): x is Personal {
  return !!x && typeof x === 'object' && (x as Personal).v === 1 && typeof (x as Personal).looks === 'object'
}

function read(): Personal {
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : null
    return isPersonal(p) ? p : empty()
  } catch {
    return empty()
  }
}

let current: Personal | null = null
const listeners = new Set<() => void>()
const get = () => (current ??= read())
function set(p: Personal) {
  current = p
  localStorage.setItem(KEY, JSON.stringify(p))
  listeners.forEach((l) => l())
}

/** Clears the in-memory copy (tests). */
export function resetPersonal() {
  current = null
}

export function lookOf(p: Personal, kind: LookKind, id: string): Look {
  const mine = p.looks[kind]?.[id] ?? {}
  const base = kind === 'taskType' ? (TASK_TYPE_DEFAULTS[id] ?? {}) : {}
  return { ...base, ...mine }
}

export function withLook(p: Personal, kind: LookKind, id: string, look: Look | null, at = Date.now()): Personal {
  const forKind = { ...(p.looks[kind] ?? {}) }
  if (look) forKind[id] = { ...forKind[id], ...look }
  else delete forKind[id]
  return { v: 1, at, looks: { ...p.looks, [kind]: forKind } }
}

/** The newer of two copies (device vs profile). */
export function newer(a: Personal, b: unknown): Personal {
  return isPersonal(b) && b.at > a.at ? b : a
}

export function usePersonal() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, get, get)
}

export function useLook(kind: LookKind, id: string): Look {
  return lookOf(usePersonal(), kind, id)
}

let saveTimer: number | undefined
/** Changes a look here at once, then saves it to your profile a moment later. */
export function setLook(repo: Repository | null, kind: LookKind, id: string, look: Look | null) {
  const next = withLook(get(), kind, id, look)
  set(next)
  if (!repo) return
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    // Before migration 002500 the profile has no preferences column: the look stays on this device.
    savePreference(repo, 'personal', next).catch(() => undefined)
  }, 600)
}

/** On sign-in, take the profile's copy when it is newer than this device's. */
export function useSyncPersonal(repo: Repository | null) {
  useEffect(() => {
    if (!repo) return
    let live = true
    repo.getProfile().then((p) => {
      if (!live) return
      const theirs = (p?.preferences as { personal?: unknown } | undefined)?.personal
      const mine = get()
      const pick = newer(mine, theirs)
      if (pick !== mine) set(pick)
    }, () => undefined)
    return () => { live = false }
  }, [repo])
}
