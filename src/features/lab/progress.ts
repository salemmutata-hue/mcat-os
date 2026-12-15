/**
 * Your lab record, kept in profiles.preferences.lab (no table needed):
 * predictions and challenges right / tried per module, and your best streak.
 * Only real answers you give are counted.
 */
export type Mode = 'predict' | 'challenge'

export interface ModuleRecord {
  /** [right, tried] */
  predict: [number, number]
  challenge: [number, number]
  streak: number
  best: number
  /** ISO time of the last answer. */
  last: string | null
}

export interface LabRecord {
  v: 1
  mods: Record<string, ModuleRecord>
}

export const EMPTY_RECORD: LabRecord = { v: 1, mods: {} }
const EMPTY_MODULE: ModuleRecord = { predict: [0, 0], challenge: [0, 0], streak: 0, best: 0, last: null }

const pair = (v: unknown): [number, number] => {
  if (!Array.isArray(v) || v.length !== 2) return [0, 0]
  const [a, b] = v.map((x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0))
  return [Math.min(a, b), b]
}

/** Reads whatever is saved, dropping anything malformed. */
export function cleanRecord(raw: unknown): LabRecord {
  if (!raw || typeof raw !== 'object') return EMPTY_RECORD
  const mods = (raw as { mods?: unknown }).mods
  if (!mods || typeof mods !== 'object') return EMPTY_RECORD
  const out: Record<string, ModuleRecord> = {}
  for (const [id, m] of Object.entries(mods as Record<string, unknown>)) {
    if (!/^[a-z0-9-]{1,40}$/.test(id) || !m || typeof m !== 'object') continue
    const r = m as Record<string, unknown>
    const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0)
    out[id] = { predict: pair(r.predict), challenge: pair(r.challenge), streak: num(r.streak), best: num(r.best), last: typeof r.last === 'string' ? r.last : null }
  }
  return { v: 1, mods: out }
}

export const moduleRecord = (rec: LabRecord, id: string): ModuleRecord => rec.mods[id] ?? EMPTY_MODULE

/** Adds one answer. */
export function recordAnswer(rec: LabRecord, id: string, mode: Mode, right: boolean, now = new Date()): LabRecord {
  const m = moduleRecord(rec, id)
  const [r, t] = m[mode]
  const streak = right ? m.streak + 1 : 0
  const next: ModuleRecord = { ...m, [mode]: [r + (right ? 1 : 0), t + 1], streak, best: Math.max(m.best, streak), last: now.toISOString() }
  return { v: 1, mods: { ...rec.mods, [id]: next } }
}

/** Totals across modules. */
export function totals(rec: LabRecord): { right: number; tried: number; modules: number } {
  let right = 0
  let tried = 0
  let modules = 0
  for (const m of Object.values(rec.mods)) {
    const t = m.predict[1] + m.challenge[1]
    if (t) modules++
    right += m.predict[0] + m.challenge[0]
    tried += t
  }
  return { right, tried, modules }
}
