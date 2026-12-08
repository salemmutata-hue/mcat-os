import type {
  NewNote,
  NewTopic,
  Note,
  NoteUpdate,
  Topic,
  TopicUpdate,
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

  listTopics(): Promise<Topic[]>
  createTopic(topic: NewTopic): Promise<Topic>
  updateTopic(id: string, update: TopicUpdate): Promise<Topic>
  /** Deletes the topic. Its notes, tasks, sessions and subtopics are kept but unlinked. */
  deleteTopic(id: string): Promise<void>

  listNotes(filter?: { topicId?: string }): Promise<Note[]>
  createNote(note: NewNote): Promise<Note>
  updateNote(id: string, update: NoteUpdate): Promise<Note>
  deleteNote(id: string): Promise<void>

  /** Every row the user owns, for data export. */
  exportAll(): Promise<ExportData>
}

export interface ExportData {
  profile: Profile
  tasks: StudyTask[]
  sessions: StudySession[]
  topics: Topic[]
  notes: Note[]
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
    topic_id: task.topic_id ?? null,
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
    topic_id: s.topic_id ?? null,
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

export function topicDefaults(t: NewTopic) {
  return {
    parent_id: t.parent_id ?? null,
    kind: t.kind ?? 'topic',
    name: t.name.trim(),
    subject: t.subject ?? null,
    summary: t.summary?.trim() || null,
    objectives: t.objectives?.trim() || null,
  }
}

export function compareTopics(a: Topic, b: Topic): number {
  return a.sort - b.sort || a.name.localeCompare(b.name)
}
