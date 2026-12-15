import { CONFUSIONS, type ConfusionPair } from '@/features/confusions/library'
import { entryByCode } from '@/features/content-map/contentMap'
import { LAB_MODULES } from '@/features/lab/modules'
import type { LabModule } from '@/features/lab/types'
import { LIBRARY, type LibraryMnemonic } from '@/features/mnemonics/library'

/**
 * "See it, fix it": for the AAMC codes of a question or topic, the visual
 * material MCAT OS already has. Codes may be categories (1A) or Content Map
 * subtopics (1A.4). An exact subtopic match ranks first, then the same category.
 */

export const categoryOf = (code: string) => code.split('.')[0]

export interface SeeIt {
  labs: LabModule[]
  confusions: ConfusionPair[]
  /** Built-in mnemonics are filed by AAMC category: how many each category has. */
  mnemonics: { category: string; count: number; titles: string[] }[]
  /** Content Map subtopics to open (only codes that exist in the outline). */
  topics: { code: string; name: string }[]
}

/**
 * 2 = same subtopic, 1 = same category (only when the question or item is
 * coded by category alone, so 5D.8 alcohols never pulls in 5D.2 proteins), 0 = unrelated.
 */
function score(itemCodes: string[], codes: string[]): number {
  let best = 0
  for (const c of codes) {
    for (const i of itemCodes) {
      if (i === c) return 2
      if (categoryOf(i) === categoryOf(c) && (!c.includes('.') || !i.includes('.'))) best = 1
    }
  }
  return best
}

function pick<T>(items: T[], codesOf: (t: T) => string[], codes: string[], max: number): T[] {
  return items
    .map((t, i) => ({ t, s: score(codesOf(t), codes), i }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, max)
    .map((x) => x.t)
}

export function seeItFor(codes: string[], max = 3): SeeIt {
  const clean = [...new Set(codes.filter(Boolean))]
  if (!clean.length) return { labs: [], confusions: [], mnemonics: [], topics: [] }
  return {
    labs: pick(LAB_MODULES, (m) => m.codes, clean, max),
    confusions: pick(CONFUSIONS, (p) => p.codes, clean, max),
    mnemonics: [...new Set(clean.map(categoryOf))]
      .map((category) => {
        const list = LIBRARY.filter((m: LibraryMnemonic) => m.codes.includes(category))
        return { category, count: list.length, titles: list.slice(0, 2).map((m) => m.title) }
      })
      .filter((m) => m.count > 0),
    topics: clean.filter((c) => c.includes('.')).map((c) => ({ code: c, name: entryByCode(c)?.name ?? c })),
  }
}

export const isEmpty = (s: SeeIt) => !s.labs.length && !s.confusions.length && !s.mnemonics.length && !s.topics.length
