import { newId } from '@/lib/id'
import { RepositoryError, sessionDefaults, taskDefaults, type Repository } from './repository'
import type { Profile, StudySession, StudyTask } from './types'
import { validateProfile, validateSession, validateTask } from './validation'

/**
 * Browser-only storage used when Supabase is not configured. Data lives in
 * this browser's localStorage and is NOT synced or backed up. The UI shows a
 * banner whenever this backend is active.
 */
const KEY = 'mcat-os:local-db:v1'
export const LOCAL_USER_ID = 'local-user'

interface LocalDb {
  profile: Profile
  tasks: StudyTask[]
  sessions: StudySession[]
}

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
  }
}

export class LocalRepository implements Repository {
  readonly kind = 'local' as const
  private storage: Storage
  constructor(storage: Storage = window.localStorage) {
    this.storage = storage
  }

  private read(): LocalDb {
    const raw = this.storage.getItem(KEY)
    if (!raw) return emptyDb()
    try {
      const parsed = JSON.parse(raw) as LocalDb
      return { ...emptyDb(), ...parsed }
    } catch (cause) {
      throw new RepositoryError('Local data is unreadable. Export may be needed before resetting.', { cause })
    }
  }

  private write(db: LocalDb) {
    try {
      this.storage.setItem(KEY, JSON.stringify(db))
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

  async exportAll() {
    const db = this.read()
    return { profile: db.profile, tasks: db.tasks, sessions: db.sessions }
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
