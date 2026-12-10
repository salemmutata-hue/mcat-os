import type { DebriefItem, DebriefKind, PickReason, ScoreLog } from '@/data/types'

/**
 * Full-length debrief: day 1 sorts every miss (content, misread, timing,
 * reasoning) with why you picked your answer; day 2 fixes each one. All
 * numbers below are counts of what you typed in.
 */

export const KINDS: { id: DebriefKind; emoji: string; label: string; hint: string; fix: string; tint: string }[] = [
  { id: 'content', emoji: '📚', label: 'Content', hint: "I didn't know or remember the fact.", fix: 'Reread the topic and make a flashcard for the exact fact.', tint: 'tint-1' },
  { id: 'misread', emoji: '👀', label: 'Misread', hint: 'I misread the question, the passage or a choice.', fix: 'Write the one rule you will use next time (e.g. circle EXCEPT/NOT).', tint: 'tint-4' },
  { id: 'timing', emoji: '⏱️', label: 'Timing', hint: 'I rushed or ran out of time.', fix: 'Do a timing drill for this section and note where the time went.', tint: 'tint-6' },
  { id: 'reasoning', emoji: '🧩', label: 'Reasoning', hint: 'I knew the content but reasoned my way to the wrong answer.', fix: 'Write out the right path step by step, then redo a similar question.', tint: 'tint-2' },
]

export const PICKS: { id: PickReason; emoji: string; label: string; tip: string }[] = [
  { id: 'sounded_right', emoji: '🎵', label: 'It sounded right', tip: 'Check that a choice answers the question asked, not just that it repeats passage words.' },
  { id: 'outside_knowledge', emoji: '🧠', label: 'Outside knowledge', tip: 'Anchor answers in the passage before what you remember.' },
  { id: 'two_left', emoji: '✌️', label: 'Down to two, picked wrong', tip: 'Between two choices, find the exact word that makes one wrong.' },
  { id: 'guessed', emoji: '🎲', label: 'Guessed', tip: 'Guesses point at content gaps: list the facts you were missing.' },
  { id: 'changed_answer', emoji: '🔄', label: 'Changed my answer', tip: 'Only change an answer when you find a concrete reason in the passage or stem.' },
  { id: 'rushed', emoji: '💨', label: 'Rushed', tip: 'Practice pacing in Timing Drills so the last passages are not rushed.' },
]

export const SECTIONS = [
  { id: 'cp', short: 'Chem/Phys' },
  { id: 'cars', short: 'CARS' },
  { id: 'bb', short: 'Bio/Biochem' },
  { id: 'ps', short: 'Psych/Soc' },
] as const

export const kindOf = (id: DebriefKind) => KINDS.find((k) => k.id === id)!
export const pickOf = (id: PickReason) => PICKS.find((p) => p.id === id)!
export const sectionShort = (id: string) => SECTIONS.find((s) => s.id === id)?.short ?? id

export type DebriefStatus = 'not_started' | 'sorting' | 'fixing' | 'done'

/** Day 1 = sorting (no fixes yet); day 2 = fixing; done when every miss is fixed. */
export function statusOf(items: DebriefItem[]): DebriefStatus {
  if (!items.length) return 'not_started'
  const fixed = items.filter((i) => i.fixed).length
  if (fixed === items.length) return 'done'
  return fixed === 0 ? 'sorting' : 'fixing'
}

export const STATUS_LABEL: Record<DebriefStatus, string> = {
  not_started: 'Not debriefed',
  sorting: 'Day 1: sorting misses',
  fixing: 'Day 2: fixing',
  done: 'Debrief done ✓',
}

export interface Counts<T extends string> { id: T; n: number }

function count<T extends string>(items: DebriefItem[], key: (i: DebriefItem) => T | null, ids: readonly T[]): Counts<T>[] {
  return ids.map((id) => ({ id, n: items.filter((i) => key(i) === id).length }))
}

export interface ExamDebrief {
  log: ScoreLog
  items: DebriefItem[]
  kinds: Counts<DebriefKind>[]
  picks: Counts<PickReason>[]
}

/** One row per logged full-length that has a debrief, oldest first. */
export function byExam(logs: ScoreLog[], items: DebriefItem[]): ExamDebrief[] {
  return logs
    .map((log) => {
      const mine = items.filter((i) => i.score_log_id === log.id)
      return {
        log,
        items: mine,
        kinds: count(mine, (i) => i.kind, KINDS.map((k) => k.id)),
        picks: count(mine, (i) => i.pick_reason, PICKS.map((p) => p.id)),
      }
    })
    .filter((e) => e.items.length > 0)
}

const pct = (n: number, of: number) => Math.round((n / of) * 100)

/**
 * Plain findings across debriefs, each naming its numbers: the biggest kind of
 * miss, the most common reason for picking a wrong answer, and whether a kind
 * went up or down from the first debriefed exam to the latest.
 */
export function findings(exams: ExamDebrief[]): string[] {
  const all = exams.flatMap((e) => e.items)
  if (all.length < 5) return []
  const out: string[] = []
  const kinds = count(all, (i) => i.kind, KINDS.map((k) => k.id)).sort((a, b) => b.n - a.n)
  const top = kinds[0]
  out.push(`${kindOf(top.id).emoji} ${kindOf(top.id).label} misses are your biggest group: ${top.n} of ${all.length} (${pct(top.n, all.length)}%). ${kindOf(top.id).fix}`)
  const withPick = all.filter((i) => i.pick_reason)
  if (withPick.length >= 5) {
    const picks = count(withPick, (i) => i.pick_reason, PICKS.map((p) => p.id)).sort((a, b) => b.n - a.n)
    const p = picks[0]
    if (p.n >= 2) out.push(`${pickOf(p.id).emoji} "${pickOf(p.id).label}" is behind ${p.n} of ${withPick.length} misses where you noted why. ${pickOf(p.id).tip}`)
  }
  if (exams.length >= 2) {
    const first = exams[0]
    const last = exams[exams.length - 1]
    for (const k of KINDS) {
      const a = first.kinds.find((x) => x.id === k.id)!.n
      const b = last.kinds.find((x) => x.id === k.id)!.n
      if (b - a >= 3) out.push(`${k.emoji} ${k.label} misses went up from ${a} on ${first.log.exam_name} to ${b} on ${last.log.exam_name}.`)
      else if (a - b >= 3) out.push(`${k.emoji} ${k.label} misses went down from ${a} on ${first.log.exam_name} to ${b} on ${last.log.exam_name}. 🎉`)
    }
  }
  return out
}
