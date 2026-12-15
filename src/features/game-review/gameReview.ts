import type { Confidence } from '@/data/catalog'
import type { PracticeQuestion } from '@/data/types'
import type { TestDraft } from '@/features/practice-sets/testMode'

/**
 * Game Review and Passage Autopsy: replay a finished set one question at a
 * time, chess.com-style, using only what MCAT OS recorded.
 *
 * Saved answers give the choice, confidence, time and the key. A timed test
 * also leaves a replay record on this device (flags, highlights, crossed-out
 * choices, first choice) because those live only in the browser during the test.
 */

export interface Replay {
  version: 1
  savedAt: string
  flags: string[]
  highlights: Record<string, string[]>
  struck: Record<string, number[]>
  first: Record<string, number>
  timeOn: Record<string, number>
  skipped: string[]
  revisited: string[]
  limitSeconds: number
  usedSeconds: number
}

const key = (setId: string) => `mcat-os:replay:${setId}`

/** Keeps what a timed test recorded, so the review can show it after the draft is cleared. */
export function saveReplay(d: TestDraft) {
  const r: Replay = {
    version: 1, savedAt: new Date().toISOString(), flags: d.flags, highlights: d.highlights, struck: d.struck, first: d.first ?? {},
    timeOn: d.timeOn, skipped: d.skipped ?? [], revisited: d.revisited ?? [], limitSeconds: d.limitSeconds, usedSeconds: d.usedSeconds,
  }
  try {
    localStorage.setItem(key(d.setId), JSON.stringify(r))
  } catch {
    // Storage full: the review still works from the saved answers.
  }
}

export function loadReplay(setId: string): Replay | null {
  try {
    const raw = localStorage.getItem(key(setId))
    const r = raw ? (JSON.parse(raw) as Replay) : null
    return r && r.version === 1 ? r : null
  } catch {
    return null
  }
}

/** AAMC pace: 95 minutes for 59 science questions (about 97 s each). */
export const PACE_SECONDS = 97

export type MoveKind = 'brilliant' | 'best' | 'slow' | 'lucky' | 'mistake' | 'blunder' | 'omitted'

export const MOVES: Record<MoveKind, { label: string; emoji: string; bar: string; chip: string; meaning: string }> = {
  brilliant: { label: 'Brilliant', emoji: '💎', bar: 'bg-tint-1', chip: 'bg-tint-1-soft text-tint-1', meaning: 'Right, sure, and faster than three-quarters of AAMC pace.' },
  best: { label: 'Solid', emoji: '✅', bar: 'bg-tint-5', chip: 'bg-tint-5-soft text-tint-5', meaning: 'Right, confident, on pace.' },
  slow: { label: 'Slow win', emoji: '🐢', bar: 'bg-tint-6', chip: 'bg-tint-6-soft text-tint-6', meaning: 'Right, but over 1.5× AAMC pace: time that another question paid for.' },
  lucky: { label: 'Lucky', emoji: '🍀', bar: 'bg-tint-2', chip: 'bg-tint-2-soft text-tint-2', meaning: 'Right, but you were between two, unsure or guessing. It won’t repeat on its own.' },
  mistake: { label: 'Mistake', emoji: '❓', bar: 'bg-tint-3', chip: 'bg-tint-3-soft text-tint-3', meaning: 'Wrong, and you weren’t sure. A gap you already half-knew about.' },
  blunder: { label: 'Blunder', emoji: '⁉️', bar: 'bg-tint-4', chip: 'bg-tint-4-soft text-tint-4', meaning: 'Wrong while confident, or changed from the right answer. The most fixable points.' },
  omitted: { label: 'Not answered', emoji: '⏭️', bar: 'bg-line', chip: 'bg-surface-2 text-muted', meaning: 'Left blank.' },
}

export const MOVE_ORDER: MoveKind[] = ['brilliant', 'best', 'slow', 'lucky', 'mistake', 'blunder', 'omitted']

const confident = (c: Confidence | null) => c === 'certain' || c === 'mostly'

export function classify(q: Pick<PracticeQuestion, 'selected' | 'is_correct' | 'confidence' | 'time_seconds' | 'answer'>, firstChoice: number | null): MoveKind {
  if (q.selected == null || q.is_correct == null) return 'omitted'
  const t = q.time_seconds ?? 0
  if (!q.is_correct) {
    if (firstChoice != null && firstChoice === q.answer) return 'blunder'
    return confident(q.confidence) ? 'blunder' : 'mistake'
  }
  if (!confident(q.confidence)) return 'lucky'
  if (t > PACE_SECONDS * 1.5) return 'slow'
  if (q.confidence === 'certain' && t > 0 && t <= PACE_SECONDS * 0.75) return 'brilliant'
  return 'best'
}

export interface Block {
  /** Passage title, or null for a discrete question. */
  passage: string | null
  questions: PracticeQuestion[]
  seconds: number
  right: number
}

/** Questions in order, grouped into passages (consecutive questions with the same passage). */
export function blocks(questions: PracticeQuestion[]): Block[] {
  const sorted = [...questions].sort((a, b) => a.position - b.position)
  const out: Block[] = []
  for (const q of sorted) {
    const last = out.at(-1)
    const same = last && q.question_type === 'passage' && q.passage && last.questions[0].passage === q.passage
    const b = same ? last : { passage: q.question_type === 'passage' && q.passage ? (q.passage_title ?? 'Passage') : null, questions: [], seconds: 0, right: 0 }
    if (!same) out.push(b)
    b.questions.push(q)
    b.seconds += q.time_seconds ?? 0
    if (q.is_correct) b.right++
  }
  return out
}

/** Moves per kind for a whole set. */
export function tally(moves: MoveKind[]): Record<MoveKind, number> {
  const t = Object.fromEntries(MOVE_ORDER.map((k) => [k, 0])) as Record<MoveKind, number>
  for (const m of moves) t[m]++
  return t
}
