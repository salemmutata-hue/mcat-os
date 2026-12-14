import { CONFIDENCE_LEVELS, isConfident, type Confidence } from '@/data/catalog'
import { categoryTitle } from '@/data/curriculum'
import type { PracticeQuestion } from '@/data/types'

/**
 * Confidence calibration: does "sure" mean right for you? Worked out only from
 * answers that carry a confidence rating. Every figure carries its count.
 */

export type Rated = Pick<PracticeQuestion, 'id' | 'set_id' | 'stem' | 'options' | 'answer' | 'selected' | 'category_codes' | 'is_correct' | 'confidence' | 'answered_at'>

/**
 * Reference lines, not data: roughly how often each feeling should be right
 * if your confidence is well tuned (a guess among four choices is right 25% of
 * the time; "between two" is a coin flip).
 */
export const REFERENCE: Record<Confidence, number> = {
  certain: 0.95,
  mostly: 0.8,
  between_two: 0.5,
  unsure: 0.35,
  guessed: 0.25,
}

export const LEVEL_EMOJI: Record<Confidence, string> = {
  certain: '💯',
  mostly: '👍',
  between_two: '⚖️',
  unsure: '🤔',
  guessed: '🎲',
}

/** A level needs this many answers before it is judged over- or under-confident. */
export const MIN_LEVEL = 5
/** An area needs this many rated answers before it is listed. */
export const MIN_AREA = 5

export interface LevelRow {
  id: Confidence
  name: string
  n: number
  correct: number
  rate: number | null
  reference: number
  /** 'over' = right less often than this feeling suggests; 'under' = right more often. Null when too few answers. */
  verdict: 'over' | 'under' | 'ok' | null
}

export function rated<T extends Pick<PracticeQuestion, 'confidence' | 'is_correct'>>(list: T[]): T[] {
  return list.filter((q) => q.confidence != null && q.is_correct != null)
}

export function byLevel(list: Rated[]): LevelRow[] {
  const r = rated(list)
  return CONFIDENCE_LEVELS.map(({ id, name }) => {
    const qs = r.filter((q) => q.confidence === id)
    const correct = qs.filter((q) => q.is_correct).length
    const rate = qs.length ? correct / qs.length : null
    const reference = REFERENCE[id]
    let verdict: LevelRow['verdict'] = null
    if (rate != null && qs.length >= MIN_LEVEL) verdict = rate < reference - 0.15 ? 'over' : rate > reference + 0.15 ? 'under' : 'ok'
    return { id, name, n: qs.length, correct, rate, reference, verdict }
  })
}

/** Right answers given without confidence: they look like wins but aren't known yet. Newest first. */
export function luckyGuesses<T extends Rated>(list: T[]): T[] {
  return rated(list)
    .filter((q) => q.is_correct && !isConfident(q.confidence!))
    .sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? ''))
}

/** Wrong answers you were sure of: the most dangerous misses. Newest first. */
export function sureButWrong<T extends Rated>(list: T[]): T[] {
  return rated(list)
    .filter((q) => !q.is_correct && isConfident(q.confidence!))
    .sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? ''))
}

export interface AreaRow {
  code: string
  title: string
  n: number
  correct: number
  rate: number
  /** Share of answers in this area given as completely or mostly confident. */
  sureShare: number
  /** 'underrated' = you get it right but don't trust it; 'overconfident' = you trust it but miss. */
  kind: 'underrated' | 'overconfident' | 'calibrated'
}

/** Calibration per AAMC content category (first code of each question). */
export function byArea(list: Rated[], min = MIN_AREA): AreaRow[] {
  const map = new Map<string, Rated[]>()
  for (const q of rated(list)) {
    const code = q.category_codes[0]
    if (!code) continue
    map.set(code, [...(map.get(code) ?? []), q])
  }
  const rows: AreaRow[] = []
  for (const [code, qs] of map) {
    if (qs.length < min) continue
    const correct = qs.filter((q) => q.is_correct).length
    const rate = correct / qs.length
    const sure = qs.filter((q) => isConfident(q.confidence!))
    const sureShare = sure.length / qs.length
    const sureRate = sure.length ? sure.filter((q) => q.is_correct).length / sure.length : null
    const kind: AreaRow['kind'] =
      rate >= 0.7 && sureShare < 0.4 ? 'underrated'
        : sure.length >= 3 && sureRate != null && sureRate < 0.6 ? 'overconfident'
          : 'calibrated'
    rows.push({ code, title: categoryTitle(code), n: qs.length, correct, rate, sureShare, kind })
  }
  return rows.sort((a, b) => b.n - a.n)
}

/**
 * One number for how well your confidence matches your results: the average
 * gap between how often each feeling is right and its reference line, weighted
 * by answers. 0 = perfectly tuned. Null with fewer than 10 rated answers.
 */
export function calibrationGap(rows: LevelRow[]): number | null {
  const total = rows.reduce((n, r) => n + r.n, 0)
  if (total < 10) return null
  return rows.reduce((s, r) => s + (r.rate == null ? 0 : Math.abs(r.rate - r.reference) * r.n), 0) / total
}
