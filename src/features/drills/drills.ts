import type { SectionId } from '@/data/curriculum'
import type { BankQuestionSummary, PracticeQuestion, Resource } from '@/data/types'
import { sectionOfQuestion } from '@/features/exam/exam'
import { CARS_SECONDS_PER_QUESTION, SCIENCE_SECONDS_PER_QUESTION } from '@/features/practice-sets/testMode'
import { isPlayable } from '@/features/question-bank/importFiles'

export const DRILL_PREFIX = 'Timing drill'
export const DRILL_SIZES = [5, 10, 15, 20]
/** 'aamc' = real exam pace; 'push' = 15% faster, to build a buffer for hard passages. */
export const DRILL_PACES = { aamc: { label: 'AAMC pace', factor: 1 }, push: { label: '15% faster than AAMC pace', factor: 0.85 } } as const
export type DrillPace = keyof typeof DRILL_PACES

export const targetSeconds = (section: SectionId) => (section === 'cars' ? CARS_SECONDS_PER_QUESTION : SCIENCE_SECONDS_PER_QUESTION)

/** Fast = under half the target; slow = over 1.25× the target. */
export const FAST = 0.5
export const SLOW = 1.25

export interface Band { n: number; correct: number }
export interface SectionPace {
  section: SectionId
  n: number
  /** Average seconds per question. */
  avg: number
  target: number
  slowShare: number
  fast: Band
  onPace: Band
  slow: Band
}

/** Time per question against AAMC pace, by section, from answers that have a time. */
export function paceBySection(answered: PracticeQuestion[], sectionOf: (q: PracticeQuestion) => SectionId | null): SectionPace[] {
  const by = new Map<SectionId, PracticeQuestion[]>()
  for (const q of answered) {
    if (q.time_seconds == null || q.time_seconds <= 0 || q.is_correct == null) continue
    const s = sectionOf(q)
    if (!s) continue
    by.set(s, [...(by.get(s) ?? []), q])
  }
  const order: SectionId[] = ['cp', 'cars', 'bb', 'ps']
  return order.filter((s) => by.has(s)).map((section) => {
    const qs = by.get(section)!
    const target = targetSeconds(section)
    const band = (f: (t: number) => boolean): Band => {
      const b = qs.filter((q) => f(q.time_seconds! / target))
      return { n: b.length, correct: b.filter((q) => q.is_correct).length }
    }
    const slow = band((r) => r > SLOW)
    return {
      section, n: qs.length, target,
      avg: Math.round(qs.reduce((n, q) => n + q.time_seconds!, 0) / qs.length),
      slowShare: slow.n / qs.length,
      fast: band((r) => r < FAST), onPace: band((r) => r >= FAST && r <= SLOW), slow,
    }
  })
}

const pct = (b: Band) => Math.round((b.correct / b.n) * 100)

/** Plain rules over the counts above; each line names its numbers. Needs 10+ timed answers in the section. */
export function paceTips(p: SectionPace): string[] {
  if (p.n < 10) return []
  const tips: string[] = []
  if (p.slow.n >= 5 && p.onPace.n >= 5 && pct(p.slow) <= pct(p.onPace)) tips.push(`Extra time isn't paying off: ${pct(p.slow)}% right when you go over pace vs ${pct(p.onPace)}% on pace. Pick your best answer, flag it and move on.`)
  if (p.fast.n >= 5 && p.onPace.n >= 5 && pct(p.fast) + 15 <= pct(p.onPace)) tips.push(`Rushing costs you: ${pct(p.fast)}% right on very quick answers vs ${pct(p.onPace)}% on pace. Read the whole question stem before choosing.`)
  if (p.avg > p.target * 1.1) tips.push(`You average ${Math.round(p.avg)} s a question against ${Math.round(p.target)} s. Try drills at 15% faster than AAMC pace.`)
  else if (p.avg <= p.target && p.slowShare < 0.15) tips.push(`Your pace is on target (${Math.round(p.avg)} s vs ${Math.round(p.target)} s). Keep drilling to hold it under pressure.`)
  return tips
}

/**
 * Picks a drill: a run of consecutive questions from one of your files (so a
 * passage's questions stay together), in the chosen section.
 */
export function pickDrill(
  summaries: BankQuestionSummary[], resources: Resource[], used: Set<string>,
  section: SectionId, size: number, unusedOnly: boolean, rand: () => number = Math.random,
): BankQuestionSummary[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const pool = summaries.filter((q) => isPlayable(q) && (!unusedOnly || !used.has(q.id)) && sectionOfQuestion(q, byId.get(q.resource_id)) === section)
  if (pool.length <= size) return pool
  const start = Math.floor(rand() * (pool.length - size + 1))
  return pool.slice(start, start + size)
}

/** Available drill questions per section. */
export function drillPool(summaries: BankQuestionSummary[], resources: Resource[], used: Set<string>, unusedOnly: boolean): Record<SectionId, number> {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const out: Record<SectionId, number> = { cp: 0, cars: 0, bb: 0, ps: 0 }
  for (const q of summaries) {
    if (!isPlayable(q) || (unusedOnly && used.has(q.id))) continue
    const s = sectionOfQuestion(q, byId.get(q.resource_id))
    if (s) out[s]++
  }
  return out
}
