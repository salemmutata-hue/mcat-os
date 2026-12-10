import { isConfident } from '@/data/catalog'
import type { SectionId } from '@/data/curriculum'
import type { PracticeQuestion, ScoreLog } from '@/data/types'
import { CARS_SECONDS_PER_QUESTION, SCIENCE_SECONDS_PER_QUESTION } from '@/features/practice-sets/testMode'

type Q = Pick<PracticeQuestion, 'is_correct' | 'selected' | 'time_seconds' | 'confidence'>

export interface SectionTime {
  section: SectionId
  /** Seconds allowed and seconds used (sum of time on each question). */
  limit: number
  used: number
  /** Average seconds per answered question, and the AAMC pace. */
  perQuestion: number | null
  target: number
  /** Questions that took more than twice the pace. */
  longOnes: number
  /** Average seconds on questions you got wrong vs right. */
  wrongAvg: number | null
  rightAvg: number | null
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null)

/** How the time in one section was spent, from the seconds recorded on each question. */
export function sectionTime(section: SectionId, qs: Q[]): SectionTime {
  const target = section === 'cars' ? CARS_SECONDS_PER_QUESTION : SCIENCE_SECONDS_PER_QUESTION
  const timed = qs.filter((q) => q.time_seconds != null && q.time_seconds > 0)
  return {
    section,
    limit: Math.round(qs.length * target),
    used: timed.reduce((n, q) => n + q.time_seconds!, 0),
    perQuestion: avg(timed.filter((q) => q.selected != null).map((q) => q.time_seconds!)),
    target,
    longOnes: timed.filter((q) => q.time_seconds! > 2 * target).length,
    wrongAvg: avg(timed.filter((q) => q.is_correct === false).map((q) => q.time_seconds!)),
    rightAvg: avg(timed.filter((q) => q.is_correct === true).map((q) => q.time_seconds!)),
  }
}

export interface ConfidenceMix {
  rightSure: number
  rightUnsure: number
  wrongSure: number
  wrongUnsure: number
}

/** Right or wrong, crossed with how sure you said you were. */
export function confidenceMix(qs: Q[]): ConfidenceMix {
  const m = { rightSure: 0, rightUnsure: 0, wrongSure: 0, wrongUnsure: 0 }
  for (const q of qs) {
    if (q.is_correct == null || !q.confidence) continue
    const sure = isConfident(q.confidence)
    if (q.is_correct) sure ? m.rightSure++ : m.rightUnsure++
    else sure ? m.wrongSure++ : m.wrongUnsure++
  }
  return m
}

export interface LoggedRange {
  n: number
  total: [number, number]
  /** Per section, low–high over the same logs (null when none had it). */
  sections: Record<'chem_phys' | 'cars' | 'bio_biochem' | 'psych_soc', [number, number] | null>
  from: string
  to: string
}

/**
 * Your recent real scores as a range: the last 3 AAMC scores you logged in
 * the Score Log within 60 days of `day`. Null when there are none. Nothing
 * is converted or estimated.
 */
export function loggedRange(logs: ScoreLog[], day: string): LoggedRange | null {
  const since = new Date(new Date(`${day}T12:00:00`).getTime() - 60 * 86_400_000).toISOString().slice(0, 10)
  const recent = logs.filter((l) => l.source === 'aamc' && l.taken_on >= since && l.taken_on <= day).sort((a, b) => a.taken_on.localeCompare(b.taken_on)).slice(-3)
  if (!recent.length) return null
  const span = (xs: number[]): [number, number] | null => (xs.length ? [Math.min(...xs), Math.max(...xs)] : null)
  const sec = (k: keyof LoggedRange['sections']) => span(recent.map((l) => l[k]).filter((v): v is number => v != null))
  return {
    n: recent.length,
    total: span(recent.map((l) => l.total))!,
    sections: { chem_phys: sec('chem_phys'), cars: sec('cars'), bio_biochem: sec('bio_biochem'), psych_soc: sec('psych_soc') },
    from: recent[0].taken_on,
    to: recent.at(-1)!.taken_on,
  }
}
