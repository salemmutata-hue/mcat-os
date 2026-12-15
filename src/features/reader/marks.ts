import type { BookMark, BookStroke } from '@/data/types'
import { HIGHLIGHT_COLORS, INK_COLORS } from '@/features/canvas/model'

/** Highlighter colours for selected text, and pen colours, shared with handwritten notes. */
export const MARK_COLORS = HIGHLIGHT_COLORS
export const PEN_COLORS = INK_COLORS
/** Pen widths as a fraction of the page width (thin, medium, thick). */
export const PEN_SIZES = [0.0025, 0.0045, 0.008] as const

/** A colour safe to put in a style (a 6-digit hex), else the first highlighter colour. */
export function safeColor(c: string | null | undefined, fallback: string = MARK_COLORS[0]): string {
  return c && /^#[0-9a-f]{6}$/i.test(c) ? c : fallback
}

type Box = { left: number; top: number; width: number; height: number }
export type Rect = [number, number, number, number]

const round = (n: number) => Math.round(n * 10000) / 10000

/**
 * Turns the boxes of a text selection (screen pixels) into rectangles as
 * fractions of the page, so they line up at any zoom. Tiny boxes are dropped
 * and boxes on the same line that touch are joined into one.
 */
export function selectionRects(boxes: Box[], page: Box): Rect[] {
  if (page.width <= 0 || page.height <= 0) return []
  const inside = boxes
    .filter((b) => b.width > 1 && b.height > 1)
    .map((b) => {
      const l = Math.max(b.left, page.left)
      const t = Math.max(b.top, page.top)
      const r = Math.min(b.left + b.width, page.left + page.width)
      const bo = Math.min(b.top + b.height, page.top + page.height)
      return { l, t, r, b: bo }
    })
    .filter((b) => b.r - b.l > 1 && b.b - b.t > 1)
    .sort((a, b) => a.t - b.t || a.l - b.l)
  const lines: { l: number; t: number; r: number; b: number }[] = []
  for (const b of inside) {
    const last = lines[lines.length - 1]
    const h = Math.min(b.b - b.t, last ? last.b - last.t : Infinity)
    const sameLine = last && Math.abs((b.t + b.b) / 2 - (last.t + last.b) / 2) < h * 0.5
    if (last && sameLine && b.l <= last.r + h) {
      last.l = Math.min(last.l, b.l)
      last.r = Math.max(last.r, b.r)
      last.t = Math.min(last.t, b.t)
      last.b = Math.max(last.b, b.b)
    } else lines.push({ ...b })
  }
  return lines.map((b) => [round((b.l - page.left) / page.width), round((b.t - page.top) / page.height), round((b.r - b.l) / page.width), round((b.b - b.t) / page.height)])
}

/** Cleans selected text for saving: single spaces, rejoined hyphenated words, at most 5000 characters. */
export function cleanQuote(text: string): string {
  return text.replace(/(\w)-\s*\n\s*(\w)/g, '$1$2').replace(/\s+/g, ' ').trim().slice(0, 5000)
}

/** Point (fractions of the page width) to a flat stroke list entry. */
export function addPoint(points: number[], x: number, y: number, pressure: number): number[] {
  const n = points.length
  // Skip points that barely moved: keeps saved ink small.
  if (n >= 3 && Math.hypot(points[n - 3] - x, points[n - 2] - y) < 0.0008) return points
  return [...points, round(x), round(y), Math.round((pressure || 0.5) * 100) / 100]
}

/** Strokes left after erasing at (x, y) with a radius, all as fractions of the page width. */
export function eraseAt(strokes: BookStroke[], x: number, y: number, radius: number): BookStroke[] {
  return strokes.filter((s) => {
    for (let i = 0; i + 1 < s.points.length; i += 3) {
      if (Math.hypot(s.points[i] - x, s.points[i + 1] - y) <= radius + s.size) return false
    }
    return true
  })
}

/** Marks grouped by page, in reading order. */
export function byPage(marks: BookMark[]): Map<number, BookMark[]> {
  const out = new Map<number, BookMark[]>()
  for (const m of marks) out.set(m.page, [...(out.get(m.page) ?? []), m])
  return out
}

/** Highlights and notes for the side list (ink has nothing to read). */
export function listedMarks(marks: BookMark[]): BookMark[] {
  return marks.filter((m) => m.kind !== 'ink' || (m.data.strokes?.length ?? 0) > 0)
}

/** Text for a flashcard made from a highlight: the quote on the back, a prompt on the front. */
export function cardFromHighlight(m: Pick<BookMark, 'quote' | 'note' | 'page'>, bookTitle: string): { front: string; back: string; extra: string } {
  const quote = m.quote?.trim() ?? ''
  const front = m.note?.trim() || `Explain: “${quote.length > 120 ? `${quote.slice(0, 117)}…` : quote}”`
  return { front, back: quote, extra: `From ${bookTitle}, p. ${m.page}` }
}

/** The page to open: ?page= in the link, else where you stopped last time, else 1. */
export function startPage(param: string | null, saved: number | null, pages: number): number {
  const n = Number(param) || saved || 1
  return Math.min(Math.max(1, Math.round(n)), Math.max(1, pages))
}

/** The highlight under a point (fractions of the page), if any; the newest wins. */
export function highlightAt(marks: BookMark[], x: number, y: number): BookMark | null {
  for (let i = marks.length - 1; i >= 0; i--) {
    const m = marks[i]
    if (m.kind !== 'highlight') continue
    if (m.data.rects?.some(([l, t, w, h]) => x >= l && x <= l + w && y >= t && y <= t + h)) return m
  }
  return null
}

/** The tagged section the reader was opened at (`?page=13&end=24`), if any. */
export function sectionOf(params: URLSearchParams): { start: number; end: number } | null {
  const start = Math.round(Number(params.get('page')))
  const end = Math.round(Number(params.get('end')))
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 1 || end <= start) return null
  return { start, end }
}
