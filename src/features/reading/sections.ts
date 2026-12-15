import type { SectionText } from '@/data/types'

/**
 * Splits a book's pages into sections for tagging. A new section starts at a
 * page that begins like a chapter ("Chapter 3", "Unit 2", "Section 4"), and
 * no section is longer than MAX_SECTION_PAGES. Each section's text is a
 * sample (the start of its first pages) to keep AI costs low.
 */
export const MAX_SECTION_PAGES = 12
export const SAMPLE_CHARS = 3000

const CHAPTER_START = /^\s*(chapter|unit|section|lesson|part)\s+([0-9]+|[ivxlc]+)\b/i

export function splitIntoSections(pages: string[]): SectionText[] {
  const sections: SectionText[] = []
  let start = -1
  const close = (endIndex: number) => {
    if (start < 0) return
    // Trim empty pages at the end of the range.
    let end = endIndex
    while (end > start && !pages[end].trim()) end--
    const text = sampleText(pages.slice(start, end + 1))
    if (text) sections.push({ start_page: start + 1, end_page: end + 1, text })
    start = -1
  }
  pages.forEach((text, i) => {
    if (!text.trim()) return
    if (start < 0) {
      start = i
      return
    }
    if (CHAPTER_START.test(text) || i - start >= MAX_SECTION_PAGES) {
      close(i - 1)
      start = i
    }
  })
  close(pages.length - 1)
  return sections
}

/** The start of the first page, plus the start of the following pages, up to SAMPLE_CHARS. */
export function sampleText(pages: string[]): string {
  const nonEmpty = pages.map((p) => p.trim()).filter(Boolean)
  if (!nonEmpty.length) return ''
  let out = nonEmpty[0].slice(0, 1500)
  const per = Math.max(200, Math.floor((SAMPLE_CHARS - out.length) / Math.max(1, nonEmpty.length - 1)))
  for (const p of nonEmpty.slice(1)) {
    if (out.length >= SAMPLE_CHARS) break
    out += '\n…\n' + p.slice(0, per)
  }
  return out.slice(0, SAMPLE_CHARS)
}

/** Rough token estimate (about 4 characters per token) for cost previews. */
export function estimateTokens(sections: SectionText[]): number {
  return Math.ceil(sections.reduce((n, s) => n + s.text.length, 0) / 4) + sections.length * 60 + 900
}

/** Groups sections into batches the AI function accepts. */
export function batches<T>(items: T[], size = 25): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out
}

/** "13–24", or "7" for a one-page section. */
export const pageRange = (s: { start_page: number; end_page: number }) => (s.start_page === s.end_page ? `${s.start_page}` : `${s.start_page}–${s.end_page}`)
