import type { ActivityType, Confidence, MistakeStatus, MistakeType, Priority, QuestionType, ResourceKind, SubjectId, TaskStatus, TaskType } from './catalog'
import type { SectionId } from './curriculum'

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
  topic_id: string | null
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
  Partial<Pick<StudyTask, 'subject' | 'topic' | 'topic_id' | 'task_type' | 'priority' | 'scheduled_date' | 'estimated_minutes' | 'resource_note' | 'notes'>>

export type StudyTaskUpdate = Partial<Omit<StudyTask, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

/** Mirrors the `study_sessions` table. Time actually spent studying. */
export interface StudySession {
  id: string
  user_id: string
  task_id: string | null
  subject: SubjectId | null
  topic: string | null
  topic_id: string | null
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
      | 'topic_id'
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

export type TopicKind = 'topic' | 'subtopic' | 'concept'

/** Mirrors `topics`, plus its category codes from `topic_categories`. */
export interface Topic {
  id: string
  user_id: string
  parent_id: string | null
  kind: TopicKind
  name: string
  subject: SubjectId | null
  summary: string | null
  objectives: string | null
  sort: number
  category_codes: string[]
  created_at: string
  updated_at: string
}

export type NewTopic = Pick<Topic, 'name'> & Partial<Pick<Topic, 'parent_id' | 'kind' | 'subject' | 'summary' | 'objectives' | 'category_codes'>>
export type TopicUpdate = Partial<Pick<Topic, 'parent_id' | 'kind' | 'name' | 'subject' | 'summary' | 'objectives' | 'sort' | 'category_codes'>>

/** Mirrors `notes`. */
export interface Note {
  id: string
  user_id: string
  topic_id: string | null
  title: string
  body: string
  created_at: string
  updated_at: string
}

export type NewNote = Partial<Pick<Note, 'topic_id' | 'title' | 'body'>>
export type NoteUpdate = Partial<Pick<Note, 'topic_id' | 'title' | 'body'>>

/** Mirrors `question_attempts`. One logged attempt at a practice question. */
export interface QuestionAttempt {
  id: string
  user_id: string
  attempted_at: string
  source: string | null
  question_ref: string | null
  section_id: SectionId | null
  subject: SubjectId | null
  topic_id: string | null
  category_code: string | null
  question_type: QuestionType | null
  selected_answer: string | null
  correct_answer: string | null
  is_correct: boolean
  confidence: Confidence
  changed_answer: boolean
  time_seconds: number | null
  my_reasoning: string | null
  what_confused: string | null
  what_learned: string | null
  needs_review: boolean
  created_at: string
  updated_at: string
}

export type NewQuestionAttempt = Pick<QuestionAttempt, 'is_correct' | 'confidence'> &
  Partial<Omit<QuestionAttempt, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'is_correct' | 'confidence'>>
export type QuestionAttemptUpdate = Partial<Omit<QuestionAttempt, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

/** Mirrors `mistakes`. */
export interface Mistake {
  id: string
  user_id: string
  attempt_id: string | null
  topic_id: string | null
  mistake_type: MistakeType
  description: string
  lesson: string | null
  review_on: string | null
  status: MistakeStatus
  created_at: string
  updated_at: string
}

export type NewMistake = Pick<Mistake, 'mistake_type' | 'description'> & Partial<Pick<Mistake, 'attempt_id' | 'topic_id' | 'lesson' | 'review_on' | 'status'>>
export type MistakeUpdate = Partial<Pick<Mistake, 'mistake_type' | 'description' | 'topic_id' | 'lesson' | 'review_on' | 'status'>>

/** Mirrors `resources`. One of the user's own study materials: a link (Drive, YouTube, web) or an uploaded file. */
export interface Resource {
  id: string
  user_id: string
  topic_id: string | null
  title: string
  /** Web link. Null for uploaded files, which use `storage_path` instead. */
  url: string | null
  kind: ResourceKind
  description: string | null
  favorite: boolean
  last_opened_at: string | null
  /** Where it came from: added by hand, or imported from Google Drive. */
  source: ResourceSource
  /** Google Drive file id for imported resources (prevents duplicates on re-sync). */
  external_id: string | null
  /** Folder path inside the imported Drive folder, e.g. "MCAT/Biology". */
  folder_path: string | null
  mime_type: string | null
  subject: SubjectId | null
  /** Path in the private `resources` Storage bucket, for uploaded files. */
  storage_path: string | null
  size_bytes: number | null
  /** File fingerprint for duplicate detection: 'md5:<hex>' (Drive) or 'sha256:<hex>' (upload). */
  checksum: string | null
  /** Whether the file's text has been read and tagged (see Read & tag). */
  text_status: TextStatus
  text_error: string | null
  page_count: number | null
  text_read_at: string | null
  created_at: string
  updated_at: string
}

export type TextStatus = 'none' | 'read' | 'tagged' | 'no_text' | 'unsupported' | 'failed'

/** Mirrors `resource_sections`: a page range of a resource and the AAMC categories it covers. */
export interface ResourceSection {
  id: string
  resource_id: string
  user_id: string
  start_page: number
  end_page: number
  heading: string | null
  category_codes: string[]
  tagged_by: 'ai' | 'user'
  model: string | null
  created_at: string
}

export type NewResourceSection = Pick<ResourceSection, 'start_page' | 'end_page' | 'heading' | 'category_codes'> & Partial<Pick<ResourceSection, 'tagged_by' | 'model'>>

/** Mirrors `ai_usage`. */
export interface AiUsage {
  id: string
  created_at: string
  action: string
  model: string
  input_tokens: number
  output_tokens: number
  ok: boolean
}

/** One section sent to the AI for tagging. */
export interface SectionText {
  start_page: number
  end_page: number
  text: string
}

export interface TagResult {
  model: string
  sections: { index: number; heading: string | null; codes: string[] }[]
}

export type ResourceSource = 'manual' | 'google_drive' | 'upload'

export type NewResource = Pick<Resource, 'title'> &
  Partial<Pick<Resource, 'url' | 'topic_id' | 'kind' | 'description' | 'favorite' | 'source' | 'external_id' | 'folder_path' | 'mime_type' | 'subject' | 'storage_path' | 'size_bytes' | 'checksum'>>
/** Details of a file chosen for upload, without the file itself. */
export type UploadMeta = Partial<Pick<Resource, 'title' | 'kind' | 'subject' | 'topic_id' | 'description' | 'folder_path'>>
export type ResourceUpdate = Partial<Pick<Resource, 'title' | 'url' | 'topic_id' | 'kind' | 'description' | 'favorite' | 'last_opened_at' | 'subject' | 'text_status' | 'text_error' | 'page_count' | 'text_read_at'>>

/** Mirrors `practice_sets`: a batch of AI-written practice questions from the user's own books. */
export interface PracticeSet {
  id: string
  user_id: string
  title: string
  category_codes: string[]
  status: 'in_progress' | 'done'
  model: string | null
  created_at: string
  updated_at: string
  completed_at: string | null
}

export type NewPracticeSet = Pick<PracticeSet, 'title'> & Partial<Pick<PracticeSet, 'category_codes' | 'model'>>
export type PracticeSetUpdate = Partial<Pick<PracticeSet, 'title' | 'status' | 'completed_at'>>

/** Mirrors `practice_questions`. Options are A–D (index 0–3). */
export interface PracticeQuestion {
  id: string
  user_id: string
  set_id: string
  position: number
  question_type: 'passage' | 'discrete'
  passage_title: string | null
  passage: string | null
  stem: string
  options: string[]
  answer: number
  explanation: string
  /** AAMC scientific inquiry and reasoning skill 1–4. */
  skill: number | null
  category_codes: string[]
  resource_id: string | null
  /** Pages of the resource the question is based on. */
  cited_pages: number[]
  selected: number | null
  confidence: Confidence | null
  is_correct: boolean | null
  time_seconds: number | null
  attempt_id: string | null
  answered_at: string | null
  created_at: string
}

export type NewPracticeQuestion = Pick<
  PracticeQuestion,
  'question_type' | 'passage_title' | 'passage' | 'stem' | 'options' | 'answer' | 'explanation' | 'skill' | 'category_codes' | 'resource_id' | 'cited_pages'
>
export type PracticeAnswer = Pick<PracticeQuestion, 'selected' | 'confidence' | 'is_correct' | 'time_seconds' | 'attempt_id' | 'answered_at'>

/** Text sent to the AI to write questions from: one section of one of the user's books. */
export interface GenerateRequest {
  /** Categories the questions should test. */
  codes: string[]
  source: { title: string; pages: { page: number; text: string }[] }
}

export type GeneratedQuestion = Omit<NewPracticeQuestion, 'resource_id'>

export interface GenerateResult {
  model: string
  questions: GeneratedQuestion[]
}
