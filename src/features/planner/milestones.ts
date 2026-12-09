import type { Milestone, MilestoneKind } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

export const MILESTONE_KINDS: { id: MilestoneKind; name: string; emoji: string; tint: string; dot: string }[] = [
  { id: 'full_length', name: 'Full-length', emoji: '📝', tint: 'bg-tint-1-soft text-tint-1', dot: 'bg-tint-1' },
  { id: 'content', name: 'Content review', emoji: '📚', tint: 'bg-tint-2-soft text-tint-2', dot: 'bg-tint-2' },
  { id: 'score', name: 'Score goal', emoji: '🎯', tint: 'bg-tint-3-soft text-tint-3', dot: 'bg-tint-3' },
  { id: 'other', name: 'Other', emoji: '🏁', tint: 'bg-tint-4-soft text-tint-4', dot: 'bg-tint-4' },
]

export const kindOf = (k: MilestoneKind) => MILESTONE_KINDS.find((x) => x.id === k) ?? MILESTONE_KINDS[3]

/** Whole days from `today` to `due` (negative = past). */
export function daysTo(due: string, today: string): number {
  return Math.round((parseDateKey(due).getTime() - parseDateKey(today).getTime()) / 86400000)
}

/** "Today", "Tomorrow", "In 12 days", "In 3 weeks", "2 days ago". */
export function countdown(due: string, today: string): string {
  const d = daysTo(due, today)
  if (d === 0) return 'Today'
  if (d === 1) return 'Tomorrow'
  if (d === -1) return 'Yesterday'
  if (d < 0) return `${-d} days ago`
  if (d >= 21 && d % 7 === 0) return `In ${d / 7} weeks`
  return `In ${d} days`
}

/** Open goals still ahead (today included), soonest first. */
export function upcoming(milestones: Milestone[], today: string): Milestone[] {
  return milestones.filter((m) => !m.done_at && m.due_date >= today).sort((a, b) => a.due_date.localeCompare(b.due_date))
}

/** Open goals whose date has passed. */
export function missed(milestones: Milestone[], today: string): Milestone[] {
  return milestones.filter((m) => !m.done_at && m.due_date < today)
}

export interface Suggestion {
  title: string
  kind: MilestoneKind
  due_date: string
}

/**
 * A starting set of goals counted back from the exam date: content review
 * done about 10 weeks out, full-lengths every other week after it, and the
 * last one a week before test day. Only dates still ahead are offered, and
 * nothing is saved until you add it.
 */
export function suggestFromExam(examDate: string, today: string): Suggestion[] {
  const exam = parseDateKey(examDate)
  const at = (days: number) => toDateKey(addDays(exam, -days))
  const out: Suggestion[] = [{ title: 'Finish content review', kind: 'content', due_date: at(70) }]
  const fls = [63, 49, 35, 21, 7]
  fls.forEach((d, i) => out.push({ title: `Full-length ${i + 1}`, kind: 'full_length', due_date: at(d) }))
  return out.filter((s) => s.due_date > today)
}
