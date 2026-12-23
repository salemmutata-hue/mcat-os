import { CONCEPT_1 } from './facts/concept1'
import { CONCEPT_2 } from './facts/concept2'
import { CONCEPT_3 } from './facts/concept3'
import { CONCEPT_4 } from './facts/concept4'
import { CONCEPT_5 } from './facts/concept5'
import { CONCEPT_6_TO_10 } from './facts/mind'

/**
 * The facts of Quick Recall, written as plain text so they are easy to check:
 *
 *   ## 4E.1              the AAMC subtopic
 *   @ Letters            a set: asked both ways (Z → protons, protons → Z)
 *   @> Metal or not?     a sorting set: asked only left to right
 *   Z | Number of protons
 *
 * Wrong choices come only from the same set, so within a set no line's right
 * side may also be true for another line's left side (and, for two-way sets,
 * the same backwards).
 */
export interface Fact {
  /** Subtopic code plus a short hash of the fact, so it survives reordering. */
  id: string
  code: string
  front: string
  back: string
  set: FactSet
  /** Right sides that would be true here too, so they are never offered as wrong choices. */
  never?: string[]
  /** A tempting wrong choice that is always offered. */
  lure?: string
}

export interface FactSet {
  title: string
  /** Asked only from left to right. */
  oneWay: boolean
  facts: Fact[]
}

/** A short, stable name for a fact inside its subtopic. */
export function hash(text: string): string {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  return (h >>> 0).toString(36)
}

export function parseFacts(text: string): Record<string, FactSet[]> {
  const out: Record<string, FactSet[]> = {}
  let code = ''
  let set: FactSet | null = null
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('## ')) {
      code = line.slice(3)
      if (out[code]) throw new Error(`${code} appears twice`)
      out[code] = []
      set = null
    } else if (line.startsWith('@')) {
      const oneWay = line.startsWith('@>')
      set = { title: line.slice(oneWay ? 2 : 1).trim(), oneWay, facts: [] }
      out[code].push(set)
    } else {
      const parts = line.split(' | ')
      if (!set || parts.length !== 2) throw new Error(`Can't read this line: ${line}`)
      set.facts.push({ id: `${code}:${hash(`${set.title}|${parts[0]}`)}`, code, front: parts[0], back: parts[1], set })
    }
  }
  return out
}

/** Every subtopic's sets, by AAMC outline code. */
export const FACTS: Record<string, FactSet[]> = parseFacts([CONCEPT_1, CONCEPT_2, CONCEPT_3, CONCEPT_4, CONCEPT_5, CONCEPT_6_TO_10].join('\n'))

export const factsOf = (codes: string[]): Fact[] => codes.flatMap((c) => (FACTS[c] ?? []).flatMap((s) => s.facts))
export const FACT_COUNT = factsOf(Object.keys(FACTS)).length
