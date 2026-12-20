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
  /** Personal look (colors, icons). Missing before migration 002500. */
  preferences?: Record<string, unknown>
  created_at: string
  updated_at: string
}

export type ProfileUpdate = Partial<Pick<Profile, 'display_name' | 'exam_date' | 'target_score' | 'timezone' | 'weekly_hours_goal' | 'preferences'>>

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
  /** When you checked the topic off as learned (content review); null = not yet. Missing before migration 001500. */
  learned_at?: string | null
  /** AAMC outline subtopic this topic stands for, e.g. "1A.2" (Content Map). Fields below are missing before migration 20261214000200. */
  outline_code?: string | null
  study_status?: StudyStatus | null
  /** Next spaced review day (YYYY-MM-DD). */
  review_due?: string | null
  /** Reviews done so far; spaces the next review further out. */
  review_step?: number
  /** Positions of the outline bullet points you have covered. */
  covered_items?: number[]
  attachments?: TopicAttachment[]
  created_at: string
  updated_at: string
}

/** Content Map workflow for a topic. */
export type StudyStatus = 'not_started' | 'learning' | 'practicing' | 'review'

/** Material linked to a topic: a video (YouTube id), a textbook chapter (resource id + first page) or a flashcard deck (deck name). */
export interface TopicAttachment {
  kind: 'video' | 'chapter' | 'deck'
  ref: string
  label: string
  page?: number
}

export type NewTopic = Pick<Topic, 'name'> & Partial<Pick<Topic, 'parent_id' | 'kind' | 'subject' | 'summary' | 'objectives' | 'category_codes' | 'outline_code' | 'study_status'>>
export type TopicUpdate = Partial<
  Pick<Topic, 'parent_id' | 'kind' | 'name' | 'subject' | 'summary' | 'objectives' | 'sort' | 'category_codes' | 'learned_at' | 'outline_code' | 'study_status' | 'review_due' | 'review_step' | 'covered_items' | 'attachments'>
>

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
  /** Mistake to mastery: 0 logged, 1 fixed, 2 redone right, 3 mastered. Missing before migration 20261214000400. */
  mastery_step?: number
  /** Each check: when, at which step, and whether you got it right. */
  mastery_log?: MasteryCheck[]
  created_at: string
  updated_at: string
}

export interface MasteryCheck {
  at: string
  step: number
  ok: boolean
}

export type NewMistake = Pick<Mistake, 'mistake_type' | 'description'> & Partial<Pick<Mistake, 'attempt_id' | 'topic_id' | 'lesson' | 'review_on' | 'status'>>
export type MistakeUpdate = Partial<Pick<Mistake, 'mistake_type' | 'description' | 'topic_id' | 'lesson' | 'review_on' | 'status' | 'mastery_step' | 'mastery_log'>>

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
  /** Question Bank import of a question file (see Question Bank → Questions from your files). */
  bank_status: BankStatus
  bank_count: number
  bank_error: string | null
  created_at: string
  updated_at: string
}

/** none = not imported; paired = an answers file whose answers were merged into its questions file. */
export type BankStatus = 'none' | 'imported' | 'partial' | 'failed' | 'paired'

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
export type ResourceUpdate = Partial<Pick<Resource, 'title' | 'url' | 'topic_id' | 'kind' | 'description' | 'favorite' | 'last_opened_at' | 'subject' | 'text_status' | 'text_error' | 'page_count' | 'text_read_at' | 'bank_status' | 'bank_count' | 'bank_error'>>

/** Mirrors `practice_sets`: a batch of AI-written practice questions from the user's own books. */
export interface PracticeSet {
  id: string
  user_id: string
  title: string
  category_codes: string[]
  status: 'in_progress' | 'done'
  model: string | null
  /** ai = written by AI from the user's books; files = taken from the user's own question files. */
  origin: 'ai' | 'files'
  created_at: string
  updated_at: string
  completed_at: string | null
}

export type NewPracticeSet = Pick<PracticeSet, 'title'> & Partial<Pick<PracticeSet, 'category_codes' | 'model' | 'origin'>>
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
  /** The Question Bank question this was copied from (sets made from the user's files). */
  bank_question_id?: string | null
  created_at: string
}

export type NewPracticeQuestion = Pick<
  PracticeQuestion,
  'question_type' | 'passage_title' | 'passage' | 'stem' | 'options' | 'answer' | 'explanation' | 'skill' | 'category_codes' | 'resource_id' | 'cited_pages'
> & Partial<Pick<PracticeQuestion, 'bank_question_id'>>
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

/** A real published paper's abstract, from Europe PMC (title, journal, year, DOI as published). */
export interface PaperAbstract {
  id: string
  source: string
  title: string
  journal: string
  year: string
  doi: string | null
  pmid: string | null
  authors: string
  abstract: string
  url: string
}

/** One exchange in the Socratic "find my mistake" chat on a missed question. */
export interface SocraticMessage { role: 'tutor' | 'student'; text: string }
export interface SocraticRequest {
  passage: string | null
  stem: string
  options: string[]
  answer: number
  selected: number | null
  explanation: string
  /** "Why did I pick that?" as the student wrote it. */
  why: string
  history: SocraticMessage[]
}
/** The tutor's turn: a leading question, or (done) the wrap-up. */
export interface SocraticTurn { message: string; found: boolean; done: boolean }

/** An experiment passage written from one paper's abstract (numbers only from the abstract). */
export interface ExperimentResult extends GenerateResult {
  paper: PaperAbstract
}

/** Mirrors `bank_questions`: a question copied from one of the user's own question files. Private to the user. */
export interface BankQuestion {
  id: string
  user_id: string
  resource_id: string
  /** The separate answers file the answer came from (e.g. a 答案 file), if any. */
  answer_resource_id: string | null
  position: number
  question_ref: string | null
  passage: string | null
  stem: string
  options: string[]
  /** Index of the correct option; null when the file does not say. */
  answer: number | null
  explanation: string | null
  source_pages: number[]
  category_codes: string[]
  parsed_by: 'parser' | 'ai'
  created_at: string
}

export type NewBankQuestion = Pick<BankQuestion, 'question_ref' | 'passage' | 'stem' | 'options' | 'answer' | 'explanation' | 'source_pages' | 'category_codes' | 'parsed_by' | 'answer_resource_id'>

/** The light columns of a bank question, for choosing questions without loading their text. */
export type BankQuestionSummary = Pick<BankQuestion, 'id' | 'resource_id' | 'position' | 'answer' | 'category_codes' | 'options'>

/** A few pages of a question file sent to the AI to copy its questions out (used when the reader finds none). */
export interface ExtractRequest {
  title: string
  pages: { page: number; text: string }[]
}

export interface ExtractedQuestion {
  ref: string | null
  passage: string | null
  stem: string
  options: string[]
  /** -1 when the text does not give the answer. */
  answer: number
  explanation: string | null
  page: number
}

export interface ExtractResult {
  model: string
  questions: ExtractedQuestion[]
}

/** Subjects a study notebook can belong to (the MCAT's big subject areas). */
export type NotebookSubject = 'biochem' | 'biology' | 'gen_chem' | 'orgo' | 'physics' | 'psych_soc' | 'cars' | 'other'

/** Mirrors `notebooks`: a NotebookLM-style study notebook for a subject or subtopic. */
export interface Notebook {
  id: string
  user_id: string
  /** The subject notebook this subtopic sits in. */
  parent_id: string | null
  title: string
  subject: NotebookSubject | null
  description: string | null
  /** AAMC categories: read chapters tagged with these are sources automatically. */
  category_codes: string[]
  sort: number
  created_at: string
  updated_at: string
}

export type NewNotebook = Pick<Notebook, 'title'> & Partial<Pick<Notebook, 'parent_id' | 'subject' | 'description' | 'category_codes' | 'sort'>>
export type NotebookUpdate = Partial<Pick<Notebook, 'title' | 'parent_id' | 'subject' | 'description' | 'category_codes' | 'sort'>>

/** Mirrors `notebook_sources`: a resource added to a notebook by hand (all pages, or a page range). */
export interface NotebookSource {
  id: string
  user_id: string
  notebook_id: string
  resource_id: string
  start_page: number | null
  end_page: number | null
  created_at: string
}

export type NewNotebookSource = Pick<NotebookSource, 'notebook_id' | 'resource_id'> & Partial<Pick<NotebookSource, 'start_page' | 'end_page'>>

export type NotebookItemKind = 'question' | 'answer' | 'explain' | 'study_guide' | 'mind_map' | 'audio_script' | 'activity'

/** One [n] marker in an answer: the resource page it points to. */
export interface Citation {
  n: number
  resource_id: string
  page: number
}

/** Mirrors `notebook_items`: a chat turn or a piece of generated teaching. */
export interface NotebookItem {
  id: string
  user_id: string
  notebook_id: string
  kind: NotebookItemKind
  title: string | null
  /** Markdown; AI text marks sources as [n]. */
  body: string
  citations: Citation[]
  data: unknown
  model: string | null
  pinned: boolean
  created_at: string
}

export type NewNotebookItem = Pick<NotebookItem, 'notebook_id' | 'kind' | 'body'> & Partial<Pick<NotebookItem, 'title' | 'citations' | 'data' | 'model' | 'pinned'>>

export type TeachMode = 'chat' | 'explain' | 'study_guide' | 'mind_map' | 'audio_script' | 'activity' | 'explain_back'

/** A self-check question; the answer stays hidden until the student taps. `sources` are [n] numbers. */
export interface QuizItem {
  question: string
  answer: string
  explanation: string
  sources: number[]
}

/** A picture for one lesson step. */
export type LessonVisual =
  | { type: 'flow' | 'cycle'; title: string; items: { label: string; detail: string }[] }
  | { type: 'compare'; title: string; left_title: string; right_title: string; rows: { label: string; left: string; right: string }[] }
  | { type: 'formula'; title: string; tex: string; parts: { symbol: string; meaning: string }[] }
  | { type: 'none' }

/** One step of an interactive lesson, with an optional multiple-choice check. */
export interface LessonStep {
  emoji: string
  heading: string
  text: string
  sources: number[]
  visual: LessonVisual
  check: { question: string; choices: string[]; answer: number; explanation: string } | null
}

/** "Teach me": a step-through lesson with pictures and checks. */
export interface Lesson {
  hook: { emoji: string; text: string }
  steps: LessonStep[]
  summary: string[]
  quiz: QuizItem[]
}

/** A structured, visual study guide. */
export interface StudyGuide {
  ideas: { emoji: string; heading: string; text: string; sources: number[] }[]
  terms: { term: string; definition: string; sources: number[] }[]
  processes: { name: string; steps: string[]; sources: number[] }[]
  quiz: QuizItem[]
}

/** A recorded (expressive-voice) version of an audio lesson, stored privately. */
export interface LessonAudio {
  /** `storage:<path>` of a 16-bit mono WAV. */
  ref: string
  seconds: number
  /** Start time (seconds) of each line, estimated from text length within each recorded part. */
  marks: number[]
  model: string
}

/** One recorded part of an audio lesson (raw 16-bit PCM, base64). */
export interface SpokenAudio {
  model: string
  audio: string
  sample_rate: number
  seconds: number
}

/** Practice games made from the sources: match pairs, put steps in order, sort into groups. */
export interface Activity {
  match: { left: string; right: string; sources: number[] }[]
  order: { name: string; steps: string[]; sources: number[] } | null
  sort: { name: string; items: string[]; sources: number[] }[]
}

/** One turn of an audio lesson: host A (Sam) explains, host B (Riley) asks. */
export interface AudioLine {
  speaker: 'A' | 'B'
  text: string
  sources: number[]
}

/** One node of a mind map; `sources` are the [n] numbers of the pages that support it. The root has parent -1. */
export interface MindNode {
  id: number
  parent: number
  label: string
  sources: number[]
  /** One sentence explaining the node, from the sources (newer maps only). */
  note?: string
}

/** One page of the user's own material sent to the AI, numbered [n]. */
export interface TeachSource {
  n: number
  title: string
  page: number
  text: string
}

export interface TeachRequest {
  mode: TeachMode
  notebook: string
  /** The question (chat) or the topic to teach (explain, study guide). */
  prompt: string
  /** Earlier chat turns, oldest first. */
  history?: { role: 'user' | 'ai'; text: string }[]
  sources: TeachSource[]
  /** Explain it back only: the student's own explanation, checked against the sources. */
  explanation?: string
  /** Let the AI fill gaps with general MCAT knowledge (marked, never cited). Chat, Teach me, study guides and mind maps. */
  fill_gaps?: boolean
  /** The notebook's AAMC content categories (steers what gets filled in). */
  categories?: string[]
  /** Chat only: which tutor personality answers (same AI, different voice). */
  persona?: string
  /** The Accountability Coach only: the student's real progress numbers, as plain lines. */
  progress?: string
}

export interface TeachResult {
  model: string
  title: string
  /** Markdown with [n] markers that point to `sources`. */
  body: string
  /** Source numbers the text really cites. */
  cited: number[]
  /** What the sources did not cover (empty when everything was covered). */
  not_covered: string
  /** True when general knowledge was allowed: anything without a page (or under "Beyond your sources") is not from the sources. */
  filled?: boolean
  /** Mind maps only. */
  nodes?: MindNode[]
  /** Audio lessons only. */
  lines?: AudioLine[]
  /** Study guides only. */
  guide?: StudyGuide
  /** Teach me only (newer function). */
  lesson?: Lesson
  /** Games only. */
  activity?: Activity
  /** Teach me: self-check questions. */
  quiz?: QuizItem[]
  /** Explain it back: the AI's check of the student's explanation. */
  recall?: RecallCheck
  /** Chat: the personality that answered (an older function leaves this out). */
  persona?: string
}

/** Teach Me, Professor Salem: the student teaches and the AI plays a curious student. */
export type StudentLevel = 'kid' | 'undergrad' | 'examiner'
export interface ClassMessage { role: 'teacher' | 'student'; text: string }
export interface StudentRequest {
  topic: string
  level: StudentLevel
  /** The class so far, oldest first; the last message is the teacher's. */
  history: ClassMessage[]
  /** Pages from the student's own books, used by the AI student only to notice gaps. */
  sources: TeachSource[]
}
export type StudentMove = 'question' | 'challenge' | 'example' | 'confused' | 'got_it'
export interface StudentTurn {
  message: string
  move: StudentMove
  /** The AI's sense (0-4) of how clear the explanation has been so far; null when it gave none. */
  clarity: number | null
  /** Class is over (the student got it, or the last turn was reached). */
  done: boolean
}

export interface RecallPoint { point: string; sources: number[] }
/** The AI's check of an explanation from memory, against the student's own sources. */
export interface RecallCheck {
  /** 0-4, the AI's rating (null if it gave none). */
  rating: number | null
  right: RecallPoint[]
  missing: RecallPoint[]
  wrong: { said: string; fix: string; sources: number[] }[]
  follow_up: string
}

/** Pages start..end of one resource. */
export interface PageRange {
  resource_id: string
  start: number
  end: number
}

/** A page found by search. */
export interface PageHit {
  resource_id: string
  page: number
  text: string
  rank: number
}

export type CanvasLayout = 'infinite' | 'portrait' | 'landscape'
export type CanvasPaper = 'blank' | 'lined' | 'grid' | 'dotted'

/** A pen or highlighter stroke. `points` is flat: x, y, pressure, x, y, pressure… in canvas units. */
export interface CanvasStroke {
  id: string
  tool: 'pen' | 'highlighter'
  color: string
  size: number
  points: number[]
}

export interface CanvasText {
  id: string
  x: number
  y: number
  w: number
  text: string
  size: number
  color: string
}

/** A picture; `src` is a storage reference from `uploadCanvasImage`. */
export interface CanvasImage {
  id: string
  x: number
  y: number
  w: number
  h: number
  src: string
}

/** A sheet of paper (paged layouts); `bg` is an imported PDF page picture. */
export interface CanvasPage {
  w: number
  h: number
  bg?: string
}

export interface CanvasContent {
  version: 1
  pages: CanvasPage[]
  strokes: CanvasStroke[]
  texts: CanvasText[]
  images: CanvasImage[]
  /** Link chips placed on the note (older notes have none). */
  links?: CanvasLink[]
}

/** What a link chip opens. */
export type LinkTarget =
  | { kind: 'resource'; id: string; page?: number | null }
  | { kind: 'topic'; id: string }
  | { kind: 'note'; id: string; note: 'handwritten' | 'typed' }
  | { kind: 'url'; url: string }

/** A tappable chip on a handwritten note, at (x, y) in note units. */
export interface CanvasLink {
  id: string
  x: number
  y: number
  label: string
  target: LinkTarget
}

/** Mirrors `canvas_notes`: handwritten notes in a notebook. */
export interface CanvasNote {
  id: string
  user_id: string
  /** The notebook it belongs to, or null for a note in Personal notes. */
  notebook_id: string | null
  /** The topic it is about, or null for a general note. */
  topic_id: string | null
  title: string
  layout: CanvasLayout
  paper: CanvasPaper
  content: CanvasContent
  created_at: string
  updated_at: string
}

export type NewCanvasNote = Pick<CanvasNote, 'title' | 'layout' | 'paper'> & Partial<Pick<CanvasNote, 'notebook_id' | 'topic_id'>> & { content?: CanvasContent }
export type CanvasNoteUpdate = Partial<Pick<CanvasNote, 'title' | 'paper' | 'content' | 'topic_id'>>

/** Mirrors `note_resources`: a handwritten (canvas_note_id) or typed (note_id) note links to a book or file it was written from. */
export interface NoteResource {
  id: string
  user_id: string
  canvas_note_id: string | null
  note_id: string | null
  resource_id: string
  page: number | null
  created_at: string
}

export type NewNoteResource = Pick<NoteResource, 'resource_id'> & Partial<Pick<NoteResource, 'canvas_note_id' | 'note_id' | 'page'>>

export type CanvasNoteSummary = Omit<CanvasNote, 'content'>

export type FlashcardSource = 'manual' | 'mistake' | 'anki' | 'ai'

/** FSRS scheduling state of a card (field names follow the ts-fsrs library). 0 new, 1 learning, 2 review, 3 relearning. */
export interface FlashcardSchedule {
  due: string
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3
  last_review: string | null
}

/** Mirrors `flashcards`: one card with its own spaced-repetition schedule. */
export interface Flashcard extends FlashcardSchedule {
  id: string
  user_id: string
  deck: string
  front: string
  back: string
  subject: NotebookSubject | null
  category_code: string | null
  topic_id: string | null
  source: FlashcardSource
  /** What the card was made from, e.g. the practice question id of a missed question. */
  source_ref: string | null
  tags: string[]
  suspended: boolean
  /** The passage the card's question came with, shown on the front (missing before migration 001800). */
  context?: string | null
  /** A note at the bottom of the back, such as an explanation or a mnemonic (missing before migration 001800). */
  extra?: string | null
  created_at: string
  updated_at: string
}

export type NewFlashcard = Pick<Flashcard, 'front' | 'back'> &
  Partial<Pick<Flashcard, 'deck' | 'subject' | 'category_code' | 'topic_id' | 'source' | 'source_ref' | 'tags' | 'context' | 'extra' | 'suspended'>> &
  Partial<FlashcardSchedule>
export type FlashcardUpdate = Partial<Pick<Flashcard, 'deck' | 'front' | 'back' | 'subject' | 'category_code' | 'topic_id' | 'tags' | 'suspended' | 'context' | 'extra'>>

/** Mirrors `flashcard_decks`: options for a deck. Decks are named by their cards' `deck`; "A::B" nests B under A. */
export interface FlashcardDeck {
  id: string
  user_id: string
  name: string
  /** Finish every new card by this day (YYYY-MM-DD); new cards per day are spread to fit. */
  target_date: string | null
  /** New cards per day when there is no finish-by date; null = the default. */
  new_per_day: number | null
  created_at: string
  updated_at: string
}

export type FlashcardDeckOptions = Partial<Pick<FlashcardDeck, 'target_date' | 'new_per_day'>>

/** Mirrors `flashcard_reviews`: one rating, with the card's state before it. */
export interface FlashcardReview {
  id: string
  user_id: string
  card_id: string
  rating: 1 | 2 | 3 | 4
  state: 0 | 1 | 2 | 3
  due: string
  stability: number
  difficulty: number
  elapsed_days: number
  last_elapsed_days: number
  scheduled_days: number
  learning_steps: number
  duration_ms: number | null
  review: string
  created_at: string
}

export type NewFlashcardReview = Omit<FlashcardReview, 'id' | 'user_id' | 'card_id' | 'created_at'>

/** Asks the AI to write flashcards from pages of one of the user's own books. */
export interface CardRequest extends GenerateRequest {
  count: number
}

/** A card the AI wrote, with the pages its answer comes from (only pages that were sent). */
export interface GeneratedCard {
  front: string
  back: string
  code: string
  pages: number[]
}

/** Cards the AI wrote from a photo (notes, a page, a slide). */
export interface PhotoCardResult {
  model: string
  /** One sentence on what the AI saw in the photo. */
  seen: string
  cards: { front: string; back: string; code: string | null }[]
}

export interface CardResult {
  model: string
  cards: GeneratedCard[]
}

/** Mirrors `exams`: a full-length exam, taken section by section; each section is a practice set. */
export interface Exam {
  id: string
  user_id: string
  title: string
  sections: SectionId[]
  set_ids: string[]
  status: 'in_progress' | 'done'
  created_at: string
  updated_at: string
  completed_at: string | null
}

export type NewExam = Pick<Exam, 'title' | 'sections' | 'set_ids'>
export type ExamUpdate = Partial<Pick<Exam, 'title' | 'status' | 'completed_at'>>

export type MilestoneKind = 'full_length' | 'content' | 'score' | 'other'

/** Mirrors `milestones`: a dated goal such as a full-length, finishing content review or a target score. */
export interface Milestone {
  id: string
  user_id: string
  title: string
  kind: MilestoneKind
  due_date: string // YYYY-MM-DD
  /** Score goals only: the scaled score aimed for (472–528). */
  target_score: number | null
  notes: string | null
  done_at: string | null
  created_at: string
  updated_at: string
}

export type NewMilestone = Pick<Milestone, 'title' | 'kind' | 'due_date'> & Partial<Pick<Milestone, 'target_score' | 'notes'>>
export type MilestoneUpdate = Partial<Pick<Milestone, 'title' | 'kind' | 'due_date' | 'target_score' | 'notes' | 'done_at'>>

/** Mirrors `reflections`: one daily check-in for the AI Study Coach. */
export interface Reflection {
  id: string
  user_id: string
  day: string // YYYY-MM-DD
  /** 1 = rough … 5 = great; null when skipped. */
  mood: number | null
  learned: string | null
  confused: string | null
  to_review: string | null
  /** What to focus on next (usually tomorrow). */
  focus: string | null
  created_at: string
  updated_at: string
}

export type NewReflection = Pick<Reflection, 'day'> & Partial<Pick<Reflection, 'mood' | 'learned' | 'confused' | 'to_review' | 'focus'>>

/** AI feedback on how a missed question was answered (not saved by itself). */
export interface ReasoningReview {
  mistake_type: MistakeType
  where: string
  correct_path: string[]
  next_time: string
  right_parts: string
}

export interface ReasoningRequest {
  passage: string | null
  stem: string
  options: string[]
  answer: number
  selected: number | null
  explanation: string
  reasoning: string
}

/** Mirrors `score_logs`: a full-length practice exam score typed in by the user. */
export interface ScoreLog {
  id: string
  user_id: string
  taken_on: string // YYYY-MM-DD
  exam_name: string
  /** 'aamc' = official AAMC practice exam; 'third_party' = another company's. */
  source: 'aamc' | 'third_party'
  chem_phys: number | null
  cars: number | null
  bio_biochem: number | null
  psych_soc: number | null
  /** 472–528. The sum of the four sections when all are entered. */
  total: number
  notes: string | null
  created_at: string
  updated_at: string
}
export type NewScoreLog = Pick<ScoreLog, 'taken_on' | 'exam_name' | 'total'> & Partial<Pick<ScoreLog, 'source' | 'chem_phys' | 'cars' | 'bio_biochem' | 'psych_soc' | 'notes'>>

export type DebriefKind = 'content' | 'misread' | 'timing' | 'reasoning'
export type PickReason = 'sounded_right' | 'outside_knowledge' | 'two_left' | 'guessed' | 'changed_answer' | 'rushed'

/** Mirrors `debrief_items`: one miss from a logged full-length, sorted and (later) fixed. */
export interface DebriefItem {
  id: string
  user_id: string
  score_log_id: string
  section: 'cp' | 'cars' | 'bb' | 'ps'
  question_ref: string | null
  topic: string | null
  kind: DebriefKind
  pick_reason: PickReason | null
  /** Why you picked your answer, in your words. */
  why: string | null
  /** What you did about it (card made, chapter reread, rule written). */
  fix: string | null
  fixed: boolean
  created_at: string
  updated_at: string
}
export type NewDebriefItem = Pick<DebriefItem, 'score_log_id' | 'section' | 'kind'> & Partial<Pick<DebriefItem, 'question_ref' | 'topic' | 'pick_reason' | 'why' | 'fix' | 'fixed'>>
export type DebriefItemUpdate = Partial<Pick<DebriefItem, 'section' | 'question_ref' | 'topic' | 'kind' | 'pick_reason' | 'why' | 'fix' | 'fixed'>>

export type BookMarkKind = 'highlight' | 'note' | 'ink'
/** One Pencil or finger stroke on a book page; x/y are fractions of the page width (so zoom doesn't matter). */
export interface BookStroke {
  /** Flat [x, y, pressure, x, y, pressure, …]. */
  points: number[]
  /** Pen width as a fraction of the page width. */
  size: number
  color: string
  tool: 'pen' | 'marker'
}
export interface BookMarkData {
  /** highlight: [x, y, w, h] boxes as fractions of the page width/height. */
  rects?: [number, number, number, number][]
  /** note: where the pin sits, as fractions of the page. */
  x?: number
  y?: number
  /** ink: every stroke on the page. */
  strokes?: BookStroke[]
}

/** Mirrors `book_marks`: a highlight, pinned note or the ink on one page of a book in the reader. */
export interface BookMark {
  id: string
  user_id: string
  resource_id: string
  page: number
  kind: BookMarkKind
  /** A tint token name such as 'tint-3'. */
  color: string
  data: BookMarkData
  /** The highlighted words. */
  quote: string | null
  note: string | null
  created_at: string
  updated_at: string
}
export type NewBookMark = Pick<BookMark, 'resource_id' | 'page' | 'kind'> & Partial<Pick<BookMark, 'color' | 'data' | 'quote' | 'note'>>
export type BookMarkUpdate = Partial<Pick<BookMark, 'color' | 'data' | 'quote' | 'note'>>

/** Mirrors `push_subscriptions`: a device that gets phone reminders, and which ones. */
export interface PushDevice {
  id: string
  user_id: string
  endpoint: string
  p256dh: string
  auth: string
  device: string | null
  morning: boolean
  morning_hour: number
  evening: boolean
  evening_hour: number
  last_morning_on: string | null
  last_evening_on: string | null
  created_at: string
  updated_at: string
}
export type NewPushDevice = Pick<PushDevice, 'endpoint' | 'p256dh' | 'auth'> & Partial<Pick<PushDevice, 'device' | 'morning' | 'morning_hour' | 'evening' | 'evening_hour'>>
export type PushDeviceUpdate = Partial<Pick<PushDevice, 'morning' | 'morning_hour' | 'evening' | 'evening_hour'>>

/** Mirrors `videos`: a YouTube video in the video library, with real metadata from YouTube. */
export interface Video {
  id: string
  user_id: string
  youtube_id: string
  title: string
  channel: string | null
  channel_id: string | null
  playlist_id: string | null
  playlist_title: string | null
  position: number | null
  duration_s: number | null
  thumbnail_url: string | null
  published_at: string | null
  description: string | null
  /** AAMC content category codes this video teaches. */
  category_codes: string[]
  /** 'ai' = a guess from the title and description; 'you' = set by you. */
  tag_source: 'ai' | 'you' | null
  topic_id: string | null
  watched_at: string | null
  /** AI study notes made from the video (labelled AI in the app), or null. */
  notes: VideoNotes | null
  notes_model: string | null
  notes_at: string | null
  /** 'video' = Gemini watched it; 'transcript' = made from a pasted transcript. */
  notes_from: 'video' | 'transcript' | null
  created_at: string
  updated_at: string
}
/** AI notes on a lecture video. `t` is the second where a point starts (approximate). */
export interface VideoNotes {
  summary: string[]
  key_points: { t: number; point: string }[]
  terms: { term: string; definition: string }[]
  questions: { stem: string; options: string[]; answer: number; explanation: string }[]
  not_covered: string
}
export type NewVideo = Pick<Video, 'youtube_id' | 'title'> & Partial<Pick<Video, 'channel' | 'channel_id' | 'playlist_id' | 'playlist_title' | 'position' | 'duration_s' | 'thumbnail_url' | 'published_at' | 'description' | 'category_codes' | 'tag_source' | 'topic_id'>>
export type VideoUpdate = Partial<Pick<Video, 'category_codes' | 'tag_source' | 'topic_id' | 'watched_at' | 'title' | 'notes' | 'notes_model' | 'notes_at' | 'notes_from'>>

/** Mirrors `buddy_links`: a link that shows a friend your progress numbers. */
export interface BuddyLink {
  id: string
  user_id: string
  token: string
  label: string | null
  /** Lets the person with the link send you nudges (off by default). */
  allow_messages: boolean
  created_at: string
  revoked_at: string | null
}

/** Mirrors `buddy_messages`: a nudge a buddy sent through a link (plain text). */
export interface BuddyMessage {
  id: string
  user_id: string
  link_id: string
  from_name: string | null
  body: string
  created_at: string
  read_at: string | null
  pushed_at: string | null
}

/** What buddy_progress() returns: numbers for the last 7 days plus this week's plan titles. */
export interface BuddyProgress {
  label: string | null
  /** Whether this link takes nudges. */
  messages_on?: boolean
  today: string
  days_to_exam: number | null
  streak_days: number
  week: { minutes: number; answered: number; correct: number; cards: number; tasks_done: number }
  daily_minutes: { day: string; minutes: number }[]
  /** Planner task titles for today and the next 6 days (titles only). */
  plan: { day: string; title: string; done: boolean }[]
}

/** One piece of a mnemonic and what it stands for, e.g. { cue: 'F', meaning: 'FSH' }. */
export interface MnemonicPart {
  cue: string
  meaning: string
  /** Pieces with the same group share a colour (e.g. the S and D of SNOW DROP). Missing = coloured by position. */
  group?: number
}

/** Mirrors `mnemonics`: a memory aid you wrote, saved from the built-in library, or got from the AI. */
export interface Mnemonic {
  id: string
  user_id: string
  title: string
  phrase: string
  parts: MnemonicPart[]
  notes: string | null
  category_codes: string[]
  topic_id: string | null
  flashcard_id: string | null
  source: 'mine' | 'library' | 'ai'
  library_key: string | null
  status: 'learning' | 'known'
  created_at: string
  updated_at: string
}
export type NewMnemonic = Pick<Mnemonic, 'title' | 'phrase'> & Partial<Pick<Mnemonic, 'parts' | 'notes' | 'category_codes' | 'topic_id' | 'flashcard_id' | 'source' | 'library_key' | 'status'>>
export type MnemonicUpdate = Partial<Pick<Mnemonic, 'title' | 'phrase' | 'parts' | 'notes' | 'category_codes' | 'topic_id' | 'flashcard_id' | 'status'>>

/** A mnemonic the AI found in an uploaded document (not saved until you pick it). */
export interface FoundMnemonic {
  title: string
  phrase: string
  parts: MnemonicPart[]
  notes: string
  codes: string[]
}

/** An equation the AI found in an uploaded document (not saved until you pick it). */
export interface FoundEquation {
  name: string
  tex: string
  vars: string
  tip: string
  section: 'phys' | 'chem' | 'bio' | 'psych'
  topic: string
}

/** Training modes logged per question (`question_training`, migration 20261215000100; `answer_change` from 20261215000200; the CARS kinds from 20261220000100). */
export type TrainingKind = 'predict' | 'distractor' | 'blind_review' | 'reverse' | 'answer_change' | 'evidence' | 'author_chair' | 'cars_trap' | 'reading'

/** Mirrors `question_training`: one training step on one question; the details of each kind are in `data`. */
export interface TrainingEntry {
  id: string
  user_id: string
  kind: TrainingKind
  attempt_id: string | null
  /** Which question, e.g. a practice question id or "card:<id>". */
  question_ref: string | null
  data: Record<string, unknown>
  created_at: string
}

/** What the `ai` function returns for a CARS drill (Author's chair + trap training). Trap ids as in src/features/cars/workshop.ts. */
export interface CarsDrillResult {
  model: string
  passage_title: string | null
  passage: string
  chair: { scenario: string; options: string[]; answer: number; why: string; line: string }[]
  traps: { stem: string; choices: { text: string; trap: string | null; why: string }[] }[]
}

export type NewTrainingEntry = Pick<TrainingEntry, 'kind' | 'data'> & Partial<Pick<TrainingEntry, 'attempt_id' | 'question_ref'>>

/** Question Mutation Engine: the kinds of variation it can write. */
export type MutationKind = 'numbers' | 'context' | 'graph' | 'reverse' | 'cross_subject' | 'experiment' | 'harder'

export interface MutateRequest {
  question: { passage: string | null; stem: string; options: string[]; answer: number; explanation: string }
  kinds: MutationKind[]
  count: number
  codes: string[]
  /** Trusted reference pages from the user's own read books, to check facts against. */
  sources: { page: number; title: string; text: string }[]
}

/** One topic the Question Pipeline writes for (see src/features/pipeline). */
export interface PipelineTarget {
  /** AAMC category (1A) or Content Map subtopic (1A.4). */
  code: string
  name: string
  items: string[]
  format: 'passage' | 'discrete'
  skill: number | null
  why: string
}

export interface PipelineRequest {
  targets: PipelineTarget[]
  per_target: number
  /** Trusted pages from the user's own read books, to check facts against. */
  sources: { page: number; title: string; text: string }[]
  /** Stems already in the bank, so new questions don't repeat them. */
  avoid: string[]
}

export interface PipelineDropped {
  invalid: number
  duplicate: number
  /** Claimed a real source (author, journal, DOI), which AI questions must never do. */
  cited: number
  /** The blind re-solve picked a different answer than the key. */
  disagreed: number
  /** The reviewer agreed with the key but found a flaw (ambiguous, inaccurate, gives it away). */
  flawed: number
}

export interface PipelineResult {
  model: string
  checker: string
  questions: (GeneratedQuestion & { target: number })[]
  dropped: PipelineDropped
  /** The reviewer's reasons for some flawed questions. */
  issues: string[]
}

export interface MutateResult {
  model: string
  /** The principle all variations test, as the AI named it. */
  principle: string
  questions: (GeneratedQuestion & { kind: MutationKind })[]
  /** Variations thrown away: too close to the original, malformed, or a blind re-solve disagreed with the key. */
  dropped: { copied: number; invalid: number; disagreed: number }
}

/** What the database reported to the setup health check (setup_check()); a part is null when it could not be read. */
export interface SetupSnapshot {
  /** 'setup_check' = full report from the database; 'probe' = tables and columns only (setup_check not installed yet). */
  source: 'setup_check' | 'probe'
  tables: { name: string; granted: boolean }[]
  columns: string[]
  constraints: { name: string; def: string }[] | null
  functions: string[] | null
  buckets: string[] | null
  markers: Record<string, boolean> | null
  notifyGrants: boolean | null
}
