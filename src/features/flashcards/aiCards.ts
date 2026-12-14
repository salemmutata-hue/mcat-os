import { categoryTitle } from '@/data/curriculum'
import type { Flashcard, GeneratedCard, NewFlashcard, PhotoCardResult, Resource, ResourceSection } from '@/data/types'
import { isTeachingSource } from '@/features/practice-sets/generate'

/** Pages sent to the AI per request: a chapter is split into parts of this size. */
export const PART_PAGES = 15
export const CARD_COUNTS = [10, 15, 20, 25] as const

/** One part of a read chapter that cards can be written from. */
export interface ChapterPart {
  /** Stable id of the part, stored on the cards as `section:<id>:<first page>`. */
  ref: string
  section: ResourceSection
  resource: Resource
  start: number
  end: number
  label: string
}

/**
 * The read chapters of textbooks and review books tagged with `code`, split
 * into parts of at most PART_PAGES pages. Question files are never used, so
 * their questions can't be copied onto cards.
 */
export function chapterParts(sections: ResourceSection[], resources: Resource[], code: string): ChapterPart[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const out: ChapterPart[] = []
  for (const section of sections) {
    const resource = byId.get(section.resource_id)
    if (!resource || !isTeachingSource(resource) || !section.category_codes.includes(code)) continue
    for (let start = section.start_page; start <= section.end_page; start += PART_PAGES) {
      const end = Math.min(section.end_page, start + PART_PAGES - 1)
      const pages = start === end ? `p. ${start}` : `p. ${start}–${end}`
      out.push({ ref: `section:${section.id}:${start}`, section, resource, start, end, label: `${resource.title}${section.heading ? ` · ${section.heading}` : ''} · ${pages}` })
    }
  }
  return out.sort((a, b) => a.resource.title.localeCompare(b.resource.title) || a.start - b.start)
}

/** AAMC codes that have read chapters, with how many. */
export function codesWithChapters(sections: ResourceSection[], resources: Resource[]): { code: string; count: number }[] {
  const teaching = new Set(resources.filter(isTeachingSource).map((r) => r.id))
  const counts = new Map<string, number>()
  for (const s of sections) {
    if (!teaching.has(s.resource_id)) continue
    for (const c of s.category_codes) counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  return [...counts].map(([code, count]) => ({ code, count })).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }))
}

/** Parts that already have AI cards. */
export function usedParts(cards: Pick<Flashcard, 'source' | 'source_ref'>[]): Set<string> {
  return new Set(cards.filter((c) => c.source === 'ai' && c.source_ref).map((c) => c.source_ref!))
}

export function defaultDeck(part: ChapterPart, code: string): string {
  return (part.section.heading?.trim() || `${code} ${categoryTitle(code)}`).slice(0, 120)
}

/** Cards to save: the back ends with the book and page the answer comes from. */
export function toNewCards(cards: GeneratedCard[], part: ChapterPart, deck: string, topicId: string | null = null): NewFlashcard[] {
  return cards.map((c) => {
    const pages = c.pages.length > 1 ? `pp. ${c.pages.join(', ')}` : `p. ${c.pages[0]}`
    return {
      front: c.front,
      back: `${c.back}\n\n(${part.resource.title}, ${pages})`.slice(0, 10000),
      deck,
      category_code: c.code,
      topic_id: topicId,
      source: 'ai',
      source_ref: part.ref,
    }
  })
}

/** The cards you kept from a photo, labelled AI and with the photo's name. */
export function photoToNewCards(d: { cards: PhotoCardResult['cards']; keep: boolean[]; deck: string; name: string }): NewFlashcard[] {
  return d.cards
    .filter((_, i) => d.keep[i])
    .map((c) => ({ front: c.front, back: c.back, deck: d.deck.trim(), category_code: c.code, source: 'ai' as const, source_ref: `photo:${d.name}`.slice(0, 300), extra: `AI card from your photo "${d.name.slice(0, 120)}".` }))
}

