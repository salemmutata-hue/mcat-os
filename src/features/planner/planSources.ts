import type { StudyTask } from '@/data/types'
import { AAMC_NOTE } from '@/features/aamc/materials'
import { PHASE_NOTE } from './phases'
import { SCHEDULE_NOTE } from './schedule'

/** Plans MCAT OS builds for you, recognised by the note each task carries. */
export interface PlanSource {
  id: string
  label: string
  hint: string
  match(t: Pick<StudyTask, 'notes'>): boolean
}

export const PLAN_SOURCES: PlanSource[] = [
  { id: 'review-schedule', label: 'Content review schedule', hint: 'Built in Planner → Review schedule.', match: (t) => t.notes === SCHEDULE_NOTE },
  { id: 'aamc', label: 'AAMC materials schedule', hint: 'Built on the AAMC materials page.', match: (t) => t.notes === AAMC_NOTE },
  { id: 'content-map', label: 'AAMC Content Map blocks', hint: 'Blocks added from a Content Map topic.', match: (t) => /^AAMC \S+ · [^\n]+$/.test(t.notes ?? '') },
  { id: 'debrief', label: 'Weekly debrief changes', hint: 'Tasks a weekly debrief added.', match: (t) => (t.notes ?? '').startsWith('From your weekly debrief') },
  { id: 'check-in', label: 'Check-in reviews', hint: 'Review tasks added from a daily check-in.', match: (t) => t.notes === 'From your daily check-in.' },
  { id: 'phases', label: 'Study phase blocks', hint: 'Blocks added from Planner → Study phases.', match: (t) => t.notes === PHASE_NOTE },
]

/** Tasks from a source that are not done yet (past and future). Done tasks are kept as your history. */
export function openTasksFrom(tasks: StudyTask[], source: PlanSource): StudyTask[] {
  return tasks.filter((t) => t.status !== 'done' && source.match(t))
}
