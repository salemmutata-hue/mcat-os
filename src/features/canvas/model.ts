import type { CanvasContent, CanvasLayout, CanvasPage, CanvasStroke, LinkTarget } from '@/data/types'

/** US Letter at 96 dpi. */
export const PAGE_SIZES: Record<Exclude<CanvasLayout, 'infinite'>, { w: number; h: number }> = {
  portrait: { w: 816, h: 1056 },
  landscape: { w: 1056, h: 816 },
}
export const PAGE_GAP = 32

/** Ink colours offered in the toolbar. These are the user's drawing colours, not app theme colours. */
export const INK_COLORS = ['#1f2933', '#2457c5', '#c53030', '#2f855a', '#b7791f', '#6b46c1'] as const
export const HIGHLIGHT_COLORS = ['#f6e05e', '#9ae6b4', '#90cdf4', '#fbb6ce'] as const
export const PEN_SIZES = [2, 4, 7] as const

export function emptyContent(layout: CanvasLayout, pages = 1): CanvasContent {
  const size = layout === 'infinite' ? null : PAGE_SIZES[layout]
  return { version: 1, pages: size ? Array.from({ length: pages }, () => ({ ...size })) : [], strokes: [], texts: [], images: [], links: [] }
}

/** Reads stored content defensively (older or partial rows). */
export function normalizeContent(raw: unknown, layout: CanvasLayout): CanvasContent {
  const c = (raw && typeof raw === 'object' ? raw : {}) as Partial<CanvasContent>
  const pages = Array.isArray(c.pages) ? c.pages.filter((p) => p && p.w > 0 && p.h > 0) : []
  return {
    version: 1,
    pages: layout !== 'infinite' && pages.length === 0 ? emptyContent(layout).pages : pages,
    strokes: Array.isArray(c.strokes) ? c.strokes.filter((s) => Array.isArray(s?.points) && s.points.length >= 3) : [],
    texts: Array.isArray(c.texts) ? c.texts : [],
    images: Array.isArray(c.images) ? c.images : [],
    links: Array.isArray(c.links) ? c.links.filter((l) => l && typeof l.label === 'string' && l.target && typeof l.target === 'object') : [],
  }
}

/** Top-left corner of each page, stacked vertically and centred on x = 0. */
export function pageOrigins(pages: CanvasPage[]): { x: number; y: number }[] {
  const maxW = Math.max(0, ...pages.map((p) => p.w))
  let y = 0
  return pages.map((p) => {
    const o = { x: (maxW - p.w) / 2, y }
    y += p.h + PAGE_GAP
    return o
  })
}

/** Total size of the paged area. */
export function pagesBounds(pages: CanvasPage[]): { w: number; h: number } {
  return { w: Math.max(0, ...pages.map((p) => p.w)), h: pages.reduce((h, p) => h + p.h + PAGE_GAP, 0) - (pages.length ? PAGE_GAP : 0) }
}

/** Rounds stroke points to keep stored notes small (0.1 unit, pressure to 2 decimals). */
export function packPoints(points: number[]): number[] {
  return points.map((v, i) => (i % 3 === 2 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10))
}

/** Splits flat points into [x, y, pressure] triples. */
export function triples(points: number[]): [number, number, number][] {
  const out: [number, number, number][] = []
  for (let i = 0; i + 2 < points.length; i += 3) out.push([points[i], points[i + 1], points[i + 2]])
  return out
}

/** Distance from point p to segment ab. */
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/** True when the eraser at (x, y) with the given radius touches the stroke. */
export function strokeHit(stroke: CanvasStroke, x: number, y: number, radius: number): boolean {
  const pts = stroke.points
  const r = radius + stroke.size / 2
  if (pts.length < 6) return Math.hypot(pts[0] - x, pts[1] - y) <= r
  for (let i = 0; i + 5 < pts.length; i += 3) {
    if (segDist(x, y, pts[i], pts[i + 1], pts[i + 3], pts[i + 4]) <= r) return true
  }
  return false
}

/** Ids of the strokes the eraser touches. */
export function erase(strokes: CanvasStroke[], x: number, y: number, radius: number): Set<string> {
  return new Set(strokes.filter((s) => strokeHit(s, x, y, radius)).map((s) => s.id))
}

/** Adds points along long segments so a small eraser can't slip between them. */
function densify(points: number[], step: number): number[] {
  const out: number[] = []
  for (let i = 0; i + 2 < points.length; i += 3) {
    if (i > 0) {
      const [ax, ay, ap] = [points[i - 3], points[i - 2], points[i - 1]]
      const [bx, by, bp] = [points[i], points[i + 1], points[i + 2]]
      const n = Math.floor(Math.hypot(bx - ax, by - ay) / step)
      for (let k = 1; k < n; k++) {
        const t = k / n
        out.push(ax + (bx - ax) * t, ay + (by - ay) * t, ap + (bp - ap) * t)
      }
    }
    out.push(points[i], points[i + 1], points[i + 2])
  }
  return out
}

/**
 * Partial (pixel-style) eraser: removes only the parts of strokes under the
 * eraser circle, splitting a stroke into pieces where needed. Returns the same
 * array when nothing was touched.
 */
export function eraseParts(strokes: CanvasStroke[], x: number, y: number, radius: number, newId: () => string): CanvasStroke[] {
  let changed = false
  const out: CanvasStroke[] = []
  for (const s of strokes) {
    if (!strokeHit(s, x, y, radius)) {
      out.push(s)
      continue
    }
    changed = true
    const r = radius + s.size / 2
    const pts = densify(s.points, Math.max(0.5, radius / 2))
    let piece: number[] = []
    const pieces: number[][] = []
    for (let i = 0; i + 2 < pts.length; i += 3) {
      if (Math.hypot(pts[i] - x, pts[i + 1] - y) <= r) {
        if (piece.length) pieces.push(piece)
        piece = []
      } else {
        piece.push(pts[i], pts[i + 1], pts[i + 2])
      }
    }
    if (piece.length) pieces.push(piece)
    for (const [k, pc] of pieces.entries()) {
      // A lone point left at the edge of the eraser is just a speck; drop it.
      if (pc.length < 6 && s.points.length >= 6) continue
      out.push({ ...s, id: k === 0 && pieces.length === 1 ? s.id : newId(), points: packPoints(pc) })
    }
  }
  return changed ? out : strokes
}

/** Keeps at most `limit` snapshots for undo. */
export function pushHistory<T>(stack: T[], item: T, limit = 100): T[] {
  const next = [...stack, item]
  return next.length > limit ? next.slice(next.length - limit) : next
}

/** Size of the stored note in bytes (the database allows up to about 20 MB). */
export function contentBytes(c: CanvasContent): number {
  return new TextEncoder().encode(JSON.stringify(c)).length
}
export const MAX_CONTENT_BYTES = 15_000_000

/** Only web links that start with http(s) are allowed (no javascript: and the like). */
export function safeUrl(raw: string): string | null {
  const v = raw.trim()
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`
  try {
    const u = new URL(withScheme)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch {
    return null
  }
}

/** The emoji shown on a chip for each kind of link. */
export const LINK_ICONS: Record<LinkTarget['kind'], string> = { resource: '📖', topic: '🏷️', note: '📝', url: '🔗' }

/** Chip colours per kind (tint number; CSS variables, so light and dark both work). */
export const LINK_TINTS: Record<LinkTarget['kind'], number> = { resource: 1, topic: 3, note: 5, url: 2 }

/** Chip size in note units (label text plus an icon). */
export function linkSize(label: string): { w: number; h: number } {
  return { w: Math.min(410, 40 + Math.min(label.length, 44) * 8.3), h: 28 }
}

export interface View {
  x: number
  y: number
  zoom: number
}
export const MIN_ZOOM = 0.2
export const MAX_ZOOM = 6

/** A view that fits the paper's width into the screen (paged) or starts at the origin (endless). */
export function fitView(layout: CanvasLayout, content: CanvasContent, box: { w: number; h: number }): View {
  if (layout === 'infinite' || content.pages.length === 0) return { x: 24, y: 24, zoom: 1 }
  const b = pagesBounds(content.pages)
  const zoom = Math.min(1.5, Math.max(MIN_ZOOM, (box.w - 32) / b.w))
  return { x: (box.w - b.w * zoom) / 2, y: 16, zoom }
}
