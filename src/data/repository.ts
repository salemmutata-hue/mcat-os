import type {
  SetupSnapshot,
  MutateRequest, PipelineRequest, PipelineResult,
  MutateResult,
  CarsDrillResult,
  NewTrainingEntry,
  TrainingEntry,
  TrainingKind,
  ReasoningRequest,
  ReasoningReview,
  NewReflection,
  NewScoreLog,
  BookMark,
  PushDevice,
  Video,
  Mnemonic,
  FoundMnemonic,
  FoundEquation,
  NewMnemonic,
  MnemonicUpdate,
  BuddyLink,
  BuddyMessage,
  PhotoCardResult,
  NewVideo,
  VideoUpdate,
  NewPushDevice,
  PushDeviceUpdate,
  BookMarkUpdate,
  NewBookMark,
  DebriefItem,
  DebriefItemUpdate,
  NewDebriefItem,
  ScoreLog,
  Reflection,
  Milestone,
  MilestoneUpdate,
  NewMilestone,
  Exam,
  ExamUpdate,
  NewExam,
  CardRequest,
  CardResult,
  Flashcard,
  FlashcardDeck,
  FlashcardDeckOptions,
  FlashcardReview,
  FlashcardSchedule,
  FlashcardUpdate,
  NewFlashcard,
  NewFlashcardReview,
  AiUsage,
  NewResource,
  NewResourceSection,
  Resource,
  ResourceSection,
  SectionText,
  TagResult,
  UploadMeta,
  ResourceUpdate,
  Mistake,
  MistakeUpdate,
  NewMistake,
  NewQuestionAttempt,
  QuestionAttempt,
  QuestionAttemptUpdate,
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
  StudyTaskUpdate, GenerateRequest, GenerateResult, ExperimentResult, PaperAbstract, SocraticRequest, SocraticTurn, StudentRequest, StudentTurn, NewPracticeQuestion, NewPracticeSet, PracticeAnswer, PracticeQuestion, PracticeSet, PracticeSetUpdate, BankQuestion, BankQuestionSummary, ExtractRequest, ExtractResult, NewBankQuestion, NewNotebook, NewNotebookItem, NewNotebookSource, Notebook, NotebookItem, NotebookSource, NotebookUpdate, TeachRequest, TeachResult, PageRange, PageHit, CanvasNote, CanvasNoteSummary, CanvasNoteUpdate, NewCanvasNote, NoteResource, NewNoteResource, AudioLine, SpokenAudio } from './types'
import type { RestoreResult } from './backup'

/**
 * The single interface the UI uses for persistence. There are two
 * implementations: Supabase (real, synced) and local (browser storage, used
 * when Supabase keys are not configured). UI code must never talk to Supabase
 * directly; add methods here instead.
 */
export interface Repository {
  readonly kind: 'supabase' | 'local'
  /** True in sandbox mode: activity is kept apart from real study records (see sandboxRepository.ts). */
  readonly sandbox?: boolean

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

  /** Newest first; with `since` (an ISO time), only answers from then on. */
  listAttempts(since?: string): Promise<QuestionAttempt[]>
  createAttempt(attempt: NewQuestionAttempt): Promise<QuestionAttempt>
  updateAttempt(id: string, update: QuestionAttemptUpdate): Promise<QuestionAttempt>
  deleteAttempt(id: string): Promise<void>

  listMistakes(): Promise<Mistake[]>
  createMistake(mistake: NewMistake): Promise<Mistake>
  updateMistake(id: string, update: MistakeUpdate): Promise<Mistake>
  deleteMistake(id: string): Promise<void>

  listResources(filter?: { topicId?: string }): Promise<Resource[]>
  createResource(resource: NewResource): Promise<Resource>
  updateResource(id: string, update: ResourceUpdate): Promise<Resource>
  deleteResource(id: string): Promise<void>
  /**
   * Adds imported resources, skipping any whose (source, external_id) already
   * exists for this user. Existing rows are left as the user edited them.
   */
  importResources(items: NewResource[]): Promise<{ added: number; skipped: number; updated: number }>
  /** Uploads a file to private storage and creates its resource. */
  uploadResource(file: File, meta: UploadMeta & { checksum?: string | null }): Promise<Resource>
  /** A link that opens the resource: its URL, or a short-lived private link for uploads. */
  openResourceUrl(resource: Resource): Promise<string>
  /** Downloads an uploaded file's bytes (uploads only). */
  downloadUpload(resource: Resource): Promise<ArrayBuffer>

  /** Replaces the stored page text of a resource (page 1 = pages[0]). */
  savePages(resourceId: string, pages: string[]): Promise<void>
  /** Loads the saved page text of a resource (page 1 = result[0]); empty if none saved. */
  listPages(resourceId: string): Promise<string[]>
  /** Replaces a resource's sections. */
  saveSections(resourceId: string, sections: NewResourceSection[]): Promise<void>
  listSections(filter?: { resourceId?: string; codes?: string[] }): Promise<ResourceSection[]>
  /** Sends section text to the AI (server side) and returns AAMC category tags. */
  tagSections(sections: SectionText[]): Promise<TagResult>
  listAiUsage(filter?: { since?: string }): Promise<AiUsage[]>
  /** Saved text of pages start..end of a resource (pages without text are left out). */
  getPageRange(resourceId: string, start: number, end: number): Promise<{ page: number; text: string }[]>

  listPracticeSets(): Promise<PracticeSet[]>
  listPracticeQuestions(setId: string): Promise<PracticeQuestion[]>
  /** Creates a set with its questions (numbered in the given order). */
  createPracticeSet(set: NewPracticeSet, questions: NewPracticeQuestion[]): Promise<PracticeSet>
  updatePracticeSet(id: string, update: PracticeSetUpdate): Promise<PracticeSet>
  deletePracticeSet(id: string): Promise<void>
  answerPracticeQuestion(id: string, answer: PracticeAnswer): Promise<PracticeQuestion>
  /** Every answered practice question, across all sets (for reviewing misses). */
  listAnsweredPracticeQuestions(): Promise<PracticeQuestion[]>
  /** Just when and whether each answered question was right: a light list for points and streaks. */
  listAnswerMarks(): Promise<Pick<PracticeQuestion, 'is_correct' | 'answered_at'>[]>
  /** Asks the AI (server side) to write original questions from one section of the user's book. */
  generateQuestions(request: GenerateRequest): Promise<GenerateResult>
  /** Asks the AI (server side) to write flashcards from the given pages of the user's own book. */
  generateCards(request: CardRequest): Promise<CardResult>
  /** Asks the AI (server side) to write flashcards from a photo of notes, a page or a slide. */
  /** Asks the AI to list the mnemonics in an uploaded document: its text, or a picture of one page. */
  extractMnemonics(request: { text: string } | { image: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } }): Promise<{ model: string; mnemonics: FoundMnemonic[] }>
  /** Asks the AI to list the equations in an uploaded document: its text, or a picture of one page. */
  extractEquations(request: { text: string } | { image: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } }): Promise<{ model: string; equations: FoundEquation[] }>
  photoCards(request: { image: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; data: string }; count: number; note?: string }): Promise<PhotoCardResult>
  /** Asks the AI (server side) to explain a flashcard, or write a mnemonic for it (general knowledge, not the user's books). */
  cardHelp(request: { mode: 'explain' | 'mnemonic'; front: string; back: string; lapses: number }): Promise<{ model: string; text: string }>
  /** AI compares how you say you answered a missed question with its explanation. */
  reviewReasoning(request: ReasoningRequest): Promise<{ model: string; review: ReasoningReview }>
  /**
   * Makes AI study notes for a video in the library and saves them on it.
   * Without a transcript Gemini watches the (public) video itself.
   */
  makeVideoNotes(video: Video, transcript?: string): Promise<Video>
  /** Asks the AI (server side) for one original CARS passage with questions on a theme. */
  generateCars(request: { theme: string }): Promise<GenerateResult>
  /** Asks the AI for Author's chair scenarios and trap-labelled questions on a passage (yours, or a new one on a theme). */
  makeCarsDrill(request: { passage?: string; theme?: string }): Promise<CarsDrillResult>
  /** The next turn of the Socratic tutor on a missed question. */
  socratic(request: SocraticRequest): Promise<{ model: string; turn: SocraticTurn }>
  /** Teach Me, Professor Salem: the AI student's next reply to the student's teaching. */
  student(request: StudentRequest): Promise<{ model: string; turn: StudentTurn }>
  /** Recent papers with abstracts on a topic, from Europe PMC (no AI used). */
  findAbstracts(request: { topic: string }): Promise<PaperAbstract[]>
  /** An original MCAT experiment passage from one paper's abstract; the server fetches the abstract itself. */
  /** AI: original variations of one question that test the same principle, each checked by a blind re-solve. */
  mutateQuestion(request: MutateRequest): Promise<MutateResult>
  /** Question Pipeline: writes questions for weak topics and keeps the ones an independent check passes. */
  pipelineQuestions(request: PipelineRequest): Promise<PipelineResult>
  generateExperiment(request: { id: string; source: string; codes: string[] }): Promise<ExperimentResult>

  /** Replaces the Question Bank questions read from one question file. */
  saveBankQuestions(resourceId: string, questions: NewBankQuestion[]): Promise<void>
  /** Light rows of every bank question (no text), for choosing what to practise. */
  listBankSummaries(): Promise<BankQuestionSummary[]>
  getBankQuestions(ids: string[]): Promise<BankQuestion[]>
  /** Bank questions already answered in a practice set. */
  listUsedBankQuestionIds(): Promise<string[]>
  /** Asks the AI (server side) to copy the questions out of a few pages of a question file. */
  extractQuestions(request: ExtractRequest): Promise<ExtractResult>

  listNotebooks(): Promise<Notebook[]>
  createNotebook(notebook: NewNotebook): Promise<Notebook>
  updateNotebook(id: string, update: NotebookUpdate): Promise<Notebook>
  /** Deletes a notebook with its sources and saved teaching. Its subtopic notebooks are kept (moved to the top level). */
  deleteNotebook(id: string): Promise<void>
  listNotebookSources(notebookId?: string): Promise<NotebookSource[]>
  /** Adds a resource to a notebook, or changes its page range if it is already there. */
  addNotebookSource(source: NewNotebookSource): Promise<NotebookSource>
  removeNotebookSource(id: string): Promise<void>
  listNotebookItems(notebookId: string): Promise<NotebookItem[]>
  createNotebookItem(item: NewNotebookItem): Promise<NotebookItem>
  updateNotebookItem(id: string, update: { pinned?: boolean; title?: string | null; data?: unknown }): Promise<NotebookItem>
  deleteNotebookItem(id: string): Promise<void>
  /** The pages inside the given ranges that best match the words of a question (best first). */
  searchPages(ranges: PageRange[], query: string, limit?: number): Promise<PageHit[]>
  /** Handwritten notes of a notebook, newest first, without their drawings (use getCanvasNote). */
  listCanvasNotes(notebookId: string): Promise<CanvasNoteSummary[]>
  /** Every handwritten note (in notebooks and in Personal notes), newest first, without drawings. */
  listAllCanvasNotes(): Promise<CanvasNoteSummary[]>
  getCanvasNote(id: string): Promise<CanvasNote>
  createCanvasNote(note: NewCanvasNote): Promise<CanvasNote>
  updateCanvasNote(id: string, update: CanvasNoteUpdate): Promise<void>
  /** Deletes the note and its pictures. */
  deleteCanvasNote(id: string): Promise<void>
  /** Links between notes (handwritten or typed) and the books/files they were written from. */
  listNoteResources(): Promise<NoteResource[]>
  /** Links a note to a resource, or changes the page if they are already linked. */
  addNoteResource(link: NewNoteResource): Promise<NoteResource>
  removeNoteResource(id: string): Promise<void>
  /** Stores a picture for a note privately and returns a reference to put in the note. */
  uploadCanvasImage(noteId: string, image: Blob): Promise<string>
  /** Viewable links for picture references (private links last an hour). */
  canvasImageUrls(refs: string[]): Promise<Map<string, string>>

  /**
   * What the database has set up (tables, columns, rules, functions), for the
   * setup health check. Null in local mode. `probe` lists table → columns to ask
   * for directly when the database's setup_check() function is not installed yet.
   */
  setupCheck(probe: Record<string, string[]>): Promise<SetupSnapshot | null>
  /** The deployed `notify` function's version (null in local mode). */
  notifyStatus(): Promise<{ version: string | null } | null>
  /** Which AI providers have a key on the server, and their models. */
  aiStatus(): Promise<AiStatus>
  /** Records lines of an audio lesson with expressive Gemini voices (paid; only when the student asks). */
  speakLines(lines: Pick<AudioLine, 'speaker' | 'text'>[]): Promise<SpokenAudio>
  /** Stores a recorded lesson privately and returns its `storage:` reference (play it via canvasImageUrls). */
  saveLessonAudio(notebookId: string, itemId: string, wav: Blob): Promise<string>
  /** Asks the AI (server side) to teach from the given pages of the user's own material, citing them. */
  teach(request: TeachRequest): Promise<TeachResult>

  /** All flashcards, oldest first. */
  listFlashcards(): Promise<Flashcard[]>
  /** Adds many cards at once (typed, made from mistakes, or imported). Returns them in the same order. */
  createFlashcards(cards: NewFlashcard[]): Promise<Flashcard[]>
  updateFlashcard(id: string, update: FlashcardUpdate): Promise<Flashcard>
  deleteFlashcards(ids: string[]): Promise<void>
  /** Saves a review: the card's new schedule and the log row. */
  reviewFlashcard(id: string, schedule: FlashcardSchedule, log: NewFlashcardReview): Promise<{ card: Flashcard; review: FlashcardReview }>
  /** Puts a card back as it was before its latest review (undo), removing that review. */
  undoFlashcardReview(id: string, reviewId: string, before: FlashcardSchedule): Promise<Flashcard>
  /** Review history, newest first. */
  listFlashcardReviews(since?: string): Promise<FlashcardReview[]>
  /** Saved deck options (finish-by date, new cards per day). */
  listFlashcardDecks(): Promise<FlashcardDeck[]>
  /** Creates the deck's options row, or updates it. */
  saveFlashcardDeck(name: string, options: FlashcardDeckOptions): Promise<FlashcardDeck>
  /** Renames a deck and the decks nested under it; returns how many cards moved. */
  renameFlashcardDeck(from: string, to: string): Promise<number>
  /** Deletes a deck, the decks nested under it, and all their cards and review history; returns how many cards went. */
  deleteFlashcardDeck(name: string): Promise<number>
  /** Adds review history (e.g. from an Anki package) to existing cards; returns how many were saved. */
  importFlashcardReviews(reviews: (NewFlashcardReview & { card_id: string })[]): Promise<number>
  /** Stores a flashcard picture or sound privately and returns a `storage:` reference (view it via canvasImageUrls). */
  uploadFlashcardMedia(name: string, data: Blob): Promise<string>
  /** Pushes these cards' due dates back by `days` (from now when already overdue); returns how many moved. */
  postponeFlashcards(ids: string[], days: number): Promise<number>
  /** Suspend (true) or unsuspend (false) every card in a deck and its nested decks, like Anki. Returns how many cards changed. */
  setDeckSuspended(name: string, suspended: boolean): Promise<number>

  listExams(): Promise<Exam[]>
  createExam(exam: NewExam): Promise<Exam>
  updateExam(id: string, update: ExamUpdate): Promise<Exam>

  /** Goals and milestones, soonest first. */
  listMilestones(): Promise<Milestone[]>
  createMilestone(m: NewMilestone): Promise<Milestone>
  updateMilestone(id: string, update: MilestoneUpdate): Promise<Milestone>
  deleteMilestone(id: string): Promise<void>

  /** Daily check-ins, newest first; `sinceDay` (YYYY-MM-DD) limits how far back. */
  listReflections(sinceDay?: string): Promise<Reflection[]>
  /** Saves the check-in for `r.day`, replacing that day's earlier one. Empty answers are stored as null. */
  saveReflection(r: NewReflection): Promise<Reflection>
  deleteReflection(id: string): Promise<void>

  /** Full-length scores you typed in, oldest first. */
  listScoreLogs(): Promise<ScoreLog[]>
  createScoreLog(r: NewScoreLog): Promise<ScoreLog>
  updateScoreLog(id: string, r: NewScoreLog): Promise<ScoreLog>
  deleteScoreLog(id: string): Promise<void>
  /** Debrief items; all of them, or one logged full-length's. */
  listDebriefItems(scoreLogId?: string): Promise<DebriefItem[]>
  createDebriefItem(r: NewDebriefItem): Promise<DebriefItem>
  updateDebriefItem(id: string, r: DebriefItemUpdate): Promise<DebriefItem>
  deleteDebriefItem(id: string): Promise<void>
  /** Highlights, notes and ink in the book reader; all of them, or one book's. */
  listBookMarks(resourceId?: string): Promise<BookMark[]>
  createBookMark(m: NewBookMark): Promise<BookMark>
  updateBookMark(id: string, m: BookMarkUpdate): Promise<BookMark>
  deleteBookMark(id: string): Promise<void>
  /** Devices that get phone reminders. */
  listPushDevices(): Promise<PushDevice[]>
  /** Saves this device's notification subscription (updates it if already saved). */
  savePushDevice(d: NewPushDevice): Promise<PushDevice>
  updatePushDevice(id: string, u: PushDeviceUpdate): Promise<PushDevice>
  deletePushDevice(id: string): Promise<void>
  /** Sends a test notification to every device of yours; returns how many got it. */
  testPush(): Promise<PushTestResult>

  /** The video library. */
  /** Study buddy links (newest first), including turned-off ones. */
  listBuddyLinks(): Promise<BuddyLink[]>
  createBuddyLink(label: string | null): Promise<BuddyLink>
  /** Turns a link off for good (the page then shows nothing). */
  revokeBuddyLink(id: string): Promise<BuddyLink>
  /** Lets the person with this link send you nudges, or stops it. */
  setBuddyMessages(id: string, on: boolean): Promise<BuddyLink>
  /** Nudges from buddies, newest first (the last 100). */
  listBuddyMessages(): Promise<BuddyMessage[]>
  markBuddyMessagesRead(ids: string[]): Promise<void>
  deleteBuddyMessage(id: string): Promise<void>
  listVideos(): Promise<Video[]>
  /** Adds videos, or refreshes their YouTube details if already saved (your tags and watched marks are kept). Returns the saved rows. */
  saveVideos(videos: NewVideo[]): Promise<Video[]>
  updateVideo(id: string, u: VideoUpdate): Promise<Video>
  deleteVideos(ids: string[]): Promise<void>

  /** Your mnemonics (oldest first). The built-in library is in the app's code, not here. */
  listMnemonics(): Promise<Mnemonic[]>
  createMnemonic(m: NewMnemonic): Promise<Mnemonic>
  updateMnemonic(id: string, u: MnemonicUpdate): Promise<Mnemonic>
  deleteMnemonic(id: string): Promise<void>

  /** Training steps (predict, distractor, blind review, reverse cards), newest first; one kind or all. */
  listTraining(kind?: TrainingKind): Promise<TrainingEntry[]>
  createTraining(e: NewTrainingEntry): Promise<TrainingEntry>
  deleteTraining(id: string): Promise<void>

  /**
   * Every row the user owns, for data export and backups. `bookText: false`
   * leaves out the text read from book pages (the biggest part).
   */
  exportAll(options?: { bookText?: boolean; onStep?: (label: string) => void }): Promise<ExportData>

  /**
   * Writes a backup (from exportAll) back. Rows already there are skipped,
   * so restoring twice adds nothing new. A backup from another account gets
   * fresh ids. Profile settings are taken from the backup.
   */
  restoreAll(data: ExportData, onStep?: (label: string) => void): Promise<RestoreResult>

  /**
   * Deletes the account and everything in it: uploaded files first, then
   * every row (Supabase: migration 001900's delete_my_account). Local mode
   * erases this browser's data. Cannot be undone.
   */
  deleteAccount(onStep?: (label: string) => void): Promise<void>

  /**
   * Clears the chosen kinds of study records (for starting fresh after
   * testing). Books, notes, notebooks, flashcards, topics and question
   * files are never touched. Cannot be undone.
   */
  resetData(parts: ResetPart[], onStep?: (label: string) => void): Promise<void>
}

/** What "Reset my test data" can clear. */
export type ResetPart = 'tasks' | 'sessions' | 'answers' | 'attempts' | 'learned' | 'goals' | 'reflections' | 'scores'

/** Removes this browser's saved timed-test drafts and exam break timers (they belong to the answers being cleared). */
export function clearAnswerDrafts(storage: Storage = localStorage) {
  for (let i = storage.length - 1; i >= 0; i--) {
    const k = storage.key(i)
    if (k && (k.startsWith('mcat-os:test:') || k.startsWith('mcat-os:exam-break:'))) storage.removeItem(k)
  }
}

export interface ExportData {
  /** The account the backup came from (older exports: use profile.id). */
  user_id?: string
  profile: Profile
  tasks: StudyTask[]
  sessions: StudySession[]
  topics: Topic[]
  notes: Note[]
  attempts: QuestionAttempt[]
  mistakes: Mistake[]
  resources: Resource[]
  practice_sets: PracticeSet[]
  practice_questions: PracticeQuestion[]
  bank_questions: BankQuestion[]
  notebooks?: Notebook[]
  notebook_sources?: NotebookSource[]
  notebook_items?: NotebookItem[]
  canvas_notes?: CanvasNote[]
  note_resources?: NoteResource[]
  flashcards?: Flashcard[]
  flashcard_reviews?: FlashcardReview[]
  flashcard_decks?: FlashcardDeck[]
  exams?: Exam[]
  milestones?: Milestone[]
  reflections?: Reflection[]
  score_logs?: ScoreLog[]
  debrief_items?: DebriefItem[]
  book_marks?: BookMark[]
  videos?: Video[]
  mnemonics?: Mnemonic[]
  question_training?: TrainingEntry[]
  topic_categories?: { topic_id: string; category_code: string; user_id: string }[]
  resource_sections?: ResourceSection[]
  resource_pages?: { resource_id: string; page: number; user_id: string; text: string }[]
  ai_usage?: AiUsage[]
}

export interface PushTestResult {
  sent: number
  devices: number
  /** Each device's push service answer (0 = could not send). */
  results?: { device: string | null; status: number; detail?: string }[]
}

export interface AiStatus {
  /** The deployed function's FUNCTION_VERSION; null for versions before it reported one. */
  version?: string | null
  providers: { gemini: boolean; openai: boolean; claude?: boolean }
  models: { gemini: string | null; openai: string | null; claude?: string | null }
}

export class RepositoryError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'RepositoryError'
  }
}

/** The AI provider's rate limit was hit: per minute (wait and retry) or per day (resume tomorrow). */
export class AiLimitError extends RepositoryError {
  /** busy = the provider is overloaded (temporary, not our quota). */
  readonly limit: 'minute' | 'day' | 'busy'
  readonly retryAfterSec: number | null
  constructor(message: string, limit: 'minute' | 'day' | 'busy', retryAfterSec: number | null = null) {
    super(message)
    this.name = 'AiLimitError'
    this.limit = limit
    this.retryAfterSec = retryAfterSec
  }
}

/** Checks a set and its questions before saving; returns an error message or null. */
/** Checks questions read from a file before saving; returns an error message or null. */
export function validateBankQuestions(questions: NewBankQuestion[]): string | null {
  if (questions.length > 100000) return 'Too many questions in one file.'
  for (const q of questions) {
    if (!q.stem.trim() || q.stem.length > 5000) return 'Every question needs a question of up to 5,000 characters.'
    if (q.options.length < 2 || q.options.length > 10) return 'Every question needs 2–10 answer choices.'
    if (q.answer != null && (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length)) return 'An answer points to a choice that does not exist.'
    if ((q.passage?.length ?? 0) > 20000 || (q.explanation?.length ?? 0) > 20000) return 'A passage or explanation is too long.'
    if (q.source_pages.length > 30 || q.category_codes.length > 10) return 'Too many pages or categories on one question.'
  }
  return null
}

export function validatePracticeSet(set: NewPracticeSet, questions: NewPracticeQuestion[]): string | null {
  if (!set.title.trim() || set.title.length > 200) return 'The set needs a title of up to 200 characters.'
  if (questions.length === 0) return 'The set has no questions.'
  if (questions.length > 200) return 'A set can have at most 200 questions.'
  for (const q of questions) {
    if (q.options.length !== 4 || q.options.some((o) => !o.trim())) return 'Every question needs four answer choices.'
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) return 'Every question needs a correct answer A–D.'
    if (!q.stem.trim() || !q.explanation.trim()) return 'Every question needs a question and an explanation.'
  }
  return null
}

export function notebookDefaults(n: NewNotebook) {
  return {
    parent_id: n.parent_id ?? null,
    title: n.title.trim(),
    subject: n.subject ?? null,
    description: n.description?.trim() || null,
    category_codes: [...new Set(n.category_codes ?? [])],
    sort: n.sort ?? 0,
  }
}

export function compareNotebooks(a: Notebook, b: Notebook): number {
  return a.sort - b.sort || a.title.localeCompare(b.title)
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
    // Only sent when set, so creating plain topics still works before the Content Map migration.
    ...(t.outline_code ? { outline_code: t.outline_code } : {}),
    ...(t.study_status ? { study_status: t.study_status } : {}),
  }
}

export function compareTopics(a: Topic, b: Topic): number {
  return a.sort - b.sort || a.name.localeCompare(b.name)
}

export function attemptDefaults(a: NewQuestionAttempt) {
  return {
    attempted_at: a.attempted_at ?? new Date().toISOString(),
    source: a.source?.trim() || null,
    question_ref: a.question_ref?.trim() || null,
    section_id: a.section_id ?? null,
    subject: a.subject ?? null,
    topic_id: a.topic_id ?? null,
    category_code: a.category_code ?? null,
    question_type: a.question_type ?? null,
    selected_answer: a.selected_answer ?? null,
    correct_answer: a.correct_answer ?? null,
    is_correct: a.is_correct,
    confidence: a.confidence,
    changed_answer: a.changed_answer ?? false,
    time_seconds: a.time_seconds ?? null,
    my_reasoning: a.my_reasoning?.trim() || null,
    what_confused: a.what_confused?.trim() || null,
    what_learned: a.what_learned?.trim() || null,
    needs_review: a.needs_review ?? false,
  }
}

export function mistakeDefaults(m: NewMistake) {
  return {
    attempt_id: m.attempt_id ?? null,
    topic_id: m.topic_id ?? null,
    mistake_type: m.mistake_type,
    description: m.description.trim(),
    lesson: m.lesson?.trim() || null,
    review_on: m.review_on ?? null,
    status: m.status ?? 'open',
  }
}

export function resourceDefaults(r: NewResource) {
  return {
    topic_id: r.topic_id ?? null,
    title: r.title.trim(),
    url: r.url?.trim() || null,
    kind: r.kind ?? 'other',
    description: r.description?.trim() || null,
    favorite: r.favorite ?? false,
    source: r.source ?? 'manual',
    external_id: r.external_id ?? null,
    folder_path: r.folder_path?.trim() || null,
    mime_type: r.mime_type ?? null,
    subject: r.subject ?? null,
    storage_path: r.storage_path ?? null,
    size_bytes: r.size_bytes ?? null,
    checksum: r.checksum ?? null,
    text_status: 'none' as const,
    text_error: null,
    page_count: null,
    text_read_at: null,
  }
}

export function trimResourceUpdate<T extends { title?: string; url?: string | null; description?: string | null }>(u: T): T {
  const c = { ...u }
  if (c.title !== undefined) c.title = c.title.trim()
  if (c.url != null) c.url = c.url.trim()
  if (c.description !== undefined) c.description = c.description?.trim() || null
  return c
}

/** Favorites first, then most recently added. */
export function compareResources(a: Resource, b: Resource): number {
  return Number(b.favorite) - Number(a.favorite) || b.created_at.localeCompare(a.created_at)
}

/** File details worth refreshing when a Drive file is scanned again. */
export function driveBackfill(existing: Resource, item: NewResource): Partial<Resource> | null {
  const patch: Partial<Resource> = {}
  if (item.checksum && existing.checksum !== item.checksum) patch.checksum = item.checksum
  if (item.size_bytes != null && existing.size_bytes !== item.size_bytes) patch.size_bytes = item.size_bytes
  if (item.mime_type && existing.mime_type !== item.mime_type) patch.mime_type = item.mime_type
  if (item.folder_path && existing.folder_path !== item.folder_path) patch.folder_path = item.folder_path
  return Object.keys(patch).length ? patch : null
}

/** Storage path for an upload: "<user id>/<random id>/<safe file name>". */
export function uploadPath(userId: string, id: string, fileName: string): string {
  const safe = fileName.normalize('NFKD').replace(/[^\w.\- ]+/g, '').replace(/\s+/g, ' ').replace(/^[.\s]+/, '').trim().slice(-150) || 'file'
  return `${userId}/${id}/${safe}`
}

/** Cleans AI/user section tags: known codes only, at most 10, pages in order. */
export function cleanSections(sections: NewResourceSection[], knownCodes: readonly string[]): NewResourceSection[] {
  const known = new Set(knownCodes)
  return sections
    .filter((s) => Number.isInteger(s.start_page) && Number.isInteger(s.end_page) && s.start_page >= 1 && s.end_page >= s.start_page)
    .map((s) => ({ ...s, heading: s.heading?.trim().slice(0, 300) || null, category_codes: [...new Set(s.category_codes.filter((c) => known.has(c)))].slice(0, 10) }))
}

export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024

export const DEFAULT_DECK = 'My cards'

/** A storage-safe file name for a flashcard media file: a short hash of the original name plus its safe characters. */
export function flashcardMediaKey(name: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193) >>> 0
  const safe = name.normalize('NFKD').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(-80) || 'file'
  return `${h.toString(16).padStart(8, '0')}-${safe}`
}

export function mediaType(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', bmp: 'image/bmp', mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', oga: 'audio/ogg', wav: 'audio/wav', webm: 'audio/webm', flac: 'audio/flac' } as Record<string, string>)[ext] ?? 'application/octet-stream'
}

/** Anki separates nested deck names with "::". */
export const DECK_SEPARATOR = '::'

/** True when `deck` is `name` or nested under it. */
export function inDeck(deck: string, name: string): boolean {
  return deck === name || deck.startsWith(name + DECK_SEPARATOR)
}

/** `deck` with the `from` prefix replaced by `to` (for renames). */
export function renamedDeck(deck: string, from: string, to: string): string {
  return inDeck(deck, from) ? to + deck.slice(from.length) : deck
}

/** Full row fields for a new card: a fresh FSRS schedule unless one is given (e.g. from an Anki import). */
export function flashcardDefaults(c: NewFlashcard, at = new Date().toISOString()): Omit<Flashcard, 'id' | 'user_id' | 'created_at' | 'updated_at'> {
  return {
    deck: c.deck?.trim() || DEFAULT_DECK,
    front: c.front.trim(),
    back: c.back.trim(),
    subject: c.subject ?? null,
    category_code: c.category_code ?? null,
    topic_id: c.topic_id ?? null,
    source: c.source ?? 'manual',
    source_ref: c.source_ref ?? null,
    tags: [...new Set((c.tags ?? []).map((t) => t.trim()).filter(Boolean))],
    suspended: c.suspended ?? false,
    context: c.context?.trim() || null,
    extra: c.extra?.trim() || null,
    due: c.due ?? at,
    stability: c.stability ?? 0,
    difficulty: c.difficulty ?? 0,
    elapsed_days: c.elapsed_days ?? 0,
    scheduled_days: c.scheduled_days ?? 0,
    learning_steps: c.learning_steps ?? 0,
    reps: c.reps ?? 0,
    lapses: c.lapses ?? 0,
    state: c.state ?? 0,
    last_review: c.last_review ?? null,
  }
}
