import type { PracticeQuestion } from '@/data/types'
import { questionKey } from '@/features/review/review'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Daily Puzzle and Puzzle Rush, chess.com-style, built from questions you
 * have missed before. Practice only: puzzle answers are not saved as answers,
 * so scores, redos and analytics stay as they are. Results live in profile
 * preferences under PREF_KEY.
 */

export const PREF_KEY = 'puzzles'
export const MAX_TRIES = 3
export const RUSH_SECONDS = 180
export const RUSH_STRIKES = 3
const MAX_LOG = 200

export interface PuzzleResult { day: string; key: string; tries: number; solved: boolean }
export interface RushRun { day: string; score: number }
export interface PuzzleState { log: PuzzleResult[]; rush: RushRun[] }

export function readPuzzles(prefs: Record<string, unknown> | undefined): PuzzleState {
  const raw = prefs?.[PREF_KEY] as Partial<PuzzleState> | undefined
  const log = Array.isArray(raw?.log) ? raw.log.filter((e): e is PuzzleResult => !!e && typeof e.day === 'string' && typeof e.key === 'string') : []
  const rush = Array.isArray(raw?.rush) ? raw.rush.filter((e): e is RushRun => !!e && typeof e.day === 'string' && typeof e.score === 'number') : []
  return { log, rush }
}

export function addResult(s: PuzzleState, r: PuzzleResult): PuzzleState {
  return { ...s, log: [r, ...s.log.filter((x) => x.day !== r.day)].slice(0, MAX_LOG) }
}

export function addRush(s: PuzzleState, r: RushRun): PuzzleState {
  return { ...s, rush: [r, ...s.rush].slice(0, MAX_LOG) }
}

/**
 * Questions you have missed at least once, newest answer of each. Ones you
 * still get wrong (latest answer wrong) come first.
 */
export function puzzlePool(answered: PracticeQuestion[]): PracticeQuestion[] {
  const latest = new Map<string, PracticeQuestion>()
  const everMissed = new Set<string>()
  for (const q of answered) {
    if (!q.answered_at || q.options.length < 2) continue
    const k = questionKey(q)
    if (q.is_correct === false) everMissed.add(k)
    const prev = latest.get(k)
    if (!prev || prev.answered_at! < q.answered_at) latest.set(k, q)
  }
  return [...latest.entries()]
    .filter(([k]) => everMissed.has(k))
    .sort(([ka, a], [kb, b]) => Number(a.is_correct === true) - Number(b.is_correct === true) || ka.localeCompare(kb))
    .map(([, q]) => q)
}

function hash(s: string): number {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return h
}

/** Today's puzzle: fixed for the day, never one you did in the last 14 days (unless that's all there is). */
export function puzzleFor(day: string, pool: PracticeQuestion[], log: PuzzleResult[]): PracticeQuestion | null {
  const done = log.find((r) => r.day === day)
  if (done) return pool.find((q) => questionKey(q) === done.key) ?? null
  if (!pool.length) return null
  const since = toDateKey(addDays(parseDateKey(day), -14))
  const recent = new Set(log.filter((r) => r.day >= since).map((r) => r.key))
  const fresh = pool.filter((q) => !recent.has(questionKey(q)))
  const list = fresh.length ? fresh : pool
  // Prefer the ones you still get wrong: pick within the first half of the list.
  const stillWrong = list.filter((q) => q.is_correct === false)
  const from = stillWrong.length ? stillWrong : list
  return from[hash(day) % from.length]
}

/** Days in a row with a solved puzzle, ending today (or yesterday, if today's isn't done yet). */
export function puzzleStreak(log: PuzzleResult[], today: string): number {
  const solved = new Set(log.filter((r) => r.solved).map((r) => r.day))
  let d = parseDateKey(today)
  if (!solved.has(today)) d = addDays(d, -1)
  let n = 0
  while (solved.has(toDateKey(d))) { n++; d = addDays(d, -1) }
  return n
}

export function rushBest(rush: RushRun[]): number | null {
  return rush.length ? Math.max(...rush.map((r) => r.score)) : null
}

/** A shuffled copy for a Puzzle Rush (seeded so tests are stable). */
export function shuffled<T>(list: T[], seed = Date.now()): T[] {
  const out = [...list]
  let s = seed >>> 0
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    const j = s % (i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
