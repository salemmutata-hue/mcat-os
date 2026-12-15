import { SKILL_IDS, skillInfo, type Level, type SkillId } from './problems'

/** Per-skill progress, saved in profiles.preferences.mentalMath. */
export interface SkillStats {
  level: Level
  /** Fast right answers in a row at this level (3 moves you up). */
  streak: number
  /** Misses in a row (2 move you down). */
  misses: number
  seen: number
  right: number
  /** Total milliseconds spent on answered problems. */
  ms: number
  /** Last results, newest last (true = right), at most 20. */
  recent: boolean[]
}

export interface RaceRecord {
  score: number
  wrong: number
  at: string
}

export interface RaceResult extends RaceRecord {
  /** Single skill id, or "mixed". */
  key: string
  seconds: number
}

export interface MathProgress {
  skills: Partial<Record<SkillId, SkillStats>>
  /** Personal records by `${key}:${seconds}`. */
  records: Record<string, RaceRecord>
  /** Recent races, newest first, at most 30. */
  races: RaceResult[]
}

export const emptyProgress = (): MathProgress => ({ skills: {}, records: {}, races: [] })
export const emptySkill = (): SkillStats => ({ level: 1, streak: 0, misses: 0, seen: 0, right: 0, ms: 0, recent: [] })

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const isLevel = (v: unknown): v is Level => v === 1 || v === 2 || v === 3

/** Keeps only well-formed data from the saved preference. */
export function cleanProgress(raw: unknown): MathProgress {
  const out = emptyProgress()
  if (!raw || typeof raw !== 'object') return out
  const o = raw as Record<string, unknown>
  const skills = (o.skills ?? {}) as Record<string, unknown>
  for (const id of SKILL_IDS) {
    const s = skills[id] as Partial<SkillStats> | undefined
    if (!s || typeof s !== 'object' || !isLevel(s.level) || !isNum(s.seen) || !isNum(s.right) || s.right > s.seen) continue
    out.skills[id] = {
      level: s.level,
      streak: isNum(s.streak) ? s.streak : 0,
      misses: isNum(s.misses) ? s.misses : 0,
      seen: s.seen,
      right: s.right,
      ms: isNum(s.ms) ? s.ms : 0,
      recent: Array.isArray(s.recent) ? s.recent.filter((x): x is boolean => typeof x === 'boolean').slice(-20) : [],
    }
  }
  const records = (o.records ?? {}) as Record<string, unknown>
  for (const [k, v] of Object.entries(records)) {
    const rec = v as Partial<RaceRecord>
    if (/^[a-z]+:\d+$/.test(k) && rec && isNum(rec.score) && isNum(rec.wrong) && typeof rec.at === 'string') out.records[k] = { score: rec.score, wrong: rec.wrong, at: rec.at }
  }
  if (Array.isArray(o.races)) {
    for (const v of o.races.slice(0, 30)) {
      const r = v as Partial<RaceResult>
      if (r && typeof r.key === 'string' && isNum(r.seconds) && isNum(r.score) && isNum(r.wrong) && typeof r.at === 'string') out.races.push({ key: r.key, seconds: r.seconds, score: r.score, wrong: r.wrong, at: r.at })
    }
  }
  return out
}

/** Seconds that count as a quick answer at this level. */
export function targetSeconds(skill: SkillId, level: Level): number {
  return Math.round(skillInfo(skill).seconds * (1 + 0.5 * (level - 1)))
}

/**
 * Records one answer and adapts the level: three quick right answers in a
 * row move up a level, two misses in a row move down one.
 */
export function recordAnswer(p: MathProgress, skill: SkillId, ok: boolean, ms: number): { progress: MathProgress; change: 'up' | 'down' | null } {
  const s = { ...(p.skills[skill] ?? emptySkill()) }
  s.seen += 1
  s.ms += Math.max(0, Math.min(ms, 300_000))
  s.recent = [...s.recent, ok].slice(-20)
  let change: 'up' | 'down' | null = null
  if (ok) {
    s.right += 1
    s.misses = 0
    s.streak = ms <= targetSeconds(skill, s.level) * 1000 ? s.streak + 1 : s.streak
    if (s.streak >= 3 && s.level < 3) {
      s.level = (s.level + 1) as Level
      s.streak = 0
      change = 'up'
    }
  } else {
    s.streak = 0
    s.misses += 1
    if (s.misses >= 2 && s.level > 1) {
      s.level = (s.level - 1) as Level
      s.misses = 0
      change = 'down'
    }
  }
  return { progress: { ...p, skills: { ...p.skills, [skill]: s } }, change }
}

export const raceKey = (skills: SkillId[]) => (skills.length === 1 ? skills[0] : 'mixed')

/** Saves a finished race; `best` is true when it beat (or set) the personal record. */
export function recordRace(p: MathProgress, skills: SkillId[], seconds: number, score: number, wrong: number, at: string): { progress: MathProgress; best: boolean; previous: RaceRecord | null } {
  const key = raceKey(skills)
  const id = `${key}:${seconds}`
  const previous = p.records[id] ?? null
  const best = score > 0 && (!previous || score > previous.score || (score === previous.score && wrong < previous.wrong))
  return {
    progress: {
      ...p,
      records: best ? { ...p.records, [id]: { score, wrong, at } } : p.records,
      races: [{ key, seconds, score, wrong, at }, ...p.races].slice(0, 30),
    },
    best,
    previous,
  }
}

/** Accuracy (0–100) over the last results, or null with none. */
export function recentAccuracy(s: SkillStats | undefined): number | null {
  if (!s || !s.recent.length) return null
  return Math.round((100 * s.recent.filter(Boolean).length) / s.recent.length)
}

/** Average seconds per answer, or null with none. */
export function averageSeconds(s: SkillStats | undefined): number | null {
  return s && s.seen ? Math.round(s.ms / s.seen / 100) / 10 : null
}

/** Skills to suggest: weakest recent accuracy first, then least practised. */
export function weakest(p: MathProgress, n = 3): SkillId[] {
  const tried = SKILL_IDS.filter((id) => (p.skills[id]?.seen ?? 0) >= 5)
  return tried
    .map((id) => ({ id, acc: recentAccuracy(p.skills[id]) ?? 100 }))
    .filter((x) => x.acc < 80)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, n)
    .map((x) => x.id)
}
