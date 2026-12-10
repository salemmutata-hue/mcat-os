import type { SectionId } from '@/data/curriculum'
import type { PracticeQuestion, ScoreLog } from '@/data/types'
import { sectionOf } from '@/features/review/review'

/**
 * A rough predicted score from your own practice answers. This is an
 * estimate, not an AAMC score: it maps your recent percent correct onto the
 * 118–132 section scale, then shifts it by how your real AAMC scores compared
 * with your practice around the time you took them (when you have logged any).
 */

export const PREDICT_SECTIONS: SectionId[] = ['cp', 'cars', 'bb', 'ps']
const LOG_KEY = { cp: 'chem_phys', cars: 'cars', bb: 'bio_biochem', ps: 'psych_soc' } as const
/** Answers in a section needed before it gets a prediction. */
export const MIN_ANSWERS_TO_PREDICT = 20
/** Most recent answers used per section. */
const WINDOW = 100
/** Only answers this recent count. */
const RECENT_DAYS = 60
/** Largest shift a calibration may make, in section points. */
const MAX_SHIFT = 4

export interface SectionPrediction {
  score: number
  lo: number
  hi: number
  accuracy: number
  answers: number
}

export interface Prediction {
  sections: Record<SectionId, SectionPrediction | null>
  total: { score: number; lo: number; hi: number } | null
  /** AAMC logs used to calibrate (0 = generic mapping only). */
  calibratedWith: number
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
/** Generic mapping: 0% → 118, 100% → 132. */
export const baseScore = (accuracy: number) => 118 + 14 * accuracy

type Answer = Pick<PracticeQuestion, 'category_codes' | 'is_correct' | 'answered_at'>

function accuracyIn(answers: Answer[], section: SectionId, from: string, to: string): { accuracy: number; n: number } | null {
  const list = answers
    .filter((a) => a.answered_at && a.is_correct != null && a.answered_at.slice(0, 10) >= from && a.answered_at.slice(0, 10) <= to && sectionOf(a) === section)
    .sort((a, b) => b.answered_at!.localeCompare(a.answered_at!))
    .slice(0, WINDOW)
  if (list.length < MIN_ANSWERS_TO_PREDICT) return null
  return { accuracy: list.filter((a) => a.is_correct).length / list.length, n: list.length }
}

const minusDays = (day: string, n: number) => new Date(new Date(`${day}T12:00:00`).getTime() - n * 86_400_000).toISOString().slice(0, 10)

export function predictScore(answers: Answer[], logs: ScoreLog[], today: string): Prediction {
  const aamc = logs.filter((l) => l.source === 'aamc' && l.taken_on <= today)
  const sections = {} as Prediction['sections']
  let calibratedWith = 0
  for (const s of PREDICT_SECTIONS) {
    const now = accuracyIn(answers, s, minusDays(today, RECENT_DAYS), today)
    if (!now) { sections[s] = null; continue }
    // How far your real AAMC section scores sat from the generic mapping of your practice then.
    const shifts: number[] = []
    for (const l of aamc) {
      const real = l[LOG_KEY[s]]
      const then = real != null ? accuracyIn(answers, s, minusDays(l.taken_on, 30), l.taken_on) : null
      if (real != null && then) shifts.push(real - baseScore(then.accuracy))
    }
    calibratedWith = Math.max(calibratedWith, shifts.length)
    const shift = shifts.length ? clamp(shifts.reduce((a, b) => a + b, 0) / shifts.length, -MAX_SHIFT, MAX_SHIFT) : 0
    const score = Math.round(clamp(baseScore(now.accuracy) + shift, 118, 132))
    const band = shifts.length >= 2 ? 1 : 2
    sections[s] = { score, lo: clamp(score - band, 118, 132), hi: clamp(score + band, 118, 132), accuracy: now.accuracy, answers: now.n }
  }
  const all = PREDICT_SECTIONS.map((s) => sections[s])
  const total = all.every((x) => x)
    ? (() => {
        const score = all.reduce((n, x) => n + x!.score, 0)
        const band = calibratedWith >= 2 ? 2 : 4
        return { score, lo: clamp(score - band, 472, 528), hi: clamp(score + band, 472, 528) }
      })()
    : null
  return { sections, total, calibratedWith }
}
