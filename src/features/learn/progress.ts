import { CONFIDENCE_LEVELS, type Confidence } from '@/data/catalog'
import type { Level, LevelQuestion, SubtopicOutline } from './types'

/**
 * Your place in the course, kept in profiles.preferences.learn (no table).
 * XP is worked out from what is recorded, so it can't be farmed by replaying.
 */
export interface LessonRecord {
  /** When you first finished it. */
  done: string | null
  /** The slide you were on, to pick up where you left off. */
  slide: number
  /** Best first-try score on the checks: [right, total]. */
  best: [number, number]
}

export interface AnswerRecord {
  /** Right the very first time. */
  first: boolean
  /** Right the latest time. */
  last: boolean
  tries: number
  at: string
}

/** A checkpoint you are in the middle of. The four lists run side by side. */
export interface CheckRun {
  at: string
  ids: string[]
  picks: (number | null)[]
  sure: (Confidence | null)[]
  secs: number[]
}

/** Foundation checkpoints for one concept (check.ts). */
export interface CheckRecord {
  results: { at: string; right: number; total: number; ids: string[] }[]
  /** Lessons it sent you back to; finishing one takes it off. */
  back: string[]
  run?: CheckRun
}

export interface LearnRecord {
  v: 1
  lessons: Record<string, LessonRecord>
  answers: Record<string, AnswerRecord>
  /** Subtopics skipped by passing the short test: code → when. */
  skipped: Record<string, string>
  /** Look-around mode: while on, nothing you do in the course is recorded. */
  look?: true
  /** Concept number → its checkpoints. */
  checks?: Record<string, CheckRecord>
}

export const EMPTY_LEARN: LearnRecord = { v: 1, lessons: {}, answers: {}, skipped: {} }
export const EMPTY_LESSON: LessonRecord = { done: null, slide: 0, best: [0, 0] }

const KEY = /^[A-Za-z0-9.-]{1,40}$/
const int = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0)
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {})
const entries = (x: unknown) => Object.entries(obj(x)).filter(([k]) => KEY.test(k))

const ids = (x: unknown) => (Array.isArray(x) ? x.filter((k): k is string => typeof k === 'string' && KEY.test(k)) : [])

function cleanChecks(raw: unknown): LearnRecord['checks'] {
  const out: NonNullable<LearnRecord['checks']> = {}
  for (const [c, v] of entries(raw)) {
    const o = obj(v)
    const results = (Array.isArray(o.results) ? o.results : []).map(obj).filter((x) => typeof x.at === 'string').map((x) => ({ at: x.at as string, right: Math.min(int(x.right), int(x.total)), total: int(x.total), ids: ids(x.ids) }))
    const run = obj(o.run)
    const list = ids(run.ids)
    const same = (x: unknown) => Array.isArray(x) && x.length === list.length
    const good = list.length > 0 && typeof run.at === 'string' && same(run.ids) && same(run.picks) && same(run.sure) && same(run.secs)
    out[c] = {
      results,
      back: ids(o.back),
      ...(good ? { run: { at: run.at as string, ids: list, picks: (run.picks as unknown[]).map((p) => (typeof p === 'number' ? int(p) : null)), sure: (run.sure as unknown[]).map((k) => CONFIDENCE_LEVELS.find((l) => l.id === k)?.id ?? null), secs: (run.secs as unknown[]).map(int) } } : {}),
    }
  }
  return Object.keys(out).length ? out : undefined
}

/** Reads whatever is saved, dropping anything malformed. */
export function cleanLearn(raw: unknown): LearnRecord {
  const r = obj(raw)
  const lessons: LearnRecord['lessons'] = {}
  for (const [id, v] of entries(r.lessons)) {
    const l = obj(v)
    const b = Array.isArray(l.best) ? l.best : []
    const total = int(b[1])
    lessons[id] = { done: typeof l.done === 'string' ? l.done : null, slide: int(l.slide), best: [Math.min(int(b[0]), total), total] }
  }
  const answers: LearnRecord['answers'] = {}
  for (const [id, v] of entries(r.answers)) {
    const a = obj(v)
    if (typeof a.at === 'string') answers[id] = { first: a.first === true, last: a.last === true, tries: Math.max(1, int(a.tries)), at: a.at }
  }
  const skipped: LearnRecord['skipped'] = {}
  for (const [code, v] of entries(r.skipped)) if (typeof v === 'string') skipped[code] = v
  const checks = cleanChecks(r.checks)
  return { v: 1, lessons, answers, skipped, ...(r.look === true ? { look: true as const } : {}), ...(checks ? { checks } : {}) }
}

export const lessonOf = (r: LearnRecord, id: string): LessonRecord => r.lessons[id] ?? EMPTY_LESSON

export const atSlide = (r: LearnRecord, id: string, slide: number): LearnRecord => ({ ...r, lessons: { ...r.lessons, [id]: { ...lessonOf(r, id), slide } } })

/** Finishing a lesson keeps the first finish date and the best check score, and takes it off a checkpoint's list. */
export function finishLesson(r: LearnRecord, id: string, score: [number, number], now = new Date()): LearnRecord {
  const l = lessonOf(r, id)
  const share = ([a, b]: [number, number]) => (b ? a / b : -1)
  const checks = r.checks && Object.fromEntries(Object.entries(r.checks).map(([c, k]) => [c, k.back.includes(id) ? { ...k, back: k.back.filter((x) => x !== id) } : k]))
  return { ...r, ...(checks ? { checks } : {}), lessons: { ...r.lessons, [id]: { done: l.done ?? now.toISOString(), slide: 0, best: share(score) > share(l.best) ? score : l.best } } }
}

export function answerQuestion(r: LearnRecord, id: string, right: boolean, now = new Date()): LearnRecord {
  const a = r.answers[id]
  return { ...r, answers: { ...r.answers, [id]: { first: a ? a.first : right, last: right, tries: (a?.tries ?? 0) + 1, at: now.toISOString() } } }
}

export const skipSubtopic = (r: LearnRecord, code: string, now = new Date()): LearnRecord => ({ ...r, skipped: { ...r.skipped, [code]: r.skipped[code] ?? now.toISOString() } })

export function setLook(r: LearnRecord, on: boolean): LearnRecord {
  const { look: _, ...rest } = r
  return on ? { ...rest, look: true } : rest
}

/** What a reset is about: one lesson, or whole subtopics with their questions. */
export type ResetScope = { lesson: string } | { subs: SubtopicOutline[] }

/** Drops checkpoint results that only asked about these subtopics, their lessons on the go-back list, and a run that touches them. */
function withoutChecks(checks: LearnRecord['checks'], subs: SubtopicOutline[]): LearnRecord['checks'] {
  const qs = new Set(subs.flatMap((s) => s.questions.map((q) => q.id)))
  const ls = new Set(subs.flatMap((s) => s.lessons.map((l) => l.id)))
  const kept = Object.entries(checks ?? {}).flatMap(([c, k]) => {
    const next: CheckRecord = { results: k.results.filter((x) => !x.ids.every((id) => qs.has(id))), back: k.back.filter((id) => !ls.has(id)), ...(k.run && !k.run.ids.some((id) => qs.has(id)) ? { run: k.run } : {}) }
    return next.results.length || next.back.length || next.run ? [[c, next] as const] : []
  })
  return kept.length ? Object.fromEntries(kept) : undefined
}

/** Forgets the place, check scores and (for whole subtopics) answers and skips. Everything else stays. */
export function resetRecord(r: LearnRecord, scope: ResetScope): LearnRecord {
  const without = <T,>(o: Record<string, T>, gone: Set<string>) => Object.fromEntries(Object.entries(o).filter(([k]) => !gone.has(k)))
  if ('lesson' in scope) return { ...r, lessons: without(r.lessons, new Set([scope.lesson])) }
  const { checks: _, ...rest } = r
  const checks = withoutChecks(r.checks, scope.subs)
  return {
    ...rest,
    ...(checks ? { checks } : {}),
    lessons: without(r.lessons, new Set(scope.subs.flatMap((s) => s.lessons.map((l) => l.id)))),
    answers: without(r.answers, new Set(scope.subs.flatMap((s) => s.questions.map((q) => q.id)))),
    skipped: without(r.skipped, new Set(scope.subs.map((s) => s.code))),
  }
}

/** Outline points only the reset lessons had ticked: points another finished lesson also covers stay. */
export function pointsToUntick(r: LearnRecord, sub: SubtopicOutline, scope: ResetScope): number[] {
  const reset = (id: string) => ('lesson' in scope ? id === scope.lesson : true)
  const done = sub.lessons.filter((l) => lessonOf(r, l.id).done)
  const keep = new Set(done.filter((l) => !reset(l.id)).flatMap((l) => l.covers))
  return [...new Set(done.filter((l) => reset(l.id)).flatMap((l) => l.covers))].filter((p) => !keep.has(p)).sort((a, b) => a - b)
}

/** Days after which meeting a question again says something new. */
const FRESH_DAYS = 7
/**
 * Whether an answer goes to your question log (and so to the Brain Model):
 * the first time you meet a question, and again after a week. An immediate
 * retry only shows you read the explanation.
 */
export function countsForLog(r: LearnRecord, id: string, now = new Date()): boolean {
  const a = r.answers[id]
  return !a || now.getTime() - new Date(a.at).getTime() >= FRESH_DAYS * 86400000
}

export const XP = { check: 10, lesson: 20, question: { 1: 10, 2: 15, 3: 20, 4: 25 } as Record<Level, number> }

export function xpOf(r: LearnRecord, subs: SubtopicOutline[]): number {
  let xp = 0
  for (const s of subs) {
    for (const l of s.lessons) {
      const rec = lessonOf(r, l.id)
      if (rec.done) xp += XP.lesson + rec.best[0] * XP.check
    }
    for (const q of s.questions) if (r.answers[q.id]?.first) xp += XP.question[q.level]
  }
  return xp
}

/** A level is cleared when every question was tried and 80% are right the latest time. */
export const LEVEL_PASS = 0.8
export function levelState(r: LearnRecord, questions: SubtopicOutline['questions'], level: Level): { right: number; tried: number; total: number; cleared: boolean } {
  const list = questions.filter((q) => q.level === level)
  const tried = list.filter((q) => r.answers[q.id]).length
  const right = list.filter((q) => r.answers[q.id]?.last).length
  return { right, tried, total: list.length, cleared: list.length > 0 && tried === list.length && right / list.length >= LEVEL_PASS }
}

export type SubtopicState = 'done' | 'skipped' | 'started' | 'new'
export function subtopicState(r: LearnRecord, s: SubtopicOutline): SubtopicState {
  if (s.lessons.every((l) => lessonOf(r, l.id).done)) return 'done'
  if (r.skipped[s.code]) return 'skipped'
  const touched = s.lessons.some((l) => lessonOf(r, l.id).done || lessonOf(r, l.id).slide > 0) || s.questions.some((q) => r.answers[q.id])
  return touched ? 'started' : 'new'
}

/** Crowns out of 5: one for the lessons and one for each level cleared. */
export function crowns(r: LearnRecord, s: SubtopicOutline): number {
  const lessons = s.lessons.every((l) => lessonOf(r, l.id).done) || r.skipped[s.code] ? 1 : 0
  return lessons + ([1, 2, 3, 4] as Level[]).filter((l) => levelState(r, s.questions, l).cleared).length
}

/** The one clear next step on the path. */
export type NextStep = { kind: 'lesson'; sub: SubtopicOutline; lesson: SubtopicOutline['lessons'][number]; resume: boolean } | { kind: 'level'; sub: SubtopicOutline; level: Level } | null

export function nextStep(r: LearnRecord, subs: SubtopicOutline[]): NextStep {
  for (const sub of subs) {
    const state = subtopicState(r, sub)
    if (state !== 'done' && state !== 'skipped') {
      const lesson = sub.lessons.find((l) => !lessonOf(r, l.id).done)!
      return { kind: 'lesson', sub, lesson, resume: lessonOf(r, lesson.id).slide > 0 }
    }
    if (state === 'done') {
      const level = ([1, 2, 3, 4] as Level[]).find((l) => sub.questions.some((q) => q.level === l) && !levelState(r, sub.questions, l).cleared)
      if (level) return { kind: 'level', sub, level }
    }
  }
  return null
}

/** The skip-ahead test: two questions per level, at most one miss. */
export const SKIP_MISSES = 1
export function skipTest(questions: LevelQuestion[]): LevelQuestion[] {
  return ([1, 2, 3, 4] as Level[]).flatMap((l) => questions.filter((q) => q.level === l).slice(0, 2))
}
