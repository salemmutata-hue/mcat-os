import { CARS_SKILLS } from '@/data/curriculum'
import type { BankQuestion, BankQuestionSummary, NewPracticeQuestion, PracticeQuestion, PracticeSet, Resource } from '@/data/types'
import { isCars } from '@/features/analytics/analysis'
import { sectionOfQuestion } from '@/features/exam/exam'
import { isPlayable } from '@/features/question-bank/importFiles'
import { addDays, startOfWeek, toDateKey } from '@/lib/dates'

/** AAMC pace: 90 minutes for 9 passages. */
export const MINUTES_PER_PASSAGE = 10

/** Sets that are CARS practice by name: made here ("CARS · …") or an exam's CARS section. */
export const isCarsSet = (s: Pick<PracticeSet, 'title'>) => /\bCARS\b/.test(s.title)

/** Sets this page made from your files ("CARS · …"): what "Reset" clears. Exams, mixed sets and AI-written passages stay. */
export const carsFileSets = <T extends Pick<PracticeSet, 'title' | 'origin'>>(sets: T[]) => sets.filter((s) => s.title.startsWith('CARS · ') && s.origin === 'files')

export type CarsAnswer = Pick<PracticeQuestion, 'id' | 'set_id' | 'passage' | 'category_codes' | 'is_correct' | 'time_seconds' | 'answered_at'>

/** Answered CARS questions: tagged with a CARS skill, or in a CARS set. */
export function carsAnswers<T extends CarsAnswer>(answered: T[], sets: Pick<PracticeSet, 'id' | 'title'>[]): T[] {
  const ids = new Set(sets.filter(isCarsSet).map((s) => s.id))
  return answered.filter((q) => q.is_correct != null && (isCars(q) || ids.has(q.set_id)))
}

export interface PassageResult {
  key: string
  setId: string
  answeredAt: string
  questions: number
  correct: number
  /** Total seconds on its questions, when every one was timed. */
  seconds: number | null
  /** The passage text, when the questions kept it. */
  passage?: string | null
}

const passageKey = (setId: string, passage: string | null) => `${setId}:${(passage ?? '').replace(/\s+/g, ' ').trim().slice(0, 160)}`

/** Groups answers into passages (same set, same passage text). */
export function passageResults(answers: CarsAnswer[]): PassageResult[] {
  const map = new Map<string, PassageResult & { untimed: boolean }>()
  for (const q of answers) {
    const key = passageKey(q.set_id, q.passage)
    const p = map.get(key) ?? { key, setId: q.set_id, answeredAt: q.answered_at ?? '', questions: 0, correct: 0, seconds: 0, untimed: false, passage: q.passage }
    p.questions++
    if (q.is_correct) p.correct++
    if (q.time_seconds == null) p.untimed = true
    else p.seconds = (p.seconds ?? 0) + q.time_seconds
    if ((q.answered_at ?? '') > p.answeredAt) p.answeredAt = q.answered_at ?? ''
    map.set(key, p)
  }
  return [...map.values()].map(({ untimed, ...p }) => ({ ...p, seconds: untimed ? null : p.seconds })).sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))
}

export interface CarsStats {
  passages: number
  questions: number
  correct: number
  /** Average minutes per fully timed passage, and how many passages that is based on. */
  minutesPerPassage: number | null
  timedPassages: number
  bySkill: { code: string; title: string; n: number; correct: number }[]
  /** Last `weeks` weeks, oldest first: raw percent per week (null = no answers). */
  weeks: { start: string; n: number; correct: number }[]
}

export function carsStats(answers: CarsAnswer[], now: Date = new Date(), weeks = 8): CarsStats {
  const passages = passageResults(answers)
  const timed = passages.filter((p) => p.seconds != null)
  const first = startOfWeek(addDays(now, -7 * (weeks - 1)))
  const weekList = Array.from({ length: weeks }, (_, i) => ({ start: toDateKey(addDays(first, i * 7)), n: 0, correct: 0 }))
  for (const q of answers) {
    if (!q.answered_at) continue
    const d = toDateKey(new Date(q.answered_at))
    for (let i = weekList.length - 1; i >= 0; i--) {
      if (d >= weekList[i].start) {
        weekList[i].n++
        if (q.is_correct) weekList[i].correct++
        break
      }
    }
  }
  return {
    passages: passages.length,
    questions: answers.length,
    correct: answers.filter((q) => q.is_correct).length,
    minutesPerPassage: timed.length ? timed.reduce((a, p) => a + p.seconds!, 0) / timed.length / 60 : null,
    timedPassages: timed.length,
    bySkill: CARS_SKILLS.map((s) => {
      const list = answers.filter((q) => q.category_codes.includes(s.code))
      return { code: s.code, title: s.title, n: list.length, correct: list.filter((q) => q.is_correct).length }
    }),
    weeks: weekList,
  }
}

export interface CarsPassage {
  key: string
  resourceId: string
  passage: string
  questions: BankQuestion[]
}

/** IDs of playable questions from the user's files that are CARS (by tag, subject or file name). */
export function carsBankIds(summaries: BankQuestionSummary[], resources: Pick<Resource, 'id' | 'title' | 'subject' | 'folder_path'>[]): string[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  return summaries.filter((q) => isPlayable(q) && sectionOfQuestion(q, byId.get(q.resource_id)) === 'cars').map((q) => q.id)
}

/** Groups CARS questions from files into passages, in file order. Questions with no passage text are left out. */
export function groupBankPassages(questions: BankQuestion[]): CarsPassage[] {
  const map = new Map<string, CarsPassage>()
  for (const q of [...questions].sort((a, b) => a.resource_id.localeCompare(b.resource_id) || a.position - b.position)) {
    if (!q.passage?.trim()) continue
    const key = `${q.resource_id}:${q.passage.replace(/\s+/g, ' ').trim().slice(0, 160)}`
    const p = map.get(key) ?? { key, resourceId: q.resource_id, passage: q.passage, questions: [] }
    p.questions.push(q)
    map.set(key, p)
  }
  return [...map.values()]
}

/** Picks passages at random, preferring ones with no question done before. */
export function pickPassages(passages: CarsPassage[], used: Set<string>, count: number, rand: () => number = Math.random): CarsPassage[] {
  const shuffled = [...passages]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  const fresh = (p: CarsPassage) => p.questions.every((q) => !used.has(q.id))
  return [...shuffled.filter(fresh), ...shuffled.filter((p) => !fresh(p))].slice(0, count)
}

export function bankToPractice(p: CarsPassage): NewPracticeQuestion[] {
  return p.questions.map((q) => ({
    question_type: 'passage',
    passage_title: null,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer!,
    explanation: (q.explanation?.trim() || 'Your file has no explanation for this question.').slice(0, 10000),
    skill: null,
    category_codes: q.category_codes.filter((c) => c.startsWith('CARS')).slice(0, 5),
    resource_id: q.resource_id,
    cited_pages: q.source_pages,
    bank_question_id: q.id,
  }))
}

export const DAILY_TAG = 'Daily passage'

/** "CARS · Daily passage · 2026-12-10": one per day, found again by its date. */
export const dailyTitle = (day: string) => `CARS · ${DAILY_TAG} · ${day}`

/** The same pseudo-random numbers for the same day, so today's passage doesn't change on reload. */
export function dayRand(day: string): () => number {
  let a = [...day].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Days in a row (ending today, or yesterday if today isn't done yet) with a daily passage answered. */
export function dailyStreak(sets: Pick<PracticeSet, 'id' | 'title'>[], answered: Pick<PracticeQuestion, 'set_id' | 'answered_at'>[], today: string): number {
  const days = new Set<string>()
  const daily = new Map(sets.filter((s) => s.title.startsWith(`CARS · ${DAILY_TAG} · `)).map((s) => [s.id, s.title.slice(-10)]))
  for (const q of answered) if (q.answered_at && daily.has(q.set_id)) days.add(daily.get(q.set_id)!)
  let d = parseKey(today)
  if (!days.has(toDateKey(d))) d = addDays(d, -1)
  let n = 0
  while (days.has(toDateKey(d))) {
    n++
    d = addDays(d, -1)
  }
  return n
}

const parseKey = (k: string) => new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)) - 1, Number(k.slice(8, 10)))

// ---------- Passage types ----------

export type PassageType = 'humanities' | 'social' | 'unsure'
export const PASSAGE_TYPES: { id: PassageType; label: string; emoji: string }[] = [
  { id: 'humanities', label: 'Humanities', emoji: '🎭' },
  { id: 'social', label: 'Social sciences', emoji: '🌍' },
  { id: 'unsure', label: 'Not sure', emoji: '❔' },
]

// Word stems for the AAMC's two CARS areas (humanities: arts, ethics, literature,
// music, philosophy, religion, theater…; social sciences: anthropology,
// economics, education, history, linguistics, politics, psychology, sociology…).
const HUMANITIES = ['art', 'artist', 'painting', 'painter', 'sculpt', 'museum', 'aesthetic', 'beauty', 'music', 'musician', 'compos', 'jazz', 'symphon', 'opera', 'dance', 'theater', 'theatre', 'drama', 'play', 'poet', 'poem', 'poetry', 'novel', 'literature', 'literary', 'author', 'fiction', 'narrative', 'philosoph', 'ethic', 'moral', 'virtue', 'metaphys', 'kant', 'plato', 'aristotle', 'religio', 'god', 'sacred', 'theolog', 'architect', 'film', 'cinema', 'translation', 'critic', 'romantic', 'renaissance', 'style', 'genre', 'imagination']
const SOCIAL = ['econom', 'market', 'price', 'wage', 'labor', 'capital', 'trade', 'polic', 'politic', 'government', 'state', 'democra', 'election', 'vote', 'law', 'legal', 'societ', 'social', 'sociolog', 'anthropolog', 'cultur', 'ritual', 'kinship', 'tribe', 'psycholog', 'cognit', 'behavior', 'behaviour', 'education', 'school', 'student', 'linguist', 'language', 'dialect', 'archaeolog', 'population', 'demograph', 'migration', 'urban', 'city', 'class', 'inequality', 'histor', 'war', 'empire', 'colonial', 'institution', 'survey', 'data', 'study', 'research', 'geograph', 'health']

function score(words: string[], stems: string[]): number {
  let n = 0
  for (const w of words) if (stems.some((s) => w.startsWith(s))) n++
  return n
}

/**
 * A best guess at a passage's area from its words. Needs a clear lead (at
 * least 1.5 times as many matches) or it says "unsure", so it never forces a
 * label. Not an AAMC label.
 */
export function passageType(text: string | null | undefined): PassageType {
  if (!text) return 'unsure'
  const words = text.toLowerCase().match(/[a-z]+/g) ?? []
  const h = score(words, HUMANITIES)
  const s = score(words, SOCIAL)
  if (h + s < 4) return 'unsure'
  if (h >= s * 1.5) return 'humanities'
  if (s >= h * 1.5) return 'social'
  return 'unsure'
}

export interface TypeStats { type: PassageType; passages: number; questions: number; correct: number; minutesPerPassage: number | null; timed: number }

/** Accuracy and pace by passage type (minutes only from fully timed passages). */
export function statsByType(passages: PassageResult[]): TypeStats[] {
  return PASSAGE_TYPES.map(({ id }) => {
    const list = passages.filter((p) => passageType(p.passage) === id)
    const timed = list.filter((p) => p.seconds != null)
    return {
      type: id,
      passages: list.length,
      questions: list.reduce((n, p) => n + p.questions, 0),
      correct: list.reduce((n, p) => n + p.correct, 0),
      minutesPerPassage: timed.length ? Math.round((timed.reduce((n, p) => n + p.seconds!, 0) / timed.length / 60) * 10) / 10 : null,
      timed: timed.length,
    }
  })
}
