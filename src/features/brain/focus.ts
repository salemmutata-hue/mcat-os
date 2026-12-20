import type { StudyTask, Topic } from '@/data/types'
import {
  assignmentMinutes,
  brainProfiles,
  categoryOf,
  cleanCodes,
  DIMENSION_INFO,
  findings,
  findingWhy,
  observations,
  type BrainInput,
  type Dimension,
  type Finding,
  type Strength,
} from './brain'

/**
 * The brain model's short list of what to work on, for the pages that pick
 * your work (Today's Loop, Mixed Practice, Study Next, Catch up). It only
 * holds gaps the evidence supports (see `diagnose`); when there are none the
 * list is empty and each page keeps its own rules.
 */

export interface BrainFocus {
  /** The concept: a Content Map subtopic (1A.5) or an AAMC category (1A). */
  code: string
  category: string
  name: string
  weak: Dimension
  strength: Strength
  /** The plain-language finding, e.g. "You know the facts but miss when you have to use them." */
  text: string
  /** The numbers behind it, e.g. "Recall 90% (20) vs application 50% (12)." */
  why: string
  minutes: number
  /** Short label for chips and lists: "1A · Application". */
  short: string
}

/** Turns findings into a focus list: one per AAMC category, most solid first. */
export function focusFromFindings(list: Finding[], max = 6): BrainFocus[] {
  const seen = new Set<string>()
  const out: BrainFocus[] = []
  for (const f of list) {
    const category = categoryOf(f.code)
    if (seen.has(category)) continue
    seen.add(category)
    out.push({
      code: f.code,
      category,
      name: f.name,
      weak: f.weak,
      strength: f.strength,
      text: f.text,
      why: findingWhy(f),
      minutes: assignmentMinutes(f.weak),
      short: `${f.code} · ${DIMENSION_INFO[f.weak].label}`,
    })
    if (out.length >= max) break
  }
  return out
}

/** The focus list straight from your activity. */
export function brainFocus(input: BrainInput, max = 6): BrainFocus[] {
  return focusFromFindings(findings(brainProfiles(observations(input))), max)
}

/** One sentence for a pick made because of a focus. */
export const focusReason = (f: BrainFocus) => `Your brain model: ${f.text} ${f.why}`

const CODE_RE = /\b([1-9][A-E](?:\.\d{1,2})?)\b/g

/** The AAMC codes a planner task is about: its linked topic's codes, plus any code written in its title or topic. */
export function taskCodes(t: Pick<StudyTask, 'title' | 'topic' | 'topic_id'>, topics: Pick<Topic, 'id' | 'outline_code' | 'category_codes'>[]): string[] {
  const topic = t.topic_id ? topics.find((x) => x.id === t.topic_id) : undefined
  const written = [...`${t.title} ${t.topic ?? ''}`.matchAll(CODE_RE)].map((m) => m[1])
  return cleanCodes([topic?.outline_code, ...(topic?.category_codes ?? []), ...written])
}

/** The focus a task works on (same category, or the same subtopic when the focus is a subtopic), or null. */
export function focusForCodes(codes: string[], focus: BrainFocus[]): BrainFocus | null {
  for (const f of focus) {
    if (f.code.includes('.') ? codes.some((c) => c === f.code || c === f.category) : codes.some((c) => categoryOf(c) === f.category)) return f
  }
  return null
}
