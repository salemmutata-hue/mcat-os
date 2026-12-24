import { uniqueVideos } from '@/lib/youtube'
import { ALL_CATEGORY_CODES } from './curriculum'
import { newId } from '@/lib/id'
import { BACKUP_TABLES, backupRows, topicCategoryRows, type RestoreResult, type Row } from './backup'
import { flashcardDefaults, inDeck, renamedDeck, compareNotebooks, notebookDefaults, validateBankQuestions, validatePracticeSet, attemptDefaults, cleanSections, compareResources, driveBackfill, compareTopics, resourceDefaults, trimResourceUpdate, mistakeDefaults, RepositoryError, sessionDefaults, taskDefaults, topicDefaults, type Repository, clearAnswerDrafts, type ExportData } from './repository'
import type { CarsDrillResult, NewTrainingEntry, TrainingEntry, TrainingKind, Mnemonic, NewMnemonic, MnemonicUpdate, BuddyLink, BuddyMessage, Video, NewVideo, VideoUpdate, PushDevice, NewPushDevice, PushDeviceUpdate, BookMark, BookMarkUpdate, NewBookMark, DebriefItem, DebriefItemUpdate, NewDebriefItem, NewScoreLog, ScoreLog, NewReflection, Reflection, Milestone, Exam, Flashcard, FlashcardDeck, FlashcardDeckOptions, FlashcardReview, FlashcardSchedule, CanvasNote, NoteResource, Notebook, NotebookItem, NotebookSource, BankQuestion, Mistake, Note, PracticeQuestion, PracticeSet, Resource, ResourceSection, Profile, QuestionAttempt, StudySession, StudyTask, Topic } from './types'
import { validateTraining, validateMnemonic, validateVideo, validateBookMark, validateDebriefItem, validateScoreLog, validateReflection, validateMilestone, validateDeck, validateExam, validateFlashcard, validateCanvasNote, validateNoteResource, validateNotebook, validateNotebookItem, validateNotebookSource, validateAttempt, validateMistake, validateNote, validateProfile, validateNewResource, validateResource, validateSession, validateTask, validateTopic } from './validation'

/**
 * Browser-only storage used when Supabase is not configured. Data lives in
 * this browser's localStorage and is NOT synced or backed up. The UI shows a
 * banner whenever this backend is active.
 */
const KEY = 'mcat-os:local-db:v1'
const NEEDS_SYNC = 'Reading files with AI needs the synced version of MCAT OS (signed in with Supabase).'
export const LOCAL_USER_ID = 'local-user'

export interface LocalDb {
  profile: Profile
  tasks: StudyTask[]
  sessions: StudySession[]
  topics: Topic[]
  notes: Note[]
  attempts: QuestionAttempt[]
  mistakes: Mistake[]
  resources: Resource[]
  sections: ResourceSection[]
  practiceSets: PracticeSet[]
  practiceQuestions: PracticeQuestion[]
  bankQuestions: BankQuestion[]
  notebooks: Notebook[]
  notebookSources: NotebookSource[]
  notebookItems: NotebookItem[]
  canvasNotes: CanvasNote[]
  noteResources: NoteResource[]
  flashcards: Flashcard[]
  flashcardReviews: FlashcardReview[]
  flashcardDecks: FlashcardDeck[]
  exams: Exam[]
  milestones: Milestone[]
  reflections: Reflection[]
  scoreLogs: ScoreLog[]
  debriefItems: DebriefItem[]
  bookMarks: BookMark[]
  videos: Video[]
  mnemonics: Mnemonic[]
  training: TrainingEntry[]
}

/** Where each backup list lives in the local store (lists without one are synced-only). */
const LOCAL_FIELDS: Partial<Record<string, keyof LocalDb>> = {
  resources: 'resources', resource_sections: 'sections', topics: 'topics', tasks: 'tasks', sessions: 'sessions', notes: 'notes',
  attempts: 'attempts', mistakes: 'mistakes', bank_questions: 'bankQuestions', practice_sets: 'practiceSets', practice_questions: 'practiceQuestions',
  notebooks: 'notebooks', notebook_sources: 'notebookSources', notebook_items: 'notebookItems', canvas_notes: 'canvasNotes', note_resources: 'noteResources',
  flashcard_decks: 'flashcardDecks', flashcards: 'flashcards', flashcard_reviews: 'flashcardReviews', exams: 'exams', milestones: 'milestones',
  reflections: 'reflections', score_logs: 'scoreLogs', debrief_items: 'debriefItems', book_marks: 'bookMarks', videos: 'videos', mnemonics: 'mnemonics',
  question_training: 'training',
}

export type LocalRowTable = 'topics' | 'notes' | 'flashcards' | 'mnemonics'

function now() {
  return new Date().toISOString()
}

function emptyDb(): LocalDb {
  const t = now()
  return {
    profile: {
      id: LOCAL_USER_ID,
      display_name: null,
      exam_date: null,
      target_score: null,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
      weekly_hours_goal: null,
      created_at: t,
      updated_at: t,
    },
    tasks: [],
    sessions: [],
    topics: [],
    notes: [],
    attempts: [],
    mistakes: [],
    resources: [],
    sections: [],
    practiceSets: [],
    practiceQuestions: [],
    bankQuestions: [],
    notebooks: [],
    notebookSources: [],
    notebookItems: [],
    canvasNotes: [],
    noteResources: [],
    flashcards: [],
    flashcardReviews: [],
    flashcardDecks: [],
    exams: [],
    milestones: [],
    reflections: [],
    scoreLogs: [],
    debriefItems: [],
    bookMarks: [],
    videos: [],
    mnemonics: [],
    training: [],
  }
}

export class LocalRepository implements Repository {
  readonly kind = 'local' as const
  private storage: Storage
  private key: string
  /** `key` lets sandbox mode keep its own separate browser database. */
  constructor(storage: Storage = window.localStorage, key: string = KEY) {
    this.storage = storage
    this.key = key
  }

  /** Array tables that can hold copies of rows from another store (sandbox mode's copy-on-write). */
  hasRow<K extends LocalRowTable>(table: K, id: string): boolean {
    return (this.read()[table] as { id: string }[]).some((r) => r.id === id)
  }

  /** Stores a copy of a row from another store as-is (sandbox mode edits the copy, never the original). */
  adoptRow<K extends LocalRowTable>(table: K, row: LocalDb[K][number]) {
    const db = this.read()
    const rows = db[table] as { id: string }[]
    if (!rows.some((r) => r.id === (row as { id: string }).id)) rows.push(row as { id: string })
    this.write(db)
  }

  /** Erases this store completely (sandbox mode's "Start over"). */
  wipe() {
    this.storage.removeItem(this.key)
  }

  private read(): LocalDb {
    const raw = this.storage.getItem(this.key)
    if (!raw) return emptyDb()
    try {
      const parsed = JSON.parse(raw) as LocalDb
      const db = { ...emptyDb(), ...parsed }
      // Rows saved before topic links existed have no topic_id.
      db.tasks = db.tasks.map((t) => ({ ...t, topic_id: t.topic_id ?? null }))
      db.sessions = db.sessions.map((s) => ({ ...s, topic_id: s.topic_id ?? null }))
      // Resources saved before Drive import existed lack these fields.
      db.resources = db.resources.map((r) => ({ ...r, source: r.source ?? 'manual', external_id: r.external_id ?? null, folder_path: r.folder_path ?? null, mime_type: r.mime_type ?? null, subject: r.subject ?? null, storage_path: r.storage_path ?? null, size_bytes: r.size_bytes ?? null, checksum: r.checksum ?? null, text_status: r.text_status ?? 'none', text_error: r.text_error ?? null, page_count: r.page_count ?? null, text_read_at: r.text_read_at ?? null, bank_status: r.bank_status ?? 'none', bank_count: r.bank_count ?? 0, bank_error: r.bank_error ?? null }))
      db.canvasNotes = (db.canvasNotes ?? []).map((n) => ({ ...n, topic_id: n.topic_id ?? null }))
      db.noteResources = db.noteResources ?? []
      db.flashcards = db.flashcards ?? []
      db.flashcardReviews = db.flashcardReviews ?? []
      db.flashcardDecks = db.flashcardDecks ?? []
      db.exams = db.exams ?? []
      db.milestones = db.milestones ?? []
      db.reflections = db.reflections ?? []
      db.scoreLogs = db.scoreLogs ?? []
      db.debriefItems = db.debriefItems ?? []
      db.bookMarks = db.bookMarks ?? []
      db.videos = db.videos ?? []
      db.mnemonics = db.mnemonics ?? []
      db.training = db.training ?? []
      db.practiceSets = db.practiceSets.map((x) => ({ ...x, origin: x.origin ?? 'ai' }))
      return db
    } catch (cause) {
      throw new RepositoryError('Local data is unreadable. Export may be needed before resetting.', { cause })
    }
  }

  private write(db: LocalDb) {
    try {
      this.storage.setItem(this.key, JSON.stringify(db))
    } catch (cause) {
      throw new RepositoryError('Could not save to browser storage (it may be full or disabled).', { cause })
    }
  }

  async getProfile() {
    return this.read().profile
  }

  async updateProfile(update: Parameters<Repository['updateProfile']>[0]) {
    const err = validateProfile(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    db.profile = { ...db.profile, ...update, updated_at: now() }
    this.write(db)
    return db.profile
  }

  async listTasks(filter?: { from?: string; to?: string }) {
    return this.read()
      .tasks.filter((t) => {
        if (!filter?.from && !filter?.to) return true
        if (!t.scheduled_date) return false
        if (filter.from && t.scheduled_date < filter.from) return false
        if (filter.to && t.scheduled_date > filter.to) return false
        return true
      })
      .sort(compareTasks)
  }

  async createTask(task: Parameters<Repository['createTask']>[0]) {
    const err = validateTask(task)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: StudyTask = { id: newId(), user_id: LOCAL_USER_ID, ...taskDefaults(task), created_at: t, updated_at: t }
    db.tasks.push(row)
    this.write(db)
    return row
  }

  async updateTask(id: string, update: Parameters<Repository['updateTask']>[1]) {
    const err = validateTask(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const idx = db.tasks.findIndex((t) => t.id === id)
    if (idx < 0) throw new RepositoryError('Task not found.')
    db.tasks[idx] = { ...db.tasks[idx], ...update, updated_at: now() }
    this.write(db)
    return db.tasks[idx]
  }

  async deleteTask(id: string) {
    const db = this.read()
    db.tasks = db.tasks.filter((t) => t.id !== id)
    db.sessions = db.sessions.map((s) => (s.task_id === id ? { ...s, task_id: null } : s))
    this.write(db)
  }

  async listSessions(filter?: { since?: string }) {
    return this.read()
      .sessions.filter((s) => !filter?.since || s.started_at >= filter.since)
      .sort((a, b) => b.started_at.localeCompare(a.started_at))
  }

  async createSession(session: Parameters<Repository['createSession']>[0]) {
    const err = validateSession(session)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: StudySession = { id: newId(), user_id: LOCAL_USER_ID, ...sessionDefaults(session), created_at: t, updated_at: t }
    db.sessions.push(row)
    this.write(db)
    return row
  }

  async updateSession(id: string, update: Parameters<Repository['updateSession']>[1]) {
    const db = this.read()
    const idx = db.sessions.findIndex((s) => s.id === id)
    if (idx < 0) throw new RepositoryError('Session not found.')
    const merged = { ...db.sessions[idx], ...update }
    const err = validateSession(merged)
    if (err) throw new RepositoryError(err)
    db.sessions[idx] = { ...merged, updated_at: now() }
    this.write(db)
    return db.sessions[idx]
  }

  async deleteSession(id: string) {
    const db = this.read()
    db.sessions = db.sessions.filter((s) => s.id !== id)
    this.write(db)
  }

  async listTopics() {
    return [...this.read().topics].sort(compareTopics)
  }

  async createTopic(topic: Parameters<Repository['createTopic']>[0]) {
    const err = validateTopic(topic)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (topic.parent_id && !db.topics.some((t) => t.id === topic.parent_id)) throw new RepositoryError('Parent topic not found.')
    if (topic.outline_code && db.topics.some((t) => t.outline_code === topic.outline_code)) throw new RepositoryError('This AAMC topic is already linked to one of your topics. Refresh the page.')
    const t = now()
    const row: Topic = {
      id: newId(),
      user_id: LOCAL_USER_ID,
      ...topicDefaults(topic),
      sort: 0,
      category_codes: [...new Set(topic.category_codes ?? [])],
      learned_at: null,
      created_at: t,
      updated_at: t,
    }
    db.topics.push(row)
    this.write(db)
    return row
  }

  async updateTopic(id: string, update: Parameters<Repository['updateTopic']>[1]) {
    const err = validateTopic(update)
    if (err) throw new RepositoryError(err)
    if (update.parent_id === id) throw new RepositoryError('A topic cannot be its own parent.')
    const db = this.read()
    const idx = db.topics.findIndex((t) => t.id === id)
    if (idx < 0) throw new RepositoryError('Topic not found.')
    const clean = { ...update }
    if (clean.name !== undefined) clean.name = clean.name.trim()
    if (clean.category_codes) clean.category_codes = [...new Set(clean.category_codes)]
    if (clean.outline_code && db.topics.some((t) => t.id !== id && t.outline_code === clean.outline_code)) throw new RepositoryError('Another of your topics is already linked to this AAMC topic.')
    db.topics[idx] = { ...db.topics[idx], ...clean, updated_at: now() }
    this.write(db)
    return db.topics[idx]
  }

  async deleteTopic(id: string) {
    const db = this.read()
    db.topics = db.topics.filter((t) => t.id !== id).map((t) => (t.parent_id === id ? { ...t, parent_id: null } : t))
    db.notes = db.notes.map((n) => (n.topic_id === id ? { ...n, topic_id: null } : n))
    db.attempts = db.attempts.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.mistakes = db.mistakes.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.tasks = db.tasks.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.sessions = db.sessions.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.resources = db.resources.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.canvasNotes = db.canvasNotes.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.flashcards = db.flashcards.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.videos = db.videos.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    db.mnemonics = db.mnemonics.map((x) => (x.topic_id === id ? { ...x, topic_id: null } : x))
    this.write(db)
  }

  async listNotes(filter?: { topicId?: string }) {
    return this.read()
      .notes.filter((n) => !filter?.topicId || n.topic_id === filter.topicId)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
  }

  async createNote(note: Parameters<Repository['createNote']>[0]) {
    const full = { title: note.title ?? '', body: note.body ?? '', topic_id: note.topic_id ?? null }
    const err = validateNote(full)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: Note = { id: newId(), user_id: LOCAL_USER_ID, ...full, title: full.title.trim(), created_at: t, updated_at: t }
    db.notes.push(row)
    this.write(db)
    return row
  }

  async updateNote(id: string, update: Parameters<Repository['updateNote']>[1]) {
    const db = this.read()
    const idx = db.notes.findIndex((n) => n.id === id)
    if (idx < 0) throw new RepositoryError('Note not found.')
    const merged = { ...db.notes[idx], ...update }
    const err = validateNote(merged)
    if (err) throw new RepositoryError(err)
    db.notes[idx] = { ...merged, updated_at: now() }
    this.write(db)
    return db.notes[idx]
  }

  async deleteNote(id: string) {
    const db = this.read()
    db.notes = db.notes.filter((n) => n.id !== id)
    db.noteResources = db.noteResources.filter((l) => l.note_id !== id)
    this.write(db)
  }

  async listAttempts(since?: string) {
    return this.read().attempts.filter((a) => !since || Date.parse(a.attempted_at) >= Date.parse(since)).sort((a, b) => b.attempted_at.localeCompare(a.attempted_at))
  }

  async createAttempt(attempt: Parameters<Repository['createAttempt']>[0]) {
    const err = validateAttempt(attempt)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: QuestionAttempt = { id: newId(), user_id: LOCAL_USER_ID, ...attemptDefaults(attempt), created_at: t, updated_at: t }
    db.attempts.push(row)
    this.write(db)
    return row
  }

  async updateAttempt(id: string, update: Parameters<Repository['updateAttempt']>[1]) {
    const db = this.read()
    const idx = db.attempts.findIndex((a) => a.id === id)
    if (idx < 0) throw new RepositoryError('Attempt not found.')
    const merged = { ...db.attempts[idx], ...update }
    const err = validateAttempt(merged)
    if (err) throw new RepositoryError(err)
    db.attempts[idx] = { ...merged, updated_at: now() }
    this.write(db)
    return db.attempts[idx]
  }

  async deleteAttempt(id: string) {
    const db = this.read()
    db.attempts = db.attempts.filter((a) => a.id !== id)
    db.mistakes = db.mistakes.map((m) => (m.attempt_id === id ? { ...m, attempt_id: null } : m))
    db.training = db.training.map((x) => (x.attempt_id === id ? { ...x, attempt_id: null } : x))
    this.write(db)
  }

  async listMistakes() {
    return [...this.read().mistakes].sort((a, b) => b.created_at.localeCompare(a.created_at))
  }

  async createMistake(mistake: Parameters<Repository['createMistake']>[0]) {
    const err = validateMistake(mistake)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: Mistake = { id: newId(), user_id: LOCAL_USER_ID, ...mistakeDefaults(mistake), created_at: t, updated_at: t }
    db.mistakes.push(row)
    this.write(db)
    return row
  }

  async updateMistake(id: string, update: Parameters<Repository['updateMistake']>[1]) {
    const err = validateMistake(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const idx = db.mistakes.findIndex((m) => m.id === id)
    if (idx < 0) throw new RepositoryError('Mistake not found.')
    db.mistakes[idx] = { ...db.mistakes[idx], ...update, updated_at: now() }
    this.write(db)
    return db.mistakes[idx]
  }

  async deleteMistake(id: string) {
    const db = this.read()
    db.mistakes = db.mistakes.filter((m) => m.id !== id)
    this.write(db)
  }

  async listResources(filter?: { topicId?: string }) {
    return this.read()
      .resources.filter((r) => !filter?.topicId || r.topic_id === filter.topicId)
      .sort(compareResources)
  }

  async createResource(resource: Parameters<Repository['createResource']>[0]) {
    const err = validateNewResource(resource)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: Resource = { id: newId(), user_id: LOCAL_USER_ID, ...resourceDefaults(resource), bank_status: 'none', bank_count: 0, bank_error: null, last_opened_at: null, created_at: t, updated_at: t }
    db.resources.push(row)
    this.write(db)
    return row
  }

  async updateResource(id: string, update: Parameters<Repository['updateResource']>[1]) {
    const err = validateResource(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const idx = db.resources.findIndex((r) => r.id === id)
    if (idx < 0) throw new RepositoryError('Resource not found.')
    db.resources[idx] = { ...db.resources[idx], ...trimResourceUpdate(update), updated_at: now() }
    this.write(db)
    return db.resources[idx]
  }

  async importResources(items: Parameters<Repository['importResources']>[0]) {
    for (const r of items) {
      const err = validateNewResource(r)
      if (err) throw new RepositoryError(`${r.title}: ${err}`)
    }
    const db = this.read()
    const byKey = new Map(db.resources.filter((r) => r.external_id).map((r) => [`${r.source}:${r.external_id}`, r]))
    const t = now()
    let added = 0
    let updated = 0
    for (const r of items) {
      const key = r.external_id ? `${r.source ?? 'manual'}:${r.external_id}` : null
      const existing = key ? byKey.get(key) : undefined
      if (existing) {
        const patch = driveBackfill(existing, r)
        if (patch) {
          Object.assign(existing, patch, { updated_at: t })
          updated++
        }
        continue
      }
      const row: Resource = { id: newId(), user_id: LOCAL_USER_ID, ...resourceDefaults(r), bank_status: 'none', bank_count: 0, bank_error: null, last_opened_at: null, created_at: t, updated_at: t }
      db.resources.push(row)
      if (key) byKey.set(key, row)
      added++
    }
    this.write(db)
    return { added, skipped: items.length - added, updated }
  }

  async uploadResource(_file: File, _meta: Parameters<Repository['uploadResource']>[1]): Promise<Resource> {
    throw new RepositoryError('Uploading files needs the synced version of MCAT OS (signed in with Supabase). In local mode, keep files in Google Drive and import them from there.')
  }

  async openResourceUrl(resource: Resource) {
    if (!resource.url) throw new RepositoryError('This file is stored in the synced version and cannot be opened in local mode.')
    return resource.url
  }

  async deleteResource(id: string) {
    const db = this.read()
    db.resources = db.resources.filter((r) => r.id !== id)
    db.sections = db.sections.filter((s) => s.resource_id !== id)
    db.noteResources = db.noteResources.filter((l) => l.resource_id !== id)
    db.bookMarks = db.bookMarks.filter((m) => m.resource_id !== id)
    const gone = new Set(db.bankQuestions.filter((q) => q.resource_id === id).map((q) => q.id))
    db.bankQuestions = db.bankQuestions.filter((q) => q.resource_id !== id).map((q) => (q.answer_resource_id === id ? { ...q, answer_resource_id: null } : q))
    db.practiceQuestions = db.practiceQuestions.map((q) => (q.bank_question_id && gone.has(q.bank_question_id) ? { ...q, bank_question_id: null } : q))
    this.write(db)
  }

  async downloadUpload(_resource: Resource): Promise<ArrayBuffer> {
    throw new RepositoryError(NEEDS_SYNC)
  }

  async savePages(_resourceId: string, _pages: string[]): Promise<void> {
    throw new RepositoryError(NEEDS_SYNC)
  }

  async listPages(_resourceId: string): Promise<string[]> {
    return []
  }

  async saveSections(resourceId: string, sections: Parameters<Repository['saveSections']>[1]) {
    const db = this.read()
    if (!db.resources.some((r) => r.id === resourceId)) throw new RepositoryError('Resource not found.')
    const t = now()
    db.sections = [
      ...db.sections.filter((s) => s.resource_id !== resourceId),
      ...cleanSections(sections, ALL_CATEGORY_CODES).map((s) => ({
        id: newId(), resource_id: resourceId, user_id: LOCAL_USER_ID, start_page: s.start_page, end_page: s.end_page,
        heading: s.heading ?? null, category_codes: s.category_codes, tagged_by: s.tagged_by ?? 'ai', model: s.model ?? null, created_at: t,
      })),
    ]
    this.write(db)
  }

  async listSections(filter?: Parameters<Repository['listSections']>[0]) {
    return this.read()
      .sections.filter((s) => (!filter?.resourceId || s.resource_id === filter.resourceId) && (!filter?.codes || s.category_codes.some((c) => filter.codes!.includes(c))))
      .sort((a, b) => a.resource_id.localeCompare(b.resource_id) || a.start_page - b.start_page)
  }

  async tagSections(_sections: Parameters<Repository['tagSections']>[0]): Promise<Awaited<ReturnType<Repository['tagSections']>>> {
    throw new RepositoryError(NEEDS_SYNC)
  }

  async listAiUsage() {
    return []
  }

  async getPageRange(_resourceId: string, _start: number, _end: number): Promise<{ page: number; text: string }[]> {
    return []
  }

  async listPracticeSets() {
    return [...this.read().practiceSets].sort((a, b) => b.created_at.localeCompare(a.created_at))
  }

  async listAnsweredPracticeQuestions() {
    return this.read()
      .practiceQuestions.filter((q) => q.selected !== null)
      .sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? ''))
  }

  async listAnswerMarks() {
    return (await this.listAnsweredPracticeQuestions()).map((q) => ({ is_correct: q.is_correct, answered_at: q.answered_at }))
  }

  async listPracticeQuestions(setId: string) {
    return this.read().practiceQuestions.filter((q) => q.set_id === setId).sort((a, b) => a.position - b.position)
  }

  async createPracticeSet(set: Parameters<Repository['createPracticeSet']>[0], questions: Parameters<Repository['createPracticeSet']>[1]) {
    const err = validatePracticeSet(set, questions)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: PracticeSet = { id: newId(), user_id: LOCAL_USER_ID, title: set.title.trim(), category_codes: set.category_codes ?? [], status: 'in_progress', model: set.model ?? null, origin: set.origin ?? 'ai', created_at: t, updated_at: t, completed_at: null }
    db.practiceSets.push(row)
    questions.forEach((q, i) =>
      db.practiceQuestions.push({ ...q, bank_question_id: q.bank_question_id ?? null, id: newId(), user_id: LOCAL_USER_ID, set_id: row.id, position: i + 1, selected: null, confidence: null, is_correct: null, time_seconds: null, attempt_id: null, answered_at: null, created_at: t }),
    )
    this.write(db)
    return row
  }

  async updatePracticeSet(id: string, update: Parameters<Repository['updatePracticeSet']>[1]) {
    const db = this.read()
    const row = db.practiceSets.find((s) => s.id === id)
    if (!row) throw new RepositoryError('Practice set not found.')
    Object.assign(row, update, { updated_at: now() })
    this.write(db)
    return row
  }

  async deletePracticeSet(id: string) {
    const db = this.read()
    db.practiceSets = db.practiceSets.filter((s) => s.id !== id)
    db.practiceQuestions = db.practiceQuestions.filter((q) => q.set_id !== id)
    this.write(db)
  }

  async answerPracticeQuestion(id: string, answer: Parameters<Repository['answerPracticeQuestion']>[1]) {
    const db = this.read()
    const row = db.practiceQuestions.find((q) => q.id === id)
    if (!row) throw new RepositoryError('Question not found.')
    Object.assign(row, answer)
    this.write(db)
    return row
  }

  async socratic(_request: Parameters<Repository['socratic']>[0]): Promise<Awaited<ReturnType<Repository['socratic']>>> {
    throw new RepositoryError('The AI tutor needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async student(_request: Parameters<Repository['student']>[0]): Promise<Awaited<ReturnType<Repository['student']>>> {
    throw new RepositoryError('The AI tutor needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async findAbstracts(_request: Parameters<Repository['findAbstracts']>[0]): Promise<Awaited<ReturnType<Repository['findAbstracts']>>> {
    throw new RepositoryError('Finding papers needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async mutateQuestion(_request: Parameters<Repository['mutateQuestion']>[0]): Promise<Awaited<ReturnType<Repository['mutateQuestion']>>> {
    throw new RepositoryError('Making question variations needs the synced version of MCAT OS (signed in with Supabase), because it uses the AI.')
  }

  async pipelineQuestions(_request: Parameters<Repository['pipelineQuestions']>[0]): Promise<Awaited<ReturnType<Repository['pipelineQuestions']>>> {
    throw new RepositoryError('The Question Pipeline needs the synced version of MCAT OS (signed in with Supabase), because it uses the AI.')
  }

  async generateExperiment(_request: Parameters<Repository['generateExperiment']>[0]): Promise<Awaited<ReturnType<Repository['generateExperiment']>>> {
    throw new RepositoryError('Writing experiment passages needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async makeCarsDrill(_request: Parameters<Repository['makeCarsDrill']>[0]): Promise<CarsDrillResult> {
    throw new RepositoryError('AI-made CARS drills need the synced version of MCAT OS (signed in with Supabase). The built-in passages work here.')
  }

  async generateCars(_request: Parameters<Repository['generateCars']>[0]): Promise<Awaited<ReturnType<Repository['generateCars']>>> {
    throw new RepositoryError('Writing questions with AI needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async reviewReasoning(_request: Parameters<Repository['reviewReasoning']>[0]): Promise<Awaited<ReturnType<Repository['reviewReasoning']>>> {
    throw new RepositoryError('AI reasoning review needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async cardHelp(_request: Parameters<Repository['cardHelp']>[0]): Promise<Awaited<ReturnType<Repository['cardHelp']>>> {
    throw new RepositoryError('AI help needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async makeVideoNotes(_video: Video, _transcript?: string): Promise<Video> {
    throw new RepositoryError('Video notes need the synced version of MCAT OS (signed in with Supabase).')
  }

  async extractMnemonics(_request: Parameters<Repository['extractMnemonics']>[0]): Promise<Awaited<ReturnType<Repository['extractMnemonics']>>> {
    throw new RepositoryError('Reading mnemonics with AI needs the synced version of MCAT OS (signed in with Supabase). Quick scan (no AI) still works for files with text.')
  }

  async extractEquations(_request: Parameters<Repository['extractEquations']>[0]): Promise<Awaited<ReturnType<Repository['extractEquations']>>> {
    throw new RepositoryError('Reading equations with AI needs the synced version of MCAT OS (signed in with Supabase). Quick scan (no AI) still works for files with text.')
  }

  async photoCards(_request: Parameters<Repository['photoCards']>[0]): Promise<Awaited<ReturnType<Repository['photoCards']>>> {
    throw new RepositoryError('Cards from photos need the synced version of MCAT OS (signed in with Supabase).')
  }

  async generateCards(_request: Parameters<Repository['generateCards']>[0]): Promise<Awaited<ReturnType<Repository['generateCards']>>> {
    throw new RepositoryError('Writing cards with AI needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async generateQuestions(_request: Parameters<Repository['generateQuestions']>[0]): Promise<Awaited<ReturnType<Repository['generateQuestions']>>> {
    throw new RepositoryError('Writing questions with AI needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async saveBankQuestions(resourceId: string, questions: Parameters<Repository['saveBankQuestions']>[1]) {
    const err = validateBankQuestions(questions)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.resources.some((r) => r.id === resourceId)) throw new RepositoryError('That file no longer exists.')
    const t = now()
    db.bankQuestions = db.bankQuestions.filter((q) => q.resource_id !== resourceId)
    questions.forEach((q, i) => db.bankQuestions.push({ ...q, id: newId(), user_id: LOCAL_USER_ID, resource_id: resourceId, position: i + 1, created_at: t }))
    this.write(db)
  }
  async listBankSummaries() {
    return this.read().bankQuestions.map(({ id, resource_id, position, answer, category_codes, options }) => ({ id, resource_id, position, answer, category_codes, options }))
  }
  async getBankQuestions(ids: string[]) {
    const want = new Set(ids)
    return this.read().bankQuestions.filter((q) => want.has(q.id))
  }
  async listUsedBankQuestionIds() {
    return this.read().practiceQuestions.filter((q) => q.bank_question_id && q.answered_at).map((q) => q.bank_question_id!)
  }
  async extractQuestions(_request: Parameters<Repository['extractQuestions']>[0]): Promise<Awaited<ReturnType<Repository['extractQuestions']>>> {
    throw new RepositoryError(NEEDS_SYNC)
  }
  async listNotebooks() {
    return [...this.read().notebooks].sort(compareNotebooks)
  }

  async createNotebook(notebook: Parameters<Repository['createNotebook']>[0]) {
    const err = validateNotebook(notebook)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (notebook.parent_id && !db.notebooks.some((n) => n.id === notebook.parent_id)) throw new RepositoryError('That subject notebook no longer exists.')
    const t = now()
    const row: Notebook = { id: newId(), user_id: LOCAL_USER_ID, ...notebookDefaults(notebook), created_at: t, updated_at: t }
    db.notebooks.push(row)
    this.write(db)
    return row
  }

  async updateNotebook(id: string, update: Parameters<Repository['updateNotebook']>[1]) {
    const err = validateNotebook(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.notebooks.findIndex((n) => n.id === id)
    if (i < 0) throw new RepositoryError('Notebook not found.')
    if (update.parent_id === id) throw new RepositoryError('A notebook cannot sit inside itself.')
    const fields = { ...update }
    if (fields.title !== undefined) fields.title = fields.title.trim()
    if (fields.description !== undefined) fields.description = fields.description?.trim() || null
    db.notebooks[i] = { ...db.notebooks[i], ...fields, updated_at: now() }
    this.write(db)
    return db.notebooks[i]
  }

  async deleteNotebook(id: string) {
    const db = this.read()
    db.notebooks = db.notebooks.filter((n) => n.id !== id).map((n) => (n.parent_id === id ? { ...n, parent_id: null } : n))
    db.notebookSources = db.notebookSources.filter((s) => s.notebook_id !== id)
    db.notebookItems = db.notebookItems.filter((x) => x.notebook_id !== id)
    const gone = new Set(db.canvasNotes.filter((n) => n.notebook_id === id).map((n) => n.id))
    db.canvasNotes = db.canvasNotes.filter((n) => !gone.has(n.id))
    db.noteResources = db.noteResources.filter((l) => !l.canvas_note_id || !gone.has(l.canvas_note_id))
    this.write(db)
  }

  async listNotebookSources(notebookId?: string) {
    return this.read().notebookSources.filter((s) => !notebookId || s.notebook_id === notebookId)
  }

  async addNotebookSource(source: Parameters<Repository['addNotebookSource']>[0]) {
    const err = validateNotebookSource(source)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.notebooks.some((n) => n.id === source.notebook_id)) throw new RepositoryError('Notebook not found.')
    if (!db.resources.some((r) => r.id === source.resource_id)) throw new RepositoryError('That resource no longer exists.')
    const range = { start_page: source.start_page ?? null, end_page: source.end_page ?? null }
    const i = db.notebookSources.findIndex((s) => s.notebook_id === source.notebook_id && s.resource_id === source.resource_id)
    if (i >= 0) db.notebookSources[i] = { ...db.notebookSources[i], ...range }
    else db.notebookSources.push({ id: newId(), user_id: LOCAL_USER_ID, notebook_id: source.notebook_id, resource_id: source.resource_id, ...range, created_at: now() })
    this.write(db)
    return db.notebookSources[i >= 0 ? i : db.notebookSources.length - 1]
  }

  async removeNotebookSource(id: string) {
    const db = this.read()
    db.notebookSources = db.notebookSources.filter((s) => s.id !== id)
    this.write(db)
  }

  async listNotebookItems(notebookId: string) {
    return this.read().notebookItems.filter((x) => x.notebook_id === notebookId).sort((a, b) => a.created_at.localeCompare(b.created_at))
  }

  async createNotebookItem(item: Parameters<Repository['createNotebookItem']>[0]) {
    const err = validateNotebookItem(item)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.notebooks.some((n) => n.id === item.notebook_id)) throw new RepositoryError('Notebook not found.')
    const row: NotebookItem = {
      id: newId(), user_id: LOCAL_USER_ID, notebook_id: item.notebook_id, kind: item.kind, title: item.title ?? null, body: item.body,
      citations: item.citations ?? [], data: item.data ?? null, model: item.model ?? null, pinned: item.pinned ?? false, created_at: now(),
    }
    db.notebookItems.push(row)
    this.write(db)
    return row
  }

  async updateNotebookItem(id: string, update: Parameters<Repository['updateNotebookItem']>[1]) {
    const db = this.read()
    const i = db.notebookItems.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('Entry not found.')
    db.notebookItems[i] = { ...db.notebookItems[i], ...update }
    this.write(db)
    return db.notebookItems[i]
  }

  async deleteNotebookItem(id: string) {
    const db = this.read()
    db.notebookItems = db.notebookItems.filter((x) => x.id !== id)
    this.write(db)
  }

  async searchPages(_ranges: Parameters<Repository['searchPages']>[0], _query: string, _limit?: number): Promise<Awaited<ReturnType<Repository['searchPages']>>> {
    return []
  }

  async listCanvasNotes(notebookId: string) {
    return this.read()
      .canvasNotes.filter((n) => n.notebook_id === notebookId)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map(({ content: _content, ...rest }) => rest)
  }

  async listAllCanvasNotes() {
    return this.read()
      .canvasNotes.slice()
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map(({ content: _content, ...rest }) => rest)
  }

  async getCanvasNote(id: string) {
    const note = this.read().canvasNotes.find((n) => n.id === id)
    if (!note) throw new RepositoryError('Note not found.')
    return note
  }

  async createCanvasNote(note: Parameters<Repository['createCanvasNote']>[0]) {
    const err = validateCanvasNote(note)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (note.notebook_id && !db.notebooks.some((n) => n.id === note.notebook_id)) throw new RepositoryError('Notebook not found.')
    if (note.topic_id && !db.topics.some((t) => t.id === note.topic_id)) throw new RepositoryError('Topic not found.')
    const t = now()
    const row: CanvasNote = {
      id: newId(), user_id: LOCAL_USER_ID, notebook_id: note.notebook_id ?? null, topic_id: note.topic_id ?? null, title: note.title.trim(), layout: note.layout, paper: note.paper,
      content: note.content ?? { version: 1, pages: [], strokes: [], texts: [], images: [] }, created_at: t, updated_at: t,
    }
    db.canvasNotes.push(row)
    this.write(db)
    return row
  }

  async updateCanvasNote(id: string, update: Parameters<Repository['updateCanvasNote']>[1]) {
    const err = validateCanvasNote(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.canvasNotes.findIndex((n) => n.id === id)
    if (i < 0) throw new RepositoryError('Note not found.')
    db.canvasNotes[i] = { ...db.canvasNotes[i], ...update, ...(update.title !== undefined ? { title: update.title.trim() } : {}), updated_at: now() }
    this.write(db)
  }

  async deleteCanvasNote(id: string) {
    const db = this.read()
    db.canvasNotes = db.canvasNotes.filter((n) => n.id !== id)
    db.noteResources = db.noteResources.filter((l) => l.canvas_note_id !== id)
    this.write(db)
  }

  async listNoteResources() {
    return this.read().noteResources.slice()
  }

  async addNoteResource(link: Parameters<Repository['addNoteResource']>[0]) {
    const err = validateNoteResource(link)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.resources.some((r) => r.id === link.resource_id)) throw new RepositoryError('Book or file not found.')
    if (link.canvas_note_id && !db.canvasNotes.some((n) => n.id === link.canvas_note_id)) throw new RepositoryError('Note not found.')
    if (link.note_id && !db.notes.some((n) => n.id === link.note_id)) throw new RepositoryError('Note not found.')
    const same = (l: NoteResource) => l.resource_id === link.resource_id && (link.canvas_note_id ? l.canvas_note_id === link.canvas_note_id : l.note_id === link.note_id)
    const existing = db.noteResources.find(same)
    if (existing) {
      existing.page = link.page ?? null
      this.write(db)
      return existing
    }
    const row: NoteResource = { id: newId(), user_id: LOCAL_USER_ID, canvas_note_id: link.canvas_note_id ?? null, note_id: link.note_id ?? null, resource_id: link.resource_id, page: link.page ?? null, created_at: now() }
    db.noteResources.push(row)
    this.write(db)
    return row
  }

  async removeNoteResource(id: string) {
    const db = this.read()
    db.noteResources = db.noteResources.filter((l) => l.id !== id)
    this.write(db)
  }

  /** Local mode keeps pictures inside the note as data links, so they are limited to 2 MB each. */
  async uploadCanvasImage(_noteId: string, image: Blob) {
    if (image.size > 2 * 1024 * 1024) throw new RepositoryError('In local mode pictures can be at most 2 MB. Sign in to add bigger ones.')
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new RepositoryError('Could not read the picture.'))
      reader.readAsDataURL(image)
    })
  }

  async canvasImageUrls(refs: string[]) {
    return new Map(refs.map((r) => [r, r]))
  }

  async setupCheck(_probe: Record<string, string[]>): Promise<Awaited<ReturnType<Repository['setupCheck']>>> {
    return null
  }

  async notifyStatus(): Promise<Awaited<ReturnType<Repository['notifyStatus']>>> {
    return null
  }

  async aiStatus(): Promise<Awaited<ReturnType<Repository['aiStatus']>>> {
    return { providers: { gemini: false, openai: false }, models: { gemini: null, openai: null } }
  }

  async speakLines(_lines: Parameters<Repository['speakLines']>[0]): Promise<Awaited<ReturnType<Repository['speakLines']>>> {
    throw new RepositoryError('Expressive voices need the synced version of MCAT OS (signed in with Supabase).')
  }

  async saveLessonAudio(_notebookId: string, _itemId: string, _wav: Blob): Promise<string> {
    throw new RepositoryError('Recordings need the synced version of MCAT OS (signed in with Supabase).')
  }

  async teach(_request: Parameters<Repository['teach']>[0]): Promise<Awaited<ReturnType<Repository['teach']>>> {
    throw new RepositoryError('Teaching from your sources needs the synced version of MCAT OS (signed in with Supabase).')
  }

  async listFlashcards() {
    return [...this.read().flashcards]
  }

  async createFlashcards(cards: Parameters<Repository['createFlashcards']>[0]) {
    for (const c of cards) {
      const err = validateFlashcard(c)
      if (err) throw new RepositoryError(err)
    }
    const db = this.read()
    const t = now()
    const rows: Flashcard[] = cards.map((c) => ({ id: newId(), user_id: LOCAL_USER_ID, ...flashcardDefaults(c, t), topic_id: c.topic_id && db.topics.some((x) => x.id === c.topic_id) ? c.topic_id : null, created_at: t, updated_at: t }))
    db.flashcards.push(...rows)
    this.write(db)
    return rows
  }

  async updateFlashcard(id: string, update: Parameters<Repository['updateFlashcard']>[1]) {
    const err = validateFlashcard(update)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.flashcards.findIndex((c) => c.id === id)
    if (i < 0) throw new RepositoryError('Card not found.')
    const fields = { ...update }
    if (fields.front !== undefined) fields.front = fields.front.trim()
    if (fields.back !== undefined) fields.back = fields.back.trim()
    if (fields.deck !== undefined) fields.deck = fields.deck.trim()
    db.flashcards[i] = { ...db.flashcards[i], ...fields, updated_at: now() }
    this.write(db)
    return db.flashcards[i]
  }

  async deleteFlashcards(ids: string[]) {
    const gone = new Set(ids)
    const db = this.read()
    db.flashcards = db.flashcards.filter((c) => !gone.has(c.id))
    db.mnemonics = db.mnemonics.map((m) => (m.flashcard_id && gone.has(m.flashcard_id) ? { ...m, flashcard_id: null } : m))
    db.flashcardReviews = db.flashcardReviews.filter((r) => !gone.has(r.card_id))
    this.write(db)
  }

  async reviewFlashcard(id: string, schedule: FlashcardSchedule, log: Parameters<Repository['reviewFlashcard']>[2]) {
    const db = this.read()
    const i = db.flashcards.findIndex((c) => c.id === id)
    if (i < 0) throw new RepositoryError('Card not found.')
    db.flashcards[i] = { ...db.flashcards[i], ...schedule, updated_at: now() }
    const review: FlashcardReview = { ...log, id: newId(), user_id: LOCAL_USER_ID, card_id: id, created_at: now() }
    db.flashcardReviews.push(review)
    this.write(db)
    return { card: db.flashcards[i], review }
  }

  async undoFlashcardReview(id: string, reviewId: string, before: FlashcardSchedule) {
    const db = this.read()
    const i = db.flashcards.findIndex((c) => c.id === id)
    if (i < 0) throw new RepositoryError('Card not found.')
    db.flashcards[i] = { ...db.flashcards[i], ...before, updated_at: now() }
    db.flashcardReviews = db.flashcardReviews.filter((r) => r.id !== reviewId)
    this.write(db)
    return db.flashcards[i]
  }

  async listFlashcardReviews(since?: string) {
    return this.read().flashcardReviews.filter((r) => !since || r.review >= since).sort((a, b) => b.review.localeCompare(a.review))
  }

  async listFlashcardDecks() {
    return [...this.read().flashcardDecks].sort((a, b) => a.name.localeCompare(b.name))
  }

  async saveFlashcardDeck(name: string, options: FlashcardDeckOptions) {
    const err = validateDeck(name, options)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const i = db.flashcardDecks.findIndex((d) => d.name === name.trim())
    const row: FlashcardDeck = i >= 0
      ? { ...db.flashcardDecks[i], ...options, updated_at: t }
      : { id: newId(), user_id: LOCAL_USER_ID, name: name.trim(), target_date: options.target_date ?? null, new_per_day: options.new_per_day ?? null, created_at: t, updated_at: t }
    if (i >= 0) db.flashcardDecks[i] = row
    else db.flashcardDecks.push(row)
    this.write(db)
    return row
  }

  async renameFlashcardDeck(from: string, to: string) {
    const err = validateDeck(to)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const name = to.trim()
    let n = 0
    db.flashcards = db.flashcards.map((c) => (inDeck(c.deck, from) ? (n++, { ...c, deck: renamedDeck(c.deck, from, name), updated_at: now() }) : c))
    const renamed = db.flashcardDecks.map((d) => ({ ...d, name: renamedDeck(d.name, from, name) }))
    db.flashcardDecks = renamed.filter((d, i) => renamed.findIndex((x) => x.name === d.name) === i)
    this.write(db)
    return n
  }

  async deleteFlashcardDeck(name: string) {
    const db = this.read()
    const gone = new Set(db.flashcards.filter((c) => inDeck(c.deck, name)).map((c) => c.id))
    db.flashcards = db.flashcards.filter((c) => !gone.has(c.id))
    db.flashcardReviews = db.flashcardReviews.filter((r) => !gone.has(r.card_id))
    db.flashcardDecks = db.flashcardDecks.filter((d) => !inDeck(d.name, name))
    db.mnemonics = db.mnemonics.map((m) => (m.flashcard_id && gone.has(m.flashcard_id) ? { ...m, flashcard_id: null } : m))
    this.write(db)
    return gone.size
  }

  async importFlashcardReviews(reviews: Parameters<Repository['importFlashcardReviews']>[0]) {
    const db = this.read()
    const have = new Set(db.flashcards.map((c) => c.id))
    const rows: FlashcardReview[] = reviews.filter((r) => have.has(r.card_id)).map((r) => ({ ...r, id: newId(), user_id: LOCAL_USER_ID, created_at: now() }))
    db.flashcardReviews.push(...rows)
    this.write(db)
    return rows.length
  }

  async uploadFlashcardMedia(name: string, _data: Blob): Promise<string> {
    throw new RepositoryError(`Pictures and sounds from Anki ("${name}") need the synced version of MCAT OS (signed in with Supabase).`)
  }

  async setDeckSuspended(name: string, suspended: boolean) {
    const db = this.read()
    let n = 0
    db.flashcards = db.flashcards.map((c) => {
      if (!inDeck(c.deck, name) || c.suspended === suspended) return c
      n++
      return { ...c, suspended, updated_at: now() }
    })
    this.write(db)
    return n
  }

  async postponeFlashcards(ids: string[], days: number) {
    if (!Number.isInteger(days) || days < 1 || days > 365) throw new RepositoryError('Postpone by 1 to 365 days.')
    const want = new Set(ids)
    const db = this.read()
    const at = Date.now()
    let n = 0
    db.flashcards = db.flashcards.map((c) => {
      if (!want.has(c.id)) return c
      n++
      return { ...c, due: new Date(Math.max(Date.parse(c.due), at) + days * 86_400_000).toISOString(), updated_at: now() }
    })
    this.write(db)
    return n
  }

  async listExams() {
    return [...this.read().exams].sort((a, b) => b.created_at.localeCompare(a.created_at))
  }

  async createExam(exam: Parameters<Repository['createExam']>[0]) {
    const err = validateExam(exam)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (exam.set_ids.some((id) => !db.practiceSets.some((p) => p.id === id))) throw new RepositoryError('A section of this exam no longer exists.')
    const t = now()
    const row: Exam = { id: newId(), user_id: LOCAL_USER_ID, title: exam.title.trim(), sections: exam.sections, set_ids: exam.set_ids, status: 'in_progress', created_at: t, updated_at: t, completed_at: null }
    db.exams.push(row)
    this.write(db)
    return row
  }

  async updateExam(id: string, update: Parameters<Repository['updateExam']>[1]) {
    const db = this.read()
    const i = db.exams.findIndex((e) => e.id === id)
    if (i < 0) throw new RepositoryError('Exam not found.')
    db.exams[i] = { ...db.exams[i], ...update, updated_at: now() }
    this.write(db)
    return db.exams[i]
  }

  async listMilestones() {
    return [...this.read().milestones].sort(compareMilestones)
  }

  async createMilestone(m: Parameters<Repository['createMilestone']>[0]) {
    const err = validateMilestone(m)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const row: Milestone = { id: newId(), user_id: LOCAL_USER_ID, title: m.title.trim(), kind: m.kind, due_date: m.due_date, target_score: m.kind === 'score' ? (m.target_score ?? null) : null, notes: m.notes?.trim() || null, done_at: null, created_at: t, updated_at: t }
    db.milestones.push(row)
    this.write(db)
    return row
  }

  async updateMilestone(id: string, update: Parameters<Repository['updateMilestone']>[1]) {
    const db = this.read()
    const i = db.milestones.findIndex((m) => m.id === id)
    if (i < 0) throw new RepositoryError('Goal not found.')
    const next = { ...db.milestones[i], ...update }
    const err = validateMilestone(next)
    if (err) throw new RepositoryError(err)
    db.milestones[i] = { ...next, title: next.title.trim(), target_score: next.kind === 'score' ? next.target_score : null, updated_at: now() }
    this.write(db)
    return db.milestones[i]
  }

  async listReflections(sinceDay?: string) {
    return this.read().reflections.filter((r) => !sinceDay || r.day >= sinceDay).sort((a, b) => b.day.localeCompare(a.day))
  }

  async saveReflection(r: NewReflection) {
    const clean = cleanReflection(r)
    const err = validateReflection(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = now()
    const i = db.reflections.findIndex((x) => x.day === clean.day)
    const row: Reflection = i >= 0 ? { ...db.reflections[i], ...clean, updated_at: t } : { id: newId(), user_id: LOCAL_USER_ID, ...clean, created_at: t, updated_at: t }
    if (i >= 0) db.reflections[i] = row
    else db.reflections.push(row)
    this.write(db)
    return row
  }

  async listScoreLogs() {
    return [...this.read().scoreLogs].sort(compareScoreLogs)
  }

  async createScoreLog(r: NewScoreLog) {
    const clean = cleanScoreLog(r)
    const err = validateScoreLog(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const t = new Date().toISOString()
    const row: ScoreLog = { id: newId(), user_id: LOCAL_USER_ID, ...clean, created_at: t, updated_at: t }
    db.scoreLogs.push(row)
    this.write(db)
    return row
  }

  async updateScoreLog(id: string, r: NewScoreLog) {
    const clean = cleanScoreLog(r)
    const err = validateScoreLog(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.scoreLogs.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('That score no longer exists.')
    db.scoreLogs[i] = { ...db.scoreLogs[i], ...clean, updated_at: new Date().toISOString() }
    this.write(db)
    return db.scoreLogs[i]
  }

  async deleteScoreLog(id: string) {
    const db = this.read()
    db.scoreLogs = db.scoreLogs.filter((r) => r.id !== id)
    db.debriefItems = db.debriefItems.filter((r) => r.score_log_id !== id)
    this.write(db)
  }
  async listDebriefItems(scoreLogId?: string) {
    return this.read().debriefItems.filter((r) => !scoreLogId || r.score_log_id === scoreLogId).sort((a, b) => a.created_at.localeCompare(b.created_at))
  }

  async createDebriefItem(r: NewDebriefItem) {
    const clean = cleanDebriefItem(r)
    const err = validateDebriefItem(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.scoreLogs.some((x) => x.id === r.score_log_id)) throw new RepositoryError('That full-length is no longer in your Score Log.')
    const t = new Date().toISOString()
    const row: DebriefItem = { id: newId(), user_id: LOCAL_USER_ID, question_ref: null, topic: null, pick_reason: null, why: null, fix: null, fixed: false, ...clean, created_at: t, updated_at: t }
    db.debriefItems.push(row)
    this.write(db)
    return row
  }

  async updateDebriefItem(id: string, r: DebriefItemUpdate) {
    const clean = cleanDebriefItem(r)
    const err = validateDebriefItem(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.debriefItems.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('That miss was not found.')
    db.debriefItems[i] = { ...db.debriefItems[i], ...clean, updated_at: new Date().toISOString() }
    this.write(db)
    return db.debriefItems[i]
  }

  async deleteDebriefItem(id: string) {
    const db = this.read()
    db.debriefItems = db.debriefItems.filter((r) => r.id !== id)
    this.write(db)
  }

  async listBookMarks(resourceId?: string) {
    return this.read().bookMarks.filter((m) => !resourceId || m.resource_id === resourceId).sort(compareBookMarks)
  }

  async createBookMark(m: NewBookMark) {
    const err = validateBookMark(m)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (!db.resources.some((r) => r.id === m.resource_id)) throw new RepositoryError('That book is no longer in your library.')
    const t = new Date().toISOString()
    const row: BookMark = { id: newId(), user_id: LOCAL_USER_ID, color: 'tint-3', data: {}, quote: null, note: null, ...m, created_at: t, updated_at: t }
    db.bookMarks.push(row)
    this.write(db)
    return row
  }

  async updateBookMark(id: string, m: BookMarkUpdate) {
    const err = validateBookMark(m)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.bookMarks.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('That mark was not found.')
    db.bookMarks[i] = { ...db.bookMarks[i], ...m, updated_at: new Date().toISOString() }
    this.write(db)
    return db.bookMarks[i]
  }

  async listVideos() {
    return [...this.read().videos].sort(compareVideos)
  }

  async saveVideos(input: NewVideo[]) {
    const videos = uniqueVideos(input)
    for (const v of videos) {
      const err = validateVideo(v)
      if (err) throw new RepositoryError(`${v.title.slice(0, 60)}: ${err}`)
    }
    const db = this.read()
    const t = new Date().toISOString()
    const out: Video[] = []
    for (const v of videos) {
      const i = db.videos.findIndex((x) => x.youtube_id === v.youtube_id)
      const old = i >= 0 ? db.videos[i] : undefined
      const row: Video = { id: old?.id ?? newId(), user_id: LOCAL_USER_ID, created_at: old?.created_at ?? t, updated_at: t, ...mergeVideo(old, v) }
      if (i >= 0) db.videos[i] = row
      else db.videos.push(row)
      out.push(row)
    }
    this.write(db)
    return out
  }

  async listBuddyLinks(): Promise<BuddyLink[]> {
    return []
  }

  async createBuddyLink(_label: string | null): Promise<BuddyLink> {
    throw new RepositoryError('Study buddy links need the synced version of MCAT OS (signed in with Supabase).')
  }

  async setBuddyMessages(_id: string, _on: boolean): Promise<BuddyLink> {
    throw new RepositoryError('Study buddy links need the synced version of MCAT OS (signed in with Supabase).')
  }

  async listBuddyMessages(): Promise<BuddyMessage[]> {
    return []
  }

  async markBuddyMessagesRead(_ids: string[]): Promise<void> {}

  async deleteBuddyMessage(_id: string): Promise<void> {}

  async revokeBuddyLink(_id: string): Promise<BuddyLink> {
    throw new RepositoryError('Study buddy links need the synced version of MCAT OS (signed in with Supabase).')
  }

  async updateVideo(id: string, u: VideoUpdate) {
    const err = validateVideo(u)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.videos.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('That video is no longer in your library.')
    if (u.topic_id && !db.topics.some((t) => t.id === u.topic_id)) throw new RepositoryError('That topic was not found.')
    db.videos[i] = { ...db.videos[i], ...u, updated_at: new Date().toISOString() }
    this.write(db)
    return db.videos[i]
  }

  async deleteVideos(ids: string[]) {
    const db = this.read()
    const gone = new Set(ids)
    db.videos = db.videos.filter((v) => !gone.has(v.id))
    this.write(db)
  }

  async listPushDevices(): Promise<PushDevice[]> {
    return []
  }

  async savePushDevice(_d: NewPushDevice): Promise<PushDevice> {
    throw new RepositoryError('Phone notifications need the synced version of MCAT OS (signed in with Supabase).')
  }

  async updatePushDevice(_id: string, _u: PushDeviceUpdate): Promise<PushDevice> {
    throw new RepositoryError('Phone notifications need the synced version of MCAT OS (signed in with Supabase).')
  }

  async deletePushDevice(_id: string) {}

  async testPush(): Promise<Awaited<ReturnType<Repository['testPush']>>> {
    throw new RepositoryError('Phone notifications need the synced version of MCAT OS (signed in with Supabase).')
  }

  async deleteBookMark(id: string) {
    const db = this.read()
    db.bookMarks = db.bookMarks.filter((m) => m.id !== id)
    this.write(db)
  }


  async deleteReflection(id: string) {
    const db = this.read()
    db.reflections = db.reflections.filter((r) => r.id !== id)
    this.write(db)
  }

  async deleteMilestone(id: string) {
    const db = this.read()
    db.milestones = db.milestones.filter((m) => m.id !== id)
    this.write(db)
  }

  async listMnemonics() {
    return [...this.read().mnemonics].sort((a, b) => a.created_at.localeCompare(b.created_at))
  }

  async createMnemonic(m: NewMnemonic) {
    const clean = cleanMnemonic(m)
    const err = validateMnemonic(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    if (clean.library_key && db.mnemonics.some((x) => x.library_key === clean.library_key)) throw new RepositoryError('That mnemonic is already in your list.')
    const t = now()
    const row: Mnemonic = { parts: [], notes: null, category_codes: [], topic_id: null, flashcard_id: null, source: 'mine', library_key: null, status: 'learning', ...clean, id: newId(), user_id: LOCAL_USER_ID, created_at: t, updated_at: t }
    db.mnemonics.push(row)
    this.write(db)
    return row
  }

  async updateMnemonic(id: string, u: MnemonicUpdate) {
    const clean = cleanMnemonic(u)
    const err = validateMnemonic(clean)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const i = db.mnemonics.findIndex((x) => x.id === id)
    if (i < 0) throw new RepositoryError('That mnemonic is no longer in your list.')
    db.mnemonics[i] = { ...db.mnemonics[i], ...clean, updated_at: now() }
    this.write(db)
    return db.mnemonics[i]
  }

  async deleteMnemonic(id: string) {
    const db = this.read()
    db.mnemonics = db.mnemonics.filter((m) => m.id !== id)
    this.write(db)
  }

  async listTraining(kind?: TrainingKind) {
    return this.read().training.filter((x) => !kind || x.kind === kind).sort((a, b) => b.created_at.localeCompare(a.created_at))
  }

  async createTraining(e: NewTrainingEntry) {
    const err = validateTraining(e)
    if (err) throw new RepositoryError(err)
    const db = this.read()
    const row: TrainingEntry = { id: newId(), user_id: LOCAL_USER_ID, kind: e.kind, data: e.data, attempt_id: e.attempt_id ?? null, question_ref: e.question_ref ?? null, created_at: new Date().toISOString() }
    db.training.push(row)
    this.write(db)
    return row
  }

  async deleteTraining(id: string) {
    const db = this.read()
    db.training = db.training.filter((x) => x.id !== id)
    this.write(db)
  }

  async exportAll() {
    const db = this.read()
    return { user_id: LOCAL_USER_ID, profile: db.profile, tasks: db.tasks, sessions: db.sessions, topics: db.topics, notes: db.notes, attempts: db.attempts, mistakes: db.mistakes, resources: db.resources, resource_sections: db.sections, practice_sets: db.practiceSets, practice_questions: db.practiceQuestions, bank_questions: db.bankQuestions, notebooks: db.notebooks, notebook_sources: db.notebookSources, notebook_items: db.notebookItems, canvas_notes: db.canvasNotes, note_resources: db.noteResources, flashcards: db.flashcards, flashcard_reviews: db.flashcardReviews, flashcard_decks: db.flashcardDecks, exams: db.exams, milestones: db.milestones, reflections: db.reflections, score_logs: db.scoreLogs, debrief_items: db.debriefItems, book_marks: db.bookMarks, videos: db.videos, mnemonics: db.mnemonics, question_training: db.training }
  }

  async restoreAll(data: ExportData, onStep: (label: string) => void = () => {}): Promise<RestoreResult> {
    const db = this.read()
    const result: RestoreResult = { added: 0, skipped: 0, problems: [] }
    if (data.profile) {
      onStep('Your profile')
      const p = data.profile
      db.profile = { ...db.profile, display_name: p.display_name ?? null, exam_date: p.exam_date ?? null, target_score: p.target_score ?? null, timezone: p.timezone ?? db.profile.timezone, weekly_hours_goal: p.weekly_hours_goal ?? null, ...(p.preferences ? { preferences: { ...(db.profile.preferences ?? {}), ...p.preferences } } : {}), updated_at: now() }
    }
    // Topics keep their tags inline here; a synced backup has them in topic_categories.
    const tags = new Map<string, string[]>()
    for (const r of topicCategoryRows(data)) tags.set(r.topic_id as string, [...(tags.get(r.topic_id as string) ?? []), r.category_code as string])
    for (const t of BACKUP_TABLES) {
      const field = LOCAL_FIELDS[t.key]
      if (!field || t.restore === false) continue
      const rows = backupRows(data, t)
      if (!rows.length) continue
      onStep(t.label)
      const list = db[field] as unknown as Row[]
      const have = new Set(list.map((r) => r.id))
      for (const r of rows) {
        if (have.has(r.id)) { result.skipped++; continue }
        const { tsv: _tsv, ...row } = r
        list.push(t.key === 'topics' ? { ...row, user_id: LOCAL_USER_ID, category_codes: tags.get(row.id as string) ?? (row.category_codes as string[] | undefined) ?? [] } : { ...row, user_id: LOCAL_USER_ID })
        have.add(r.id)
        result.added++
      }
    }
    if (backupRows(data, BACKUP_TABLES.find((t) => t.key === 'resource_pages')!).length) result.problems.push('Text read from your books is only kept in the synced version, so it was not restored here.')
    this.write(db)
    return result
  }

  async deleteAccount() {
    this.storage.removeItem(this.key)
  }

  async resetData(parts: Parameters<Repository['resetData']>[0]) {
    const db = this.read()
    const t = now()
    if (parts.includes('tasks')) db.tasks = []
    if (parts.includes('sessions')) db.sessions = []
    if (parts.includes('answers')) {
      db.practiceQuestions = db.practiceQuestions.map((q) => ({ ...q, selected: null, confidence: null, is_correct: null, time_seconds: null, attempt_id: null, answered_at: null }))
      db.practiceSets = db.practiceSets.map((s) => ({ ...s, status: 'in_progress', completed_at: null, updated_at: t }))
      db.exams = []
      // The sandbox's own store must not clear the real sets' drafts in this browser.
      if (this.key === KEY) clearAnswerDrafts(this.storage)
    }
    if (parts.includes('attempts')) {
      db.attempts = []
      db.mistakes = []
      db.practiceQuestions = db.practiceQuestions.map((q) => ({ ...q, attempt_id: null }))
    }
    if (parts.includes('learned')) db.topics = db.topics.map((x) => (x.learned_at ? { ...x, learned_at: null, updated_at: t } : x))
    if (parts.includes('goals')) db.milestones = []
    if (parts.includes('reflections')) db.reflections = []
    if (parts.includes('scores')) {
      db.scoreLogs = []
      db.debriefItems = []
    }
    this.write(db)
  }
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const

export function compareTasks(a: StudyTask, b: StudyTask): number {
  const da = a.scheduled_date ?? '9999-12-31'
  const dbb = b.scheduled_date ?? '9999-12-31'
  if (da !== dbb) return da.localeCompare(dbb)
  const pa = PRIORITY_ORDER[a.priority] ?? 1
  const pb = PRIORITY_ORDER[b.priority] ?? 1
  if (pa !== pb) return pa - pb
  return a.created_at.localeCompare(b.created_at)

}

/** Open goals first, soonest first; finished ones after, most recent first. */
export function compareMilestones(a: Milestone, b: Milestone): number {
  if (!a.done_at !== !b.done_at) return a.done_at ? 1 : -1
  if (a.done_at && b.done_at) return b.due_date.localeCompare(a.due_date)
  return a.due_date.localeCompare(b.due_date) || a.created_at.localeCompare(b.created_at)
}

/** A check-in with every answer trimmed, and blank answers as null. */
export function cleanReflection(r: NewReflection) {
  const t = (v: string | null | undefined) => v?.trim() || null
  return { day: r.day, mood: r.mood ?? null, learned: t(r.learned), confused: t(r.confused), to_review: t(r.to_review), focus: t(r.focus) }
}

/** Oldest first, then by when it was entered. */
/** Book marks in reading order: page, then top to bottom. */
/** Order for the video library: by playlist (in YouTube order), then newest first. */
export function compareVideos(a: Video, b: Video): number {
  return (a.playlist_title ?? '\uffff').localeCompare(b.playlist_title ?? '\uffff') || (a.position ?? 1e9) - (b.position ?? 1e9) || (b.published_at ?? '').localeCompare(a.published_at ?? '') || a.title.localeCompare(b.title)
}

/**
 * A fresh copy of a video from YouTube merged into the saved one: YouTube's
 * details are updated; your AAMC areas, topic and watched mark are kept.
 */
export function mergeVideo(old: Video | undefined, v: NewVideo): Omit<Video, 'id' | 'user_id' | 'created_at' | 'updated_at'> {
  const keepTags = Boolean(old && old.category_codes.length > 0)
  return {
    youtube_id: v.youtube_id,
    title: v.title.trim().slice(0, 300),
    channel: v.channel ?? old?.channel ?? null,
    channel_id: v.channel_id ?? old?.channel_id ?? null,
    playlist_id: v.playlist_id ?? old?.playlist_id ?? null,
    playlist_title: v.playlist_title ?? old?.playlist_title ?? null,
    position: v.position ?? old?.position ?? null,
    duration_s: v.duration_s ?? old?.duration_s ?? null,
    thumbnail_url: v.thumbnail_url ?? old?.thumbnail_url ?? null,
    published_at: v.published_at ?? old?.published_at ?? null,
    description: v.description != null ? v.description.slice(0, 5000) : old?.description ?? null,
    category_codes: keepTags ? old!.category_codes : v.category_codes ?? [],
    tag_source: keepTags ? old!.tag_source : v.category_codes?.length ? v.tag_source ?? 'ai' : null,
    topic_id: old?.topic_id ?? v.topic_id ?? null,
    watched_at: old?.watched_at ?? null,
    notes: old?.notes ?? null,
    notes_model: old?.notes_model ?? null,
    notes_at: old?.notes_at ?? null,
    notes_from: old?.notes_from ?? null,
  }
}

export function compareBookMarks(a: BookMark, b: BookMark): number {
  return a.page - b.page || markTop(a) - markTop(b) || a.created_at.localeCompare(b.created_at)
}
function markTop(m: BookMark): number {
  return m.data.rects?.[0]?.[1] ?? m.data.y ?? 0
}

export function compareScoreLogs(a: ScoreLog, b: ScoreLog): number {
  return a.taken_on.localeCompare(b.taken_on) || a.created_at.localeCompare(b.created_at)
}

/** A score with the name and notes trimmed and missing sections as null. */
export function cleanScoreLog(r: NewScoreLog) {
  const n = (v: number | null | undefined) => (v == null || Number.isNaN(v) ? null : v)
  return {
    taken_on: r.taken_on, exam_name: r.exam_name.trim(), source: r.source ?? 'aamc',
    chem_phys: n(r.chem_phys), cars: n(r.cars), bio_biochem: n(r.bio_biochem), psych_soc: n(r.psych_soc),
    total: r.total, notes: r.notes?.trim() || null,
  } satisfies NewScoreLog
}

/** Trims text fields; blank text becomes null. */
export function cleanDebriefItem<T extends DebriefItemUpdate>(r: T): T {
  const out = { ...r }
  for (const k of ['question_ref', 'topic', 'why', 'fix'] as const) {
    if (k in out) {
      const v = out[k]?.trim()
      out[k] = (v ? v : null) as T[typeof k]
    }
  }
  return out
}

/** A mnemonic with text trimmed, blank notes as null, empty pieces dropped and AAMC codes de-duplicated. */
export function cleanMnemonic<T extends Partial<NewMnemonic>>(m: T): T {
  const out = { ...m }
  if (out.title != null) out.title = out.title.trim()
  if (out.phrase != null) out.phrase = out.phrase.trim()
  if (out.notes !== undefined) out.notes = out.notes?.trim() || null
  if (out.parts != null) out.parts = out.parts.map((p) => ({ cue: p.cue.trim(), meaning: p.meaning.trim(), ...(p.group != null ? { group: p.group } : {}) })).filter((p) => p.cue || p.meaning)
  if (out.category_codes != null) out.category_codes = [...new Set(out.category_codes)]
  return out
}
