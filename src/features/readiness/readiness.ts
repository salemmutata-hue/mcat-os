import { CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { ScoreLog } from '@/data/types'
import type { AreaInfo } from '@/features/knowledge-map/map'

/**
 * The readiness gate: two plain checks from your own records.
 * 1. Scores: your last 3 AAMC full-lengths are all at or above your target.
 * 2. Content: no AAMC area is still a gap (weak in your answers, or not
 *    reviewed yet).
 * Nothing is predicted here; it only counts what you logged.
 */

export const GATE_EXAMS = 3

export interface ScoreGate {
  target: number | null
  /** The last 3 AAMC scores, oldest first. */
  recent: ScoreLog[]
  atGoal: number
  pass: boolean
}

export function scoreGate(logs: ScoreLog[], target: number | null): ScoreGate {
  const aamc = logs.filter((l) => l.source === 'aamc').sort((a, b) => a.taken_on.localeCompare(b.taken_on) || a.created_at.localeCompare(b.created_at))
  const recent = aamc.slice(-GATE_EXAMS)
  const atGoal = target == null ? 0 : recent.filter((l) => l.total >= target).length
  return { target, recent, atGoal, pass: target != null && recent.length === GATE_EXAMS && atGoal === GATE_EXAMS }
}

export type GapKind = 'weak' | 'not_reviewed'
export interface Gap { code: string; title: string; kind: GapKind; detail: string }

export interface ContentGate {
  total: number
  gaps: Gap[]
  weak: number
  notReviewed: number
  pass: boolean
}

/**
 * Gaps: areas that are weak in your answers (40%+ missed with 5+ answers), or
 * that you haven't reviewed (no topic checked off as learned and too few
 * answers to judge). Weak ones come first.
 */
export function contentGate(info: Map<string, AreaInfo>): ContentGate {
  const gaps: Gap[] = []
  for (const c of CONTENT_CATEGORIES) {
    const a = info.get(c.code)
    if (!a) continue
    if (a.status === 'weak') {
      gaps.push({ code: c.code, title: categoryTitle(c.code), kind: 'weak', detail: `${a.answers!.missed} of ${a.answers!.n} missed` })
    } else if (a.status === 'new' || a.status === 'started') {
      const parts = [a.topics.total ? `${a.topics.learned}/${a.topics.total} topics learned` : 'no topics yet', a.answers ? `${a.answers.n} answers` : 'no answers yet']
      gaps.push({ code: c.code, title: categoryTitle(c.code), kind: 'not_reviewed', detail: parts.join(' · ') })
    }
  }
  gaps.sort((x, y) => (x.kind === y.kind ? 0 : x.kind === 'weak' ? -1 : 1))
  const weak = gaps.filter((g) => g.kind === 'weak').length
  return { total: CONTENT_CATEGORIES.length, gaps, weak, notReviewed: gaps.length - weak, pass: gaps.length === 0 }
}
