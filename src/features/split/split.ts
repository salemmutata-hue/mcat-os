/**
 * Side by side: two pages of MCAT OS on one screen (for example your notes on
 * one side and a textbook or video on the other). Each side is the app itself
 * in a frame, so both sides lay out for their own width, like iPad Split View,
 * and it works in the home-screen app too.
 */

export type SplitSide = 'left' | 'right'

export interface SplitState {
  left: string
  right: string
  /** Share of the screen the first side takes (0.25–0.75). */
  ratio: number
}

export const SPLIT_KEY = 'mcat-os:split'
export const OPEN_EVENT = 'mcat-os:open-beside'
/** Message types between the frames and the page around them (same site only). */
export const MSG_OPEN = 'mcat-os:split-open'
export const MSG_WHERE = 'mcat-os:split-where'

/** Below this width the two sides are stacked top and bottom instead. */
export const SIDE_BY_SIDE_MIN = 760

/** Places you can pick for the other side. */
export const BESIDE_PLACES: { to: string; emoji: string; label: string; tint: number }[] = [
  { to: '/notes', emoji: '📝', label: 'My notes', tint: 1 },
  { to: '/notebooks', emoji: '📓', label: 'Notebooks', tint: 2 },
  { to: '/library', emoji: '📚', label: 'Books & files', tint: 3 },
  { to: '/videos', emoji: '▶️', label: 'Videos', tint: 4 },
  { to: '/flashcards', emoji: '🗂️', label: 'Flashcards', tint: 5 },
  { to: '/tutor', emoji: '🧑‍🏫', label: 'AI Tutor', tint: 6 },
  { to: '/content-map', emoji: '🗺️', label: 'Content Map', tint: 7 },
  { to: '/subjects', emoji: '🧭', label: 'Subjects & Topics', tint: 8 },
]

/** True when this copy of the app runs inside one side of the split. */
export function isEmbedded(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top
  } catch {
    return true
  }
}

export function clampRatio(r: number): number {
  if (!Number.isFinite(r)) return 0.5
  return Math.min(0.75, Math.max(0.25, r))
}

/** Only paths inside this app can go in a side (never another site). */
export function safePath(url: string): string | null {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return null
  if (/^\/(login|buddy)\b/.test(url)) return null
  return url.slice(0, 2000)
}

export function readSplit(): SplitState | null {
  try {
    const raw = localStorage.getItem(SPLIT_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Partial<SplitState>
    const left = safePath(String(s.left ?? ''))
    const right = safePath(String(s.right ?? ''))
    if (!left || !right) return null
    return { left, right, ratio: clampRatio(Number(s.ratio)) }
  } catch {
    return null
  }
}

export function writeSplit(s: SplitState | null) {
  try {
    if (s) localStorage.setItem(SPLIT_KEY, JSON.stringify(s))
    else localStorage.removeItem(SPLIT_KEY)
  } catch {
    /* private mode: the split just isn't remembered */
  }
}

/**
 * Opens a page next to the current one. From a full page this starts the
 * split; from inside one side it changes the other side.
 */
export function openBeside(url: string) {
  const path = safePath(url)
  if (!path) return
  if (isEmbedded()) {
    window.parent.postMessage({ type: MSG_OPEN, url: path }, window.location.origin)
  } else {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { url: path } }))
  }
}

/** Opens a page in its own browser window or tab (for iPad Split View with two Safari windows). */
export function openInNewWindow(url: string) {
  const path = safePath(url)
  if (!path) return
  window.open(new URL(path, window.location.origin).href, '_blank', 'noopener')
}

/** Current address of this copy of the app, as a path. */
export function herePath(loc: Pick<Location, 'pathname' | 'search' | 'hash'>): string {
  return `${loc.pathname}${loc.search}${loc.hash}`
}

/** A short name for a page, from its address. */
export function labelFor(path: string): string {
  const p = path.split(/[?#]/)[0]
  if (/^\/library\/[^/]+\/read/.test(p)) {
    const page = new URLSearchParams(path.split('?')[1]?.split('#')[0] ?? '').get('page')
    return `📖 Book${page ? ` · p. ${page}` : ''}`
  }
  if (/^\/notes\/handwritten\//.test(p) || /^\/notebooks\/[^/]+\/notes\//.test(p)) return '✍️ Handwritten note'
  if (p === '/beside') return '✨ Choose what to show'
  const place = [...BESIDE_PLACES].sort((a, b) => b.to.length - a.to.length).find((x) => p === x.to || p.startsWith(`${x.to}/`))
  if (place) return `${place.emoji} ${place.label}`
  if (p === '/') return '🏠 Dashboard'
  return p.replace(/^\//, '').split('/')[0].replace(/-/g, ' ') || 'Page'
}
