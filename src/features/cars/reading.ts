import type { PracticeQuestion, PracticeSet, TrainingEntry } from '@/data/types'
import type { TestDraft } from '@/features/practice-sets/testMode'
import { DAILY_TAG, type CarsPassage } from './cars'

/**
 * Reading performance: how you read each CARS passage in a timed test
 * (reading time before your first answer, revisits, highlights, time per
 * question), recommendations from the patterns, and the difficulty ladder for
 * the daily passage.
 */

export const wordCount = (text: string | null | undefined) => (text ?? '').split(/\s+/).filter(Boolean).length

const keyOf = (passage: string) => passage.replace(/\s+/g, ' ').trim().slice(0, 160)

export interface ReadingQuestion {
  seconds: number
  correct: boolean | null
  visits: number
  highlights: number
}

/** What is saved for one passage of a timed CARS test (kind 'reading'). */
export interface ReadingData {
  setId: string
  setTitle: string
  words: number
  /** Seconds on the passage's first question before you first picked an answer there: mostly reading. */
  readSeconds: number | null
  totalSeconds: number
  /** Times you came back to a question of this passage after leaving it. */
  revisits: number
  highlights: number
  questions: ReadingQuestion[]
  daily: boolean
  /** Estimated difficulty level (1-5) of the passage, for daily passages. */
  level?: number | null
}

/** Builds one reading record per passage from a finished timed test. */
export function readingFromTest(set: Pick<PracticeSet, 'id' | 'title'>, questions: Pick<PracticeQuestion, 'id' | 'passage' | 'answer'>[], d: Pick<TestDraft, 'answers' | 'timeOn' | 'highlights'> & { visits?: Record<string, number>; firstPickAt?: Record<string, number> }, level: number | null = null): ReadingData[] {
  const groups = new Map<string, typeof questions>()
  for (const q of questions) {
    if (!q.passage?.trim()) continue
    const k = keyOf(q.passage)
    groups.set(k, [...(groups.get(k) ?? []), q])
  }
  const daily = set.title.includes(DAILY_TAG)
  return [...groups.values()].map((qs) => {
    const list = qs.map((q) => ({
      seconds: d.timeOn[q.id] ?? 0,
      correct: d.answers[q.id] == null ? null : d.answers[q.id] === q.answer,
      visits: d.visits?.[q.id] ?? 0,
      highlights: (d.highlights[q.id] ?? []).length,
    }))
    // Highlights are kept per question but usually mark the same passage; count distinct texts.
    const marks = new Set(qs.flatMap((q) => d.highlights[q.id] ?? []))
    const first = qs[0]
    return {
      setId: set.id,
      setTitle: set.title.slice(0, 200),
      words: wordCount(first.passage),
      readSeconds: d.firstPickAt?.[first.id] ?? null,
      totalSeconds: list.reduce((n, q) => n + q.seconds, 0),
      revisits: list.reduce((n, q) => n + Math.max(0, q.visits - 1), 0),
      highlights: marks.size,
      questions: list,
      daily,
      level: daily ? level : null,
    }
  })
}

export function readingEntries(entries: TrainingEntry[]): (ReadingData & { at: string })[] {
  return entries.flatMap((e) => {
    if (e.kind !== 'reading') return []
    const d = e.data as Partial<ReadingData>
    if (typeof d.words !== 'number' || !Array.isArray(d.questions) || typeof d.totalSeconds !== 'number') return []
    return [{
      setId: String(d.setId ?? ''), setTitle: String(d.setTitle ?? ''), words: d.words, readSeconds: typeof d.readSeconds === 'number' ? d.readSeconds : null, totalSeconds: d.totalSeconds,
      revisits: Number(d.revisits ?? 0), highlights: Number(d.highlights ?? 0), questions: d.questions.filter((q) => q && typeof q.seconds === 'number'), daily: Boolean(d.daily), level: typeof d.level === 'number' ? d.level : null, at: e.created_at,
    }]
  }).sort((a, b) => a.at.localeCompare(b.at))
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const median = (xs: number[]) => {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2
}

export interface ReadingSummary {
  passages: number
  questions: number
  correct: number
  /** Average reading seconds per passage and per 100 words (passages with a reading time). */
  readSeconds: number | null
  readPer100: number | null
  revisits: number | null
  highlights: number | null
  /** Median seconds per question. */
  questionSeconds: number | null
  minutesPerPassage: number | null
}

export function readingSummary(list: ReadingData[]): ReadingSummary {
  const withRead = list.filter((p) => p.readSeconds != null && p.words > 0)
  const qs = list.flatMap((p) => p.questions)
  const answered = qs.filter((q) => q.correct != null)
  return {
    passages: list.length,
    questions: answered.length,
    correct: answered.filter((q) => q.correct).length,
    readSeconds: mean(withRead.map((p) => p.readSeconds!)),
    readPer100: mean(withRead.map((p) => (p.readSeconds! / p.words) * 100)),
    revisits: mean(list.map((p) => p.revisits)),
    highlights: mean(list.map((p) => p.highlights)),
    questionSeconds: median(qs.map((q) => q.seconds)),
    minutesPerPassage: mean(list.map((p) => p.totalSeconds / 60)),
  }
}

export interface Recommendation {
  id: string
  emoji: string
  title: string
  detail: string
}

/** Passages needed before any recommendation is made. */
export const MIN_PASSAGES = 3

const pctOf = (k: number, n: number) => (n ? Math.round((k / n) * 100) : 0)
const acc = (ps: ReadingData[]) => {
  const qs = ps.flatMap((p) => p.questions).filter((q) => q.correct != null)
  return { k: qs.filter((q) => q.correct).length, n: qs.length }
}

/**
 * Plain rules over your own reading records. Each one states the numbers it
 * comes from; none fires below MIN_PASSAGES passages.
 */
export function recommendations(list: ReadingData[]): Recommendation[] {
  if (list.length < MIN_PASSAGES) return []
  const s = readingSummary(list)
  const out: Recommendation[] = []
  const all = acc(list)
  const rate = all.n ? all.k / all.n : 0

  if (s.readPer100 != null && s.readPer100 > 45 && rate >= 0.7) {
    out.push({ id: 'read-slow', emoji: '🐢', title: 'Read the passage a little faster', detail: `You spend about ${Math.round(s.readPer100)} s per 100 words before your first answer, with ${pctOf(all.k, all.n)}% right. Your understanding holds up, so aim for about 35 s per 100 words: read for the author’s point, not every detail.` })
  }
  if (s.readPer100 != null && s.readPer100 < 25 && rate < 0.6) {
    out.push({ id: 'read-fast', emoji: '🐇', title: 'Slow down on the first read', detail: `You read at about ${Math.round(s.readPer100)} s per 100 words and get ${pctOf(all.k, all.n)}% right. Spend another minute on the passage: name the author’s view and the main contrast before the questions.` })
  }
  const revisit = list.filter((p) => p.revisits >= 2)
  const calm = list.filter((p) => p.revisits < 2)
  if (revisit.length >= 2 && calm.length >= 1) {
    const a = acc(revisit)
    const b = acc(calm)
    if (a.n && b.n && a.k / a.n < b.k / b.n) out.push({ id: 'revisits', emoji: '🔁', title: 'Map the passage so you jump back less', detail: `On ${revisit.length} passages you went back to questions 2+ times and got ${pctOf(a.k, a.n)}% right, against ${pctOf(b.k, b.n)}% on the others. Write a 3-5 word label per paragraph as you read, then go back only to the paragraph a question needs.` })
  }
  const none = list.filter((p) => p.highlights === 0)
  const some = list.filter((p) => p.highlights > 0 && p.highlights <= 8)
  const lots = list.filter((p) => p.highlights > 8)
  if (none.length >= 2 && some.length >= 1) {
    const a = acc(none)
    const b = acc(some)
    if (a.n && b.n && a.k / a.n < b.k / b.n) out.push({ id: 'highlight-more', emoji: '🖍️', title: 'Highlight the author’s opinion words', detail: `With no highlights you got ${pctOf(a.k, a.n)}% right (${none.length} passages); with a few you got ${pctOf(b.k, b.n)}%. Mark words like “but”, “however”, “I argue” and strong adjectives.` })
  }
  if (lots.length >= 2) out.push({ id: 'highlight-less', emoji: '✂️', title: 'Highlight less', detail: `On ${lots.length} passages you made more than 8 highlights. When everything is marked nothing stands out: keep it to the author’s claims and turns in the argument.` })

  const qs = list.flatMap((p) => p.questions).filter((q) => q.correct != null)
  const med = median(qs.map((q) => q.seconds))
  if (med != null && med > 0) {
    const slow = qs.filter((q) => q.seconds > med * 2 && q.seconds > 90)
    const rest = qs.filter((q) => !(q.seconds > med * 2 && q.seconds > 90))
    if (slow.length >= 3) {
      const sr = slow.filter((q) => q.correct).length / slow.length
      const rr = rest.length ? rest.filter((q) => q.correct).length / rest.length : 0
      if (sr <= rr) out.push({ id: 'time-sink', emoji: '⏳', title: 'Cap long questions at about 2 minutes', detail: `${slow.length} questions took more than twice your usual ${Math.round(med)} s, and you got ${Math.round(sr * 100)}% of them right, no better than the rest (${Math.round(rr * 100)}%). Extra time isn’t buying points: pick your best answer, flag, and move on.` })
    }
  }
  if (s.minutesPerPassage != null && s.minutesPerPassage > 11) out.push({ id: 'pace', emoji: '⏱️', title: 'Work toward 10 minutes a passage', detail: `You average ${s.minutesPerPassage.toFixed(1)} minutes per passage; the real section allows about 10. Try the daily passage with its per-question clock.` })
  if (!out.length) out.push({ id: 'steady', emoji: '✅', title: 'No clear problem pattern yet', detail: `Across ${list.length} passages nothing stands out. Keep doing the daily passage: the ladder raises the difficulty as you score well.` })
  return out
}

// ---------- Difficulty and the daily ladder ----------

/**
 * A rough difficulty score for a passage from its text: longer sentences and
 * more long words read harder. Not an AAMC rating.
 */
export function difficultyScore(text: string): number {
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().split(/\s+/).length > 2)
  const words = text.match(/[A-Za-z][A-Za-z'-]*/g) ?? []
  if (!words.length || !sentences.length) return 0
  const perSentence = words.length / sentences.length
  const long = words.filter((w) => w.length >= 9).length / words.length
  return perSentence + long * 100
}

export const LEVELS = 5
/** Minutes allowed for the daily passage at each level. */
export const LEVEL_MINUTES = [11, 10.5, 10, 9.5, 9]
export const LEVEL_NAMES = ['Warm-up', 'Steady', 'Standard', 'Dense', 'Toughest']

/** Splits passages into 5 equal bands by difficulty score (level 1 = easiest of yours). */
export function levelBands(passages: CarsPassage[]): Map<string, number> {
  const sorted = [...passages].map((p) => ({ key: p.key, s: difficultyScore(p.passage) })).sort((a, b) => a.s - b.s)
  return new Map(sorted.map((p, i) => [p.key, Math.min(LEVELS, Math.floor((i * LEVELS) / Math.max(1, sorted.length)) + 1)]))
}

/** One finished daily passage, oldest first: share right and whether it was within time. */
export interface DailyResult { day: string; right: number; n: number; seconds: number; limitSeconds: number }

/**
 * Level for the next daily passage: start at 1; 75%+ right within time moves
 * up one; 40% or less, or more than a minute over time, moves down one.
 */
export function ladderLevel(results: DailyResult[]): number {
  let level = 1
  for (const r of results) {
    if (!r.n) continue
    const p = r.right / r.n
    if (p >= 0.75 && r.seconds <= r.limitSeconds) level = Math.min(LEVELS, level + 1)
    else if (p <= 0.4 || r.seconds > r.limitSeconds + 60) level = Math.max(1, level - 1)
  }
  return level
}

/** Daily results from your sets and answers, oldest first (the time limit is read from the level saved in the reading log when there is one). */
export function dailyResults(sets: Pick<PracticeSet, 'id' | 'title' | 'status'>[], answered: Pick<PracticeQuestion, 'set_id' | 'is_correct' | 'time_seconds'>[], reading: (ReadingData & { at: string })[], today: string): DailyResult[] {
  return sets
    .filter((s) => s.title.startsWith(`CARS · ${DAILY_TAG} · `) && s.status === 'done' && s.title.slice(-10) < today)
    .map((s) => {
      const qs = answered.filter((q) => q.set_id === s.id)
      const lvl = reading.find((r) => r.setId === s.id)?.level
      return { day: s.title.slice(-10), right: qs.filter((q) => q.is_correct).length, n: qs.length, seconds: qs.reduce((n, q) => n + (q.time_seconds ?? 0), 0), limitSeconds: Math.round((LEVEL_MINUTES[(lvl ?? 3) - 1] ?? 10) * 60) }
    })
    .sort((a, b) => a.day.localeCompare(b.day))
}

/** Passages at a level (falls back to the nearest level that has any). */
export function passagesAtLevel(passages: CarsPassage[], level: number): CarsPassage[] {
  const bands = levelBands(passages)
  for (const d of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
    const list = passages.filter((p) => bands.get(p.key) === level + d)
    if (list.length) return list
  }
  return passages
}
