import type { CanvasStroke } from '@/data/types'

/**
 * The pop-up scratch pad: rough paper you can open on any page. Strokes stay
 * in this browser (so switching pages or closing it keeps them) until you
 * clear the sheet or save it as a handwritten note.
 */

/** Drawing area in its own units; the pad keeps this shape at any size. */
export const PAD_W = 1000
export const PAD_H = 700

/** Inks follow the theme on the pad; a saved note gets the matching fixed color. */
export const INKS = [
  { id: 'ink', css: 'var(--app-ink)', hex: '#1f2933', name: 'Black' },
  { id: 'tint-1', css: 'var(--app-tint-1)', hex: '#2457c5', name: 'Blue' },
  { id: 'danger', css: 'var(--app-danger)', hex: '#c53030', name: 'Red' },
  { id: 'tint-5', css: 'var(--app-tint-5)', hex: '#2f855a', name: 'Green' },
  { id: 'tint-2', css: 'var(--app-tint-2)', hex: '#6b46c1', name: 'Purple' },
] as const
export const inkCss = (id: string) => INKS.find((i) => i.id === id)?.css ?? 'var(--app-ink)'

export interface ScratchState {
  v: 1
  strokes: CanvasStroke[]
}

const KEY = 'mcat-os:scratch'
/** Keeps a runaway sheet from filling the browser's storage. */
export const MAX_STROKES = 1500

export function loadScratch(): ScratchState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (s?.v === 1 && Array.isArray(s.strokes)) return s
  } catch { /* fall through */ }
  return { v: 1, strokes: [] }
}

export function saveScratch(s: ScratchState) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, strokes: s.strokes.slice(-MAX_STROKES) }))
  } catch { /* storage full: the sheet still works until the page closes */ }
}

/** Strokes the eraser at (x, y) with this radius touches. */
export function strokesHit(strokes: CanvasStroke[], x: number, y: number, r: number): Set<string> {
  const hit = new Set<string>()
  const r2 = r * r
  for (const s of strokes) {
    for (let i = 0; i + 1 < s.points.length; i += 3) {
      const dx = s.points[i] - x
      const dy = s.points[i + 1] - y
      if (dx * dx + dy * dy <= r2) { hit.add(s.id); break }
    }
  }
  return hit
}

/** Maps a pointer position on the element to pad units. */
export function toPad(clientX: number, clientY: number, rect: { left: number; top: number; width: number; height: number }): [number, number] {
  return [((clientX - rect.left) / rect.width) * PAD_W, ((clientY - rect.top) / rect.height) * PAD_H]
}

/** A handwritten note's content from the sheet: one landscape page (1056 × 816), which the pad fits inside. */
export function toCanvasContent(strokes: CanvasStroke[]) {
  return {
    version: 1 as const,
    pages: [{ w: 1056, h: 816 }],
    strokes: strokes.map((s) => ({ ...s, color: INKS.find((i) => i.id === s.color)?.hex ?? '#1f2933' })),
    texts: [],
    images: [],
  }
}
