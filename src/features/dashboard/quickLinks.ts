import type { Milestone, Resource, StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/** Favourites first (most recently opened first), then other recently opened resources. */
export function quickLinks(resources: Resource[], max = 6): Resource[] {
  const opened = (r: Resource) => r.last_opened_at ?? ''
  const favs = resources.filter((r) => r.favorite).sort((a, b) => opened(b).localeCompare(opened(a)) || a.title.localeCompare(b.title))
  const recent = resources.filter((r) => !r.favorite && r.last_opened_at).sort((a, b) => opened(b).localeCompare(opened(a)))
  return [...favs, ...recent].slice(0, max)
}

export interface StripDay {
  date: string
  planned: number
  open: number
  done: number
  goals: Milestone[]
}

/** The next 7 days from today: planned minutes, open/done counts and goals per day. */
export function weekStrip(tasks: StudyTask[], goals: Milestone[], today: string): StripDay[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = toDateKey(addDays(parseDateKey(today), i))
    const list = tasks.filter((t) => t.scheduled_date === date && t.status !== 'skipped')
    return {
      date,
      planned: list.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0),
      open: list.filter((t) => t.status === 'todo' || t.status === 'in_progress').length,
      done: list.filter((t) => t.status === 'done').length,
      goals: goals.filter((g) => g.due_date === date && !g.done_at),
    }
  })
}
