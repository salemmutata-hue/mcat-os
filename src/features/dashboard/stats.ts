import { addDays, startOfWeek, toDateKey } from '@/lib/dates'
import { isActiveActivity } from '@/data/catalog'
import type { StudySession, StudyTask } from '@/data/types'

/**
 * Pure functions that turn real rows into dashboard numbers. They return null
 * when there is no data so the UI can show an honest empty state instead of 0%.
 */

export function sessionDay(s: StudySession): string {
  return toDateKey(new Date(s.started_at))
}

export function weekSummary(sessions: StudySession[], now: Date = new Date()) {
  const start = startOfWeek(now)
  const days = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(start, i)))
  const perDay = new Map(days.map((d) => [d, 0]))
  let active = 0
  for (const s of sessions) {
    const d = sessionDay(s)
    if (perDay.has(d)) {
      perDay.set(d, (perDay.get(d) ?? 0) + s.actual_minutes)
      if (isActiveActivity(s.activity_type)) active += s.actual_minutes
    }
  }
  const total = [...perDay.values()].reduce((a, b) => a + b, 0)
  return { days: days.map((d) => ({ date: d, minutes: perDay.get(d) ?? 0 })), totalMinutes: total, activeMinutes: active }
}

/** Consecutive days with at least one logged session, ending today (or yesterday if nothing yet today). */
export function studyStreak(sessions: StudySession[], now: Date = new Date()): number {
  const days = new Set(sessions.map(sessionDay))
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (!days.has(toDateKey(cursor))) cursor = addDays(cursor, -1)
  let streak = 0
  while (days.has(toDateKey(cursor))) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

/** Accuracy only counts sessions where both completed and correct were recorded. */
export function questionTotals(sessions: StudySession[]) {
  let completed = 0
  let graded = 0
  let correct = 0
  for (const s of sessions) {
    if (s.questions_completed != null) completed += s.questions_completed
    if (s.questions_completed != null && s.questions_correct != null) {
      graded += s.questions_completed
      correct += s.questions_correct
    }
  }
  return { completed, graded, correct, accuracy: graded > 0 ? correct / graded : null }
}

export function todaysTasks(tasks: StudyTask[], today: string) {
  const forToday = tasks.filter((t) => t.scheduled_date === today)
  const overdue = tasks.filter((t) => t.scheduled_date && t.scheduled_date < today && (t.status === 'todo' || t.status === 'in_progress'))
  const done = forToday.filter((t) => t.status === 'done').length
  const plannedMinutes = forToday.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)
  return { forToday, overdue, done, plannedMinutes }
}

export function upcomingTasks(tasks: StudyTask[], today: string, days = 7) {
  const end = toDateKey(addDays(new Date(), days))
  return tasks.filter((t) => t.scheduled_date && t.scheduled_date > today && t.scheduled_date <= end && t.status !== 'done' && t.status !== 'skipped')
}

/** Today's tasks to show: open ones first (in plan order), then finished or skipped ones at the bottom. */
export function orderToday<T extends Pick<StudyTask, 'status'>>(tasks: T[]): { open: T[]; finished: T[] } {
  return { open: tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress'), finished: tasks.filter((t) => t.status === 'done' || t.status === 'skipped') }
}
