import type { Equation } from '@/features/equations/equations'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { entryByCode } from '@/features/content-map/contentMap'
import { COURSE, learnSubtopic, OUTLINES } from '@/features/learn/content/library'
import type { Lesson, LearnSubtopic, Slide, StepVisual } from '@/features/learn/types'
import { equationsFor } from './equationsFor'
import { EXTRAS } from './extras'
import { TABLES } from './tables'

/**
 * Summary sheets are put together from the lessons themselves (the lines to
 * remember, the bold facts, the match pairs, the mnemonics, the mind map), so
 * a sheet always says what its lessons say and a new subtopic gets a sheet
 * without extra work. `extras.ts` adds hand-made comparison tables.
 */

export interface SheetTable {
  title: string
  emoji: string
  head: string[]
  /** The first cell of a row is its name; the others can be covered. */
  rows: string[][]
}

export interface Formula {
  name: string
  tex: string
  note?: string
}

export interface SheetExtra {
  tables: SheetTable[]
  /** Replaces the formulas picked up from the lessons. */
  formulas?: Formula[]
  traps?: string[]
}

export interface Notes {
  title: string
  points: string[]
}

export interface Figure extends Notes {
  visual: StepVisual
  /** The step that shows the finished picture. */
  step: number
}

export interface LessonBox {
  id: string
  title: string
  emoji: string
  remember: string[]
  notes: Notes[]
  figures: Figure[]
  pairs: [string, string][]
  mnemonics: { phrase: string; parts: { cue: string; means: string }[] }[]
}

export interface Branch {
  label: string
  note: string
  kids: { label: string; note: string }[]
}

export interface Sheet {
  code: string
  name: string
  hook: string
  branches: Branch[]
  tables: SheetTable[]
  formulas: Formula[]
  traps: string[]
  boxes: LessonBox[]
}

const LONG = 260
const isMath = (t: string) => t.trimStart().startsWith('$$')
const hasBold = (t: string) => t.includes('**')

/** Splits on sentence ends, but not after a list number ("1. "). */
const sentences = (t: string) => t.split(/(?<=[^\d][.!?](?:\*\*)?)\s+(?=[A-Z*])/)

/** The paragraphs of a slide that carry a bold fact; long ones are cut to the sentences that do. */
export function keyPoints(paragraphs: string[]): string[] {
  const out: string[] = []
  paragraphs.forEach((raw, i) => {
    if (isMath(raw) || !hasBold(raw)) return
    let t = raw.replace(/^•\s*/, '').trim()
    if (t.length > LONG) t = sentences(t).filter(hasBold).join(' ')
    if (t.endsWith(':')) {
      const next = paragraphs[i + 1]
      const leadsOn = next !== undefined && !isMath(next) && hasBold(next)
      if (!leadsOn) t = `${t.slice(0, -1)}.`
    }
    out.push(t)
  })
  return out
}

const isKind = <K extends Slide['kind']>(k: K) => (s: Slide): s is Extract<Slide, { kind: K }> => s.kind === k

function lessonBox(l: Lesson): LessonBox {
  const teach = l.slides.filter(isKind('teach'))
  return {
    id: l.id,
    title: l.title,
    emoji: l.emoji,
    remember: teach.flatMap((s) => (s.remember ? [s.remember] : [])),
    notes: teach.map((s) => ({ title: s.title, points: keyPoints(s.text) })).filter((n) => n.points.length > 0),
    figures: l.slides.filter(isKind('animate')).map((s) => ({ title: s.title, points: keyPoints(s.steps), visual: s.visual, step: s.steps.length - 1 })),
    pairs: l.slides.filter(isKind('match')).flatMap((s) => s.pairs),
    mnemonics: l.slides.filter(isKind('mnemonic')).map((s) => ({ phrase: s.phrase, parts: s.parts })),
  }
}

/** Displayed formulas in the lessons, named after the slide they are on. */
function lessonFormulas(sub: LearnSubtopic): Formula[] {
  return sub.lessons.flatMap((l) =>
    l.slides.filter(isKind('teach')).flatMap((s) => s.text.filter(isMath).map((t) => ({ name: s.title, tex: t.trim().replace(/^\$\$|\$\$$/g, '') }))),
  )
}

const fromEquation = (e: Equation): Formula => ({ name: e.name, tex: e.tex, note: e.tip ? `${e.vars}. ${e.tip}` : e.vars })

function build(sub: LearnSubtopic): Sheet {
  const x = EXTRAS[sub.code]
  const root = sub.mindMap.find((n) => n.parent < 0)
  const kids = (id: number | undefined) => sub.mindMap.filter((n) => n.parent === id)
  return {
    code: sub.code,
    name: entryByCode(sub.code)?.name ?? sub.code,
    hook: sub.hook,
    branches: kids(root?.id).map((b) => ({ label: b.label, note: b.note ?? '', kids: kids(b.id).map((k) => ({ label: k.label, note: k.note ?? '' })) })),
    tables: x?.tables ?? TABLES[sub.code] ?? [],
    formulas: x?.formulas ?? [...lessonFormulas(sub), ...equationsFor(sub.code).map(fromEquation)],
    traps: x?.traps ?? [],
    boxes: sub.lessons.map(lessonBox),
  }
}

const cache = new Map<string, Sheet>()

/** The sheet of a subtopic, or undefined while its lessons aren't built or loaded (useLessons). */
export function sheetFor(code: string): Sheet | undefined {
  const sub = learnSubtopic(code)
  if (!sub) return undefined
  const hit = cache.get(code)
  if (hit) return hit
  const made = build(sub)
  cache.set(code, made)
  return made
}

export interface TopicSheet {
  code: string
  title: string
  concept: number
  /** Every subtopic of the topic, in study order; no sheet yet means no lessons yet (or not loaded). */
  parts: { code: string; name: string; sheet?: Sheet }[]
  tables: SheetTable[]
}

/** The one-page sheet for a whole topic (an AAMC content category such as 4E). */
export function topicSheet(code: string): TopicSheet | undefined {
  const cat = CONTENT_CATEGORIES.find((c) => c.code === code)
  if (!cat) return undefined
  const parts = COURSE.filter((e) => e.category === code).map((e) => ({ code: e.code, name: e.name, sheet: sheetFor(e.code) }))
  return {
    code,
    title: cat.title,
    concept: cat.concept,
    parts,
    // Without tables of its own, a topic shows the first one of each subtopic.
    tables: EXTRAS[code]?.tables ?? parts.flatMap((p) => p.sheet?.tables.slice(0, 1) ?? []),
  }
}

/** Every topic, in the order the course teaches them. */
export const TOPIC_CODES = [...new Set(COURSE.map((e) => e.category))]

/** Subtopics that have a sheet, in study order. */
export const SHEET_CODES = OUTLINES.map((s) => s.code)

const plain = (t: string) => t.replace(/\*\*/g, '')

/** Every line on a sheet as plain text, for search. */
export function sheetLines(s: Sheet): string[] {
  return [
    s.name,
    ...s.branches.flatMap((b) => [`${b.label}: ${b.note}`, ...b.kids.map((k) => `${k.label}: ${k.note}`)]),
    ...s.tables.flatMap((t) => [t.title, ...t.rows.map((r) => r.join(' · '))]),
    ...s.formulas.map((f) => f.name),
    ...s.traps,
    ...s.boxes.flatMap((b) => [
      b.title,
      ...b.remember,
      ...b.pairs.map((p) => p.join(': ')),
      ...[...b.notes, ...b.figures].flatMap((n) => [n.title, ...n.points]),
      ...b.mnemonics.flatMap((m) => [m.phrase, ...m.parts.map((p) => `${p.cue}: ${p.means}`)]),
    ]),
  ].map(plain)
}

export interface Hit {
  code: string
  name: string
  line: string
}

/** Loaded sheets with a line that holds every word; matches in the name come first. */
export function searchSheets(query: string): Hit[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const has = (t: string) => words.every((w) => t.toLowerCase().includes(w))
  const hits: Hit[] = []
  for (const code of SHEET_CODES) {
    const s = sheetFor(code)
    if (!s) continue
    const line = sheetLines(s).find(has)
    if (line !== undefined) hits.push({ code, name: s.name, line })
  }
  return hits.sort((a, b) => Number(has(b.name)) - Number(has(a.name)))
}
