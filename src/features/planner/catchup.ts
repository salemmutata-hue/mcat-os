import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

export interface CatchUpOptions {
  /** YYYY-MM-DD. */
  today: string
  /** Weekdays with no study (0 = Sunday). */
  restDays: number[]
  /** Single dates with no study (trips, events). */
  daysOff?: string[]
  /**
   * fit = put missed tasks into days that still have room, in their order;
   * priority = most important first (due reviews, exams, high priority), and
   *   low-priority work that finds no room within the horizon is skipped;
   * shift = push the whole plan back by the study days you missed.
   */
  mode: 'fit' | 'shift' | 'priority'
  /** Most minutes to plan on one day (fit and priority, when `week` is not given). */
  minutesPerDay: number
  /** Minutes you can study on each weekday, Sunday first (your saved availability). Overrides minutesPerDay. */
  week?: number[]
  /** Priority mode: days from today in which to fit everything (default 14). */
  horizonDays?: number
  /** Nothing is moved onto or after the exam day. */
  examDate?: string | null
  /** Skip missed flashcard and CARS tasks instead of moving them. */
  skipRepeating: boolean
}

/** Why a task got its place (priority mode). */
export type Reason = 'review' | 'exam' | 'high' | 'no-room' | 'after-exam'

export const REASONS: Record<Reason, string> = {
  review: 'Due review',
  exam: 'Time-sensitive',
  high: 'High priority',
  'no-room': 'No room in time',
  'after-exam': 'Would land after your exam',
}

export interface Move {
  task: StudyTask
  /** New date, or null to mark it skipped. */
  to: string | null
  reason?: Reason
}

export interface DayLoad {
  date: string
  /** Minutes planned before / after the catch-up. */
  before: number
  after: number
  cap: number
}

export interface CatchUp {
  moves: Move[]
  /** Study days missed (shift mode). */
  shiftBy: number
  /** Last date any moved task lands on. */
  lastDay: string | null
  /** Days that get new tasks, with their load (fit and priority). */
  days: DayLoad[]
}

const isOpen = (t: StudyTask) => (t.status === 'todo' || t.status === 'in_progress') && Boolean(t.scheduled_date)
/** Flashcards and CARS come back every day; catching up on yesterday's block is rarely worth it. */
export const isRepeating = (t: Pick<StudyTask, 'task_type'>) => t.task_type === 'flashcards' || t.task_type === 'cars_passages'
/** A review that is due: exam reviews, spaced redos and flagged reviews. Missing these costs the most. */
export const isDueReview = (t: Pick<StudyTask, 'task_type' | 'title' | 'notes'>) =>
  t.task_type === 'exam_review' || (t.task_type !== 'content_review' && /^(review|redo)\b/i.test(t.title.trim())) || t.notes === 'From your daily check-in.'
/** Practice exams are booked around other things (a full day, test-day hours), so they lose the most by drifting. */
export const isTimeSensitive = (t: Pick<StudyTask, 'task_type'>) => t.task_type === 'practice_exam'

/** Importance of a missed task: due reviews, then time-sensitive, then by priority. */
export function importance(t: StudyTask): { score: number; reason?: Reason } {
  const base = t.priority === 'high' ? 3 : t.priority === 'medium' ? 1 : 0
  if (isDueReview(t)) return { score: base + 4, reason: 'review' }
  if (isTimeSensitive(t)) return { score: base + 3, reason: 'exam' }
  return { score: base, reason: t.priority === 'high' ? 'high' : undefined }
}
/** Important enough to keep even past the horizon. */
const MUST = 3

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
  if (overdue.length === 0) return { moves: [], shiftBy: 0, lastDay: null, days: [] }
  const moves: Move[] = []
  const toMove = overdue.filter((t) => {
    if (opts.skipRepeating && isRepeating(t)) {
      moves.push({ task: t, to: null })
      return false
    }
    return true
  })
  const days: Days = opts.week ? { restDays: opts.week.flatMap((m, i) => (m > 0 ? [] : [i])), daysOff: opts.daysOff } : opts
  const cap = (d: string) => (opts.week ? (opts.week[parseDateKey(d).getDay()] ?? 0) : opts.minutesPerDay)
  const beforeExam = (d: string) => !opts.examDate || d < opts.examDate

  let shiftBy = 0
  const load = new Map<string, number>()
  if (opts.mode === 'shift') {
    const first = overdue[0].scheduled_date!
    for (let d = first; d < opts.today; d = toDateKey(addDays(parseDateKey(d), 1))) if (days.restDays.length >= 7 || isStudyDay(d, days)) shiftBy++
    const later = tasks.filter((t) => isOpen(t) && t.scheduled_date! >= opts.today).sort(byDate)
    for (const t of [...toMove, ...later]) {
      const to = addStudyDays(t.scheduled_date!, shiftBy, days)
      if (to !== t.scheduled_date) moves.push({ task: t, to })
    }
  } else {
    for (const t of tasks) if (isOpen(t) && t.scheduled_date! >= opts.today) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + (t.estimated_minutes ?? 0))
    const ordered = opts.mode === 'priority'
      ? toMove.map((t, i) => ({ t, i, ...importance(t) })).sort((a, b) => b.score - a.score || a.i - b.i)
      : toMove.map((t, i) => ({ t, i, score: 0, reason: undefined as Reason | undefined }))
    const horizonEnd = toDateKey(addDays(parseDateKey(opts.today), Math.max(1, opts.horizonDays ?? 14) - 1))
    const start = onOrAfterStudyDay(opts.today, days)
    // fit keeps the missed order (a task never lands before the one missed before it); priority looks for the earliest room for each.
    let d = start
    for (const { t, score, reason } of ordered) {
      const need = t.estimated_minutes ?? 0
      if (opts.mode === 'priority') {
        // Earliest day in the horizon where it fits under that day's limit (a 7-hour exam waits for a long day).
        d = start
        while (d <= horizonEnd && (load.get(d) ?? 0) + need > cap(d)) d = addStudyDays(d, 1, days)
        if (d > horizonEnd) d = start
      }
      // An empty day always takes the task, even one longer than the limit.
      for (let guard = 0; guard < 730 && (load.get(d) ?? 0) > 0 && (load.get(d) ?? 0) + need > cap(d); guard++) d = addStudyDays(d, 1, days)
      if (opts.mode === 'priority' && !beforeExam(d)) {
        moves.push({ task: t, to: null, reason: 'after-exam' })
        continue
      }
      if (opts.mode === 'priority' && d > horizonEnd && score < MUST) {
        moves.push({ task: t, to: null, reason: 'no-room' })
        continue
      }
      load.set(d, (load.get(d) ?? 0) + need)
      moves.push({ task: t, to: d, reason })
    }
  }
  const dates = moves.map((m) => m.to).filter((x): x is string => Boolean(x)).sort()
  const added = new Map<string, number>()
  if (opts.mode !== 'shift') for (const m of moves) if (m.to) added.set(m.to, (added.get(m.to) ?? 0) + (m.task.estimated_minutes ?? 0))
  const dayLoads = [...added.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, plus]) => ({ date, before: (load.get(date) ?? 0) - plus, after: load.get(date) ?? 0, cap: cap(date) }))
  return { moves, shiftBy, lastDay: dates.at(-1) ?? null, days: dayLoads }
}

/** A sensible daily limit: the busiest upcoming day, at least an hour (4 h when nothing is planned). */
export function defaultDailyMinutes(tasks: StudyTask[], today: string): number {
  const load = new Map<string, number>()
  for (const t of tasks) if (isOpen(t) && t.scheduled_date! >= today) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + (t.estimated_minutes ?? 0))
  const max = Math.max(0, ...load.values())
  return max ? Math.max(60, Math.ceil(max / 30) * 30) : 240
}
