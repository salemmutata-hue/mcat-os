import { uniqueVideos } from '@/lib/youtube'
import { ALL_CATEGORY_CODES } from './curriculum'
import { newId } from '@/lib/id'
import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import { cleanMnemonic, compareVideos, mergeVideo, compareBookMarks, cleanDebriefItem, cleanReflection, cleanScoreLog, compareMilestones, compareTasks } from './localRepository'
import { aiChoiceFor } from '@/lib/aiProvider'
import { BACKUP_TABLES, backupOwner, backupRows, parentsFirst, remapBackup, topicCategoryRows, type BackupTable, type RestoreResult, type Row } from './backup'
import type { ExportData } from './repository'
import { env } from '@/lib/env'
import { flashcardDefaults, compareNotebooks, notebookDefaults, validateBankQuestions, validatePracticeSet, attemptDefaults, compareTopics, mistakeDefaults, AiLimitError, RepositoryError, clearAnswerDrafts, sessionDefaults, taskDefaults, topicDefaults, type AiStatus, type Repository, cleanSections, driveBackfill, flashcardMediaKey, inDeck, MAX_UPLOAD_BYTES, mediaType, resourceDefaults, trimResourceUpdate, uploadPath } from './repository'
import type { SetupSnapshot, CarsDrillResult, MutateRequest, MutateResult, PipelineRequest, PipelineResult, NewTrainingEntry, TrainingEntry, TrainingKind, Mnemonic, BuddyLink, BuddyMessage, BuddyProgress, PhotoCardResult, Video, VideoNotes, PushDevice, BookMark, DebriefItem, ScoreLog, Reflection, Milestone, Exam, CardResult, Flashcard, FlashcardDeck, FlashcardDeckOptions, FlashcardReview, FlashcardSchedule, AiUsage, BankQuestion, BankQuestionSummary, ExtractResult, GenerateResult, ExperimentResult, PaperAbstract, SocraticTurn, StudentTurn, PracticeQuestion, PracticeSet, Mistake, NewResource, Note, Resource, ResourceSection, TagResult, Profile, QuestionAttempt, StudySession, StudyTask, Topic, Notebook, NotebookItem, NotebookSource, TeachResult, PageHit, CanvasNote, CanvasNoteSummary, NoteResource, SpokenAudio } from './types'
import { validateTraining, validateMnemonic, validateBuddyLabel, validateVideo, validateBookMark, validateDebriefItem, validateScoreLog, validateReflection, validateMilestone, validateDeck, validateExam, validateFlashcard, validateCanvasNote, validateNoteResource, validateNotebook, validateNotebookItem, validateNotebookSource, validateAttempt, validateMistake, validateNote, validateProfile, validateNewResource, validateResource, validateSession, validateTask, validateTopic } from './validation'

const PAGE_ROWS = 1000

/**
 * Supabase-backed storage. Every table has Row Level Security so a user can
 * only ever read or write their own rows; user_id is filled from auth.uid()
 * by a database default, and we also pass it explicitly for clarity.
 */
export class SupabaseRepository implements Repository {
  readonly kind = 'supabase' as const
  private sb: SupabaseClient
  private userId: string
  constructor(sb: SupabaseClient, userId: string) {
    this.sb = sb
    this.userId = userId
  }

  /**
   * Every row of a query. The API returns at most 1,000 rows at a time and says
   * nothing about the rest, so long lists are read page by page. `query` must
   * end in a unique order (id), or rows could repeat or go missing.
   */
  private async everyRow<T>(action: string, query: (from: number, to: number) => PromiseLike<{ data: unknown; error: PostgrestError | null }>): Promise<T[]> {
    const out: T[] = []
    for (let from = 0; ; from += PAGE_ROWS) {
      const { data, error } = await query(from, from + PAGE_ROWS - 1)
      if (error) throw wrap(error, action)
      out.push(...(data as T[]))
      if ((data as T[]).length < PAGE_ROWS) return out
    }
  }

  async getProfile(): Promise<Profile> {
    const { data, error } = await this.sb.from('profiles').select('*').eq('id', this.userId).maybeSingle()
    if (error) throw wrap(error, 'load your profile')
    if (data) return data as Profile
    // The signup trigger normally creates the row; create it if missing.
    const { data: created, error: insErr } = await this.sb
      .from('profiles')
      .insert({ id: this.userId })
      .select('*')
      .single()
    if (insErr) throw wrap(insErr, 'create your profile')
    return created as Profile
  }

  async updateProfile(update: Parameters<Repository['updateProfile']>[0]) {
    const err = validateProfile(update)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('profiles').update(update).eq('id', this.userId).select('*').single()
    if (error) throw wrap(error, 'save your profile')
    return data as Profile
  }

  async listTasks(filter?: { from?: string; to?: string }) {
    const rows = await this.everyRow<StudyTask>('load tasks', (from, to) => {
      let q = this.sb.from('study_tasks').select('*')
      if (filter?.from) q = q.gte('scheduled_date', filter.from)
      if (filter?.to) q = q.lte('scheduled_date', filter.to)
      return q.order('scheduled_date', { ascending: true, nullsFirst: false }).order('id').range(from, to)
    })
    return rows.sort(compareTasks)
  }

  async createTask(task: Parameters<Repository['createTask']>[0]) {
    const err = validateTask(task)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('study_tasks')
      .insert({ ...taskDefaults(task), user_id: this.userId })
      .select('*')
      .single()
    if (error) throw wrap(error, 'create the task')
    return data as StudyTask
  }

  async updateTask(id: string, update: Parameters<Repository['updateTask']>[1]) {
    const err = validateTask(update)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('study_tasks').update(update).eq('id', id).select('*').single()
    if (error) throw wrap(error, 'update the task')
    return data as StudyTask
  }

  async deleteTask(id: string) {
    const { error } = await this.sb.from('study_tasks').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the task')
  }

  async listSessions(filter?: { since?: string }) {
    return this.everyRow<StudySession>('load study sessions', (from, to) => {
      let q = this.sb.from('study_sessions').select('*')
      if (filter?.since) q = q.gte('started_at', filter.since)
      return q.order('started_at', { ascending: false }).order('id').range(from, to)
    })
  }

  async createSession(session: Parameters<Repository['createSession']>[0]) {
    const err = validateSession(session)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('study_sessions')
      .insert({ ...sessionDefaults(session), user_id: this.userId })
      .select('*')
      .single()
    if (error) throw wrap(error, 'save the session')
    return data as StudySession
  }

  async updateSession(id: string, update: Parameters<Repository['updateSession']>[1]) {
    const { data, error } = await this.sb.from('study_sessions').update(update).eq('id', id).select('*').single()
    if (error) throw wrap(error, 'update the session')
    return data as StudySession
  }

  async deleteSession(id: string) {
    const { error } = await this.sb.from('study_sessions').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the session')
  }

  async listTopics() {
    const rows = await this.everyRow<TopicRow>('load topics', (from, to) => this.sb.from('topics').select(TOPIC_SELECT).order('id').range(from, to))
    return rows.map(toTopic).sort(compareTopics)
  }

  private async getTopic(id: string): Promise<Topic> {
    const { data, error } = await this.sb.from('topics').select(TOPIC_SELECT).eq('id', id).single()
    if (error) throw wrap(error, 'load the topic')
    return toTopic(data as TopicRow)
  }

  async createTopic(topic: Parameters<Repository['createTopic']>[0]) {
    const err = validateTopic(topic)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('topics')
      .insert({ ...topicDefaults(topic), user_id: this.userId })
      .select('id')
      .single()
    if (error && topic.outline_code && /outline_code|study_status/.test(error.message)) throw new RepositoryError(CONTENT_MAP_MIGRATION)
    if (error && topic.outline_code && error.code === '23505') throw new RepositoryError('This AAMC topic is already linked to one of your topics. Refresh the page.')
    if (error) throw wrap(error, 'create the topic')
    const id = (data as { id: string }).id
    await this.setCategories(id, topic.category_codes ?? [])
    return this.getTopic(id)
  }

  async updateTopic(id: string, update: Parameters<Repository['updateTopic']>[1]) {
    const err = validateTopic(update)
    if (err) throw new RepositoryError(err)
    const { category_codes, ...fields } = update
    if (fields.name !== undefined) fields.name = fields.name.trim()
    if (Object.keys(fields).length > 0) {
      const { error } = await this.sb.from('topics').update(fields).eq('id', id)
      if (error && 'learned_at' in fields && /learned_at/.test(error.message)) {
        throw new RepositoryError('Checking off topics needs a database update: run supabase-topic-learned.sql in the Supabase SQL editor.')
      }
      if (error && /outline_code|study_status|review_due|review_step|covered_items|attachments/.test(error.message)) throw new RepositoryError(CONTENT_MAP_MIGRATION)
      if (error && error.code === '23505') throw new RepositoryError('Another of your topics is already linked to this AAMC topic.')
      if (error) throw wrap(error, 'update the topic')
    }
    if (category_codes) await this.setCategories(id, category_codes)
    return this.getTopic(id)
  }

  /** Replaces a topic's categories: adds missing ones, removes extra ones. */
  private async setCategories(topicId: string, codes: string[]) {
    const wanted = [...new Set(codes)]
    const { data, error } = await this.sb.from('topic_categories').select('category_code').eq('topic_id', topicId)
    if (error) throw wrap(error, 'load topic categories')
    const current = (data as { category_code: string }[]).map((r) => r.category_code)
    const toAdd = wanted.filter((c) => !current.includes(c))
    const toRemove = current.filter((c) => !wanted.includes(c))
    if (toAdd.length) {
      const { error: e } = await this.sb
        .from('topic_categories')
        .insert(toAdd.map((category_code) => ({ topic_id: topicId, category_code, user_id: this.userId })))
      if (e) throw wrap(e, 'save topic categories')
    }
    if (toRemove.length) {
      const { error: e } = await this.sb.from('topic_categories').delete().eq('topic_id', topicId).in('category_code', toRemove)
      if (e) throw wrap(e, 'save topic categories')
    }
  }

  async deleteTopic(id: string) {
    const { error } = await this.sb.from('topics').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the topic')
  }

  async listNotes(filter?: { topicId?: string }) {
    let q = this.sb.from('notes').select('*')
    if (filter?.topicId) q = q.eq('topic_id', filter.topicId)
    const { data, error } = await q.order('updated_at', { ascending: false }).limit(2000)
    if (error) throw wrap(error, 'load notes')
    return data as Note[]
  }

  async createNote(note: Parameters<Repository['createNote']>[0]) {
    const full = { title: (note.title ?? '').trim(), body: note.body ?? '', topic_id: note.topic_id ?? null }
    const err = validateNote(full)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('notes').insert({ ...full, user_id: this.userId }).select('*').single()
    if (error) throw wrap(error, 'save the note')
    return data as Note
  }

  async updateNote(id: string, update: Parameters<Repository['updateNote']>[1]) {
    const err = validateNote(update)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('notes').update(update).eq('id', id).select('*').single()
    if (error) throw wrap(error, 'save the note')
    return data as Note
  }

  async deleteNote(id: string) {
    const { error } = await this.sb.from('notes').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the note')
  }

  async listAttempts(since?: string) {
    return this.everyRow<QuestionAttempt>('load question attempts', (from, to) => {
      let q = this.sb.from('question_attempts').select('*')
      if (since) q = q.gte('attempted_at', since)
      return q.order('attempted_at', { ascending: false }).order('id').range(from, to)
    })
  }

  async createAttempt(attempt: Parameters<Repository['createAttempt']>[0]) {
    const err = validateAttempt(attempt)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('question_attempts').insert({ ...attemptDefaults(attempt), user_id: this.userId }).select('*').single()
    if (error) throw wrap(error, 'save the attempt')
    return data as QuestionAttempt
  }

  async updateAttempt(id: string, update: Parameters<Repository['updateAttempt']>[1]) {
    const { data, error } = await this.sb.from('question_attempts').update(update).eq('id', id).select('*').single()
    if (error) throw wrap(error, 'update the attempt')
    return data as QuestionAttempt
  }

  async deleteAttempt(id: string) {
    const { error } = await this.sb.from('question_attempts').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the attempt')
  }

  async listMistakes() {
    return this.everyRow<Mistake>('load mistakes', (from, to) => this.sb.from('mistakes').select('*').order('created_at', { ascending: false }).order('id').range(from, to))
  }

  async createMistake(mistake: Parameters<Repository['createMistake']>[0]) {
    const err = validateMistake(mistake)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('mistakes').insert({ ...mistakeDefaults(mistake), user_id: this.userId }).select('*').single()
    if (error) throw wrap(error, 'save the mistake')
    return data as Mistake
  }

  async updateMistake(id: string, update: Parameters<Repository['updateMistake']>[1]) {
    const err = validateMistake(update)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('mistakes').update(update).eq('id', id).select('*').single()
    if (error && /mastery_step|mastery_log/.test(error.message)) throw new RepositoryError('Mistake to mastery needs a database update: run supabase-mistake-mastery.sql in the Supabase SQL editor.')
    if (error) throw wrap(error, 'update the mistake')
    return data as Mistake
  }

  async deleteMistake(id: string) {
    const { error } = await this.sb.from('mistakes').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the mistake')
  }

  async listResources(filter?: { topicId?: string }) {
    return this.everyRow<Resource>('load resources', (from, to) => {
      let q = this.sb.from('resources').select('*')
      if (filter?.topicId) q = q.eq('topic_id', filter.topicId)
      return q.order('favorite', { ascending: false }).order('created_at', { ascending: false }).order('id').range(from, to)
    })
  }

  async createResource(resource: Parameters<Repository['createResource']>[0]) {
    const err = validateNewResource(resource)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('resources').insert({ ...resourceDefaults(resource), user_id: this.userId }).select('*').single()
    if (error) throw wrap(error, 'save the resource')
    return data as Resource
  }

  async updateResource(id: string, update: Parameters<Repository['updateResource']>[1]) {
    const err = validateResource(update)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('resources').update(trimResourceUpdate(update)).eq('id', id).select('*').single()
    if (error) throw wrap(error, 'update the resource')
    return data as Resource
  }

  async importResources(items: Parameters<Repository['importResources']>[0]) {
    for (const r of items) {
      const err = validateNewResource(r)
      if (err) throw new RepositoryError(`${r.title}: ${err}`)
    }
    const existing = await this.everyRow<Resource>('check existing resources', (from, to) => this.sb.from('resources').select('*').not('external_id', 'is', null).order('id').range(from, to))
    const byKey = new Map(existing.map((r) => [`${r.source}:${r.external_id}`, r]))
    const fresh: typeof items = []
    const patches: { id: string; patch: Partial<Resource> }[] = []
    for (const r of items) {
      const key = r.external_id ? `${r.source ?? 'manual'}:${r.external_id}` : null
      const found = key ? byKey.get(key) : undefined
      if (found) {
        const patch = driveBackfill(found, r)
        if (patch) patches.push({ id: found.id, patch })
        continue
      }
      if (key) byKey.set(key, { ...(r as Resource) })
      fresh.push(r)
    }
    for (let i = 0; i < fresh.length; i += 500) {
      const rows = fresh.slice(i, i + 500).map((r) => ({ ...resourceDefaults(r), user_id: this.userId }))
      const { error } = await this.sb.from('resources').insert(rows)
      if (error) throw wrap(error, `import resources (${i} of ${fresh.length} were saved)`)
    }
    for (const { id, patch } of patches) {
      const { error } = await this.sb.from('resources').update(patch).eq('id', id)
      if (error) throw wrap(error, 'update file details')
    }
    return { added: fresh.length, skipped: items.length - fresh.length, updated: patches.length }
  }

  async uploadResource(file: File, meta: Parameters<Repository['uploadResource']>[1]) {
    if (file.size > MAX_UPLOAD_BYTES) throw new RepositoryError(`${file.name} is larger than 50 MB, the most the free plan allows. Keep it in Google Drive and import it from there.`)
    const resource: NewResource = {
      title: (meta.title ?? file.name).trim().slice(0, 200) || 'Untitled file',
      kind: meta.kind,
      subject: meta.subject ?? null,
      topic_id: meta.topic_id ?? null,
      description: meta.description ?? null,
      folder_path: meta.folder_path ?? null,
      source: 'upload',
      storage_path: uploadPath(this.userId, newId(), file.name),
      mime_type: (file.type || 'application/octet-stream').slice(0, 200),
      size_bytes: file.size,
      checksum: meta.checksum ?? null,
    }
    const err = validateNewResource(resource)
    if (err) throw new RepositoryError(err)
    const path = resource.storage_path!
    const { error: upError } = await this.sb.storage.from(BUCKET).upload(path, file, { contentType: resource.mime_type ?? undefined, upsert: false })
    if (upError) {
      const hint = /bucket not found/i.test(upError.message) ? ' The storage bucket is missing: run the newest SQL file in Supabase.' : ''
      throw new RepositoryError(`Could not upload ${file.name}: ${upError.message}.${hint}`, { cause: upError })
    }
    const { data, error } = await this.sb.from('resources').insert({ ...resourceDefaults(resource), user_id: this.userId }).select('*').single()
    if (error) {
      await this.sb.storage.from(BUCKET).remove([path])
      throw wrap(error, 'save the uploaded file')
    }
    return data as Resource
  }

  async openResourceUrl(resource: Resource) {
    if (!resource.storage_path) {
      if (!resource.url) throw new RepositoryError('This resource has no link.')
      return resource.url
    }
    const { data, error } = await this.sb.storage.from(BUCKET).createSignedUrl(resource.storage_path, 60 * 60)
    if (error || !data) throw new RepositoryError(`Could not open ${resource.title}: ${error?.message ?? 'no link returned'}.`, { cause: error })
    return data.signedUrl
  }

  async downloadUpload(resource: Resource) {
    if (!resource.storage_path) throw new RepositoryError('This resource is not an uploaded file.')
    const { data, error } = await this.sb.storage.from(BUCKET).download(resource.storage_path)
    if (error || !data) throw new RepositoryError(`Could not download ${resource.title}: ${error?.message ?? 'no data'}.`, { cause: error })
    return data.arrayBuffer()
  }

  async savePages(resourceId: string, pages: string[]) {
    const { error: delError } = await this.sb.from('resource_pages').delete().eq('resource_id', resourceId)
    if (delError) throw wrap(delError, 'replace the saved text')
    const rows = pages.map((text, i) => ({ resource_id: resourceId, page: i + 1, user_id: this.userId, text: text.slice(0, 30000) })).filter((r) => r.text.trim())
    for (let i = 0; i < rows.length; i += 100) {
      const { error } = await this.sb.from('resource_pages').insert(rows.slice(i, i + 100))
      if (error) throw wrap(error, 'save the text')
    }
  }

  async listPages(resourceId: string) {
    const out: string[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('resource_pages').select('page, text').eq('resource_id', resourceId).order('page').range(from, from + 999)
      if (error) throw wrap(error, 'load the saved text')
      for (const row of data as { page: number; text: string }[]) out[row.page - 1] = row.text
      if (data.length < 1000) break
    }
    return Array.from(out, (t) => t ?? '')
  }

  async saveSections(resourceId: string, sections: Parameters<Repository['saveSections']>[1]) {
    const { error: delError } = await this.sb.from('resource_sections').delete().eq('resource_id', resourceId)
    if (delError) throw wrap(delError, 'replace the sections')
    const rows = cleanSections(sections, ALL_CATEGORY_CODES).map((s) => ({ ...s, resource_id: resourceId, user_id: this.userId }))
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await this.sb.from('resource_sections').insert(rows.slice(i, i + 200))
      if (error) throw wrap(error, 'save the sections')
    }
  }

  async listSections(filter?: Parameters<Repository['listSections']>[0]) {
    // Supabase returns at most 1,000 rows per request, so read in pages.
    const out: ResourceSection[] = []
    for (let from = 0; ; from += 1000) {
      let q = this.sb.from('resource_sections').select('*')
      if (filter?.resourceId) q = q.eq('resource_id', filter.resourceId)
      if (filter?.codes?.length) q = q.overlaps('category_codes', filter.codes)
      const { data, error } = await q.order('resource_id').order('start_page').order('id').range(from, from + 999)
      if (error) throw wrap(error, 'load sections')
      out.push(...(data as ResourceSection[]))
      if (data.length < 1000) break
    }
    return out
  }

  async tagSections(sections: Parameters<Repository['tagSections']>[0]) {
    return (await this.invokeAi({ action: 'tag_sections', sections })) as TagResult
  }

  /** Calls the `ai` Edge Function, turning its error answers into plain messages and limit errors. */
  private async invokeAi(body: Record<string, unknown>): Promise<unknown> {
    const { data, error } = await this.sb.functions.invoke('ai', { body: { ...aiChoiceFor(typeof body.action === 'string' ? body.action : undefined), ...body } })
    if (error) {
      let message = error.message
      let payload: { error?: string; code?: string; retry_after_s?: number } | undefined
      try {
        payload = await (error as { context?: Response }).context?.json()
        if (payload?.error) message = payload.error
      } catch {
        /* keep the generic message */
      }
      const retry = typeof payload?.retry_after_s === 'number' ? payload.retry_after_s : null
      if (payload?.code === 'daily_limit') throw new AiLimitError(message, 'day')
      if (payload?.code === 'busy') throw new AiLimitError(message, 'busy', retry)
      if (payload?.code === 'rate_limit') throw new AiLimitError(message, 'minute', retry)
      if (/not found|404|Failed to send/i.test(message)) message = 'The AI function is not deployed yet (Supabase → Edge Functions → "ai"). ' + message
      throw new RepositoryError(message, { cause: error })
    }
    return data
  }

  async listAiUsage(filter?: Parameters<Repository['listAiUsage']>[0]) {
    let q = this.sb.from('ai_usage').select('*')
    if (filter?.since) q = q.gte('created_at', filter.since)
    const { data, error } = await q.order('created_at', { ascending: false }).limit(5000)
    if (error) throw wrap(error, 'load AI usage')
    return data as AiUsage[]
  }

  async deleteResource(id: string) {
    const { data: row, error: findError } = await this.sb.from('resources').select('storage_path').eq('id', id).maybeSingle()
    if (findError) throw wrap(findError, 'delete the resource')
    if (row?.storage_path) {
      const { error: rmError } = await this.sb.storage.from(BUCKET).remove([row.storage_path])
      if (rmError) throw new RepositoryError(`Could not delete the stored file: ${rmError.message}.`, { cause: rmError })
    }
    const { error } = await this.sb.from('resources').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the resource')
  }

  async getPageRange(resourceId: string, start: number, end: number) {
    const { data, error } = await this.sb.from('resource_pages').select('page, text').eq('resource_id', resourceId).gte('page', start).lte('page', end).order('page')
    if (error) throw wrap(error, 'load the saved text')
    return data as { page: number; text: string }[]
  }

  async listPracticeSets() {
    const { data, error } = await this.sb.from('practice_sets').select('*').order('created_at', { ascending: false })
    if (error) throw wrap(error, 'load practice sets')
    return (data as PracticeSet[]).map((x) => ({ ...x, origin: x.origin ?? 'ai' }))
  }

  async listPracticeQuestions(setId: string) {
    const { data, error } = await this.sb.from('practice_questions').select('*').eq('set_id', setId).order('position')
    if (error) throw wrap(error, 'load the questions')
    return data as PracticeQuestion[]
  }

  async createPracticeSet(set: Parameters<Repository['createPracticeSet']>[0], questions: Parameters<Repository['createPracticeSet']>[1]) {
    const err = validatePracticeSet(set, questions)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('practice_sets')
      .insert({ title: set.title.trim(), category_codes: set.category_codes ?? [], model: set.model ?? null, user_id: this.userId, ...(set.origin === 'files' ? { origin: 'files' } : {}) })
      .select()
      .single()
    if (error) throw wrap(error, 'save the practice set')
    const row = data as PracticeSet
    const { error: qError } = await this.sb.from('practice_questions').insert(questions.map((q, i) => ({ ...q, set_id: row.id, position: i + 1, user_id: this.userId })))
    if (qError) {
      await this.sb.from('practice_sets').delete().eq('id', row.id)
      throw wrap(qError, 'save the questions')
    }
    return row
  }

  async updatePracticeSet(id: string, update: Parameters<Repository['updatePracticeSet']>[1]) {
    const { data, error } = await this.sb.from('practice_sets').update(update).eq('id', id).select().single()
    if (error) throw wrap(error, 'update the practice set')
    return data as PracticeSet
  }

  async deletePracticeSet(id: string) {
    const { error } = await this.sb.from('practice_sets').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the practice set')
  }

  async listAnsweredPracticeQuestions() {
    const out: PracticeQuestion[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('practice_questions').select('*').not('selected', 'is', null).order('answered_at', { ascending: false }).order('id').range(from, from + 999)
      if (error) throw wrap(error, 'load your answered questions')
      out.push(...(data as PracticeQuestion[]))
      if (data.length < 1000) break
    }
    return out
  }

  async listAnswerMarks() {
    const out: Pick<PracticeQuestion, 'is_correct' | 'answered_at'>[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('practice_questions').select('id, is_correct, answered_at').not('selected', 'is', null).order('id').range(from, from + 999)
      if (error) throw wrap(error, 'load your answers')
      out.push(...(data as { is_correct: boolean | null; answered_at: string | null }[]).map((r) => ({ is_correct: r.is_correct, answered_at: r.answered_at })))
      if (data.length < 1000) break
    }
    return out
  }

  async answerPracticeQuestion(id: string, answer: Parameters<Repository['answerPracticeQuestion']>[1]) {
    const { data, error } = await this.sb.from('practice_questions').update(answer).eq('id', id).select().single()
    if (error) throw wrap(error, 'save your answer')
    return data as PracticeQuestion
  }

  async socratic(request: Parameters<Repository['socratic']>[0]) {
    return (await this.invokeAi({ action: 'socratic', ...request })) as { model: string; turn: SocraticTurn }
  }

  async student(request: Parameters<Repository['student']>[0]) {
    const r = (await this.invokeAi({ action: 'student', ...request })) as { model: string; turn?: StudentTurn }
    if (!r.turn) throw new RepositoryError('The AI function is out of date: redeploy `ai` (Settings shows this) to use Teach Me, Professor Salem.')
    return r as { model: string; turn: StudentTurn }
  }

  async findAbstracts(request: Parameters<Repository['findAbstracts']>[0]) {
    const r = (await this.invokeAi({ action: 'find_abstracts', ...request })) as { papers?: PaperAbstract[] }
    return r.papers ?? []
  }

  async mutateQuestion(request: MutateRequest) {
    return (await this.invokeAi({ action: 'mutate_question', ...request })) as MutateResult
  }

  async pipelineQuestions(request: PipelineRequest) {
    const r = (await this.invokeAi({ action: 'pipeline_questions', ...request })) as Partial<PipelineResult>
    if (!Array.isArray(r.questions) || !r.dropped) throw new RepositoryError('The AI function is out of date: redeploy `ai` (Settings shows this) to use the Question Pipeline.')
    return r as PipelineResult
  }

  async generateExperiment(request: Parameters<Repository['generateExperiment']>[0]) {
    return (await this.invokeAi({ action: 'experiment_passage', ...request })) as ExperimentResult
  }

  async makeCarsDrill(request: Parameters<Repository['makeCarsDrill']>[0]) {
    return (await this.invokeAi({ action: 'cars_drill', ...request })) as CarsDrillResult
  }

  async generateCars(request: Parameters<Repository['generateCars']>[0]) {
    return (await this.invokeAi({ action: 'generate_cars', ...request })) as GenerateResult
  }

  async reviewReasoning(request: Parameters<Repository['reviewReasoning']>[0]) {
    return (await this.invokeAi({ action: 'reasoning_review', ...request })) as Awaited<ReturnType<Repository['reviewReasoning']>>
  }

  async cardHelp(request: Parameters<Repository['cardHelp']>[0]) {
    return (await this.invokeAi({ action: 'card_help', ...request })) as { model: string; text: string }
  }

  async makeVideoNotes(video: Video, transcript?: string) {
    const out = (await this.invokeAi({
      action: 'video_notes',
      youtube_id: video.youtube_id,
      title: video.title,
      channel: video.channel ?? '',
      duration_s: video.duration_s,
      ...(transcript?.trim() ? { transcript: transcript.trim() } : {}),
    })) as { model: string; notes: VideoNotes; from: 'video' | 'transcript' }
    return this.updateVideo(video.id, { notes: out.notes, notes_model: out.model, notes_from: out.from, notes_at: new Date().toISOString() })
  }

  async extractMnemonics(request: Parameters<Repository['extractMnemonics']>[0]) {
    try {
      return (await this.invokeAi({ action: 'extract_mnemonics', ...request })) as Awaited<ReturnType<Repository['extractMnemonics']>>
    } catch (e) {
      if (e instanceof RepositoryError && /Unknown action/.test(e.message)) throw new RepositoryError('Reading mnemonics needs the newest AI function: redeploy "ai" in Supabase (Settings shows the steps).', { cause: e })
      throw e
    }
  }

  async extractEquations(request: Parameters<Repository['extractEquations']>[0]) {
    try {
      return (await this.invokeAi({ action: 'extract_equations', ...request })) as Awaited<ReturnType<Repository['extractEquations']>>
    } catch (e) {
      if (e instanceof RepositoryError && /Unknown action/.test(e.message)) throw new RepositoryError('Reading equations needs the newest AI function: redeploy "ai" in Supabase (Settings shows the steps).', { cause: e })
      throw e
    }
  }

  async photoCards(request: Parameters<Repository['photoCards']>[0]) {
    return (await this.invokeAi({ action: 'photo_cards', ...request })) as PhotoCardResult
  }

  async generateCards(request: Parameters<Repository['generateCards']>[0]) {
    return (await this.invokeAi({ action: 'generate_cards', ...request })) as CardResult
  }

  async generateQuestions(request: Parameters<Repository['generateQuestions']>[0]) {
    return (await this.invokeAi({ action: 'generate_questions', ...request })) as GenerateResult
  }

  async saveBankQuestions(resourceId: string, questions: Parameters<Repository['saveBankQuestions']>[1]) {
    const err = validateBankQuestions(questions)
    if (err) throw new RepositoryError(err)
    const { error: delError } = await this.sb.from('bank_questions').delete().eq('resource_id', resourceId)
    if (delError) throw wrap(delError, 'replace the questions from this file')
    const rows = questions.map((q, i) => ({ ...q, resource_id: resourceId, position: i + 1, user_id: this.userId }))
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await this.sb.from('bank_questions').insert(rows.slice(i, i + 200))
      if (error) throw wrap(error, 'save the questions from this file')
    }
  }
  async listBankSummaries() {
    const out: BankQuestionSummary[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('bank_questions').select('id, resource_id, position, answer, category_codes, options').order('resource_id').order('position').range(from, from + 999)
      if (error) throw wrap(error, 'load your question bank')
      out.push(...(data as BankQuestionSummary[]))
      if (data.length < 1000) break
    }
    return out
  }
  async getBankQuestions(ids: string[]) {
    // 100 ids per request (URL length), several requests at a time: thousands
    // of questions one request after another took minutes.
    const chunks: string[][] = []
    for (let i = 0; i < ids.length; i += 100) chunks.push(ids.slice(i, i + 100))
    const results: BankQuestion[][] = new Array(chunks.length)
    let next = 0
    const worker = async () => {
      while (next < chunks.length) {
        const i = next++
        const { data, error } = await this.sb.from('bank_questions').select('*').in('id', chunks[i])
        if (error) throw wrap(error, 'load the questions')
        results[i] = data as BankQuestion[]
      }
    }
    await Promise.all(Array.from({ length: Math.min(6, chunks.length) }, worker))
    return results.flat()
  }
  async listUsedBankQuestionIds() {
    const out: string[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('practice_questions').select('bank_question_id').not('bank_question_id', 'is', null).not('answered_at', 'is', null).order('id').range(from, from + 999)
      if (error) throw wrap(error, 'load your answered questions')
      out.push(...(data as { bank_question_id: string }[]).map((r) => r.bank_question_id))
      if (data.length < 1000) break
    }
    return out
  }
  async extractQuestions(request: Parameters<Repository['extractQuestions']>[0]) {
    return (await this.invokeAi({ action: 'extract_questions', ...request })) as ExtractResult
  }
  async listNotebooks() {
    const { data, error } = await this.sb.from('notebooks').select('*').limit(2000)
    if (error) throw wrap(error, 'load your notebooks')
    return (data as Notebook[]).sort(compareNotebooks)
  }

  async createNotebook(notebook: Parameters<Repository['createNotebook']>[0]) {
    const err = validateNotebook(notebook)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('notebooks').insert({ ...notebookDefaults(notebook), user_id: this.userId }).select().single()
    if (error) throw wrap(error, 'create the notebook')
    return data as Notebook
  }

  async updateNotebook(id: string, update: Parameters<Repository['updateNotebook']>[1]) {
    const err = validateNotebook(update)
    if (err) throw new RepositoryError(err)
    const fields = { ...update }
    if (fields.title !== undefined) fields.title = fields.title.trim()
    if (fields.description !== undefined) fields.description = fields.description?.trim() || null
    const { data, error } = await this.sb.from('notebooks').update(fields).eq('id', id).select().single()
    if (error) throw wrap(error, 'update the notebook')
    return data as Notebook
  }

  async deleteNotebook(id: string) {
    // Remove the pictures of its handwritten notes first (the rows go with the notebook).
    const { data: notes } = await this.sb.from('canvas_notes').select('id').eq('notebook_id', id)
    for (const n of (notes ?? []) as { id: string }[]) await this.deleteCanvasNote(n.id)
    await this.removeFolder(`${this.userId}/audio/${id}`, "the notebook's recordings")
    const { error } = await this.sb.from('notebooks').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the notebook')
  }

  async listNotebookSources(notebookId?: string) {
    let q = this.sb.from('notebook_sources').select('*')
    if (notebookId) q = q.eq('notebook_id', notebookId)
    const { data, error } = await q.order('created_at').limit(5000)
    if (error) throw wrap(error, 'load notebook sources')
    return data as NotebookSource[]
  }

  async addNotebookSource(source: Parameters<Repository['addNotebookSource']>[0]) {
    const err = validateNotebookSource(source)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('notebook_sources')
      .upsert({ notebook_id: source.notebook_id, resource_id: source.resource_id, start_page: source.start_page ?? null, end_page: source.end_page ?? null, user_id: this.userId }, { onConflict: 'notebook_id,resource_id' })
      .select()
      .single()
    if (error) throw wrap(error, 'add the source')
    return data as NotebookSource
  }

  async removeNotebookSource(id: string) {
    const { error } = await this.sb.from('notebook_sources').delete().eq('id', id)
    if (error) throw wrap(error, 'remove the source')
  }

  async listNotebookItems(notebookId: string) {
    const { data, error } = await this.sb.from('notebook_items').select('*').eq('notebook_id', notebookId).order('created_at').limit(2000)
    if (error) throw wrap(error, 'load the notebook')
    return data as NotebookItem[]
  }

  async createNotebookItem(item: Parameters<Repository['createNotebookItem']>[0]) {
    const err = validateNotebookItem(item)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb
      .from('notebook_items')
      .insert({ notebook_id: item.notebook_id, kind: item.kind, body: item.body, title: item.title ?? null, citations: item.citations ?? [], data: item.data ?? null, model: item.model ?? null, pinned: item.pinned ?? false, user_id: this.userId })
      .select()
      .single()
    if (error) throw wrap(error, 'save to the notebook')
    return data as NotebookItem
  }

  async updateNotebookItem(id: string, update: Parameters<Repository['updateNotebookItem']>[1]) {
    const { data, error } = await this.sb.from('notebook_items').update(update).eq('id', id).select().single()
    if (error) throw wrap(error, 'update the notebook entry')
    return data as NotebookItem
  }

  async deleteNotebookItem(id: string) {
    const { data: item } = await this.sb.from('notebook_items').select('data').eq('id', id).maybeSingle()
    const ref = (item as { data?: { audio?: { ref?: string } } } | null)?.data?.audio?.ref
    if (ref?.startsWith('storage:')) {
      const { error: rmError } = await this.sb.storage.from(BUCKET).remove([ref.slice(8)])
      if (rmError) throw new RepositoryError(`Could not delete the recording: ${rmError.message}.`, { cause: rmError })
    }
    const { error } = await this.sb.from('notebook_items').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the notebook entry')
  }

  async searchPages(ranges: Parameters<Repository['searchPages']>[0], query: string, limit = 24) {
    if (ranges.length === 0 || !query.trim()) return []
    const { data, error } = await this.sb.rpc('search_pages', { p_ranges: ranges.map((r) => ({ r: r.resource_id, s: r.start, e: r.end })), p_query: query, p_limit: limit })
    if (error) {
      if (error.code === 'PGRST202') throw new RepositoryError('Notebook search is not set up yet: run the newest migration (notebooks) in the Supabase SQL editor.', { cause: error })
      throw wrap(error, 'search your sources')
    }
    return data as PageHit[]
  }

  /** Note summaries; before migration 001300 there is no topic_id column, so fall back to the old columns. */
  private async canvasSummaries(notebookId?: string): Promise<CanvasNoteSummary[]> {
    const run = (cols: string) => {
      const q = this.sb.from('canvas_notes').select(cols)
      return (notebookId ? q.eq('notebook_id', notebookId) : q).order('updated_at', { ascending: false })
    }
    let { data, error } = await run(CANVAS_SUMMARY)
    if (error && error.code === '42703') ({ data, error } = await run(CANVAS_SUMMARY.replace(' topic_id,', '')))
    if (error) throw wrap(error, 'load your handwritten notes')
    return (data as unknown as CanvasNoteSummary[]).map((n) => ({ ...n, topic_id: n.topic_id ?? null }))
  }

  async listCanvasNotes(notebookId: string) {
    return this.canvasSummaries(notebookId)
  }

  async listAllCanvasNotes() {
    return this.canvasSummaries()
  }

  async getCanvasNote(id: string) {
    const { data, error } = await this.sb.from('canvas_notes').select('*').eq('id', id).single()
    if (error) throw wrap(error, 'open the note')
    return data as CanvasNote
  }

  async createCanvasNote(note: Parameters<Repository['createCanvasNote']>[0]) {
    const err = validateCanvasNote(note)
    if (err) throw new RepositoryError(err)
    const row = { notebook_id: note.notebook_id ?? null, ...(note.topic_id ? { topic_id: note.topic_id } : {}), title: note.title.trim(), layout: note.layout, paper: note.paper, user_id: this.userId, ...(note.content ? { content: note.content } : {}) }
    const { data, error } = await this.sb.from('canvas_notes').insert(row).select('*').single()
    if (error) throw wrap(error, 'create the note')
    return data as CanvasNote
  }

  async updateCanvasNote(id: string, update: Parameters<Repository['updateCanvasNote']>[1]) {
    const err = validateCanvasNote(update)
    if (err) throw new RepositoryError(err)
    const fields = { ...update, ...(update.title !== undefined ? { title: update.title.trim() } : {}) }
    const { error } = await this.sb.from('canvas_notes').update(fields).eq('id', id)
    if (error) throw wrap(error, 'save the note')
  }

  async deleteCanvasNote(id: string) {
    const folder = `${this.userId}/canvas/${id}`
    const { data: files } = await this.sb.storage.from(BUCKET).list(folder, { limit: 1000 })
    if (files?.length) {
      const { error: rmError } = await this.sb.storage.from(BUCKET).remove(files.map((f) => `${folder}/${f.name}`))
      if (rmError) throw new RepositoryError(`Could not delete the note's pictures: ${rmError.message}.`, { cause: rmError })
    }
    const { error } = await this.sb.from('canvas_notes').delete().eq('id', id)
    if (error) throw wrap(error, 'delete the note')
  }

  async listNoteResources() {
    const { data, error } = await this.sb.from('note_resources').select('*').order('created_at')
    if (error && /PGRST205|42P01/.test(`${error.code}`)) throw new RepositoryError('Note links are not set up yet: run the newest migration (note links) in the Supabase SQL editor.', { cause: error })
    if (error) throw wrap(error, 'load your note links')
    return data as NoteResource[]
  }

  async addNoteResource(link: Parameters<Repository['addNoteResource']>[0]) {
    const err = validateNoteResource(link)
    if (err) throw new RepositoryError(err)
    const col = link.canvas_note_id ? 'canvas_note_id' : 'note_id'
    const noteId = (link.canvas_note_id ?? link.note_id) as string
    const { data: found, error: findError } = await this.sb.from('note_resources').select('*').eq(col, noteId).eq('resource_id', link.resource_id).maybeSingle()
    if (findError) throw wrap(findError, 'link the note')
    if (found) {
      const { data, error } = await this.sb.from('note_resources').update({ page: link.page ?? null }).eq('id', (found as NoteResource).id).select('*').single()
      if (error) throw wrap(error, 'link the note')
      return data as NoteResource
    }
    const row = { [col]: noteId, resource_id: link.resource_id, page: link.page ?? null, user_id: this.userId }
    const { data, error } = await this.sb.from('note_resources').insert(row).select('*').single()
    if (error) throw wrap(error, 'link the note')
    return data as NoteResource
  }

  async removeNoteResource(id: string) {
    const { error } = await this.sb.from('note_resources').delete().eq('id', id)
    if (error) throw wrap(error, 'remove the link')
  }

  async uploadCanvasImage(noteId: string, image: Blob) {
    if (image.size > 20 * 1024 * 1024) throw new RepositoryError('That picture is larger than 20 MB.')
    const ext = image.type === 'image/png' ? 'png' : image.type === 'image/webp' ? 'webp' : image.type === 'image/gif' ? 'gif' : 'jpg'
    const path = `${this.userId}/canvas/${noteId}/${newId()}.${ext}`
    const { error } = await this.sb.storage.from(BUCKET).upload(path, image, { contentType: image.type || 'image/jpeg', upsert: false })
    if (error) throw new RepositoryError(`Could not upload the picture: ${error.message}.`, { cause: error })
    return `storage:${path}`
  }

  async canvasImageUrls(refs: string[]) {
    const out = new Map<string, string>()
    const paths = [...new Set(refs.filter((r) => r.startsWith('storage:')).map((r) => r.slice(8)))]
    for (const r of refs) if (!r.startsWith('storage:')) out.set(r, r)
    for (let i = 0; i < paths.length; i += 100) {
      const { data, error } = await this.sb.storage.from(BUCKET).createSignedUrls(paths.slice(i, i + 100), 60 * 60)
      if (error) throw new RepositoryError(`Could not load the note's pictures: ${error.message}.`, { cause: error })
      for (const d of data ?? []) if (d.signedUrl && d.path) out.set(`storage:${d.path}`, d.signedUrl)
    }
    return out
  }

  private async removeFolder(folder: string, what: string) {
    const { data: files } = await this.sb.storage.from(BUCKET).list(folder, { limit: 1000 })
    if (files?.length) {
      const { error } = await this.sb.storage.from(BUCKET).remove(files.map((f) => `${folder}/${f.name}`))
      if (error) throw new RepositoryError(`Could not delete ${what}: ${error.message}.`, { cause: error })
    }
  }

  async speakLines(lines: Parameters<Repository['speakLines']>[0]) {
    return (await this.invokeAi({ action: 'speak', lines })) as SpokenAudio
  }

  async saveLessonAudio(notebookId: string, itemId: string, wav: Blob) {
    const path = `${this.userId}/audio/${notebookId}/${itemId}.wav`
    const { error } = await this.sb.storage.from(BUCKET).upload(path, wav, { contentType: 'audio/wav', upsert: true })
    if (error) throw new RepositoryError(`Could not save the recording: ${error.message}.`, { cause: error })
    return `storage:${path}`
  }

  async setupCheck(probe: Record<string, string[]>): Promise<SetupSnapshot> {
    const { data, error } = await this.sb.rpc('setup_check')
    if (!error && data && typeof data === 'object') {
      const d = data as { tables?: SetupSnapshot['tables']; columns?: string[]; constraints?: SetupSnapshot['constraints']; functions?: string[]; buckets?: string[]; markers?: Record<string, boolean>; notify_grants?: boolean }
      return { source: 'setup_check', tables: d.tables ?? [], columns: d.columns ?? [], constraints: d.constraints ?? [], functions: d.functions ?? [], buckets: d.buckets ?? [], markers: d.markers ?? {}, notifyGrants: d.notify_grants ?? false }
    }
    // Only a missing setup_check() falls back to asking each table directly.
    if (error && !/PGRST202|42883/.test(`${error.code}`)) throw wrap(error, 'run the setup health check')
    const tables: SetupSnapshot['tables'] = []
    const columns: string[] = []
    const missingTable = (e: PostgrestError) => /PGRST205|42P01/.test(`${e.code}`)
    const missingColumn = (e: PostgrestError) => /PGRST204|42703/.test(`${e.code}`)
    const denied = (e: PostgrestError) => e.code === '42501'
    await Promise.all(Object.entries(probe).map(async ([table, cols]) => {
      const ask = (sel: string) => this.sb.from(table).select(sel).limit(0)
      const { error: e } = await ask(cols.length ? cols.join(',') : '*')
      if (!e) {
        tables.push({ name: table, granted: true })
        columns.push(...cols.map((col) => `${table}.${col}`))
        return
      }
      if (missingTable(e)) return
      if (denied(e)) return void tables.push({ name: table, granted: false })
      if (!missingColumn(e)) throw wrap(e, `check the table "${table}"`)
      tables.push({ name: table, granted: true })
      for (const col of cols) {
        const { error: ce } = await ask(col)
        if (!ce) columns.push(`${table}.${col}`)
        else if (!missingColumn(ce)) throw wrap(ce, `check "${table}.${col}"`)
      }
    }))
    return { source: 'probe', tables, columns, constraints: null, functions: null, buckets: null, markers: null, notifyGrants: null }
  }

  async notifyStatus() {
    const { data, error } = await this.sb.functions.invoke('notify', { body: { action: 'ping' } })
    if (error) {
      let message = error.message
      try {
        const payload = await (error as { context?: Response }).context?.json()
        if (payload?.error) message = payload.error
      } catch {
        /* keep the generic message */
      }
      throw new RepositoryError(notifyErrorMessage(message, (error as { context?: Response }).context?.status))
    }
    return { version: typeof data?.version === 'string' ? data.version : null }
  }

  async aiStatus() {
    const r = (await this.invokeAi({ action: 'ping' })) as { version?: string; model?: string; providers?: AiStatus['providers']; models?: AiStatus['models'] }
    // An older `ai` function only knows Gemini.
    return { version: r.version ?? null, providers: r.providers ?? { gemini: true, openai: false }, models: r.models ?? { gemini: r.model ?? null, openai: null } }
  }

  async teach(request: Parameters<Repository['teach']>[0]) {
    return (await this.invokeAi({ action: 'teach', ...request })) as TeachResult
  }

  private flashcardError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`) || /flashcard/.test(error.message ?? '') && error.code === 'PGRST204') {
      return new RepositoryError('Flashcards are not set up yet: run the newest migration (flashcards) in the Supabase SQL editor.', { cause: error })
    }
    return wrap(error, action)
  }

  async listFlashcards() {
    const out: Flashcard[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('flashcards').select('*').order('created_at').order('id').range(from, from + 999)
      if (error) throw this.flashcardError(error, 'load your flashcards')
      out.push(...(data as Flashcard[]))
      if (data.length < 1000) break
    }
    return out
  }

  async createFlashcards(cards: Parameters<Repository['createFlashcards']>[0]) {
    for (const c of cards) {
      const err = validateFlashcard(c)
      if (err) throw new RepositoryError(err)
    }
    const out: Flashcard[] = []
    for (let i = 0; i < cards.length; i += 500) {
      const rows = cards.slice(i, i + 500).map((c) => ({ ...flashcardDefaults(c), user_id: this.userId }))
      const { data, error } = await this.sb.from('flashcards').insert(rows).select()
      if (error) throw this.flashcardError(error, 'save the cards')
      out.push(...(data as Flashcard[]))
    }
    return out
  }

  async updateFlashcard(id: string, update: Parameters<Repository['updateFlashcard']>[1]) {
    const err = validateFlashcard(update)
    if (err) throw new RepositoryError(err)
    const fields = { ...update }
    if (fields.front !== undefined) fields.front = fields.front.trim()
    if (fields.back !== undefined) fields.back = fields.back.trim()
    if (fields.deck !== undefined) fields.deck = fields.deck.trim()
    const { data, error } = await this.sb.from('flashcards').update(fields).eq('id', id).select().single()
    if (error) throw this.flashcardError(error, 'update the card')
    return data as Flashcard
  }

  async deleteFlashcards(ids: string[]) {
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await this.sb.from('flashcards').delete().in('id', ids.slice(i, i + 200))
      if (error) throw this.flashcardError(error, 'delete the cards')
    }
  }

  async reviewFlashcard(id: string, schedule: FlashcardSchedule, log: Parameters<Repository['reviewFlashcard']>[2]) {
    const { data: review, error: logError } = await this.sb.from('flashcard_reviews').insert({ ...log, card_id: id, user_id: this.userId }).select().single()
    if (logError) throw this.flashcardError(logError, 'save the review')
    const { data, error } = await this.sb.from('flashcards').update(schedule).eq('id', id).select().single()
    if (error) throw this.flashcardError(error, 'save the review')
    return { card: data as Flashcard, review: review as FlashcardReview }
  }

  async undoFlashcardReview(id: string, reviewId: string, before: FlashcardSchedule) {
    const { data, error } = await this.sb.from('flashcards').update(before).eq('id', id).select().single()
    if (error) throw this.flashcardError(error, 'undo the review')
    const { error: delError } = await this.sb.from('flashcard_reviews').delete().eq('id', reviewId)
    if (delError) throw this.flashcardError(delError, 'undo the review')
    return data as Flashcard
  }

  async listFlashcardReviews(since?: string) {
    const out: FlashcardReview[] = []
    for (let from = 0; ; from += 1000) {
      let q = this.sb.from('flashcard_reviews').select('*')
      if (since) q = q.gte('review', since)
      const { data, error } = await q.order('review', { ascending: false }).order('id').range(from, from + 999)
      if (error) throw this.flashcardError(error, 'load your reviews')
      out.push(...(data as FlashcardReview[]))
      if (data.length < 1000) break
    }
    return out
  }

  private deckError(error: PostgrestError, action: string) {
    if (/PGRST205|PGRST202|42P01|42883/.test(`${error.code}`)) return new RepositoryError('Deck options are not set up yet: run the newest migration (flashcard decks) in the Supabase SQL editor.', { cause: error })
    return this.flashcardError(error, action)
  }

  async listFlashcardDecks() {
    const { data, error } = await this.sb.from('flashcard_decks').select('*').order('name')
    if (error) throw this.deckError(error, 'load your deck options')
    return data as FlashcardDeck[]
  }

  async saveFlashcardDeck(name: string, options: FlashcardDeckOptions) {
    const err = validateDeck(name, options)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('flashcard_decks').upsert({ name: name.trim(), user_id: this.userId, ...options }, { onConflict: 'user_id,name' }).select().single()
    if (error) throw this.deckError(error, 'save the deck')
    return data as FlashcardDeck
  }

  async renameFlashcardDeck(from: string, to: string) {
    const err = validateDeck(to)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.rpc('rename_flashcard_deck', { old_name: from, new_name: to.trim() })
    if (error) throw this.deckError(error, 'rename the deck')
    return data as number
  }

  async deleteFlashcardDeck(name: string) {
    const ids = (await this.listFlashcards()).filter((c) => inDeck(c.deck, name)).map((c) => c.id)
    await this.deleteFlashcards(ids)
    const names = (await this.listFlashcardDecks()).filter((d) => inDeck(d.name, name)).map((d) => d.name)
    for (let i = 0; i < names.length; i += 100) {
      const { error } = await this.sb.from('flashcard_decks').delete().in('name', names.slice(i, i + 100))
      if (error) throw this.deckError(error, 'delete the deck')
    }
    return ids.length
  }

  async importFlashcardReviews(reviews: Parameters<Repository['importFlashcardReviews']>[0]) {
    let n = 0
    for (let i = 0; i < reviews.length; i += 1000) {
      const rows = reviews.slice(i, i + 1000).map((r) => ({ ...r, user_id: this.userId }))
      const { error } = await this.sb.from('flashcard_reviews').insert(rows)
      if (error) throw this.flashcardError(error, 'save the review history')
      n += rows.length
    }
    return n
  }

  async uploadFlashcardMedia(name: string, data: Blob) {
    if (data.size > 50 * 1024 * 1024) throw new RepositoryError(`"${name}" is larger than 50 MB.`)
    const path = `${this.userId}/flashcards/${flashcardMediaKey(name)}`
    const { error } = await this.sb.storage.from(BUCKET).upload(path, data, { contentType: mediaType(name), upsert: true })
    if (error) throw new RepositoryError(`Could not upload "${name}": ${error.message}.`, { cause: error })
    return `storage:${path}`
  }

  async postponeFlashcards(ids: string[], days: number) {
    let n = 0
    for (let i = 0; i < ids.length; i += 500) {
      const { data, error } = await this.sb.rpc('postpone_flashcards', { card_ids: ids.slice(i, i + 500), days })
      if (error) throw this.deckError(error, 'postpone the cards')
      n += data as number
    }
    return n
  }

  async setDeckSuspended(name: string, suspended: boolean) {
    const ids = (await this.listFlashcards()).filter((c) => inDeck(c.deck, name) && c.suspended !== suspended).map((c) => c.id)
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await this.sb.from('flashcards').update({ suspended }).in('id', ids.slice(i, i + 200))
      if (error) throw this.flashcardError(error, suspended ? 'suspend the deck' : 'unsuspend the deck')
    }
    return ids.length
  }

  private examError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Full-length exams are not set up yet: run the newest migration (exams) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listExams() {
    const { data, error } = await this.sb.from('exams').select('*').order('created_at', { ascending: false }).limit(500)
    if (error) throw this.examError(error, 'load your exams')
    return data as Exam[]
  }

  async createExam(exam: Parameters<Repository['createExam']>[0]) {
    const err = validateExam(exam)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('exams').insert({ title: exam.title.trim(), sections: exam.sections, set_ids: exam.set_ids, user_id: this.userId }).select().single()
    if (error) throw this.examError(error, 'save the exam')
    return data as Exam
  }

  async updateExam(id: string, update: Parameters<Repository['updateExam']>[1]) {
    const { data, error } = await this.sb.from('exams').update(update).eq('id', id).select().single()
    if (error) throw this.examError(error, 'update the exam')
    return data as Exam
  }

  private milestoneError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Goals and milestones are not set up yet: run the newest migration (milestones) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listMilestones() {
    const { data, error } = await this.sb.from('milestones').select('*').order('due_date').limit(1000)
    if (error) throw this.milestoneError(error, 'load your goals')
    return (data as Milestone[]).sort(compareMilestones)
  }

  async createMilestone(m: Parameters<Repository['createMilestone']>[0]) {
    const err = validateMilestone(m)
    if (err) throw new RepositoryError(err)
    const row = { title: m.title.trim(), kind: m.kind, due_date: m.due_date, target_score: m.kind === 'score' ? (m.target_score ?? null) : null, notes: m.notes?.trim() || null, user_id: this.userId }
    const { data, error } = await this.sb.from('milestones').insert(row).select().single()
    if (error) throw this.milestoneError(error, 'save the goal')
    return data as Milestone
  }

  async updateMilestone(id: string, update: Parameters<Repository['updateMilestone']>[1]) {
    const patch = { ...update, ...(update.title != null ? { title: update.title.trim() } : {}), ...(update.kind && update.kind !== 'score' ? { target_score: null } : {}) }
    const { data, error } = await this.sb.from('milestones').update(patch).eq('id', id).select().single()
    if (error) throw this.milestoneError(error, 'update the goal')
    return data as Milestone
  }

  async deleteMilestone(id: string) {
    const { error } = await this.sb.from('milestones').delete().eq('id', id)
    if (error) throw this.milestoneError(error, 'delete the goal')
  }

  private reflectionError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Daily check-ins are not set up yet: run the newest migration (reflections) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listReflections(sinceDay?: string) {
    let q = this.sb.from('reflections').select('*').order('day', { ascending: false }).limit(1000)
    if (sinceDay) q = q.gte('day', sinceDay)
    const { data, error } = await q
    if (error) throw this.reflectionError(error, 'load your check-ins')
    return data as Reflection[]
  }

  async saveReflection(r: Parameters<Repository['saveReflection']>[0]) {
    const clean = cleanReflection(r)
    const err = validateReflection(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('reflections').upsert({ ...clean, user_id: this.userId }, { onConflict: 'user_id,day' }).select().single()
    if (error) throw this.reflectionError(error, 'save your check-in')
    return data as Reflection
  }

  async deleteReflection(id: string) {
    const { error } = await this.sb.from('reflections').delete().eq('id', id)
    if (error) throw this.reflectionError(error, 'delete the check-in')
  }

  private scoreError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('The score log is not set up yet: run the newest migration (score_logs) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listScoreLogs() {
    const { data, error } = await this.sb.from('score_logs').select('*').order('taken_on').order('created_at').limit(1000)
    if (error) throw this.scoreError(error, 'load your scores')
    return data as ScoreLog[]
  }

  async createScoreLog(r: Parameters<Repository['createScoreLog']>[0]) {
    const clean = cleanScoreLog(r)
    const err = validateScoreLog(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('score_logs').insert({ ...clean, user_id: this.userId }).select().single()
    if (error) throw this.scoreError(error, 'save the score')
    return data as ScoreLog
  }

  async updateScoreLog(id: string, r: Parameters<Repository['updateScoreLog']>[1]) {
    const clean = cleanScoreLog(r)
    const err = validateScoreLog(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('score_logs').update(clean).eq('id', id).select().single()
    if (error) throw this.scoreError(error, 'update the score')
    return data as ScoreLog
  }

  async deleteScoreLog(id: string) {
    const { error } = await this.sb.from('score_logs').delete().eq('id', id)
    if (error) throw this.scoreError(error, 'delete the score')
  }
  private debriefError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('The full-length debrief is not set up yet: run the newest migration (debrief_items) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listDebriefItems(scoreLogId?: string) {
    let q = this.sb.from('debrief_items').select('*')
    if (scoreLogId) q = q.eq('score_log_id', scoreLogId)
    const { data, error } = await q.order('created_at').limit(5000)
    if (error) throw this.debriefError(error, 'load your debrief')
    return data as DebriefItem[]
  }

  async createDebriefItem(r: Parameters<Repository['createDebriefItem']>[0]) {
    const clean = cleanDebriefItem(r)
    const err = validateDebriefItem(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('debrief_items').insert({ ...clean, user_id: this.userId }).select().single()
    if (error) throw this.debriefError(error, 'save the miss')
    return data as DebriefItem
  }

  async updateDebriefItem(id: string, r: Parameters<Repository['updateDebriefItem']>[1]) {
    const clean = cleanDebriefItem(r)
    const err = validateDebriefItem(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('debrief_items').update(clean).eq('id', id).select().single()
    if (error) throw this.debriefError(error, 'update the miss')
    return data as DebriefItem
  }

  async deleteDebriefItem(id: string) {
    const { error } = await this.sb.from('debrief_items').delete().eq('id', id)
    if (error) throw this.debriefError(error, 'delete the miss')
  }

  private markError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Highlights and notes in the reader are not set up yet: run the newest migration (book_marks) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listBookMarks(resourceId?: string) {
    const rows: BookMark[] = []
    for (let from = 0; ; from += 1000) {
      let q = this.sb.from('book_marks').select('*')
      if (resourceId) q = q.eq('resource_id', resourceId)
      const { data, error } = await q.order('page').order('created_at').order('id').range(from, from + 999)
      if (error) throw this.markError(error, 'load your highlights')
      rows.push(...(data as BookMark[]))
      if (data.length < 1000) break
    }
    return rows.sort(compareBookMarks)
  }

  async createBookMark(m: Parameters<Repository['createBookMark']>[0]) {
    const err = validateBookMark(m)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('book_marks').insert({ ...m, user_id: this.userId }).select().single()
    if (error) throw this.markError(error, 'save the highlight')
    return data as BookMark
  }

  async updateBookMark(id: string, m: Parameters<Repository['updateBookMark']>[1]) {
    const err = validateBookMark(m)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('book_marks').update(m).eq('id', id).select().single()
    if (error) throw this.markError(error, 'save your change')
    return data as BookMark
  }

  async deleteBookMark(id: string) {
    const { error } = await this.sb.from('book_marks').delete().eq('id', id)
    if (error) throw this.markError(error, 'delete the mark')
  }

  private videoError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('The video library is not set up yet: run the newest migration (videos) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  private mnemonicError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Mnemonics are not set up yet: run the newest migration (mnemonics) in the Supabase SQL editor.', { cause: error })
    if (error.code === '23505') return new RepositoryError('That mnemonic is already in your list.', { cause: error })
    return wrap(error, action)
  }

  async listMnemonics() {
    const { data, error } = await this.sb.from('mnemonics').select('*').order('created_at').order('id').limit(5000)
    if (error) throw this.mnemonicError(error, 'load your mnemonics')
    return data as Mnemonic[]
  }

  async createMnemonic(m: Parameters<Repository['createMnemonic']>[0]) {
    const clean = cleanMnemonic(m)
    const err = validateMnemonic(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('mnemonics').insert({ ...clean, user_id: this.userId }).select().single()
    if (error) throw this.mnemonicError(error, 'save the mnemonic')
    return data as Mnemonic
  }

  async updateMnemonic(id: string, u: Parameters<Repository['updateMnemonic']>[1]) {
    const clean = cleanMnemonic(u)
    const err = validateMnemonic(clean)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('mnemonics').update(clean).eq('id', id).select().single()
    if (error) throw this.mnemonicError(error, 'save the mnemonic')
    return data as Mnemonic
  }

  async deleteMnemonic(id: string) {
    const { error } = await this.sb.from('mnemonics').delete().eq('id', id)
    if (error) throw this.mnemonicError(error, 'delete the mnemonic')
  }

  private trainingError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Question training is not set up yet: run the newest migration (question training) in the Supabase SQL editor.', { cause: error })
    if (`${error.code}` === '23514' && /kind_check/.test(error.message)) return new RepositoryError('This kind of training is not set up in your database yet: run supabase-cars-training.sql in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listTraining(kind?: TrainingKind) {
    const rows: TrainingEntry[] = []
    for (let from = 0; ; from += 1000) {
      let q = this.sb.from('question_training').select('*')
      if (kind) q = q.eq('kind', kind)
      const { data, error } = await q.order('created_at', { ascending: false }).order('id').range(from, from + 999)
      if (error) throw this.trainingError(error, 'load your training log')
      rows.push(...(data as TrainingEntry[]))
      if (data.length < 1000 || rows.length >= 20000) break
    }
    return rows
  }

  async createTraining(e: NewTrainingEntry) {
    const err = validateTraining(e)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('question_training').insert({ kind: e.kind, data: e.data, attempt_id: e.attempt_id ?? null, question_ref: e.question_ref ?? null, user_id: this.userId }).select().single()
    if (error) throw this.trainingError(error, 'save this training step')
    return data as TrainingEntry
  }

  async deleteTraining(id: string) {
    const { error } = await this.sb.from('question_training').delete().eq('id', id)
    if (error) throw this.trainingError(error, 'delete the training step')
  }

  async listVideos() {
    const rows: Video[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await this.sb.from('videos').select('*').order('created_at').order('id').range(from, from + 999)
      if (error) throw this.videoError(error, 'load your videos')
      rows.push(...(data as Video[]))
      if (data.length < 1000) break
    }
    return rows.sort(compareVideos)
  }

  async listBuddyLinks() {
    const { data, error } = await this.sb.from('buddy_links').select('*').order('created_at', { ascending: false })
    if (error) throw this.buddyError(error, 'load your buddy links')
    return data as BuddyLink[]
  }

  async createBuddyLink(label: string | null) {
    const err = validateBuddyLabel(label)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('buddy_links').insert({ user_id: this.userId, label: label?.trim() || null }).select().single()
    if (error) throw this.buddyError(error, 'make the link')
    return data as BuddyLink
  }

  async revokeBuddyLink(id: string) {
    const { data, error } = await this.sb.from('buddy_links').update({ revoked_at: new Date().toISOString() }).eq('id', id).select().single()
    if (error) throw this.buddyError(error, 'turn the link off')
    return data as BuddyLink
  }

  async setBuddyMessages(id: string, on: boolean) {
    const { data, error } = await this.sb.from('buddy_links').update({ allow_messages: on }).eq('id', id).select().single()
    if (error) throw this.buddyError(error, 'change who can message you')
    return data as BuddyLink
  }

  async listBuddyMessages() {
    const { data, error } = await this.sb.from('buddy_messages').select('*').order('created_at', { ascending: false }).limit(100)
    if (error) throw this.buddyError(error, 'load your nudges')
    return data as BuddyMessage[]
  }

  async markBuddyMessagesRead(ids: string[]) {
    if (!ids.length) return
    const { error } = await this.sb.from('buddy_messages').update({ read_at: new Date().toISOString() }).in('id', ids)
    if (error) throw this.buddyError(error, 'mark the nudges read')
  }

  async deleteBuddyMessage(id: string) {
    const { error } = await this.sb.from('buddy_messages').delete().eq('id', id)
    if (error) throw this.buddyError(error, 'remove the nudge')
  }

  private buddyError(error: PostgrestError, action: string) {
    if (/buddy_messages|allow_messages/i.test(error.message)) return new RepositoryError(`Couldn't ${action}: run supabase-buddy-messages.sql in the Supabase SQL Editor first.`, { cause: error })
    if (/buddy_links|relation .* does not exist|schema cache/i.test(error.message)) return new RepositoryError(`Couldn't ${action}: run supabase-buddy-links.sql in the Supabase SQL Editor first.`, { cause: error })
    return wrap(error, action)
  }

  async saveVideos(input: Parameters<Repository['saveVideos']>[0]) {
    // A video can be in several playlists; Postgres refuses to upsert one row twice in a batch.
    const videos = uniqueVideos(input)
    for (const v of videos) {
      const err = validateVideo(v)
      if (err) throw new RepositoryError(`${v.title.slice(0, 60)}: ${err}`)
    }
    const out: Video[] = []
    for (let i = 0; i < videos.length; i += 200) {
      const chunk = videos.slice(i, i + 200)
      const { data: existing, error: e1 } = await this.sb.from('videos').select('*').in('youtube_id', chunk.map((v) => v.youtube_id))
      if (e1) throw this.videoError(e1, 'check your videos')
      const byId = new Map((existing as Video[]).map((v) => [v.youtube_id, v]))
      const rows = chunk.map((v) => ({ ...mergeVideo(byId.get(v.youtube_id), v), user_id: this.userId }))
      const { data, error } = await this.sb.from('videos').upsert(rows, { onConflict: 'user_id,youtube_id' }).select()
      if (error) throw this.videoError(error, 'save the videos')
      out.push(...(data as Video[]))
    }
    return out
  }

  async updateVideo(id: string, u: Parameters<Repository['updateVideo']>[1]) {
    const err = validateVideo(u)
    if (err) throw new RepositoryError(err)
    const { data, error } = await this.sb.from('videos').update(u).eq('id', id).select().single()
    if (error) throw this.videoError(error, 'save your change')
    return data as Video
  }

  async deleteVideos(ids: string[]) {
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await this.sb.from('videos').delete().in('id', ids.slice(i, i + 200))
      if (error) throw this.videoError(error, 'remove the videos')
    }
  }

  private pushError(error: PostgrestError, action: string) {
    if (/PGRST205|42P01/.test(`${error.code}`)) return new RepositoryError('Phone notifications are not set up yet: run the newest migration (push_subscriptions) in the Supabase SQL editor.', { cause: error })
    return wrap(error, action)
  }

  async listPushDevices() {
    const { data, error } = await this.sb.from('push_subscriptions').select('*').order('created_at')
    if (error) throw this.pushError(error, 'load your notification devices')
    return data as PushDevice[]
  }

  async savePushDevice(d: Parameters<Repository['savePushDevice']>[0]) {
    const { data, error } = await this.sb.from('push_subscriptions').upsert({ ...d, user_id: this.userId }, { onConflict: 'endpoint' }).select().single()
    if (error) throw this.pushError(error, 'turn on notifications')
    return data as PushDevice
  }

  async updatePushDevice(id: string, u: Parameters<Repository['updatePushDevice']>[1]) {
    const { data, error } = await this.sb.from('push_subscriptions').update(u).eq('id', id).select().single()
    if (error) throw this.pushError(error, 'save your reminder times')
    return data as PushDevice
  }

  async deletePushDevice(id: string) {
    const { error } = await this.sb.from('push_subscriptions').delete().eq('id', id)
    if (error) throw this.pushError(error, 'turn off notifications')
  }

  async testPush() {
    const { data, error } = await this.sb.functions.invoke('notify', { body: { action: 'test' } })
    if (error) {
      let message = error.message
      try {
        const payload = await (error as { context?: Response }).context?.json()
        if (payload?.error) message = payload.error
      } catch {
        /* keep the generic message */
      }
      throw new RepositoryError(notifyErrorMessage(message, (error as { context?: Response }).context?.status))
    }
    return data as Awaited<ReturnType<Repository['testPush']>>
  }


  async exportAll(options: { bookText?: boolean; onStep?: (label: string) => void } = {}) {
    const step = options.onStep ?? (() => {})
    step('Your profile')
    const profile = await this.getProfile()
    const out: Record<string, unknown> = { user_id: this.userId, profile }
    for (const t of BACKUP_TABLES) {
      if (t.key === 'resource_pages' && options.bookText === false) continue
      step(t.label)
      const rows = await this.allRows(t)
      // A table whose migration has not been run yet is left out.
      if (rows) out[t.key] = rows
    }
    // Topics carry their tags too, like listTopics (older backups and local mode expect it).
    const tags = new Map<string, string[]>()
    for (const r of (out.topic_categories as Row[] | undefined) ?? []) tags.set(r.topic_id as string, [...(tags.get(r.topic_id as string) ?? []), r.category_code as string])
    out.topics = ((out.topics as Row[] | undefined) ?? []).map((t) => ({ ...t, category_codes: tags.get(t.id as string) ?? [] }))
    return out as unknown as ExportData
  }

  /** Every row of a table this user can see, page by page (the API returns at most 1000 at a time). Null when the table does not exist yet. */
  private async allRows(t: BackupTable): Promise<Row[] | null> {
    const size = t.pageSize ?? 1000
    const rows: Row[] = []
    for (let from = 0; ; from += size) {
      let q = this.sb.from(t.table).select(t.select ?? '*')
      for (const c of t.pk) q = q.order(c)
      const { data, error } = await q.range(from, from + size - 1)
      if (error && /PGRST205|42P01/.test(`${error.code}`)) return null
      if (error) throw wrap(error, `export ${t.label.toLowerCase()}`)
      rows.push(...(data as unknown as Row[]))
      if (data.length < size) break
    }
    return rows
  }

  async restoreAll(backup: ExportData, onStep: (label: string) => void = () => {}): Promise<RestoreResult> {
    const owner = backupOwner(backup)
    const data = owner === this.userId ? backup : remapBackup(backup, newId, owner, this.userId)
    const result: RestoreResult = { added: 0, skipped: 0, problems: [] }
    if (data.profile) {
      onStep('Your profile')
      try {
        const current = await this.getProfile()
        const p = data.profile
        await this.updateProfile({
          display_name: p.display_name ?? null, exam_date: p.exam_date ?? null, target_score: p.target_score ?? null,
          timezone: p.timezone ?? current.timezone, weekly_hours_goal: p.weekly_hours_goal ?? null,
          ...(p.preferences ? { preferences: { ...(current.preferences ?? {}), ...p.preferences } } : {}),
        })
      } catch (e) {
        result.problems.push(e instanceof Error ? e.message : 'Could not restore your profile.')
      }
    }
    for (const t of BACKUP_TABLES) {
      if (t.restore === false) continue
      const source = t.key === 'topic_categories' ? topicCategoryRows(data) : backupRows(data, t)
      if (!source.length) continue
      onStep(t.label)
      let rows: Row[] = parentsFirst(source).map((r) => {
        const { category_codes: _tags, tsv: _tsv, ...rest } = r
        return { ...rest, user_id: this.userId }
      })
      const failures: string[] = []
      const write = async (chunk: Row[]): Promise<void> => {
        for (let tries = 0; tries < 30; tries++) {
          const { data: added, error } = await this.sb.from(t.table).upsert(chunk, { onConflict: t.pk.join(','), ignoreDuplicates: true }).select(t.pk.join(','))
          if (!error) {
            result.added += added.length
            result.skipped += chunk.length - added.length
            return
          }
          // A column this database does not have (an older or newer app version): drop it and try again.
          const missing = error.code === 'PGRST204' ? /'([^']+)' column/.exec(error.message)?.[1] : undefined
          if (missing) {
            rows = rows.map(({ [missing]: _gone, ...r }) => r)
            chunk = chunk.map(({ [missing]: _gone, ...r }) => r)
            continue
          }
          // One bad row (a duplicate name, a missing parent): split until it is found, keep the rest.
          if (/^(23505|23503|23514|22P02|23502)$/.test(`${error.code}`)) {
            if (chunk.length === 1) {
              result.skipped += 1
              if (failures.length < 3) failures.push(error.message)
              return
            }
            const half = Math.ceil(chunk.length / 2)
            await write(chunk.slice(0, half))
            await write(chunk.slice(half))
            return
          }
          throw error
        }
      }
      const size = t.pageSize ?? 500
      try {
        for (let i = 0; i < rows.length; i += size) await write(rows.slice(i, i + size))
        if (failures.length) result.problems.push(`${t.label}: some items could not be restored (${failures.join('; ')}).`)
      } catch (e) {
        const err = e as PostgrestError
        result.problems.push(/PGRST205|42P01/.test(`${err.code}`)
          ? `${t.label}: not set up in your database yet. Run its SQL file in Supabase, then restore again.`
          : wrap(err, `restore ${t.label.toLowerCase()}`).message)
      }
    }
    return result
  }

  /** Every file path under a folder of the bucket (Storage lists one level at a time). */
  private async allFiles(folder: string): Promise<string[]> {
    const out: string[] = []
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await this.sb.storage.from(BUCKET).list(folder, { limit: 1000, offset })
      if (error) throw new RepositoryError(`Could not list your files: ${error.message}.`, { cause: error })
      for (const f of data ?? []) {
        const path = `${folder}/${f.name}`
        // Folders have no id.
        if (f.id == null) out.push(...(await this.allFiles(path)))
        else out.push(path)
      }
      if (!data || data.length < 1000) break
    }
    return out
  }

  async resetData(parts: Parameters<Repository['resetData']>[0], onStep: (label: string) => void = () => {}) {
    const uid = this.userId
    const run = async (label: string, q: PromiseLike<{ error: PostgrestError | null }>) => {
      onStep(label)
      const { error } = await q
      if (error) throw wrap(error, label.replace(/…$/, '').toLowerCase())
    }
    if (parts.includes('tasks')) await run('Clearing planner tasks…', this.sb.from('study_tasks').delete().eq('user_id', uid))
    if (parts.includes('sessions')) await run('Clearing the study log…', this.sb.from('study_sessions').delete().eq('user_id', uid))
    if (parts.includes('answers')) {
      await run('Removing exams…', this.sb.from('exams').delete().eq('user_id', uid))
      await run('Clearing answers…', this.sb.from('practice_questions').update({ selected: null, confidence: null, is_correct: null, time_seconds: null, attempt_id: null, answered_at: null }).eq('user_id', uid).not('answered_at', 'is', null))
      await run('Reopening practice sets…', this.sb.from('practice_sets').update({ status: 'in_progress', completed_at: null }).eq('user_id', uid).eq('status', 'done'))
      clearAnswerDrafts()
    }
    if (parts.includes('attempts')) {
      await run('Clearing the Mistake Notebook…', this.sb.from('mistakes').delete().eq('user_id', uid))
      await run('Clearing logged questions…', this.sb.from('question_attempts').delete().eq('user_id', uid))
    }
    if (parts.includes('learned')) await run('Clearing learned check-offs…', this.sb.from('topics').update({ learned_at: null }).eq('user_id', uid).not('learned_at', 'is', null))
    if (parts.includes('goals')) await run('Removing goals…', this.sb.from('milestones').delete().eq('user_id', uid))
    if (parts.includes('reflections')) await run('Removing daily check-ins…', this.sb.from('reflections').delete().eq('user_id', uid))
    if (parts.includes('scores')) await run('Removing logged scores…', this.sb.from('score_logs').delete().eq('user_id', uid))
    onStep('Done')
  }

  async deleteAccount(onStep: (label: string) => void = () => {}) {
    onStep('Finding your uploaded files…')
    const files = await this.allFiles(this.userId)
    for (let i = 0; i < files.length; i += 100) {
      onStep(`Deleting files (${Math.min(i + 100, files.length)} of ${files.length})…`)
      const { error } = await this.sb.storage.from(BUCKET).remove(files.slice(i, i + 100))
      if (error) throw new RepositoryError(`Could not delete your files: ${error.message}. Nothing else was deleted; try again.`, { cause: error })
    }
    onStep('Deleting your account and data…')
    const { error } = await this.sb.rpc('delete_my_account')
    if (error) {
      if (/delete_my_account|PGRST202|42883/.test(`${error.code} ${error.message}`))
        throw new RepositoryError('Account deletion needs migration 001900 (supabase-delete-account.sql) in the Supabase SQL editor first. Your uploaded files were already deleted; your other data is still there.', { cause: error })
      throw wrap(error, 'delete your account')
    }
    await this.sb.auth.signOut().catch(() => {})
  }
}

function wrap(error: PostgrestError, action: string) {
  const hint =
    error.code === '42P01' || error.code === 'PGRST205'
      ? ' The database tables are missing: run the migrations in supabase/migrations (see INTEGRATIONS.md).'
      : error.code === '42501'
        ? ' The database is missing access grants: run the newest file in supabase/migrations (see INTEGRATIONS.md).'
        : ''
  return new RepositoryError(`Could not ${action}: ${error.message}.${hint}`, { cause: error })
}

const BUCKET = 'resources'
const CANVAS_SUMMARY = 'id, user_id, notebook_id, topic_id, title, layout, paper, created_at, updated_at'
const CONTENT_MAP_MIGRATION = 'The AAMC Content Map needs a database update: run supabase-aamc-content-map.sql in the Supabase SQL editor.'
const TOPIC_SELECT = '*, topic_categories(category_code)'
type TopicRow = Omit<Topic, 'category_codes'> & { topic_categories: { category_code: string }[] | null }

function toTopic(row: TopicRow): Topic {
  const { topic_categories, ...rest } = row
  return { ...rest, category_codes: (topic_categories ?? []).map((c) => c.category_code).sort() }
}

/** Plain-language reasons why the notify function could not be reached. */
export function notifyErrorMessage(message: string, status?: number): string {
  const url = `${env.supabaseUrl.replace(/\/$/, '')}/functions/v1/notify`
  if (status === 404 || /Requested function was not found|NOT_FOUND/i.test(message)) return 'The notify function is not deployed yet (Supabase → Edge Functions → Deploy a new function → name it exactly "notify").'
  if (status === 401 && /authorization|jwt/i.test(message)) return 'The notify function refused the request. In Supabase → Edge Functions → notify → Details, turn OFF "Verify JWT" and save.'
  if (/Failed to send a request|Failed to fetch|NetworkError|Load failed/i.test(message)) {
    return `Couldn't reach the notify function (it may have crashed while starting). Open ${url} in a browser: it should show "ok": true. If it shows an error, open Supabase → Edge Functions → notify → Logs, or paste the newest notify-edge-function.ts and deploy again.`
  }
  return message
}

/**
 * Reads a study buddy page (no sign-in needed): calls buddy_progress(), which
 * returns numbers only, or null for an unknown or turned-off link.
 */
export async function readBuddyProgress(sb: SupabaseClient, token: string): Promise<BuddyProgress | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null
  const { data, error } = await sb.rpc('buddy_progress', { p_token: token })
  if (error) throw new RepositoryError(/function .* does not exist|schema cache/i.test(error.message) ? 'This page is not set up yet.' : `Couldn't load this page: ${error.message}`, { cause: error })
  return (data as BuddyProgress | null) ?? null
}

export type BuddySendResult = 'sent' | 'off' | 'limit' | 'invalid'

/** A buddy sends a nudge through a link (no sign-in needed). */
export async function sendBuddyMessage(sb: SupabaseClient, token: string, from: string, body: string): Promise<BuddySendResult> {
  if (!/^[0-9a-f]{64}$/.test(token)) return 'off'
  const { data, error } = await sb.rpc('buddy_send', { p_token: token, p_from: from.trim() || null, p_body: body.trim() })
  if (error) throw new RepositoryError(/function .* does not exist|schema cache/i.test(error.message) ? 'Messages are not set up yet.' : `Couldn't send: ${error.message}`, { cause: error })
  return data as BuddySendResult
}
