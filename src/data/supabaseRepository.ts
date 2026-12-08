import type { PostgrestError, SupabaseClient } from '@supabase/supabase-js'
import { compareTasks } from './localRepository'
import { RepositoryError, sessionDefaults, taskDefaults, type Repository } from './repository'
import type { Profile, StudySession, StudyTask } from './types'
import { validateProfile, validateSession, validateTask } from './validation'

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

  async exportAll() {
    const [profile, tasks, sessions] = await Promise.all([this.getProfile(), this.listTasks(), this.listSessions()])
    return { profile, tasks, sessions }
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
