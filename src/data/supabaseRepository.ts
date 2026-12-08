import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import { compareTasks } from './localRepository'
import { compareTopics, RepositoryError, sessionDefaults, taskDefaults, topicDefaults, type Repository } from './repository'
import type { Note, Profile, StudySession, StudyTask, Topic } from './types'
import { validateNote, validateProfile, validateSession, validateTask, validateTopic } from './validation'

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
    let q = this.sb.from('study_tasks').select('*')
    if (filter?.from) q = q.gte('scheduled_date', filter.from)
    if (filter?.to) q = q.lte('scheduled_date', filter.to)
    const { data, error } = await q.order('scheduled_date', { ascending: true, nullsFirst: false }).limit(1000)
    if (error) throw wrap(error, 'load tasks')
    return (data as StudyTask[]).sort(compareTasks)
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
    let q = this.sb.from('study_sessions').select('*')
    if (filter?.since) q = q.gte('started_at', filter.since)
    const { data, error } = await q.order('started_at', { ascending: false }).limit(2000)
    if (error) throw wrap(error, 'load study sessions')
    return data as StudySession[]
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
    const { data, error } = await this.sb.from('topics').select(TOPIC_SELECT).limit(5000)
    if (error) throw wrap(error, 'load topics')
    return (data as TopicRow[]).map(toTopic).sort(compareTopics)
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

  async exportAll() {
    const [profile, tasks, sessions, topics, notes] = await Promise.all([
      this.getProfile(),
      this.listTasks(),
      this.listSessions(),
      this.listTopics(),
      this.listNotes(),
    ])
    return { profile, tasks, sessions, topics, notes }
  }
}

function wrap(error: PostgrestError, action: string) {
  const hint =
    error.code === '42P01'
      ? ' The database tables are missing: run the migrations in supabase/migrations (see INTEGRATIONS.md).'
      : error.code === '42501'
        ? ' The database is missing access grants: run the newest file in supabase/migrations (see INTEGRATIONS.md).'
        : ''
  return new RepositoryError(`Could not ${action}: ${error.message}.${hint}`, { cause: error })
}

const TOPIC_SELECT = '*, topic_categories(category_code)'
type TopicRow = Omit<Topic, 'category_codes'> & { topic_categories: { category_code: string }[] | null }

function toTopic(row: TopicRow): Topic {
  const { topic_categories, ...rest } = row
  return { ...rest, category_codes: (topic_categories ?? []).map((c) => c.category_code).sort() }
}
