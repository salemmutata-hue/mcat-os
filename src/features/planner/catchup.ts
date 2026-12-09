import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

export interface CatchUpOptions {
  /** YYYY-MM-DD. */
  today: string
  /** Weekdays with no study (0 = Sunday). */
  restDays: number[]
  /** Single dates with no study (trips, events). */
  daysOff?: string[]
  /** fit = put missed tasks into days that still have room; shift = push the whole plan back by the study days you missed. */
  mode: 'fit' | 'shift'
  /** Most minutes to plan on one day (fit mode). */
  minutesPerDay: number
  /** Skip missed flashcard and CARS tasks instead of moving them. */
  skipRepeating: boolean
}

export interface Move {
  task: StudyTask
  /** New date, or null to mark it skipped. */
  to: string | null
}

export interface CatchUp {
  moves: Move[]
  /** Study days missed (shift mode). */
  shiftBy: number
  /** Last date any moved task lands on. */
  lastDay: string | null
}

const isOpen = (t: StudyTask) => (t.status === 'todo' || t.status === 'in_progress') && Boolean(t.scheduled_date)
/** Flashcards and CARS come back every day; catching up on yesterday's block is rarely worth it. */
export const isRepeating = (t: Pick<StudyTask, 'task_type'>) => t.task_type === 'flashcards' || t.task_type === 'cars_passages'
const byDate = (a: StudyTask, b: StudyTask) => a.scheduled_date!.localeCompare(b.scheduled_date!) || a.created_at.localeCompare(b.created_at)

type Days = Pick<CatchUpOptions, 'restDays' | 'daysOff'>

function isStudyDay(key: string, days: Days) {
  return !days.restDays.includes(parseDateKey(key).getDay()) && !days.daysOff?.includes(key)
}

/** The first study day on or after `key` (rest days and days off skipped; all rest days = no skipping). */
function onOrAfterStudyDay(key: string, days: Days) {
  if (days.restDays.length >= 7) return key
  let d = key
  for (let guard = 0; guard < 400 && !isStudyDay(d, days); guard++) d = toDateKey(addDays(parseDateKey(d), 1))
  return d
}

/** Moves `key` forward by `n` study days. */
function addStudyDays(key: string, n: number, days: Days) {
  let d = onOrAfterStudyDay(key, days)
  for (let i = 0; i < n; i++) d = onOrAfterStudyDay(toDateKey(addDays(parseDateKey(d), 1)), days)
  return d
}

/** Unfinished tasks dated before today, oldest first. */
export function overdueTasks(tasks: StudyTask[], today: string): StudyTask[] {
  return tasks.filter((t) => isOpen(t) && t.scheduled_date! < today).sort(byDate)
}

/**
 * Plans how to catch up on missed tasks. Nothing is saved here.
 * - fit: missed tasks, in their order, go to the earliest study days from
 *   today that still have room under the daily limit (a task never lands
 *   before the one missed before it).
 * - shift: every unfinished task from the first missed day on moves back by
 *   the number of study days missed, so the plan keeps its order and spacing.
 */
export function planCatchUp(tasks: StudyTask[], opts: CatchUpOptions): CatchUp {
  const overdue = overdueTasks(tasks, opts.today)
  if (overdue.length === 0) return { moves: [], shiftBy: 0, lastDay: null }
  const moves: Move[] = []
  const toMove = overdue.filter((t) => {
    if (opts.skipRepeating && isRepeating(t)) {
      moves.push({ task: t, to: null })
      return false
    }
    return true
  })

  let shiftBy = 0
  if (opts.mode === 'shift') {
    const first = overdue[0].scheduled_date!
    for (let d = first; d < opts.today; d = toDateKey(addDays(parseDateKey(d), 1))) if (opts.restDays.length >= 7 || isStudyDay(d, opts)) shiftBy++
    const later = tasks.filter((t) => isOpen(t) && t.scheduled_date! >= opts.today).sort(byDate)
    for (const t of [...toMove, ...later]) {
      const to = addStudyDays(t.scheduled_date!, shiftBy, opts)
      if (to !== t.scheduled_date) moves.push({ task: t, to })
    }
  } else {
    const load = new Map<string, number>()
    for (const t of tasks) if (isOpen(t) && t.scheduled_date! >= opts.today) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + (t.estimated_minutes ?? 0))
    let d = onOrAfterStudyDay(opts.today, opts)
    for (const t of toMove) {
      const need = t.estimated_minutes ?? 0
      // An empty day always takes the task, even one longer than the limit.
      for (let guard = 0; guard < 730 && (load.get(d) ?? 0) > 0 && (load.get(d) ?? 0) + need > opts.minutesPerDay; guard++) d = addStudyDays(d, 1, opts)
      load.set(d, (load.get(d) ?? 0) + need)
      moves.push({ task: t, to: d })
    }
  }
  const dates = moves.map((m) => m.to).filter((x): x is string => Boolean(x)).sort()
  return { moves, shiftBy, lastDay: dates.at(-1) ?? null }
}

/** A sensible daily limit: the busiest upcoming day, at least an hour (4 h when nothing is planned). */
export function defaultDailyMinutes(tasks: StudyTask[], today: string): number {
  const load = new Map<string, number>()
  for (const t of tasks) if (isOpen(t) && t.scheduled_date! >= today) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + (t.estimated_minutes ?? 0))
  const max = Math.max(0, ...load.values())
  return max ? Math.max(60, Math.ceil(max / 30) * 30) : 240
}
