import { createContext, useContext } from 'react'
import { LABEL_FACTS } from '@/features/label/diagrams'
import { factsOf, type Fact } from '@/features/quick-recall/facts'
import type { RecallRecord } from '@/features/quick-recall/recall'
import { isDrawn } from '@/features/quick-recall/themes/drawn'
import { THEME_FACTS } from '@/features/quick-recall/themes/themes'
import type { Sheet } from './sheet'

/**
 * Weak spots: the Quick Recall facts you got wrong the last time you met them.
 * They are listed on top of a sheet and marked where the sheet says them.
 */
export interface Missed {
  fact: Fact
  /** Wrong among the last `of` answers. */
  wrong: number
  of: number
}

/** What you missed in these subtopics, most often missed first. One right answer takes a fact off the list. */
export function missedIn(rec: RecallRecord, codes: string[]): Missed[] {
  const wanted = new Set(codes.filter((c) => rec.facts[c]))
  if (!wanted.size) return []
  const all = new Map([...factsOf([...wanted]), ...[...THEME_FACTS, ...LABEL_FACTS].filter((f) => wanted.has(f.code))].map((f) => [f.id, f]))
  return [...all.values()]
    .flatMap((fact) => {
      const answers = rec.facts[fact.code]?.[fact.id.slice(fact.code.length + 1)] ?? ''
      return answers.endsWith('0') ? [{ fact, wrong: answers.split('0').length - 1, of: answers.length }] : []
    })
    .sort((a, b) => b.wrong - a.wrong)
}

/** A line of a sheet: a sentence, or the cells of a row whose first cell is its name. */
export type Line = string[]
export const lineKey = (line: Line) => line.join(' | ')

/** The lines to mark, by `lineKey`. */
export const MarksContext = createContext<ReadonlySet<string>>(new Set())

/** Colours a line that says something you missed; `Flag` puts the 🎯 in front of it. */
export function useMarked() {
  const marks = useContext(MarksContext)
  return (line: Line) => marks.has(lineKey(line)) && 'rounded bg-danger-soft'
}

const FILLER = new Set('a an the of in on at to and or is are be by for with from its it as that this into not no than you your'.split(' '))

/** The words that carry meaning. One-letter symbols keep their case, because N and n differ. */
function words(text: string): string[] {
  const found = text.replace(/\*/g, '').replace(/[’']s\b/g, '').match(/[\p{L}\p{N}⁺⁻⁰-₿°]+/gu) ?? []
  return [...new Set(found.map((w) => (w.length === 1 ? w : w.toLowerCase().replace(/(?<=\w{3})s$/, ''))).filter((w) => !FILLER.has(w)))]
}

/** What a line is about: a row's name, or the bold words a sentence opens with. */
const nameOf = (line: Line) => (line.length > 1 ? line[0] : (/^\*\*(.+?)\*\*/.exec(line[0])?.[1] ?? ''))

const isNumber = (w: string) => /^\d+°?$/.test(w)
/** A bare number alone proves nothing: "1 GTP → 1 ATP" isn't every line with a 1. */
const says = (some: string[], all: Set<string>) => some.some((w) => !isNumber(w) && all.has(w))
const share = (some: string[], all: Set<string>) => (some.length ? some.filter((w) => all.has(w)).length / some.length : 0)

/** 0 when the line doesn't say the fact; otherwise higher is a better match. */
function match(front: string[], back: string[], line: Set<string>, name: string): number {
  const f = share(front, line)
  const b = share(back, line)
  if (Math.max(f, b) === 1 && Math.min(f, b) >= 0.5 && ((f === 1 && b === 1) || (says(front, line) && says(back, line)))) return 1 + Math.min(f, b)
  return name && (name === front.join(' ') || name === back.join(' ')) ? 1 : 0
}

const MOST = 3

/** The lines of a sheet that say one of the missed facts, at most three per fact. */
export function marksFor(sheet: Sheet, missed: Missed[]): Set<string> {
  const marks = new Set<string>()
  const facts = missed.filter((m) => m.fact.code === sheet.code && !isDrawn(m.fact.front) && !isDrawn(m.fact.back))
  if (!facts.length) return marks
  const lines = rowsOf(sheet).map((l) => ({ key: lineKey(l), words: new Set(words(l.join(' '))), name: words(nameOf(l)).join(' ') }))
  for (const { fact } of facts) {
    const front = words(fact.front)
    const back = words(fact.back)
    lines
      .map((l) => ({ key: l.key, score: match(front, back, l.words, l.name) }))
      .filter((l) => l.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MOST)
      .forEach((l) => marks.add(l.key))
  }
  return marks
}

/** Every line that can be marked, split the way the sheet shows it. */
export function rowsOf(s: Sheet): Line[] {
  return [
    ...s.branches.flatMap((b) => [[b.label, b.note], ...b.kids.map((k) => [k.label, k.note])]),
    ...s.tables.flatMap((t) => t.rows),
    ...s.traps.map((t) => [t]),
    ...s.boxes.flatMap((b) => [
      ...b.remember.map((r) => [r]),
      ...[...b.notes, ...b.figures].flatMap((n) => n.points.map((p) => [p])),
      ...b.pairs,
      ...b.mnemonics.flatMap((m) => m.parts.map((p) => [p.cue, p.means])),
    ]),
  ]
}
