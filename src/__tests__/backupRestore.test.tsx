import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { SupabaseRepository } from '@/data/supabaseRepository'
import { backupSummary, parentsFirst, remapBackup, type Row } from '@/data/backup'
import type { ExportData } from '@/data/repository'
import { DataCard } from '@/features/settings/DataCards'
import { isBackedUpKey, parseBackup, restoreLocalStorage, snapshotLocalStorage } from '@/lib/backup'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const PROFILE = { id: 'old-user', display_name: 'S', exam_date: '2027-04-10', target_score: 515, timezone: 'UTC', weekly_hours_goal: 20, created_at: '', updated_at: '' }

describe('backup helpers', () => {
  it('gives every row a new id and rewrites the references to it, anywhere in the row', () => {
    let n = 0
    const data = {
      user_id: 'old-user', profile: { ...PROFILE, preferences: { pinned: 't1' } },
      topics: [{ id: 't1', user_id: 'old-user', parent_id: null, category_codes: ['1A'] }, { id: 't2', user_id: 'old-user', parent_id: 't1', category_codes: [] }],
      tasks: [{ id: 'k1', user_id: 'old-user', topic_id: 't2', notes: 'not t1' }],
      practice_sets: [{ id: 'p1', user_id: 'old-user', question_ids: ['t1', 'zz'], storage_path: 'old-user/p1/x.pdf' }],
    } as unknown as ExportData
    const out = remapBackup(data, () => `new${++n}`, 'old-user', 'me') as unknown as Record<string, Row[]> & { profile: Row }
    const t1 = out.topics[0].id
    expect(t1).toBe('new1')
    expect(out.topics[1].parent_id).toBe(t1)
    expect(out.topics.every((t) => t.user_id === 'me')).toBe(true)
    expect(out.tasks[0].topic_id).toBe(out.topics[1].id)
    expect(out.tasks[0].notes).toBe('not t1')
    expect(out.practice_sets[0].question_ids).toEqual([t1, 'zz'])
    // Only exact matches change: a file path keeps pointing at the original file.
    expect(out.practice_sets[0].storage_path).toBe('old-user/p1/x.pdf')
    expect(out.profile.id).toBe('me')
    expect((out.profile.preferences as Row).pinned).toBe(t1)
  })

  it('orders rows so a parent comes before its children', () => {
    const rows = [{ id: 'c', parent_id: 'b' }, { id: 'b', parent_id: 'a' }, { id: 'a', parent_id: null }, { id: 'x', parent_id: 'x2' }]
    expect(parentsFirst(rows).map((r) => r.id)).toEqual(['a', 'b', 'c', 'x'])
  })

  it('keeps browser settings but not the local database, sandbox or reminder', () => {
    localStorage.setItem('mcat-os:theme', 'dark')
    localStorage.setItem('mcat-os:local-db:v1', '{}')
    localStorage.setItem('mcat-os:sandbox-db:v1:local', '{}')
    localStorage.setItem('mcat-os:last-export', 'x')
    localStorage.setItem('other-app', 'y')
    expect(snapshotLocalStorage()).toEqual({ 'mcat-os:theme': 'dark' })
    localStorage.clear()
    expect(restoreLocalStorage({ 'mcat-os:theme': 'light', 'mcat-os:local-db:v1': 'boom', evil: 'x', 'mcat-os:n': 3 })).toBe(1)
    expect(localStorage.getItem('mcat-os:theme')).toBe('light')
    expect(localStorage.getItem('mcat-os:local-db:v1')).toBeNull()
    expect(isBackedUpKey('mcat-os:music')).toBe(true)
  })

  it('refuses files that are not MCAT OS backups, in plain words', () => {
    expect(() => parseBackup('not json')).toThrow(/could not be read/)
    expect(() => parseBackup('{"app":"anki"}')).toThrow(/another app/)
    expect(() => parseBackup('{"app":"mcat-os","version":2}')).toThrow(/missing its profile/)
    expect(() => parseBackup(JSON.stringify({ app: 'mcat-os', version: 2, profile: PROFILE, tasks: 'x' }))).toThrow(/damaged/)
    expect(() => parseBackup(JSON.stringify({ app: 'mcat-os', version: 9, profile: PROFILE }))).toThrow(/newer version/)
    expect(parseBackup(JSON.stringify({ app: 'mcat-os', version: 1, profile: PROFILE, tasks: [] })).profile.id).toBe('old-user')
  })
})

describe('local mode restore', () => {
  it('round-trips a backup into a fresh browser and skips what is already there', async () => {
    const a = new LocalRepository()
    const topic = await a.createTopic({ name: 'Enzymes', category_codes: ['5E'] })
    await a.createTask({ title: 'Read enzymes', topic_id: topic.id })
    await a.updateProfile({ target_score: 520, preferences: { music: { on: true } } })
    const backup = await a.exportAll()
    localStorage.clear()

    const b = new LocalRepository()
    const first = await b.restoreAll(backup)
    expect(first).toEqual({ added: 2, skipped: 0, problems: [] })
    expect((await b.listTopics())[0].category_codes).toEqual(['5E'])
    expect((await b.listTasks())[0].topic_id).toBe(topic.id)
    expect((await b.getProfile()).target_score).toBe(520)
    expect(await b.restoreAll(backup)).toEqual({ added: 0, skipped: 2, problems: [] })
    expect(await b.listTasks()).toHaveLength(1)
  })

  it('restores a synced backup with tags in topic_categories', async () => {
    const backup = { user_id: 'u1', profile: { ...PROFILE, id: 'u1' }, topics: [{ id: 't1', user_id: 'u1', name: 'Lenses', kind: 'topic', parent_id: null, subject: null, summary: null, objectives: null, sort: 0, created_at: '', updated_at: '' }], topic_categories: [{ topic_id: 't1', category_code: '4D', user_id: 'u1' }], resource_pages: [{ resource_id: 'r', page: 1, user_id: 'u1', text: 'x' }] } as unknown as ExportData
    const r = await new LocalRepository().restoreAll(backup)
    expect(r.added).toBe(1)
    expect(r.problems[0]).toMatch(/only kept in the synced version/)
    const [t] = await new LocalRepository().listTopics()
    expect(t.category_codes).toEqual(['4D'])
    expect(t.user_id).toBe('local-user')
  })
})

/** A tiny stand-in for the Supabase client: enough for paging reads and restore writes. */
function fakeSupabase(tables: Record<string, Row[]>, opts: { missingColumn?: string; uniqueName?: string } = {}) {
  const calls: { table: string; rows: number }[] = []
  const from = (table: string) => {
    let range: [number, number] = [0, 1e9]
    let op: 'select' | 'upsert' | 'update' = 'select'
    let payload: Row[] = []
    let update: Row = {}
    const q = {
      select: () => q, order: () => q, eq: () => q,
      range: (a: number, b: number) => { range = [a, b]; return q },
      upsert: (rows: Row[]) => { op = 'upsert'; payload = rows; return q },
      update: (u: Row) => { op = 'update'; update = u; return q },
      maybeSingle: () => q, single: () => q,
      then: (resolve: (v: unknown) => void) => {
        const rows = (tables[table] ??= [])
        if (op === 'select') {
          if (table === 'profiles') return resolve({ data: rows[0] ?? null, error: null })
          return resolve({ data: rows.slice(range[0], range[1] + 1), error: null })
        }
        if (op === 'update') { Object.assign(rows[0], update); return resolve({ data: rows[0], error: null }) }
        calls.push({ table, rows: payload.length })
        if (opts.missingColumn && payload.some((r) => opts.missingColumn! in r)) {
          return resolve({ data: null, error: { code: 'PGRST204', message: `Could not find the '${opts.missingColumn}' column of '${table}' in the schema cache` } })
        }
        if (opts.uniqueName && payload.some((r) => r.name === opts.uniqueName)) {
          return resolve({ data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } })
        }
        const added = payload.filter((r) => !rows.some((x) => x.id === r.id))
        rows.push(...added)
        return resolve({ data: added, error: null })
      },
    }
    return q
  }
  return { client: { from } as unknown as SupabaseClient, calls }
}

describe('synced restore', () => {
  it('reads every page of a big table (the API gives at most 1000 rows at a time)', async () => {
    const reviews = Array.from({ length: 2500 }, (_, i) => ({ id: `r${i}`, user_id: 'me' }))
    const { client } = fakeSupabase({ profiles: [{ ...PROFILE, id: 'me' }], flashcard_reviews: reviews })
    const data = await new SupabaseRepository(client, 'me').exportAll()
    expect(data.flashcard_reviews).toHaveLength(2500)
    expect(data.user_id).toBe('me')
  })

  it('copies a backup from another account in with new ids, drops unknown columns and skips the one bad row', async () => {
    const tables: Record<string, Row[]> = { profiles: [{ ...PROFILE, id: 'me', preferences: { theme: 'x' } }] }
    const { client } = fakeSupabase(tables, { missingColumn: 'from_the_future', uniqueName: 'Dup' })
    const backup = {
      user_id: 'old-user', profile: { ...PROFILE, preferences: { music: 1 } },
      topics: [{ id: 'c', user_id: 'old-user', parent_id: 'p', category_codes: ['1A'], name: 'Child' }, { id: 'p', user_id: 'old-user', parent_id: null, category_codes: [], name: 'Parent' }],
      flashcard_decks: [{ id: 'd1', user_id: 'old-user', name: 'Bio', from_the_future: 1 }, { id: 'd2', user_id: 'old-user', name: 'Dup' }, { id: 'd3', user_id: 'old-user', name: 'Chem' }],
      ai_usage: [{ id: 'a', user_id: 'old-user' }],
    } as unknown as ExportData
    const steps: string[] = []
    const r = await new SupabaseRepository(client, 'me').restoreAll(backup, (s) => steps.push(s))
    expect(r.added).toBe(2 + 1 + 2)
    expect(r.skipped).toBe(1)
    expect(r.problems).toHaveLength(1)
    expect(r.problems[0]).toMatch(/Flashcard decks: some items/)
    const [parent, child] = tables.topics
    expect(parent.name).toBe('Parent')
    expect(child.parent_id).toBe(parent.id)
    expect(parent.id).not.toBe('p')
    expect(child).not.toHaveProperty('category_codes')
    expect(tables.topic_categories).toEqual([{ topic_id: child.id, category_code: '1A', user_id: 'me' }])
    expect(tables.flashcard_decks.every((d) => d.user_id === 'me' && !('from_the_future' in d))).toBe(true)
    expect(tables.ai_usage).toBeUndefined()
    expect(tables.profiles[0].target_score).toBe(515)
    expect(tables.profiles[0].preferences).toEqual({ theme: 'x', music: 1 })
    expect(steps).toContain('Topics')
  })

  it('restoring into the same account keeps ids and skips rows already there', async () => {
    const tables: Record<string, Row[]> = { profiles: [{ ...PROFILE, id: 'me' }], study_tasks: [{ id: 'k1', user_id: 'me' }] }
    const { client } = fakeSupabase(tables)
    const backup = { user_id: 'me', profile: { ...PROFILE, id: 'me' }, tasks: [{ id: 'k1', user_id: 'me' }, { id: 'k2', user_id: 'me' }] } as unknown as ExportData
    const r = await new SupabaseRepository(client, 'me').restoreAll(backup)
    expect(r).toEqual({ added: 1, skipped: 1, problems: [] })
    expect(tables.study_tasks.map((t) => t.id)).toEqual(['k1', 'k2'])
  })
})

describe('restore in Settings', () => {
  it('reads a backup file, shows what is inside, and restores it', async () => {
    const backup = { app: 'mcat-os', version: 2, exported_at: '2026-12-20T10:00:00Z', user_id: 'local-user', profile: { ...PROFILE, id: 'local-user' }, tasks: [{ id: 'k1', user_id: 'local-user', title: 'Restored task', subject: null, topic_id: null, status: 'todo', scheduled_date: null, created_at: '', updated_at: '' }], local_storage: { 'mcat-os:theme': 'dark' } }
    expect(backupSummary(backup as unknown as ExportData)).toEqual([{ label: 'Planner tasks', count: 1 }])
    const repo = new LocalRepository()
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><DataCard local /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    const file = new File([JSON.stringify(backup)], 'mcat-os-backup.json', { type: 'application/json' })
    fireEvent.change(screen.getByLabelText(/Choose backup file/), { target: { files: [file] } })
    expect(await screen.findByText('Planner tasks: 1')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Restore this backup/ }))
    expect(await screen.findByText(/Restored 1 items/)).toBeInTheDocument()
    expect((await repo.listTasks())[0].title).toBe('Restored task')
    await waitFor(() => expect(localStorage.getItem('mcat-os:theme')).toBe('dark'))
  })

  it('shows a plain error for a file that is not a backup', async () => {
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={new LocalRepository()}><MemoryRouter><DataCard local /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    fireEvent.change(screen.getByLabelText(/Choose backup file/), { target: { files: [new File(['{"app":"x"}'], 'x.json')] } })
    expect(await screen.findByRole('alert')).toHaveTextContent(/another app/)
  })
})
