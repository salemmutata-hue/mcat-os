import type { CanvasNoteSummary, Flashcard, FlashcardReview, Notebook, PracticeQuestion, StudySession, Topic, Video } from '@/data/types'
import { questionKey } from '@/features/review/review'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { meanOf, proportionOf, type MeanStat, type Proportion } from '@/lib/stats'

/**
 * Study Method Experiment: after you study an area a certain way, how do you
 * do on questions in that area you have never seen, 1, 7 and 14 days later?
 *
 * This is an observation, not a controlled trial: you choose methods for
 * reasons, areas differ in difficulty, and several methods often hit the same
 * area in the same week. To soften the difficulty problem, each answer is also
 * compared with your usual first-try accuracy in that area ("vs your usual").
 * Every cell shows its sample size and a likely range, and stays blank below
 * MIN_CELL answers.
 */

export const METHODS = [
  { id: 'textbook', name: 'Textbook reading', emoji: '📖', tint: 'bg-tint-1-soft border-tint-1' },
  { id: 'video', name: 'Video lessons', emoji: '📺', tint: 'bg-tint-10-soft border-tint-10' },
  { id: 'flashcards', name: 'Flashcards', emoji: '🃏', tint: 'bg-tint-2-soft border-tint-2' },
  { id: 'practice', name: 'Practice questions', emoji: '✍️', tint: 'bg-tint-5-soft border-tint-5' },
  { id: 'teaching', name: 'Teaching aloud', emoji: '🗣️', tint: 'bg-tint-3-soft border-tint-3' },
  { id: 'diagrams', name: 'Drawing diagrams', emoji: '🎨', tint: 'bg-tint-4-soft border-tint-4' },
  { id: 'handwritten', name: 'Handwritten notes', emoji: '✒️', tint: 'bg-tint-6-soft border-tint-6' },
  { id: 'simulation', name: 'Interactive simulations', emoji: '🧪', tint: 'bg-tint-9-soft border-tint-9' },
] as const
export type MethodId = (typeof METHODS)[number]['id']

/** Days after studying, and the window of days counted for each. */
export const WINDOWS = [
  { days: 1, from: 1, to: 2, label: 'Next day' },
  { days: 7, from: 5, to: 9, label: '~1 week' },
  { days: 14, from: 12, to: 16, label: '~2 weeks' },
] as const

/** A cell needs this many new-question answers before it is shown. */
export const MIN_CELL = 10
/** Logged by you on this page (saved in profile preferences under this key). */
export const PREF_KEY = 'methodLog'
export const MAX_LOG = 400

/** One time you studied an area a certain way. */
export interface Episode {
  method: MethodId
  /** AAMC content category (e.g. "1A") or CARS skill. */
  code: string
  day: string
  source: 'auto' | 'you'
}

export interface LoggedEpisode {
  method: MethodId
  code: string
  day: string
}

export function readLog(prefs: Record<string, unknown> | undefined): LoggedEpisode[] {
  const raw = prefs?.[PREF_KEY]
  if (!Array.isArray(raw)) return []
  const ids = new Set<string>(METHODS.map((m) => m.id))
  return raw.filter((e): e is LoggedEpisode => e && typeof e === 'object' && ids.has(e.method) && typeof e.code === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.day))
}

/** Adds an entry (newest first), dropping an exact duplicate and keeping at most MAX_LOG. */
export function addToLog(log: LoggedEpisode[], e: LoggedEpisode): LoggedEpisode[] {
  return [e, ...log.filter((x) => !(x.method === e.method && x.code === e.code && x.day === e.day))].slice(0, MAX_LOG)
}

export interface MethodInput {
  answered: PracticeQuestion[]
  sessions: StudySession[]
  topics: Topic[]
  cards: Flashcard[]
  reviews: FlashcardReview[]
  videos: Video[]
  canvas: CanvasNoteSummary[]
  notebooks: Notebook[]
  log: LoggedEpisode[]
}

const SESSION_METHOD: Partial<Record<StudySession['activity_type'], MethodId>> = {
  reading: 'textbook',
  video: 'video',
  flashcards: 'flashcards',
  practice_questions: 'practice',
  cars_passages: 'practice',
  active_recall: 'teaching',
}
const day = (iso: string) => iso.slice(0, 10)

/** Every study episode: from your logged sessions, videos, card reviews, handwritten notes, answers, and what you log here. */
export function episodes(input: MethodInput): Episode[] {
  const topicCodes = new Map(input.topics.map((t) => [t.id, t.category_codes]))
  const nbCodes = new Map(input.notebooks.map((n) => [n.id, n.category_codes]))
  const cardCode = new Map(input.cards.map((c) => [c.id, c.category_code ?? (c.topic_id ? topicCodes.get(c.topic_id)?.[0] : null) ?? null]))
  const out = new Map<string, Episode>()
  const add = (method: MethodId, code: string | null | undefined, d: string, source: Episode['source']) => {
    if (!code) return
    const k = `${method}|${code}|${d}`
    if (!out.has(k) || source === 'you') out.set(k, { method, code, day: d, source })
  }
  for (const s of input.sessions) {
    const m = SESSION_METHOD[s.activity_type]
    if (m) for (const c of topicCodes.get(s.topic_id ?? '') ?? []) add(m, c, day(s.started_at), 'auto')
  }
  for (const v of input.videos) if (v.watched_at) for (const c of v.category_codes) add('video', c, day(v.watched_at), 'auto')
  for (const r of input.reviews) add('flashcards', cardCode.get(r.card_id), day(r.review), 'auto')
  for (const n of input.canvas) {
    const codes = (n.topic_id ? topicCodes.get(n.topic_id) : null) ?? (n.notebook_id ? nbCodes.get(n.notebook_id) : null) ?? []
    for (const c of codes) add('handwritten', c, day(n.created_at), 'auto')
  }
  for (const q of input.answered) if (q.answered_at && q.is_correct != null) for (const c of q.category_codes) add('practice', c, day(q.answered_at), 'auto')
  for (const e of input.log) add(e.method, e.code, e.day, 'you')
  return [...out.values()]
}

export interface Cell {
  /** Answers to new questions in the window. */
  accuracy: Proportion
  /** Mean of (right − your usual first-try rate in that area): + = better than usual. */
  vsUsual: MeanStat
  episodes: number
  areas: number
}

export interface MethodRow {
  id: MethodId
  name: string
  emoji: string
  tint: string
  episodes: number
  logged: number
  cells: Cell[]
}

/** First-ever answers to each question (a redo is not "unfamiliar"). */
export function firstTries(answered: PracticeQuestion[]): PracticeQuestion[] {
  const seen = new Set<string>()
  return answered
    .filter((q) => q.answered_at && q.is_correct != null)
    .sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
    .filter((q) => {
      const k = questionKey(q)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
}

export function experiment(input: MethodInput): MethodRow[] {
  const eps = episodes(input)
  const fresh = firstTries(input.answered)
  const byCode = new Map<string, PracticeQuestion[]>()
  for (const q of fresh) for (const c of new Set(q.category_codes)) byCode.set(c, [...(byCode.get(c) ?? []), q])
  const usual = new Map([...byCode].map(([c, qs]) => [c, qs.filter((q) => q.is_correct).length / qs.length]))

  return METHODS.map((m) => {
    const mine = eps.filter((e) => e.method === m.id)
    const cells = WINDOWS.map((w) => {
      const hits = new Map<string, { q: PracticeQuestion; code: string }>()
      const usedEps = new Set<string>()
      const areas = new Set<string>()
      for (const e of mine) {
        const start = toDateKey(addDays(parseDateKey(e.day), w.from))
        const end = toDateKey(addDays(parseDateKey(e.day), w.to))
        for (const q of byCode.get(e.code) ?? []) {
          const d = day(q.answered_at!)
          if (d < start || d > end) continue
          // Practice can't be its own outcome on the same questions; first tries are already unique.
          if (!hits.has(q.id)) hits.set(q.id, { q, code: e.code })
          usedEps.add(`${e.code}|${e.day}`)
          areas.add(e.code)
        }
      }
      const list = [...hits.values()]
      return {
        accuracy: proportionOf(list, (h) => h.q.is_correct === true),
        vsUsual: meanOf(list.map((h) => (h.q.is_correct ? 1 : 0) - (usual.get(h.code) ?? 0))),
        episodes: usedEps.size,
        areas: areas.size,
      }
    })
    return { id: m.id, name: m.name, emoji: m.emoji, tint: m.tint, episodes: mine.length, logged: mine.filter((e) => e.source === 'you').length, cells }
  })
}

export type CellVerdict = 'better' | 'worse' | 'unclear' | 'too_few'

/** Better or worse than your usual only when the whole likely range is on one side of zero. */
export function cellVerdict(c: Cell): CellVerdict {
  if (c.accuracy.n < MIN_CELL || c.vsUsual.low == null) return 'too_few'
  if (c.vsUsual.low > 0) return 'better'
  if (c.vsUsual.high! < 0) return 'worse'
  return 'unclear'
}
