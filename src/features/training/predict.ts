import type { TrainingEntry } from '@/data/types'

/**
 * Predict the Answer: you write your own answer before the choices show,
 * then say which choice (if any) matches it. Comparing that with what you
 * finally picked shows whether the answer choices help or get in the way.
 */
export interface PredictData {
  prediction: string
  /** Choice index your prediction matched, or null for "none of them". */
  matched: number | null
  selected: number
  answer: number
  /** Seconds before you revealed the choices, and in total. */
  predictSeconds: number
  totalSeconds: number
  code: string | null
}

export type PredictOutcome =
  /** Prediction was the right answer and you kept it. */
  | 'confirmed'
  /** Prediction was the right answer but a choice talked you out of it. */
  | 'misled'
  /** Prediction was wrong or matched nothing, but the choices got you there. */
  | 'rescued'
  /** Prediction matched a wrong choice and you went with it. */
  | 'followed_wrong'
  /** No match and still wrong. */
  | 'missed'

export function outcome(d: Pick<PredictData, 'matched' | 'selected' | 'answer'>): PredictOutcome {
  const right = d.selected === d.answer
  if (d.matched === d.answer) return right ? 'confirmed' : 'misled'
  if (right) return 'rescued'
  return d.matched != null && d.matched === d.selected ? 'followed_wrong' : 'missed'
}

export const OUTCOME_LABEL: Record<PredictOutcome, { label: string; emoji: string; tint: string; bar: string; meaning: string }> = {
  confirmed: { label: 'Prediction held', emoji: '🎯', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5', meaning: 'You predicted the right answer and kept it.' },
  misled: { label: 'Choices misled you', emoji: '🪤', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7', meaning: 'Your prediction was right, but you switched to a tempting choice.' },
  rescued: { label: 'Choices helped', emoji: '🛟', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1', meaning: 'Your prediction was off or vague, and the choices got you to the right one.' },
  followed_wrong: { label: 'Wrong prediction', emoji: '🧭', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6', meaning: 'Your prediction matched a wrong choice: the gap is in the content or reasoning.' },
  missed: { label: 'Missed', emoji: '❓', tint: 'bg-tint-3-soft text-tint-3', bar: 'bg-tint-3', meaning: 'No choice matched your prediction, and the answer was wrong.' },
}

const isIndex = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10

/** Reads a saved predict entry, or null when it is malformed. */
export function readPredict(e: Pick<TrainingEntry, 'kind' | 'data'>): PredictData | null {
  if (e.kind !== 'predict') return null
  const d = e.data as Partial<PredictData>
  if (typeof d.prediction !== 'string' || !(d.matched === null || isIndex(d.matched)) || !isIndex(d.selected) || !isIndex(d.answer)) return null
  return {
    prediction: d.prediction,
    matched: d.matched,
    selected: d.selected,
    answer: d.answer,
    predictSeconds: typeof d.predictSeconds === 'number' ? d.predictSeconds : 0,
    totalSeconds: typeof d.totalSeconds === 'number' ? d.totalSeconds : 0,
    code: typeof d.code === 'string' ? d.code : null,
  }
}

export interface PredictSummary {
  total: number
  counts: Record<PredictOutcome, number>
  /** Percent of questions where your prediction was the right answer. */
  predictionRight: number | null
  /** Percent right after seeing the choices. */
  finalRight: number | null
  /** Final accuracy when your prediction was right vs when it was not. */
  rightWhenPredicted: number | null
  rightWhenNot: number | null
  /** Choices helped minus choices hurt; positive = the choices help you more often. */
  net: number
}

const pct = (a: number, b: number) => (b ? Math.round((100 * a) / b) : null)

export function summarize(entries: Pick<TrainingEntry, 'kind' | 'data'>[]): PredictSummary {
  const list = entries.map(readPredict).filter((d): d is PredictData => d !== null)
  const counts: Record<PredictOutcome, number> = { confirmed: 0, misled: 0, rescued: 0, followed_wrong: 0, missed: 0 }
  for (const d of list) counts[outcome(d)]++
  const predictedRight = counts.confirmed + counts.misled
  const final = counts.confirmed + counts.rescued
  const notPredicted = list.length - predictedRight
  return {
    total: list.length,
    counts,
    predictionRight: pct(predictedRight, list.length),
    finalRight: pct(final, list.length),
    rightWhenPredicted: pct(counts.confirmed, predictedRight),
    rightWhenNot: pct(counts.rescued, notPredicted),
    net: counts.rescued - counts.misled,
  }
}

/** Answers needed before the summary says anything about a pattern. */
export const PREDICT_MIN = 10

/** A plain-language takeaway, only once there are enough answers. */
export function takeaway(s: PredictSummary): string | null {
  if (s.total < PREDICT_MIN) return null
  if (s.counts.misled >= 2 && s.counts.misled > s.counts.rescued) return `Tempting choices pulled you off a right prediction ${s.counts.misled} times. When your prediction matches a choice, trust it unless the passage clearly says otherwise.`
  if (s.counts.rescued > s.counts.misled * 2 && s.counts.rescued >= 3) return `The choices rescued you ${s.counts.rescued} times. Predictions are often vague: try to name a direction, a number or a mechanism before you look.`
  if ((s.predictionRight ?? 0) >= 70) return 'Your predictions are usually right. Keep predicting first: it protects you from attractive wrong choices.'
  if (s.counts.followed_wrong > s.counts.misled) return 'When you miss, it is usually because the prediction itself was off, not the choices. Review the content behind those questions.'
  return null
}

const KEY = 'mcat-os:predict-first'
export const predictFirstOn = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}
export const setPredictFirst = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    /* private mode: the toggle just won't stick */
  }
}
