import { isConfident } from '@/data/catalog'
import { categoryTitle, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { PracticeQuestion } from '@/data/types'

/**
 * What kinds of questions you keep missing, worked out from your real answers.
 * Every figure carries the number of answers behind it, and groups with too few
 * answers are listed separately instead of being ranked.
 */

/** A group needs at least this many answers before it is ranked as weak or strong. */
export const MIN_ANSWERS = 5

/** AAMC Scientific Inquiry and Reasoning Skills. */
export const SKILLS: Record<number, string> = {
  1: 'Knowledge of scientific concepts',
  2: 'Scientific reasoning and problem solving',
  3: 'Research design and execution',
  4: 'Data and statistical reasoning',
}

/** AAMC pace in seconds per question: 95 min / 59 science, 90 min / 53 CARS. */
export const PACE_SECONDS = { science: (95 * 60) / 59, cars: (90 * 60) / 53 }

/** Slower than 1.5× the AAMC pace counts as slow; under 25 s counts as rushed. */
export const SLOW_FACTOR = 1.5
export const RUSHED_SECONDS = 25

export type Answered = Pick<PracticeQuestion, 'id' | 'set_id' | 'question_type' | 'skill' | 'category_codes' | 'is_correct' | 'confidence' | 'time_seconds' | 'answered_at'>

export interface Group {
  key: string
  label: string
  n: number
  missed: number
  missRate: number
}

export interface MissKind {
  id: 'confident' | 'unsure' | 'slow' | 'rushed'
  label: string
  hint: string
  count: number
}

export interface Analysis {
  answered: number
  missed: number
  missRate: number | null
  /** Areas (AAMC content categories and CARS skills) with enough answers, worst first. */
  areas: Group[]
  /** Areas with fewer than MIN_ANSWERS answers. */
  fewAreas: Group[]
  sections: Group[]
  skills: Group[]
  formats: Group[]
  /** How your misses happened: sure-but-wrong, unsure, slow, rushed. */
  kinds: MissKind[]
  /** Right answers that were guesses: worth reviewing too. */
  luckyRight: number
  /** Misses that had a confidence rating at all (kinds 'confident' + 'unsure' add up to this). */
  ratedMisses: number
  timedMisses: number
}

export function isCars(q: Pick<PracticeQuestion, 'category_codes'>): boolean {
  return q.category_codes.some((c) => c.startsWith('CARS'))
}

export function isSlow(q: Pick<PracticeQuestion, 'category_codes' | 'time_seconds'>): boolean {
  if (q.time_seconds == null) return false
  return q.time_seconds > SLOW_FACTOR * (isCars(q) ? PACE_SECONDS.cars : PACE_SECONDS.science)
}

export function isRushed(q: Pick<PracticeQuestion, 'time_seconds'>): boolean {
  return q.time_seconds != null && q.time_seconds < RUSHED_SECONDS
}

function group(list: Answered[], keysOf: (q: Answered) => string[], labelOf: (key: string) => string): Group[] {
  const map = new Map<string, { n: number; missed: number }>()
  for (const q of list) {
    for (const k of new Set(keysOf(q))) {
      const g = map.get(k) ?? { n: 0, missed: 0 }
      g.n++
      if (q.is_correct === false) g.missed++
      map.set(k, g)
    }
  }
  return [...map.entries()].map(([key, g]) => ({ key, label: labelOf(key), n: g.n, missed: g.missed, missRate: g.missed / g.n }))
}

const worstFirst = (a: Group, b: Group) => b.missRate - a.missRate || b.missed - a.missed || a.key.localeCompare(b.key)

const SECTION_LABEL: Record<SectionId, string> = { cp: 'Chem/Phys', cars: 'CARS', bb: 'Bio/Biochem', ps: 'Psych/Soc' }

export function analyse(questions: Answered[]): Analysis {
  const list = questions.filter((q) => q.is_correct != null)
  const misses = list.filter((q) => q.is_correct === false)
  const allAreas = group(list, (q) => q.category_codes, categoryTitle)
  const rated = misses.filter((q) => q.confidence != null)
  const timed = misses.filter((q) => q.time_seconds != null)
  const kinds: MissKind[] = [
    { id: 'confident', label: 'Sure, but wrong', hint: 'You felt confident. Usually a gap or a mix-up in the content itself, so review the idea, not just the question.', count: rated.filter((q) => isConfident(q.confidence!)).length },
    { id: 'unsure', label: 'Unsure or guessed', hint: "You knew you didn't know. Shore up the content, then practise.", count: rated.filter((q) => !isConfident(q.confidence!)).length },
    { id: 'slow', label: 'Slow and wrong', hint: `Took over ${SLOW_FACTOR}× the AAMC pace. Often a long calculation or a passage you got lost in.`, count: timed.filter(isSlow).length },
    { id: 'rushed', label: 'Rushed', hint: `Answered in under ${RUSHED_SECONDS} seconds. Slow down and reread the question stem.`, count: timed.filter(isRushed).length },
  ]
  return {
    answered: list.length,
    missed: misses.length,
    missRate: list.length ? misses.length / list.length : null,
    areas: allAreas.filter((g) => g.n >= MIN_ANSWERS).sort(worstFirst),
    fewAreas: allAreas.filter((g) => g.n < MIN_ANSWERS).sort((a, b) => b.missed - a.missed || a.key.localeCompare(b.key)),
    sections: group(list, (q) => q.category_codes.map(sectionOfCategory).filter((s): s is SectionId => s != null), (k) => SECTION_LABEL[k as SectionId] ?? k).sort(worstFirst),
    skills: group(list, (q) => (q.skill != null && SKILLS[q.skill] ? [String(q.skill)] : []), (k) => `Skill ${k}: ${SKILLS[Number(k)]}`).sort((a, b) => a.key.localeCompare(b.key)),
    formats: group(list, (q) => [q.question_type], (k) => (k === 'passage' ? 'Passage questions' : 'Stand-alone (discrete) questions')).sort((a, b) => a.key.localeCompare(b.key)),
    kinds,
    luckyRight: list.filter((q) => q.is_correct && q.confidence != null && !isConfident(q.confidence)).length,
    ratedMisses: rated.length,
    timedMisses: timed.length,
  }
}

/** Keeps only the answers that belong to the given practice sets (one exam's sections). */
export function scopeToSets<T extends Pick<PracticeQuestion, 'set_id'>>(questions: T[], setIds: string[] | null): T[] {
  if (!setIds) return questions
  const ids = new Set(setIds)
  return questions.filter((q) => ids.has(q.set_id))
}

export function pct(x: number): string {
  return `${Math.round(x * 100)}%`
}
