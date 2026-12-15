import { CONFIDENCE_LEVELS, isConfident, type Confidence } from '@/data/catalog'
import type { TrainingEntry } from '@/data/types'

/**
 * Blind Review: after a timed set, before the answer key, you revisit
 * chosen questions with no clock and answer again. Comparing the timed
 * answer with the untimed one separates "time pressure" misses from
 * "didn't know it" misses.
 */
export interface BlindData {
  setTitle: string
  /** Timed answer (null = omitted), confidence and seconds. */
  original: number | null
  originalConfidence: Confidence | null
  originalSeconds: number
  flagged: boolean
  revised: number
  revisedConfidence: Confidence
  reasoning: string
  /** Seconds spent on the blind review of this question. */
  reviewSeconds: number
  answer: number
  code: string | null
}

export type BlindOutcome = 'kept_right' | 'fixed' | 'broke' | 'still_wrong'

export function blindOutcome(d: Pick<BlindData, 'original' | 'revised' | 'answer'>): BlindOutcome {
  const timed = d.original === d.answer
  const untimed = d.revised === d.answer
  return timed ? (untimed ? 'kept_right' : 'broke') : untimed ? 'fixed' : 'still_wrong'
}

export const BLIND_LABEL: Record<BlindOutcome, { label: string; emoji: string; tint: string; bar: string; meaning: string }> = {
  kept_right: { label: 'Right both times', emoji: '✅', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5', meaning: 'Solid: you knew it under time pressure too.' },
  fixed: { label: 'Fixed without the clock', emoji: '⏱️', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1', meaning: 'You can reason it out: the timed miss was pace, nerves or a misread.' },
  broke: { label: 'Changed a right answer', emoji: '🔁', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7', meaning: 'Second-guessing: your first answer was right.' },
  still_wrong: { label: 'Wrong both times', emoji: '📚', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6', meaning: 'A knowledge or reasoning gap, not time: study the concept.' },
}

const CONF = CONFIDENCE_LEVELS.map((c) => c.id) as string[]
const isConf = (v: unknown): v is Confidence => typeof v === 'string' && CONF.includes(v)
const isIndex = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10
const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0)

export function readBlind(e: Pick<TrainingEntry, 'kind' | 'data'>): BlindData | null {
  if (e.kind !== 'blind_review') return null
  const d = e.data as Record<string, unknown>
  if (!(d.original === null || isIndex(d.original)) || !isIndex(d.revised) || !isIndex(d.answer) || !isConf(d.revisedConfidence)) return null
  return {
    setTitle: typeof d.setTitle === 'string' ? d.setTitle : '',
    original: d.original as number | null,
    originalConfidence: isConf(d.originalConfidence) ? d.originalConfidence : null,
    originalSeconds: n(d.originalSeconds),
    flagged: d.flagged === true,
    revised: d.revised,
    revisedConfidence: d.revisedConfidence,
    reasoning: typeof d.reasoning === 'string' ? d.reasoning : '',
    reviewSeconds: n(d.reviewSeconds),
    answer: d.answer,
    code: typeof d.code === 'string' ? d.code : null,
  }
}

export interface BlindSummary {
  total: number
  counts: Record<BlindOutcome, number>
  timedRight: number | null
  untimedRight: number | null
  /** Percent of confident revised answers that were right. */
  confidentRevisedRight: number | null
  avgTimedSeconds: number | null
  avgReviewSeconds: number | null
}

const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : null)

export function summarizeBlind(list: BlindData[]): BlindSummary {
  const counts: Record<BlindOutcome, number> = { kept_right: 0, fixed: 0, broke: 0, still_wrong: 0 }
  for (const d of list) counts[blindOutcome(d)]++
  const confident = list.filter((d) => isConfident(d.revisedConfidence))
  return {
    total: list.length,
    counts,
    timedRight: pct(counts.kept_right + counts.broke, list.length),
    untimedRight: pct(counts.kept_right + counts.fixed, list.length),
    confidentRevisedRight: pct(confident.filter((d) => d.revised === d.answer).length, confident.length),
    avgTimedSeconds: list.length ? Math.round(list.reduce((s, d) => s + d.originalSeconds, 0) / list.length) : null,
    avgReviewSeconds: list.length ? Math.round(list.reduce((s, d) => s + d.reviewSeconds, 0) / list.length) : null,
  }
}

/** Reviewed questions before the takeaway speaks. */
export const BLIND_MIN = 8

export function blindTakeaway(s: BlindSummary): string | null {
  if (s.total < BLIND_MIN) return null
  const { fixed, broke, still_wrong } = s.counts
  if (fixed >= 2 && fixed >= still_wrong) return `${fixed} of your timed misses were right once the clock was gone. Your content is ahead of your pace: work on timing (Timing Drills, skip-and-return) more than on content.`
  if (broke >= 2 && broke >= fixed) return `You changed ${broke} right answers to wrong ones. Only change an answer when you find a specific reason in the passage or the stem, not a feeling.`
  if (still_wrong > fixed + broke) return 'Most reviewed misses stayed wrong without the clock: these are knowledge or reasoning gaps. Send them to the Mistake Notebook and review the concepts.'
  return null
}

/** Questions to suggest for blind review: flagged, omitted, or answered without confidence. */
export function suggestBlind(ids: string[], answers: Record<string, number>, confidence: Record<string, Confidence>, flags: string[]): string[] {
  return ids.filter((id) => flags.includes(id) || answers[id] == null || (confidence[id] && !isConfident(confidence[id])))
}
