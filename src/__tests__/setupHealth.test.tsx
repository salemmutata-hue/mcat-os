import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { SetupSnapshot } from '@/data/types'
import { SetupHealthCard } from '@/features/settings/SetupHealthCard'
import { AI_FUNCTION_VERSION, NOTIFY_FUNCTION_VERSION } from '@/lib/aiVersion'
import { evaluateSetup, probeColumns, SETUP_STEPS } from '@/lib/setupChecks'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const NOTIFY_PATH = '../../supabase/functions/notify/index.ts'

/** A database with every update applied, built from the checks themselves. */
function fullSnapshot(): SetupSnapshot {
  const s: SetupSnapshot = { source: 'setup_check', tables: [], columns: [], constraints: [], functions: [], buckets: [], markers: {}, notifyGrants: true }
  const kinds: Record<string, string[]> = {}
  for (const step of SETUP_STEPS) {
    for (const p of step.probes) {
      if (p.kind === 'table' && !s.tables.some((t) => t.name === p.table)) s.tables.push({ name: p.table, granted: true })
      if (p.kind === 'column') {
        if (!s.tables.some((t) => t.name === p.table)) s.tables.push({ name: p.table, granted: true })
        s.columns.push(`${p.table}.${p.column}`)
      }
      if (p.kind === 'constraint') (kinds[p.name] ??= []).push(p.includes)
      if (p.kind === 'function') s.functions!.push(p.name)
      if (p.kind === 'bucket') s.buckets!.push(p.id)
      if (p.kind === 'marker') s.markers![p.name] = true
    }
  }
  s.constraints = Object.entries(kinds).map(([name, list]) => ({ name, def: `CHECK ((kind = ANY (ARRAY[${list.map((k) => `'${k}'::text`).join(', ')}])))` }))
  return s
}

describe('setup checks', () => {
  it('has an entry for every migration file, in order', () => {
    const files = Object.keys(import.meta.glob('../../supabase/migrations/*.sql')).map((f) => f.split('/').pop()!).sort()
    expect(files.length).toBeGreaterThanOrEqual(40)
    expect(SETUP_STEPS.map((s) => s.migration)).toEqual(files.map((f) => f.slice(0, 14)))
  })

  it('expects the deployed notify version from the notify function', async () => {
    ;(globalThis as unknown as { Deno: unknown }).Deno = { env: { get: () => undefined } }
    const fn = (await import(/* @vite-ignore */ NOTIFY_PATH)) as { NOTIFY_VERSION: string }
    expect(fn.NOTIFY_VERSION).toBe(NOTIFY_FUNCTION_VERSION)
  })

  it('passes everything on a fully set-up database', () => {
    expect(evaluateSetup(fullSnapshot()).every((r) => r.state === 'ok')).toBe(true)
  })

  it('names the file and the reason for each missing update', () => {
    const s = fullSnapshot()
    s.constraints = s.constraints!.map((c) => (c.name === 'question_training_kind_check' ? { ...c, def: "CHECK ((kind = ANY (ARRAY['predict'::text, 'answer_change'::text])))" } : c))
    s.columns = s.columns.filter((c) => c !== 'mistakes.mastery_step')
    s.tables = s.tables.map((t) => (t.name === 'mnemonics' ? { ...t, granted: false } : t))
    const missing = evaluateSetup(s).filter((r) => r.state === 'missing')
    expect(missing.map((r) => r.step.file)).toEqual(['supabase-mnemonics.sql', 'supabase-mistake-mastery.sql', 'supabase-cars-training.sql'])
    expect(missing[0].problems[0]).toMatch(/isn't allowed/)
    expect(missing[1].problems).toEqual(['Column "mistakes.mastery_step" is missing.'])
    expect(missing[2].problems).toEqual(['Rule "question_training_kind_check" doesn\'t allow "reading" yet.'])
  })

  it('without setup_check, checks tables and columns and marks the rest unknown', () => {
    const s = fullSnapshot()
    const probe: SetupSnapshot = { ...s, source: 'probe', constraints: null, functions: null, buckets: null, markers: null, notifyGrants: null }
    const results = evaluateSetup(probe)
    expect(results.find((r) => r.step.file === 'supabase-setup-check.sql')?.state).toBe('missing')
    expect(results.find((r) => r.step.file === 'supabase-cars-training.sql')?.state).toBe('unknown')
    expect(results.find((r) => r.step.file === 'supabase-mnemonics.sql')?.state).toBe('ok')
    expect(probeColumns().topics).toEqual(expect.arrayContaining(['learned_at', 'outline_code']))
  })
})

class FakeRepo extends LocalRepository {
  snap: SetupSnapshot
  ai: string | null
  notify: Error | string
  constructor(snap: SetupSnapshot, ai: string | null, notify: Error | string) {
    super()
    this.snap = snap
    this.ai = ai
    this.notify = notify
  }
  override async setupCheck() {
    return this.snap
  }
  override async aiStatus() {
    return { version: this.ai, providers: { gemini: true, openai: false }, models: { gemini: null, openai: null } }
  }
  override async notifyStatus() {
    if (this.notify instanceof Error) throw this.notify
    return { version: this.notify }
  }
}

function show(repo: LocalRepository, local = false) {
  render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <SetupHealthCard local={local} />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}

describe('Setup health check card', () => {
  it('lists missing updates in order with the file to run, and function versions', async () => {
    const s = fullSnapshot()
    s.columns = s.columns.filter((c) => c !== 'topics.learned_at')
    s.tables = s.tables.filter((t) => t.name !== 'question_training')
    show(new FakeRepo(s, '2026-12-01a', new Error('The notify function is not deployed yet.')))
    expect(await screen.findByText(/2 of \d+ database updates are missing/)).toBeInTheDocument()
    const list = screen.getByRole('heading', { name: 'Run these, in this order' }).parentElement!
    expect(list.textContent).toMatch(/Mark a topic as learned.*supabase-topic-learned\.sql.*Question Training.*supabase-question-training\.sql/s)
    expect(await screen.findByText(new RegExp(`this app expects ${AI_FUNCTION_VERSION}`))).toBeInTheDocument()
    expect(screen.getByText('Needs redeploy')).toBeInTheDocument()
    expect(await screen.findByText('The notify function is not deployed yet.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Show all \d+ checks/ }))
    expect(screen.getByRole('list', { name: 'All database checks' }).children).toHaveLength(SETUP_STEPS.length)
  })

  it('says all is well on a fully set-up project', async () => {
    show(new FakeRepo(fullSnapshot(), AI_FUNCTION_VERSION, NOTIFY_FUNCTION_VERSION))
    expect(await screen.findByText(`All ${SETUP_STEPS.length} database updates are in`)).toBeInTheDocument()
    expect(await screen.findAllByText('Up to date')).toHaveLength(2)
    expect(screen.queryByText('Run these, in this order')).not.toBeInTheDocument()
  })

  it('has nothing to set up in local mode', () => {
    show(new LocalRepository(), true)
    expect(screen.getByText(/nothing to set up/)).toBeInTheDocument()
  })
})
