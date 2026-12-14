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

/* ---------- Pacing heatmap ---------- */

export type PaceColumn = 'passage' | 'discrete' | 'skill1' | 'skill2' | 'skill3' | 'skill4'
export const PACE_COLUMNS: { id: PaceColumn; label: string }[] = [
  { id: 'passage', label: 'Passage' },
  { id: 'discrete', label: 'Stand-alone' },
  { id: 'skill1', label: 'Skill 1' },
  { id: 'skill2', label: 'Skill 2' },
  { id: 'skill3', label: 'Skill 3' },
  { id: 'skill4', label: 'Skill 4' },
]

export interface PaceCell {
  section: SectionId
  column: PaceColumn
  n: number
  correct: number
  /** Average seconds per question. */
  avg: number
  target: number
  /** avg / target: 1 = AAMC pace. */
  ratio: number
  /** Seconds spent beyond the target, summed over these answers. */
  overSeconds: number
}

const columnsOf = (q: Pick<PracticeQuestion, 'question_type' | 'skill'>): PaceColumn[] => {
  const cols: PaceColumn[] = [q.question_type === 'passage' ? 'passage' : 'discrete']
  if (q.skill && q.skill >= 1 && q.skill <= 4) cols.push(`skill${q.skill}` as PaceColumn)
  return cols
}

/** Time per question by section × question type (and AAMC skill when the question has one). */
export function paceGrid(answered: PracticeQuestion[], sectionOf: (q: PracticeQuestion) => SectionId | null): PaceCell[] {
  const map = new Map<string, PracticeQuestion[]>()
  for (const q of answered) {
    if (q.time_seconds == null || q.time_seconds <= 0 || q.is_correct == null) continue
    const s = sectionOf(q)
    if (!s) continue
    for (const c of columnsOf(q)) map.set(`${s}|${c}`, [...(map.get(`${s}|${c}`) ?? []), q])
  }
  const out: PaceCell[] = []
  for (const [k, qs] of map) {
    const [section, column] = k.split('|') as [SectionId, PaceColumn]
    const target = targetSeconds(section)
    const total = qs.reduce((n, q) => n + q.time_seconds!, 0)
    const avg = total / qs.length
    out.push({
      section, column, n: qs.length, correct: qs.filter((q) => q.is_correct).length,
      avg: Math.round(avg), target, ratio: avg / target,
      overSeconds: Math.round(qs.reduce((n, q) => n + Math.max(0, q.time_seconds! - target), 0)),
    })
  }
  return out
}

/** Where the minutes go: cells with the most time beyond target (3+ answers), biggest first. */
export function minuteSinks(cells: PaceCell[], max = 3): PaceCell[] {
  return cells.filter((c) => c.n >= 3 && c.overSeconds > 0 && !c.column.startsWith('skill')).sort((a, b) => b.overSeconds - a.overSeconds).slice(0, max)
}

/* ---------- Skip-and-return drill ---------- */

/** Skip-and-return drills nudge you to move on at this many times the target. */
export const SKIP_AT = 1

export const skipKey = (setId: string) => `mcat-os:skip-drill:${setId}`

/** The questions you skipped in a skip-and-return drill, kept after the drill ends. */
export function loadSkipLog(setId: string): string[] | null {
  try {
    const raw = localStorage.getItem(skipKey(setId))
    const v = raw ? (JSON.parse(raw) as unknown) : null
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : null
  } catch {
    return null
  }
}

export function saveSkipLog(setId: string, ids: string[]) {
  try {
    localStorage.setItem(skipKey(setId), JSON.stringify(ids))
  } catch {
    // Blocked storage: the drill still works, only the skip summary is lost.
  }
}

/**
 * Where to go after skipping question `index`: the next question that is
 * neither answered nor skipped; when none is left, the first skipped one not
 * yet revisited (the return pass). -1 when there is nowhere left to go.
 */
export function nextAfterSkip(ids: string[], answers: Record<string, number>, skipped: string[], index: number, revisited: string[] = []): number {
  const open = (i: number) => answers[ids[i]] == null && !skipped.includes(ids[i])
  for (let i = index + 1; i < ids.length; i++) if (open(i)) return i
  for (let i = 0; i < index; i++) if (open(i)) return i
  return returnTarget(ids, skipped, revisited, index)
}

/** The first skipped question (other than `index`) you have not come back to yet; -1 if none. */
export function returnTarget(ids: string[], skipped: string[], revisited: string[], index = -1): number {
  return ids.findIndex((id, i) => i !== index && skipped.includes(id) && !revisited.includes(id))
}

export interface SkipSummary {
  skipped: number
  skippedRight: number
  others: number
  othersRight: number
}

export function skipSummary(answered: Pick<PracticeQuestion, 'id' | 'is_correct'>[], skipped: string[]): SkipSummary {
  const s = answered.filter((q) => skipped.includes(q.id))
  const o = answered.filter((q) => !skipped.includes(q.id))
  return { skipped: s.length, skippedRight: s.filter((q) => q.is_correct).length, others: o.length, othersRight: o.filter((q) => q.is_correct).length }
}
