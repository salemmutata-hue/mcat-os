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
  /**
   * Priority mode: most catch-up minutes to add to any one day, so missed work
   * is spread out instead of piled onto tomorrow. Unset = no extra limit.
   * A day with no catch-up yet still takes one task, even a longer one.
   */
  maxExtraPerDay?: number
  /**
   * Priority mode: when a due review or time-sensitive task finds no room by
   * its deadline, move low-priority upcoming tasks later to make room.
   */
  makeRoom?: boolean
  /** Tasks to leave exactly where they are (unticked in the preview). */
  keep?: string[]
  /**
   * Priority mode: tasks that work on a gap your brain model found (task id →
   * the gap, e.g. "1A · Application"). They go ahead of other work of the same
   * priority, but never ahead of due reviews or practice exams.
   */
  brain?: Record<string, string>
}

/** Why a task got its place (priority mode). */
export type Reason = 'review' | 'exam' | 'brain' | 'high' | 'made-room' | 'no-room' | 'after-exam'

export const REASONS: Record<Reason, string> = {
  review: 'Due review',
  exam: 'Time-sensitive',
  brain: 'Brain model gap',
  high: 'High priority',
  'made-room': 'Moved later to make room',
  'no-room': 'No room in time',
  'after-exam': 'Would land after your exam',
}

export interface Move {
  task: StudyTask
  /** New date, or null to mark it skipped. */
  to: string | null
  reason?: Reason
  /** Minutes this move adds to its new day (what is left of a started task). */
  minutes: number
  /** Lands after the date it should ideally be done by (due reviews: 3 days, practice exams: 7). */
  late?: boolean
}

/** A study day with unfinished tasks. */
export interface MissedDay {
  date: string
  tasks: number
  minutes: number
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
  /** Days whose load changes, with their load (fit and priority). */
  days: DayLoad[]
}

/** Minutes still to do: a started task with time logged only needs what is left (at least 15 min). */
export function remainingMinutes(t: Pick<StudyTask, 'status' | 'estimated_minutes' | 'actual_minutes'>): number {
  const est = t.estimated_minutes ?? 0
  if (t.status === 'in_progress' && est > 0 && (t.actual_minutes ?? 0) > 0) return Math.max(15, est - (t.actual_minutes ?? 0))
  return est
}

/** How many days a missed task of this kind should ideally be done within. */
export const DEADLINE_DAYS: Partial<Record<Reason, number>> = { review: 3, exam: 7 }

const isOpen = (t: StudyTask) => (t.status === 'todo' || t.status === 'in_progress') && Boolean(t.scheduled_date)
/** Flashcards and CARS come back every day; catching up on yesterday's block is rarely worth it. */
export const isRepeating = (t: Pick<StudyTask, 'task_type'>) => t.task_type === 'flashcards' || t.task_type === 'cars_passages'
/** A review that is due: exam reviews, spaced redos and flagged reviews. Missing these costs the most. */
export const isDueReview = (t: Pick<StudyTask, 'task_type' | 'title' | 'notes'>) =>
  t.task_type === 'exam_review' || (t.task_type !== 'content_review' && /^(review|redo)\b/i.test(t.title.trim())) || t.notes === 'From your daily check-in.'
/** Practice exams are booked around other things (a full day, test-day hours), so they lose the most by drifting. */
export const isTimeSensitive = (t: Pick<StudyTask, 'task_type'>) => t.task_type === 'practice_exam'

/** Extra importance for work on a brain-model gap: ahead of the same priority, below the next one up, never enough on its own to be kept past the horizon. */
export const BRAIN_BOOST = 1.5

/** Importance of a missed task: due reviews, then time-sensitive, then by priority (brain-model gaps first within a priority). */
export function importance(t: StudyTask, brain?: Record<string, string>): { score: number; reason?: Reason } {
  const base = t.priority === 'high' ? 3 : t.priority === 'medium' ? 1 : 0
  if (isDueReview(t)) return { score: base + 4, reason: 'review' }
  if (isTimeSensitive(t)) return { score: base + 3, reason: 'exam' }
  if (brain?.[t.id]) return { score: base + BRAIN_BOOST, reason: 'brain' }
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

/** The days you missed: each earlier date with unfinished tasks, oldest first. */
export function missedDays(tasks: StudyTask[], today: string): MissedDay[] {
  const by = new Map<string, MissedDay>()
  for (const t of overdueTasks(tasks, today)) {
    const d = by.get(t.scheduled_date!) ?? { date: t.scheduled_date!, tasks: 0, minutes: 0 }
    d.tasks++
    d.minutes += remainingMinutes(t)
    by.set(d.date, d)
  }
  return [...by.values()]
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
  const keep = new Set(opts.keep ?? [])
  const overdue = overdueTasks(tasks, opts.today).filter((t) => !keep.has(t.id))
  if (overdue.length === 0) return { moves: [], shiftBy: 0, lastDay: null, days: [] }
  const moves: Move[] = []
  const toMove = overdue.filter((t) => {
    if (opts.skipRepeating && isRepeating(t)) {
      moves.push({ task: t, to: null, minutes: 0 })
      return false
    }
    return true
  })
  const days: Days = opts.week ? { restDays: opts.week.flatMap((m, i) => (m > 0 ? [] : [i])), daysOff: opts.daysOff } : opts
  const cap = (d: string) => (opts.week ? (opts.week[parseDateKey(d).getDay()] ?? 0) : opts.minutesPerDay)
  const beforeExam = (d: string) => !opts.examDate || d < opts.examDate
  const next = (d: string) => addStudyDays(d, 1, days)

  let shiftBy = 0
  const load = new Map<string, number>()
  const upcoming = tasks.filter((t) => isOpen(t) && t.scheduled_date! >= opts.today).sort(byDate)
  for (const t of upcoming) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + remainingMinutes(t))
  const initial = new Map(load)
  const add = (d: string, m: number) => load.set(d, (load.get(d) ?? 0) + m)

  if (opts.mode === 'shift') {
    const first = overdue[0].scheduled_date!
    for (let d = first; d < opts.today; d = toDateKey(addDays(parseDateKey(d), 1))) if (days.restDays.length >= 7 || isStudyDay(d, days)) shiftBy++
    for (const t of [...toMove, ...upcoming.filter((u) => !keep.has(u.id))]) {
      const to = addStudyDays(t.scheduled_date!, shiftBy, days)
      if (to !== t.scheduled_date) moves.push({ task: t, to, minutes: remainingMinutes(t) })
    }
  } else if (opts.mode === 'fit') {
    // Keeps the missed order: a task never lands before the one missed before it.
    let d = onOrAfterStudyDay(opts.today, days)
    for (const t of toMove) {
      const need = remainingMinutes(t)
      // An empty day always takes the task, even one longer than the limit.
      for (let guard = 0; guard < 730 && (load.get(d) ?? 0) > 0 && (load.get(d) ?? 0) + need > cap(d); guard++) d = next(d)
      add(d, need)
      moves.push({ task: t, to: d, minutes: need })
    }
  } else {
    planPriority(toMove, upcoming.filter((u) => !keep.has(u.id)), opts, { days, cap, beforeExam, load, add, moves })
  }
  const dates = moves.map((m) => m.to).filter((x): x is string => Boolean(x)).sort()
  const touched = new Set<string>()
  if (opts.mode !== 'shift') for (const m of moves) {
    if (!m.to) continue
    touched.add(m.to)
    if (m.task.scheduled_date! >= opts.today) touched.add(m.task.scheduled_date!)
  }
  const dayLoads = [...touched].sort().map((date) => ({ date, before: initial.get(date) ?? 0, after: load.get(date) ?? 0, cap: cap(date) }))
  return { moves, shiftBy, lastDay: dates.at(-1) ?? null, days: dayLoads }
}

interface PriorityCtx {
  days: Days
  cap: (d: string) => number
  beforeExam: (d: string) => boolean
  load: Map<string, number>
  add: (d: string, m: number) => void
  moves: Move[]
}

/**
 * Priority mode: the most important missed work gets the earliest room.
 * 1. Due reviews, then time-sensitive work (practice exams), then high priority,
 *    then the rest; a missed exam review never lands before its missed exam.
 * 2. Each task goes to the earliest study day in the horizon with room under
 *    that day's limit and under the extra-per-day limit (spreads the load).
 * 3. If an important task has no room by its deadline, low-priority upcoming
 *    tasks on one day move later to make room (when makeRoom is on).
 * 4. Important work is kept even past the horizon; low-priority work that
 *    finds no room in time is skipped. Nothing lands on or after the exam.
 */
function planPriority(toMove: StudyTask[], upcoming: StudyTask[], opts: CatchUpOptions, ctx: PriorityCtx) {
  const { days, cap, beforeExam, load, add, moves } = ctx
  const next = (d: string) => addStudyDays(d, 1, days)
  const extra = new Map<string, number>()
  const maxExtra = opts.maxExtraPerDay && opts.maxExtraPerDay > 0 ? opts.maxExtraPerDay : Infinity
  const horizonEnd = toDateKey(addDays(parseDateKey(opts.today), Math.max(1, opts.horizonDays ?? 14) - 1))
  const start = onOrAfterStudyDay(opts.today, days)
  const roomFor = (d: string, need: number) => (load.get(d) ?? 0) + need <= cap(d) && ((extra.get(d) ?? 0) === 0 || (extra.get(d) ?? 0) + need <= maxExtra)

  const ranked = toMove.map((t, i) => ({ t, i, ...importance(t, opts.brain) })).sort((a, b) => b.score - a.score || a.i - b.i)
  // A missed exam review dated on or after a missed practice exam reviews that exam: place the exam first so the review can follow it.
  const firstExam = toMove.filter((t) => t.task_type === 'practice_exam').map((t) => t.scheduled_date!).sort()[0]
  const follows = (t: StudyTask) => Boolean(firstExam) && t.task_type === 'exam_review' && t.scheduled_date! >= firstExam
  const ordered = toMove.some(follows)
    ? [...ranked.filter((r) => r.t.task_type === 'practice_exam'), ...ranked.filter((r) => r.t.task_type !== 'practice_exam')]
    : ranked
  let lastExam: string | null = null
  // Upcoming tasks that may move later to make room: ordinary work only, never reviews, exams, high priority or daily blocks.
  const movable = upcoming.filter((u) => importance(u, opts.brain).score < MUST && !isRepeating(u) && remainingMinutes(u) > 0)
  const bumped = new Set<string>()

  /** Frees `need` minutes on day `d` by moving movable tasks to later days. Returns the moves, or null if it cannot. */
  function makeRoomOn(d: string, need: number): Move[] | null {
    const short = (load.get(d) ?? 0) + need - cap(d)
    if (short <= 0) return []
    const here = movable.filter((u) => u.scheduled_date === d && !bumped.has(u.id))
      .sort((a, b) => importance(a, opts.brain).score - importance(b, opts.brain).score || b.created_at.localeCompare(a.created_at))
    const plan: Move[] = []
    const trial = new Map(load)
    let freed = 0
    for (const u of here) {
      if (freed >= short) break
      const m = remainingMinutes(u)
      let to = next(d)
      for (let guard = 0; guard < 120 && beforeExam(to) && (trial.get(to) ?? 0) + m > cap(to); guard++) to = next(to)
      if (!beforeExam(to) || (trial.get(to) ?? 0) + m > cap(to)) continue
      trial.set(to, (trial.get(to) ?? 0) + m)
      plan.push({ task: u, to, reason: 'made-room', minutes: m })
      freed += m
    }
    return freed >= short ? plan : null
  }

  for (const { t, score, reason } of ordered) {
    const need = remainingMinutes(t)
    const notBefore: string = follows(t) && lastExam ? next(lastExam) : start
    const deadline = reason && DEADLINE_DAYS[reason] != null ? toDateKey(addDays(parseDateKey(opts.today), DEADLINE_DAYS[reason]! - 1)) : null
    // Earliest day in the horizon where it fits (a 7-hour exam waits for a long day).
    let scan = notBefore
    while (scan <= horizonEnd && !roomFor(scan, need)) scan = next(scan)
    let d: string | null = scan <= horizonEnd ? scan : null
    // An important task with no room by its deadline: move ordinary upcoming work later.
    const lastTry = deadline && deadline < horizonEnd ? deadline : horizonEnd
    if (opts.makeRoom && score >= MUST && (!d || d > lastTry)) {
      for (let day = notBefore; day <= lastTry && beforeExam(day); day = next(day)) {
        if ((extra.get(day) ?? 0) > 0 && (extra.get(day) ?? 0) + need > maxExtra) continue
        const freed = makeRoomOn(day, need)
        if (!freed || freed.length === 0) continue
        for (const f of freed) {
          bumped.add(f.task.id)
          add(f.task.scheduled_date!, -f.minutes)
          add(f.to!, f.minutes)
          moves.push(f)
        }
        d = day
        break
      }
    }
    if (!d) {
      // No room in time: walk on from the start. An empty day always takes the task, even one longer than the limit.
      let walk = notBefore
      for (let guard = 0; guard < 730 && (load.get(walk) ?? 0) > 0 && !roomFor(walk, need); guard++) walk = next(walk)
      d = walk
    }
    if (!beforeExam(d)) {
      moves.push({ task: t, to: null, reason: 'after-exam', minutes: 0 })
      continue
    }
    if (d > horizonEnd && score < MUST) {
      moves.push({ task: t, to: null, reason: 'no-room', minutes: 0 })
      continue
    }
    add(d, need)
    extra.set(d, (extra.get(d) ?? 0) + need)
    if (t.task_type === 'practice_exam' && (!lastExam || d > lastExam)) lastExam = d
    moves.push({ task: t, to: d, reason, minutes: need, ...(deadline && d > deadline ? { late: true } : {}) })
  }
}

/** A sensible daily limit: the busiest upcoming day, at least an hour (4 h when nothing is planned). */
export function defaultDailyMinutes(tasks: StudyTask[], today: string): number {
  const load = new Map<string, number>()
  for (const t of tasks) if (isOpen(t) && t.scheduled_date! >= today) load.set(t.scheduled_date!, (load.get(t.scheduled_date!) ?? 0) + remainingMinutes(t))
  const max = Math.max(0, ...load.values())
  return max ? Math.max(60, Math.ceil(max / 30) * 30) : 240
}
