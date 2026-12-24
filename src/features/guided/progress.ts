import { SOLO_FROM, type Skill } from './types'

/** Where you are with each kind of problem, kept in profiles.preferences.guided (no table). */
export interface SkillRecord {
  watched?: string
  filled?: string
  /** Your last solo problems, oldest first: 1 = right first time with no hint. */
  solo: string
  /** How many solo problems you finished, which decides the next one. */
  n: number
  /** Problem number → when it was last sent to your question log. */
  log: Record<string, string>
}
export interface GuidedRecord {
  v: 1
  skills: Record<string, SkillRecord>
}

export const EMPTY_GUIDED: GuidedRecord = { v: 1, skills: {} }
const NEW: SkillRecord = { solo: '', n: 0, log: {} }
const KEEP = 5
const FRESH_DAYS = 7

export const skillOf = (r: GuidedRecord, id: string): SkillRecord => r.skills[id] ?? NEW

const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const text = (x: unknown) => (typeof x === 'string' ? x : undefined)

/** Reads whatever is saved, dropping anything malformed. */
export function cleanGuided(raw: unknown): GuidedRecord {
  const skills: GuidedRecord['skills'] = {}
  for (const [id, v] of Object.entries(obj(obj(raw).skills))) {
    const s = obj(v)
    const watched = text(s.watched)
    const filled = text(s.filled)
    skills[id] = {
      ...(watched ? { watched } : {}),
      ...(filled ? { filled } : {}),
      solo: (text(s.solo) ?? '').replace(/[^01]/g, '').slice(-KEEP),
      n: typeof s.n === 'number' && s.n >= 0 ? Math.floor(s.n) : 0,
      log: Object.fromEntries(Object.entries(obj(s.log)).filter((e): e is [string, string] => typeof e[1] === 'string')),
    }
  }
  return { v: 1, skills }
}

const put = (r: GuidedRecord, id: string, change: Partial<SkillRecord>): GuidedRecord => ({ ...r, skills: { ...r.skills, [id]: { ...skillOf(r, id), ...change } } })

export const finishStage = (r: GuidedRecord, id: string, stage: 'watched' | 'filled', now = new Date()): GuidedRecord => put(r, id, { [stage]: skillOf(r, id)[stage] ?? now.toISOString() })

/** Which problem comes next on your own. They come round again after the last one. */
export const soloIndex = (skill: Skill, n: number) => SOLO_FROM + (n % (skill.problems.length - SOLO_FROM))

/** The first time you meet a problem, and again after a week: a quick repeat shows little. */
export function countsForLog(r: GuidedRecord, id: string, problem: number, now = new Date()): boolean {
  const at = skillOf(r, id).log[problem]
  return !at || now.getTime() - new Date(at).getTime() >= FRESH_DAYS * 86_400_000
}

export function finishSolo(r: GuidedRecord, id: string, problem: number, alone: boolean, now = new Date()): GuidedRecord {
  const s = skillOf(r, id)
  const log = countsForLog(r, id, problem, now) ? { ...s.log, [problem]: now.toISOString() } : s.log
  return put(r, id, { solo: (s.solo + (alone ? '1' : '0')).slice(-KEEP), n: s.n + 1, log })
}

/** You can do it: the last two on your own were right first time, without a hint. */
export const canDo = (s: SkillRecord) => s.solo.endsWith('11')

export type Stage = 'watch' | 'fill' | 'solo'
export const stageOf = (s: SkillRecord): Stage => (s.n > 0 || s.filled ? 'solo' : s.watched ? 'fill' : 'watch')
export const started = (s: SkillRecord) => !!s.watched || !!s.filled || s.n > 0

/** The next problem type to work on: one you began, or else the first new one. */
export function nextSkill(r: GuidedRecord, skills: Skill[]): Skill | undefined {
  const open = skills.filter((k) => !canDo(skillOf(r, k.id)))
  return open.find((k) => started(skillOf(r, k.id))) ?? open[0]
}
