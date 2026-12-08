import type { ActivityType, Priority, SubjectId, TaskStatus, TaskType } from './catalog'

/** Mirrors the `profiles` table. One row per user. */
export interface Profile {
  id: string
  display_name: string | null
  exam_date: string | null // YYYY-MM-DD
  target_score: number | null // 472-528
  timezone: string | null
  weekly_hours_goal: number | null
  created_at: string
  updated_at: string
}

export type ProfileUpdate = Partial<Pick<Profile, 'display_name' | 'exam_date' | 'target_score' | 'timezone' | 'weekly_hours_goal'>>

/** Mirrors the `study_tasks` table. A planned unit of study. */
export interface StudyTask {
  id: string
  user_id: string
  title: string
  subject: SubjectId | null
  topic: string | null
  task_type: TaskType
  priority: Priority
  status: TaskStatus
  scheduled_date: string | null // YYYY-MM-DD
  estimated_minutes: number | null
  actual_minutes: number | null
  resource_note: string | null
  notes: string | null
  completed_at: string | null
  created_at: string
  updated_at: string
}

export type NewStudyTask = Pick<StudyTask, 'title'> &
  Partial<Pick<StudyTask, 'subject' | 'topic' | 'task_type' | 'priority' | 'scheduled_date' | 'estimated_minutes' | 'resource_note' | 'notes'>>

export type StudyTaskUpdate = Partial<Omit<StudyTask, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

/** Mirrors the `study_sessions` table. Time actually spent studying. */
export interface StudySession {
  id: string
  user_id: string
  task_id: string | null
  subject: SubjectId | null
  topic: string | null
  activity_type: ActivityType
  started_at: string // ISO timestamp
  ended_at: string | null
  planned_minutes: number | null
  actual_minutes: number
  questions_completed: number | null
  questions_correct: number | null
  focus_level: number | null // 1-5
  resource_note: string | null
  notes: string | null
  learning_outcome: string | null
  created_at: string
  updated_at: string
}

export type NewStudySession = Pick<StudySession, 'activity_type' | 'started_at' | 'actual_minutes'> &
  Partial<
    Pick<
      StudySession,
      | 'task_id'
      | 'subject'
      | 'topic'
      | 'ended_at'
      | 'planned_minutes'
      | 'questions_completed'
      | 'questions_correct'
      | 'focus_level'
      | 'resource_note'
      | 'notes'
      | 'learning_outcome'
    >
  >

export type StudySessionUpdate = Partial<Omit<StudySession, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
