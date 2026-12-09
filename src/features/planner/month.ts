import { addDays, parseDateKey, startOfWeek, toDateKey } from '@/lib/dates'

/** Dot colour per task type, so a month shows the mix of work at a glance. */
export const TYPE_DOT: Record<string, string> = {
  content_review: 'bg-tint-1',
  practice_questions: 'bg-tint-2',
  flashcards: 'bg-tint-3',
  cars_passages: 'bg-tint-4',
  practice_exam: 'bg-danger',
  exam_review: 'bg-accent',
  video: 'bg-tint-5',
  rest: 'bg-tint-6',
  other: 'bg-muted',
}

/** Every day shown for the month containing `key`: whole weeks, Monday first. */
export function monthGrid(key: string): string[] {
  const d = parseDateKey(key)
  const first = new Date(d.getFullYear(), d.getMonth(), 1)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  const start = startOfWeek(first)
  const days: string[] = []
  for (let x = start; x <= last || days.length % 7 !== 0; x = addDays(x, 1)) days.push(toDateKey(x))
  return days
}

/** The same day in another month (clamped to the month's last day). */
export function shiftMonth(key: string, n: number): string {
  const d = parseDateKey(key)
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return toDateKey(new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), lastDay)))
}
