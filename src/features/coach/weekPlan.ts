import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/** Your open tasks for the 7 days from `from`, as plain text you can copy or share. */
export function weekPlanText(tasks: Pick<StudyTask, 'title' | 'scheduled_date' | 'estimated_minutes' | 'status'>[], from: string): { text: string; count: number; minutes: number } {
  const lines: string[] = []
  let count = 0
  let minutes = 0
  for (let i = 0; i < 7; i++) {
    const day = toDateKey(addDays(parseDateKey(from), i))
    const list = tasks.filter((t) => t.scheduled_date === day && (t.status === 'todo' || t.status === 'in_progress'))
    if (!list.length) continue
    const label = parseDateKey(day).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
    const mins = list.reduce((n, t) => n + (t.estimated_minutes ?? 0), 0)
    lines.push(`${label}${mins ? ` (${Math.round(mins / 6) / 10} h)` : ''}`)
    for (const t of list) lines.push(`  • ${t.title}${t.estimated_minutes ? ` · ${t.estimated_minutes} min` : ''}`)
    count += list.length
    minutes += mins
  }
  const head = count ? `My MCAT week: ${count} task${count === 1 ? '' : 's'}, about ${Math.round(minutes / 6) / 10} h planned.` : 'Nothing planned for the next 7 days yet.'
  return { text: [head, '', ...lines].join('\n').trim(), count, minutes }
}

export interface ReminderPrefs { weekday: number; time: string }
export const DEFAULT_REMINDER: ReminderPrefs = { weekday: 0, time: '19:00' }
const KEY = 'mcat-os:weekly-reminder'

export function loadReminder(): ReminderPrefs {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (v && Number.isInteger(v.weekday) && v.weekday >= 0 && v.weekday <= 6 && /^\d\d:\d\d$/.test(v.time)) return v
  } catch { /* fall through */ }
  return DEFAULT_REMINDER
}
export function saveReminder(p: ReminderPrefs) {
  localStorage.setItem(KEY, JSON.stringify(p))
}
