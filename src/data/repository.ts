import type {
  NewStudySession,
  NewStudyTask,
  Profile,
  ProfileUpdate,
  StudySession,
  StudySessionUpdate,
  StudyTask,
  StudyTaskUpdate,
} from './types'

/**
 * The single interface the UI uses for persistence. There are two
 * implementations: Supabase (real, synced) and local (browser storage, used
 * when Supabase keys are not configured). UI code must never talk to Supabase
 * directly; add methods here instead.
 */
export interface Repository {
  readonly kind: 'supabase' | 'local'

  getProfile(): Promise<Profile>
  updateProfile(update: ProfileUpdate): Promise<Profile>

  listTasks(filter?: { from?: string; to?: string }): Promise<StudyTask[]>
  createTask(task: NewStudyTask): Promise<StudyTask>
  updateTask(id: string, update: StudyTaskUpdate): Promise<StudyTask>
  deleteTask(id: string): Promise<void>

  listSessions(filter?: { since?: string }): Promise<StudySession[]>
  createSession(session: NewStudySession): Promise<StudySession>
  updateSession(id: string, update: StudySessionUpdate): Promise<StudySession>
  deleteSession(id: string): Promise<void>

  /** Every row the user owns, for data export. */
  exportAll(): Promise<{ profile: Profile; tasks: StudyTask[]; sessions: StudySession[] }>
}

export class RepositoryError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'RepositoryError'
  }
}

export function taskDefaults(task: NewStudyTask) {
  return {
    title: task.title.trim(),
    subject: task.subject ?? null,
    topic: task.topic?.trim() || null,
    task_type: task.task_type ?? 'content_review',
    priority: task.priority ?? 'medium',
    status: 'todo' as const,
    scheduled_date: task.scheduled_date ?? null,
    estimated_minutes: task.estimated_minutes ?? null,
    actual_minutes: null,
    resource_note: task.resource_note?.trim() || null,
    notes: task.notes?.trim() || null,
    completed_at: null,
  }
}

export function sessionDefaults(s: NewStudySession) {
  return {
    task_id: s.task_id ?? null,
    subject: s.subject ?? null,
    topic: s.topic?.trim() || null,
    activity_type: s.activity_type,
    started_at: s.started_at,
    ended_at: s.ended_at ?? null,
    planned_minutes: s.planned_minutes ?? null,
    actual_minutes: Math.round(s.actual_minutes),
    questions_completed: s.questions_completed ?? null,
    questions_correct: s.questions_correct ?? null,
    focus_level: s.focus_level ?? null,
    resource_note: s.resource_note?.trim() || null,
    notes: s.notes?.trim() || null,
    learning_outcome: s.learning_outcome?.trim() || null,
  }
}
