import type { PracticeQuestion, TrainingEntry } from '@/data/types'

/**
 * Distractor Detective: the kinds of wrong answer choices the MCAT uses,
 * how often each one catches you, and a drill where you explain why each
 * wrong choice is wrong.
 */
export type TrapId =
  | 'irrelevant' | 'wrong_relationship' | 'opposite' | 'units' | 'assumption'
  | 'misread_data' | 'terminology' | 'extreme' | 'different_question' | 'out_of_scope'

export interface Trap {
  id: TrapId
  label: string
  emoji: string
  tint: string
  bar: string
  /** What it looks like. */
  looks: string
  /** What to do about it. */
  defense: string
}

export const TRAPS: Trap[] = [
  { id: 'irrelevant', label: 'True but irrelevant', emoji: '🎭', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1', looks: 'A scientifically correct statement that does not answer this question.', defense: 'Ask "does this answer what is being asked?", not "is this true?".' },
  { id: 'wrong_relationship', label: 'Wrong relationship', emoji: '🔗', tint: 'bg-tint-2-soft text-tint-2', bar: 'bg-tint-2', looks: 'Right variables, wrong link between them (cause vs correlation, wrong proportionality).', defense: 'Say the relationship out loud: what changes, in which direction, and why.' },
  { id: 'opposite', label: 'Opposite direction', emoji: '🔄', tint: 'bg-tint-3-soft text-tint-3', bar: 'bg-tint-3', looks: 'Exactly backwards: increases instead of decreases, agonist instead of antagonist.', defense: 'Predict the direction before reading choices, and re-check every "increase/decrease".' },
  { id: 'units', label: 'Wrong units or magnitude', emoji: '📏', tint: 'bg-tint-4-soft text-tint-4', bar: 'bg-tint-4', looks: 'The right number with wrong units, or off by a power of ten.', defense: 'Carry units through every step and estimate the size before calculating.' },
  { id: 'assumption', label: 'Unsupported assumption', emoji: '🧱', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5', looks: 'Needs a fact the passage never gives you.', defense: 'Point to the line that supports the choice. No line, no answer.' },
  { id: 'misread_data', label: 'Misread data', emoji: '📊', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6', looks: 'Built on a misreading of a figure or table: wrong axis, wrong group, wrong trend.', defense: 'Read axis labels, units and the legend first; trace the exact row or line.' },
  { id: 'terminology', label: 'Confused terms', emoji: '🔀', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7', looks: 'Swaps a look-alike term (reliability/validity, osmolarity/osmolality).', defense: 'Define both look-alike terms in your own words before choosing.' },
  { id: 'extreme', label: 'Extreme language', emoji: '📣', tint: 'bg-tint-8-soft text-tint-8', bar: 'bg-tint-8', looks: '"Always", "never", "only", "proves": stronger than the evidence.', defense: 'Match the strength of the claim to the strength of the evidence.' },
  { id: 'different_question', label: 'Answers a different question', emoji: '↪️', tint: 'bg-tint-9-soft text-tint-9', bar: 'bg-tint-9', looks: 'A good answer to a nearby question (the cause when asked for the effect).', defense: 'Re-read the last line of the stem right before you pick.' },
  { id: 'out_of_scope', label: 'Outside the passage', emoji: '🚪', tint: 'bg-tint-10-soft text-tint-10', bar: 'bg-tint-10', looks: 'Brings in ideas, groups or conditions the passage never covers.', defense: 'Stay inside the passage’s population, conditions and claims.' },
]

export const TRAP_IDS = TRAPS.map((t) => t.id)
export const trapInfo = (id: TrapId) => TRAPS.find((t) => t.id === id)!
const isTrap = (v: unknown): v is TrapId => typeof v === 'string' && (TRAP_IDS as string[]).includes(v)

/** "fell": the trap behind a choice you picked. "detective": your verdict on each wrong choice in the drill. */
export interface FellData {
  mode: 'fell'
  choice: number
  answer: number
  trap: TrapId
  code: string | null
}

export interface Verdict {
  choice: number
  trap: TrapId
  why: string
  /** Whether your reason matched the explanation (you judge it); null = not checked. */
  matched: boolean | null
}

export interface DetectiveData {
  mode: 'detective'
  answer: number
  verdicts: Verdict[]
  code: string | null
}

const isIndex = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10

export function readDistractor(e: Pick<TrainingEntry, 'kind' | 'data'>): FellData | DetectiveData | null {
  if (e.kind !== 'distractor') return null
  const d = e.data as Record<string, unknown>
  const code = typeof d.code === 'string' ? d.code : null
  if (d.mode === 'fell' && isIndex(d.choice) && isIndex(d.answer) && isTrap(d.trap)) return { mode: 'fell', choice: d.choice, answer: d.answer, trap: d.trap, code }
  if (d.mode === 'detective' && isIndex(d.answer) && Array.isArray(d.verdicts)) {
    const verdicts = d.verdicts.filter((v): v is Verdict => Boolean(v) && isIndex((v as Verdict).choice) && isTrap((v as Verdict).trap)).map((v) => ({ choice: v.choice, trap: v.trap, why: typeof v.why === 'string' ? v.why : '', matched: typeof v.matched === 'boolean' ? v.matched : null }))
    return verdicts.length ? { mode: 'detective', answer: d.answer, verdicts, code } : null
  }
  return null
}

export interface TrapCount { trap: TrapId; count: number; recent: number }

/** How often each trap caught you (all time and in the last 30 days), most first. */
export function trapCounts(entries: Pick<TrainingEntry, 'kind' | 'data' | 'created_at'>[], now = Date.now()): TrapCount[] {
  const since = now - 30 * 86_400_000
  const map = new Map<TrapId, TrapCount>()
  for (const e of entries) {
    const d = readDistractor(e)
    if (d?.mode !== 'fell') continue
    const c = map.get(d.trap) ?? { trap: d.trap, count: 0, recent: 0 }
    c.count++
    if (Date.parse(e.created_at) >= since) c.recent++
    map.set(d.trap, c)
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.recent - a.recent)
}

/** Drill results: verdicts given, and how often your reason matched the explanation, per trap. */
export function detectiveStats(entries: Pick<TrainingEntry, 'kind' | 'data'>[]) {
  let drills = 0
  let checked = 0
  let matched = 0
  const byTrap = new Map<TrapId, { checked: number; matched: number }>()
  for (const e of entries) {
    const d = readDistractor(e)
    if (d?.mode !== 'detective') continue
    drills++
    for (const v of d.verdicts) {
      if (v.matched === null) continue
      checked++
      if (v.matched) matched++
      const t = byTrap.get(v.trap) ?? { checked: 0, matched: 0 }
      t.checked++
      if (v.matched) t.matched++
      byTrap.set(v.trap, t)
    }
  }
  return { drills, checked, matchedPct: checked ? Math.round((100 * matched) / checked) : null, byTrap }
}

/** Traps logged before one counts as a pattern. */
export const TRAP_MIN = 3

/**
 * Questions for the drill: answered ones with 4+ choices and an explanation,
 * missed first, then the oldest-answered; ones already drilled go last.
 */
export function drillQueue(questions: PracticeQuestion[], drilled: Set<string>): PracticeQuestion[] {
  return questions
    .filter((q) => q.selected !== null && q.options.length >= 3 && q.explanation.trim().length > 0)
    .sort((a, b) => Number(drilled.has(a.id)) - Number(drilled.has(b.id)) || Number(a.is_correct) - Number(b.is_correct) || (a.answered_at ?? '').localeCompare(b.answered_at ?? ''))
}
