import { LocalRepository, type LocalRowTable } from './localRepository'
import { inDeck, RepositoryError, type Repository } from './repository'
import type { Flashcard, Mnemonic, Note, Profile, Topic } from './types'

/**
 * Preference keys that hold study records rather than settings: the sandbox
 * starts these empty so drills, Lab and AAMC tracking can be tested fresh.
 */
export const ACTIVITY_PREFERENCES = ['aamc', 'dataDrills', 'equations', 'guided', 'lab', 'methodLog']

type P<K extends keyof Repository> = Repository[K] extends (...args: infer A) => unknown ? A : never

/** Thrown when sandbox mode is asked to change something it must leave alone. */
export class SandboxBlockedError extends RepositoryError {
  constructor(what: string) {
    super(`Sandbox mode doesn't change ${what}. Leave the sandbox (top banner) to do this for real.`)
    this.name = 'SandboxBlockedError'
  }
}

/**
 * Sandbox mode: a repository that keeps test activity apart from real data.
 *
 * - Study activity (tasks, sessions, answers, practice sets, exams, attempts,
 *   mistakes, flashcard reviews, scores, goals, reflections) starts empty and
 *   lives only in a separate browser store. Real statistics never see it.
 * - Your library (question files, books, pages, notebooks, videos, decks) is
 *   read from the real store, read-only.
 * - Topics, notes, flashcards and mnemonics are copy-on-write: you see the
 *   real ones, and any change (a flashcard review, a topic marked learned, a
 *   new note) is saved on a sandbox copy. The original is never written.
 * - Settings (profile, preferences) are copied once into the sandbox, so
 *   changing them there does not change the real ones.
 */
export class SandboxRepository implements Repository {
  readonly sandbox = true
  readonly kind: Repository['kind']
  private real: Repository
  private box: LocalRepository
  private storage: Storage
  private key: string
  private cache = new Map<LocalRowTable, Promise<{ id: string }[]>>()

  constructor(real: Repository, key: string, storage: Storage = localStorage) {
    this.real = real
    this.kind = real.kind
    this.key = key
    this.storage = storage
    this.box = new LocalRepository(storage, key)
  }

  // ---- helpers ---------------------------------------------------------

  private get adopted(): Set<string> {
    try {
      return new Set(JSON.parse(this.storage.getItem(`${this.key}:adopted`) ?? '[]') as string[])
    } catch {
      return new Set()
    }
  }

  private markAdopted(id: string) {
    const s = this.adopted
    s.add(id)
    this.storage.setItem(`${this.key}:adopted`, JSON.stringify([...s]))
  }

  /** Real rows replaced by their sandbox copies, plus rows made in the sandbox. */
  private overlay<T extends { id: string }>(real: T[], local: T[], newFirst = false): T[] {
    const mine = new Map(local.map((r) => [r.id, r]))
    const merged = real.map((r) => mine.get(r.id) ?? r)
    const realIds = new Set(real.map((r) => r.id))
    const made = local.filter((r) => !realIds.has(r.id))
    return newFirst ? [...made, ...merged] : [...merged, ...made]
  }

  private realRows<T extends { id: string }>(table: LocalRowTable, load: () => Promise<T[]>): Promise<T[]> {
    const p = load()
    this.cache.set(table, p)
    p.catch(() => this.cache.delete(table))
    return p
  }

  /** Before a sandbox edit of a real row, keep a copy of it in the sandbox. */
  private async adopt<T extends { id: string }>(table: LocalRowTable, id: string, load: () => Promise<T[]>) {
    if (this.box.hasRow(table, id)) return
    const rows = ((await this.cache.get(table)) ?? (await this.realRows(table, load))) as T[]
    const row = rows.find((r) => r.id === id)
    if (!row) throw new RepositoryError('Not found. Refresh the page and try again.')
    this.box.adoptRow(table, row as never)
    this.markAdopted(id)
  }

  private async deleteOwn(ids: string[], what: string, del: (id: string) => Promise<void>) {
    const adopted = this.adopted
    for (const id of ids) {
      if (adopted.has(id)) throw new SandboxBlockedError(`${what} from your real study data (only ones made in the sandbox can be deleted here)`)
    }
    for (const id of ids) await del(id)
  }

  private blocked(what: string): Promise<never> {
    return Promise.reject(new SandboxBlockedError(what))
  }

  // ---- profile: copied once, then sandbox-only --------------------------

  private async seeded(): Promise<Profile> {
    const flag = `${this.key}:seeded`
    const real = await this.real.getProfile()
    if (this.storage.getItem(flag) !== '1') {
      await this.box.updateProfile({
        display_name: real.display_name,
        exam_date: real.exam_date,
        target_score: real.target_score,
        timezone: real.timezone,
        weekly_hours_goal: real.weekly_hours_goal,
        preferences: Object.fromEntries(Object.entries(real.preferences ?? {}).filter(([k]) => !ACTIVITY_PREFERENCES.includes(k))),
      })
      this.storage.setItem(flag, '1')
    }
    return real
  }

  async getProfile() {
    const real = await this.seeded()
    const mine = await this.box.getProfile()
    return { ...mine, id: real.id, created_at: real.created_at }
  }
  async updateProfile(...a: P<'updateProfile'>) {
    const real = await this.seeded()
    const mine = await this.box.updateProfile(...a)
    return { ...mine, id: real.id, created_at: real.created_at }
  }

  // ---- study activity: sandbox only (fresh) ------------------------------

  listTasks(...a: P<'listTasks'>) { return this.box.listTasks(...a) }
  createTask(...a: P<'createTask'>) { return this.box.createTask(...a) }
  updateTask(...a: P<'updateTask'>) { return this.box.updateTask(...a) }
  deleteTask(...a: P<'deleteTask'>) { return this.box.deleteTask(...a) }
  listSessions(...a: P<'listSessions'>) { return this.box.listSessions(...a) }
  createSession(...a: P<'createSession'>) { return this.box.createSession(...a) }
  updateSession(...a: P<'updateSession'>) { return this.box.updateSession(...a) }
  deleteSession(...a: P<'deleteSession'>) { return this.box.deleteSession(...a) }
  listAttempts() { return this.box.listAttempts() }
  createAttempt(...a: P<'createAttempt'>) { return this.box.createAttempt(...a) }
  updateAttempt(...a: P<'updateAttempt'>) { return this.box.updateAttempt(...a) }
  deleteAttempt(...a: P<'deleteAttempt'>) { return this.box.deleteAttempt(...a) }
  listMistakes() { return this.box.listMistakes() }
  createMistake(...a: P<'createMistake'>) { return this.box.createMistake(...a) }
  updateMistake(...a: P<'updateMistake'>) { return this.box.updateMistake(...a) }
  deleteMistake(...a: P<'deleteMistake'>) { return this.box.deleteMistake(...a) }
  listPracticeSets() { return this.box.listPracticeSets() }
  listPracticeQuestions(...a: P<'listPracticeQuestions'>) { return this.box.listPracticeQuestions(...a) }
  createPracticeSet(...a: P<'createPracticeSet'>) { return this.box.createPracticeSet(...a) }
  updatePracticeSet(...a: P<'updatePracticeSet'>) { return this.box.updatePracticeSet(...a) }
  deletePracticeSet(...a: P<'deletePracticeSet'>) { return this.box.deletePracticeSet(...a) }
  answerPracticeQuestion(...a: P<'answerPracticeQuestion'>) { return this.box.answerPracticeQuestion(...a) }
  listAnsweredPracticeQuestions() { return this.box.listAnsweredPracticeQuestions() }
  listAnswerMarks() { return this.box.listAnswerMarks() }
  listUsedBankQuestionIds() { return this.box.listUsedBankQuestionIds() }
  listExams() { return this.box.listExams() }
  createExam(...a: P<'createExam'>) { return this.box.createExam(...a) }
  updateExam(...a: P<'updateExam'>) { return this.box.updateExam(...a) }
  listMilestones() { return this.box.listMilestones() }
  createMilestone(...a: P<'createMilestone'>) { return this.box.createMilestone(...a) }
  updateMilestone(...a: P<'updateMilestone'>) { return this.box.updateMilestone(...a) }
  deleteMilestone(...a: P<'deleteMilestone'>) { return this.box.deleteMilestone(...a) }
  listReflections(...a: P<'listReflections'>) { return this.box.listReflections(...a) }
  saveReflection(...a: P<'saveReflection'>) { return this.box.saveReflection(...a) }
  deleteReflection(...a: P<'deleteReflection'>) { return this.box.deleteReflection(...a) }
  listScoreLogs() { return this.box.listScoreLogs() }
  createScoreLog(...a: P<'createScoreLog'>) { return this.box.createScoreLog(...a) }
  updateScoreLog(...a: P<'updateScoreLog'>) { return this.box.updateScoreLog(...a) }
  deleteScoreLog(...a: P<'deleteScoreLog'>) { return this.box.deleteScoreLog(...a) }
  listDebriefItems(...a: P<'listDebriefItems'>) { return this.box.listDebriefItems(...a) }
  createDebriefItem(...a: P<'createDebriefItem'>) { return this.box.createDebriefItem(...a) }
  updateDebriefItem(...a: P<'updateDebriefItem'>) { return this.box.updateDebriefItem(...a) }
  deleteDebriefItem(...a: P<'deleteDebriefItem'>) { return this.box.deleteDebriefItem(...a) }
  listFlashcardReviews(...a: P<'listFlashcardReviews'>) { return this.box.listFlashcardReviews(...a) }
  listTraining(...a: P<'listTraining'>) { return this.box.listTraining(...a) }
  createTraining(...a: P<'createTraining'>) { return this.box.createTraining(...a) }
  deleteTraining(...a: P<'deleteTraining'>) { return this.box.deleteTraining(...a) }

  // ---- topics, notes, flashcards, mnemonics: copy-on-write ---------------

  async listTopics() {
    const real = await this.realRows<Topic>('topics', () => this.real.listTopics())
    return this.overlay(real, await this.box.listTopics())
  }
  async updateTopic(...a: P<'updateTopic'>) {
    await this.adopt('topics', a[0], () => this.real.listTopics())
    return this.box.updateTopic(...a)
  }
  createTopic() { return this.blocked('your topic list') }
  deleteTopic() { return this.blocked('your topic list') }

  async listNotes(...a: P<'listNotes'>) {
    const real = await this.realRows<Note>('notes', () => this.real.listNotes())
    const all = this.overlay(real, await this.box.listNotes(), true)
    return a[0]?.topicId ? all.filter((n) => n.topic_id === a[0]!.topicId) : all
  }
  createNote(...a: P<'createNote'>) { return this.box.createNote(...a) }
  async updateNote(...a: P<'updateNote'>) {
    await this.adopt('notes', a[0], () => this.real.listNotes())
    return this.box.updateNote(...a)
  }
  deleteNote(id: string) { return this.deleteOwn([id], 'notes', (x) => this.box.deleteNote(x)) }

  async listFlashcards() {
    const real = await this.realRows<Flashcard>('flashcards', () => this.real.listFlashcards())
    return this.overlay(real, await this.box.listFlashcards())
  }
  createFlashcards(...a: P<'createFlashcards'>) { return this.box.createFlashcards(...a) }
  async updateFlashcard(...a: P<'updateFlashcard'>) {
    await this.adopt('flashcards', a[0], () => this.real.listFlashcards())
    return this.box.updateFlashcard(...a)
  }
  deleteFlashcards(ids: string[]) { return this.deleteOwn(ids, 'flashcards', (x) => this.box.deleteFlashcards([x])) }
  async reviewFlashcard(...a: P<'reviewFlashcard'>) {
    await this.adopt('flashcards', a[0], () => this.real.listFlashcards())
    return this.box.reviewFlashcard(...a)
  }
  async undoFlashcardReview(...a: P<'undoFlashcardReview'>) {
    await this.adopt('flashcards', a[0], () => this.real.listFlashcards())
    return this.box.undoFlashcardReview(...a)
  }
  async postponeFlashcards(...a: P<'postponeFlashcards'>) {
    for (const id of a[0]) await this.adopt('flashcards', id, () => this.real.listFlashcards())
    return this.box.postponeFlashcards(...a)
  }
  async setDeckSuspended(...a: P<'setDeckSuspended'>) {
    const cards = await this.listFlashcards()
    for (const c of cards) if (inDeck(c.deck, a[0]) && c.suspended !== a[1]) await this.adopt('flashcards', c.id, () => this.real.listFlashcards())
    return this.box.setDeckSuspended(...a)
  }

  async listMnemonics() {
    const real = await this.realRows<Mnemonic>('mnemonics', () => this.real.listMnemonics())
    return this.overlay(real, await this.box.listMnemonics())
  }
  async createMnemonic(...a: P<'createMnemonic'>) {
    const key = a[0].library_key
    if (key && (await this.listMnemonics()).some((m) => m.library_key === key)) throw new RepositoryError('That mnemonic is already in your list.')
    return this.box.createMnemonic(...a)
  }
  async updateMnemonic(...a: P<'updateMnemonic'>) {
    await this.adopt('mnemonics', a[0], () => this.real.listMnemonics())
    return this.box.updateMnemonic(...a)
  }
  deleteMnemonic(id: string) { return this.deleteOwn([id], 'mnemonics', (x) => this.box.deleteMnemonic(x)) }

  // ---- library and AI: read from the real store, never written -----------

  listResources(...a: P<'listResources'>) { return this.real.listResources(...a) }
  openResourceUrl(...a: P<'openResourceUrl'>) { return this.real.openResourceUrl(...a) }
  downloadUpload(...a: P<'downloadUpload'>) { return this.real.downloadUpload(...a) }
  listPages(...a: P<'listPages'>) { return this.real.listPages(...a) }
  listSections(...a: P<'listSections'>) { return this.real.listSections(...a) }
  getPageRange(...a: P<'getPageRange'>) { return this.real.getPageRange(...a) }
  searchPages(...a: P<'searchPages'>) { return this.real.searchPages(...a) }
  listBankSummaries() { return this.real.listBankSummaries() }
  getBankQuestions(...a: P<'getBankQuestions'>) { return this.real.getBankQuestions(...a) }
  listNotebooks() { return this.real.listNotebooks() }
  listNotebookSources(...a: P<'listNotebookSources'>) { return this.real.listNotebookSources(...a) }
  listNotebookItems(...a: P<'listNotebookItems'>) { return this.real.listNotebookItems(...a) }
  listCanvasNotes(...a: P<'listCanvasNotes'>) { return this.real.listCanvasNotes(...a) }
  listAllCanvasNotes() { return this.real.listAllCanvasNotes() }
  getCanvasNote(...a: P<'getCanvasNote'>) { return this.real.getCanvasNote(...a) }
  listNoteResources() { return this.real.listNoteResources() }
  canvasImageUrls(...a: P<'canvasImageUrls'>) { return this.real.canvasImageUrls(...a) }
  listFlashcardDecks() { return this.real.listFlashcardDecks() }
  listBookMarks(...a: P<'listBookMarks'>) { return this.real.listBookMarks(...a) }
  listVideos() { return this.real.listVideos() }
  listPushDevices() { return this.real.listPushDevices() }
  listBuddyLinks() { return this.real.listBuddyLinks() }
  listBuddyMessages() { return this.real.listBuddyMessages() }
  listAiUsage(...a: P<'listAiUsage'>) { return this.real.listAiUsage(...a) }

  // AI answers are returned to the page, not saved, so these are safe to try out.
  tagSections(...a: P<'tagSections'>) { return this.real.tagSections(...a) }
  generateQuestions(...a: P<'generateQuestions'>) { return this.real.generateQuestions(...a) }
  generateCards(...a: P<'generateCards'>) { return this.real.generateCards(...a) }
  extractMnemonics(...a: P<'extractMnemonics'>) { return this.real.extractMnemonics(...a) }
  extractEquations(...a: P<'extractEquations'>) { return this.real.extractEquations(...a) }
  photoCards(...a: P<'photoCards'>) { return this.real.photoCards(...a) }
  cardHelp(...a: P<'cardHelp'>) { return this.real.cardHelp(...a) }
  reviewReasoning(...a: P<'reviewReasoning'>) { return this.real.reviewReasoning(...a) }
  generateCars(...a: P<'generateCars'>) { return this.real.generateCars(...a) }
  makeCarsDrill(...a: P<'makeCarsDrill'>) { return this.real.makeCarsDrill(...a) }
  socratic(...a: P<'socratic'>) { return this.real.socratic(...a) }
  student(...a: P<'student'>) { return this.real.student(...a) }
  findAbstracts(...a: P<'findAbstracts'>) { return this.real.findAbstracts(...a) }
  generateExperiment(...a: P<'generateExperiment'>) { return this.real.generateExperiment(...a) }
  extractQuestions(...a: P<'extractQuestions'>) { return this.real.extractQuestions(...a) }
  mutateQuestion(...a: P<'mutateQuestion'>) { return this.real.mutateQuestion(...a) }
  setupCheck(probe: Record<string, string[]>) { return this.real.setupCheck(probe) }
  notifyStatus() { return this.real.notifyStatus() }
  pipelineQuestions(...a: P<'pipelineQuestions'>) { return this.real.pipelineQuestions(...a) }
  aiStatus() { return this.real.aiStatus() }
  speakLines(...a: P<'speakLines'>) { return this.real.speakLines(...a) }
  teach(...a: P<'teach'>) { return this.real.teach(...a) }
  testPush() { return this.real.testPush() }

  createResource() { return this.blocked('your library') }
  updateResource() { return this.blocked('your library') }
  deleteResource() { return this.blocked('your library') }
  importResources() { return this.blocked('your library') }
  uploadResource() { return this.blocked('your library') }
  savePages() { return this.blocked('your library') }
  saveSections() { return this.blocked('your library') }
  saveBankQuestions() { return this.blocked('your question files') }
  makeVideoNotes() { return this.blocked('your videos') }
  saveVideos() { return this.blocked('your videos') }
  updateVideo() { return this.blocked('your videos') }
  deleteVideos() { return this.blocked('your videos') }
  createNotebook() { return this.blocked('your notebooks') }
  updateNotebook() { return this.blocked('your notebooks') }
  deleteNotebook() { return this.blocked('your notebooks') }
  addNotebookSource() { return this.blocked('your notebooks') }
  removeNotebookSource() { return this.blocked('your notebooks') }
  createNotebookItem() { return this.blocked('your notebooks') }
  updateNotebookItem() { return this.blocked('your notebooks') }
  deleteNotebookItem() { return this.blocked('your notebooks') }
  saveLessonAudio() { return this.blocked('your notebooks') }
  createCanvasNote() { return this.blocked('your handwritten notes') }
  updateCanvasNote() { return this.blocked('your handwritten notes') }
  deleteCanvasNote() { return this.blocked('your handwritten notes') }
  uploadCanvasImage() { return this.blocked('your handwritten notes') }
  addNoteResource() { return this.blocked('your note links') }
  removeNoteResource() { return this.blocked('your note links') }
  saveFlashcardDeck() { return this.blocked('your flashcard decks') }
  renameFlashcardDeck() { return this.blocked('your flashcard decks') }
  deleteFlashcardDeck() { return this.blocked('your flashcard decks') }
  importFlashcardReviews() { return this.blocked('your flashcard history') }
  uploadFlashcardMedia() { return this.blocked('your flashcard decks') }
  createBookMark() { return this.blocked('your book highlights') }
  updateBookMark() { return this.blocked('your book highlights') }
  deleteBookMark() { return this.blocked('your book highlights') }
  savePushDevice() { return this.blocked('your notification settings') }
  updatePushDevice() { return this.blocked('your notification settings') }
  deletePushDevice() { return this.blocked('your notification settings') }
  createBuddyLink() { return this.blocked('your study buddy links') }
  revokeBuddyLink() { return this.blocked('your study buddy links') }
  setBuddyMessages() { return this.blocked('your study buddy links') }
  deleteBuddyMessage() { return this.blocked('your buddy messages') }
  /** Opening the inbox in the sandbox leaves real messages unread. */
  async markBuddyMessagesRead() {}

  exportAll() { return this.blocked('exports (leave the sandbox to export your real data)') }
  restoreAll() { return this.blocked('restoring a backup (leave the sandbox to restore your real data)') }
  deleteAccount() { return this.blocked('your account') }

  /** "Reset my test data" inside the sandbox clears only sandbox records. */
  resetData(parts: P<'resetData'>[0]) { return this.box.resetData(parts) }
}
