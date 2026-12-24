import { hash, type Fact, type FactSet } from '@/features/quick-recall/facts'
import { DIAGRAM_TEXT } from './parts'

export interface Part {
  id: string
  name: string
  /** The spot in the drawing. */
  at: [number, number]
  /** Where its blank sits, by its left edge, right edge or middle. */
  blank: { x: number; y: number; side: 'l' | 'r' | 'm' }
  clue: string
  /** Other names that count when typed. */
  also: string[]
  /** The part this one lies inside of. */
  within?: string
  fact: Fact
}

export interface Diagram {
  id: string
  title: string
  emoji: string
  code: string
  group: string
  height: number
  about: string
  /** Names in the tray that belong to no blank. */
  extras: string[]
  parts: Part[]
}

export const GROUPS = [
  { id: 'body', title: '🫀 Organs and muscle' },
  { id: 'mind', title: '🧠 Nerves, brain and senses' },
  { id: 'cell', title: '🔬 Cells and DNA' },
  { id: 'paths', title: '🔥 Metabolic pathways' },
]

const pair = (s: string) => s.split(',').map(Number) as [number, number]

function parse(text: string): Diagram[] {
  return text.trim().split(/^## /m).slice(1).map((block) => {
    const [head, about, extras, ...lines] = block.trim().split('\n')
    const [id, title, emoji, code, group, height] = head.split(' | ')
    // Its cards sit in one set, so the wrong choices in a review are other parts of the same drawing.
    const set: FactSet = { title, oneWay: true, facts: [] }
    const parts = lines.map((line): Part => {
      const [key, name, at, blank, clue, also = '', within] = line.split('|').map((x) => x.trim())
      const [x, y, side] = blank.split(',')
      const fact: Fact = { id: `${code}:${hash(`label|${id}|${key}`)}`, code, front: `#${id}/${key}`, back: name, set }
      set.facts.push(fact)
      return { id: key, name, at: pair(at), blank: { x: Number(x), y: Number(y), side: side as Part['blank']['side'] }, clue, also: also.split(';').filter(Boolean), within: within?.replace('< ', ''), fact }
    })
    for (const p of parts) {
      const overlaps = parts.filter((o) => o.id === p.within || o.within === p.id).map((o) => o.name)
      if (overlaps.length) p.fact.never = overlaps
    }
    return { id, title, emoji, code, group, height: Number(height), about: about.slice(2), extras: extras.slice(2).split('; '), parts }
  })
}

export const DIAGRAMS = parse(DIAGRAM_TEXT)
export const diagramById = (id: string | null) => DIAGRAMS.find((d) => d.id === id)
/** Every part as a Quick Recall fact, so labels share its answers, its schedule and its Brain Model link. */
export const LABEL_FACTS: Fact[] = DIAGRAMS.flatMap((d) => d.parts.map((p) => p.fact))

/** The diagram and part a card such as "#heart/aorta" shows. */
export function spotOf(front: string): [Diagram, Part] {
  const [id, key] = front.slice(1).split('/')
  const d = diagramById(id)
  const part = d?.parts.find((p) => p.id === key)
  if (!d || !part) throw new Error(`No such spot: ${front}`)
  return [d, part]
}

/** "Bowman’s capsule" and "bowmans  Capsule" are the same answer. */
export const plain = (s: string) =>
  s.toLowerCase().replace(/α/g, 'alpha').normalize('NFD').replace(/\p{M}/gu, '').replace(/^the /, '').replace(/[’'.,()]/g, '').replace(/[-–\s]+/g, ' ').trim()

/** How many letters to add, drop, swap or change to get from a to b. */
export function typos(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}

/** Short names must be exact; longer ones may have a typo or two. Digits never slip. */
const slack = (name: string) => (name.length < 5 ? 0 : name.length < 10 ? 1 : 2)
const digits = (s: string) => s.replace(/\D/g, '')

/**
 * The part of the diagram a typed name means, or null when it is none of them
 * or could be two. The closest name wins, so "efferent" is never taken for
 * "afferent", and every part is considered, not only the one asked.
 */
export function readName(d: Diagram, typed: string): Part | null {
  const said = plain(typed)
  if (!said) return null
  let best: { part: Part | null; off: number } | null = null
  // The names that don't belong count too: RNA polymerase is no slip for DNA polymerase.
  const names = [...d.parts.flatMap((part) => [part.name, ...part.also].map((n) => ({ part, name: plain(n) }))), ...d.extras.map((n) => ({ part: null, name: plain(n) }))]
  for (const { part, name } of names) {
    const off = typos(said, name)
    if (off > slack(name) || digits(said) !== digits(name)) continue
    if (!best || off < best.off) best = { part, off }
    else if (off === best.off && best.part !== part) best = { part: null, off }
  }
  return best?.part ?? null
}

/** True but too broad, like "frontal lobe" for the motor cortex. */
export const tooBroad = (asked: Part, given: Part | null) => Boolean(given && asked.within === given.id)

/** Splits a long name over two lines, near its middle. */
export function linesOf(name: string): string[] {
  if (name.length < 14 || !name.includes(' ')) return [name]
  const words = name.split(' ')
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return cuts.sort((a, b) => Math.max(...a.map((l) => l.length)) - Math.max(...b.map((l) => l.length)))[0]
}

const LETTER = 6.4
/** The size of a label with these lines (null = still blank), in drawing units. */
export function boxOf(blank: Part['blank'], lines: string[] | null) {
  const w = lines ? Math.max(...lines.map((l) => l.length)) * LETTER + 12 : 38
  const h = lines?.length === 2 ? 34 : 24
  return { x: blank.side === 'l' ? blank.x : blank.side === 'r' ? blank.x - w : Math.min(Math.max(blank.x - w / 2, 2), 398 - w), y: blank.y - h / 2, w, h }
}
