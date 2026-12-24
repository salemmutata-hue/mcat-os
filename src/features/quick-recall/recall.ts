import { daysUntilDue, remember, type Memory } from '@/features/flashcards/schedule'
import { shuffle } from '@/features/confusions/confusions'
import { toDateKey } from '@/lib/dates'
import { LABEL_FACTS } from '@/features/label/diagrams'
import { FACTS, factsOf, type Fact } from './facts'
import { THEME_FACTS } from './themes/themes'

/**
 * Quick Recall: fast rounds of tiny facts, like an amino acid quiz but for
 * every AAMC subtopic. Answers are kept per fact in profiles.preferences
 * (`quickRecall`), so there is no table. The themed quizzes are kept the same
 * way, under the subtopic each card belongs to, and so are the labels of the
 * blank diagrams (features/label).
 */
/** Day number of the last answer that counted for the schedule, stability, difficulty. */
type Saved = [day: number, stability: number, difficulty: number]

export interface RecallRecord {
  v: 1
  /** Subtopic code → fact hash → your last answers, oldest first: 1 right, 0 wrong. */
  facts: Record<string, Record<string, string>>
  /** Subtopic code → when you last answered one of its facts (ISO). */
  at: Record<string, string>
  /** Subtopic code → fact hash → when it was last scheduled and its FSRS memory. */
  mem?: Record<string, Record<string, Saved>>
  /** Day (yyyy-mm-dd) → how many cards you answered, for the last DAYS_KEPT days. */
  days?: Record<string, number>
  /** The subtopics of your last round, to start the next one with. */
  last: string[]
}

/** Cards from outside the subtopic decks: themed quizzes and the parts of the blank diagrams. */
const EXTRA_FACTS = [...THEME_FACTS, ...LABEL_FACTS]
const EXTRA_IDS = new Set(EXTRA_FACTS.map((f) => f.id))
export const EMPTY_RECALL: RecallRecord = { v: 1, facts: {}, at: {}, last: [] }
const KEEP = 5
const DAYS_KEPT = 60

export type Strength = 'new' | 'shaky' | 'known'

const historyOf = (r: RecallRecord, id: string) => {
  const [code, h] = id.split(':')
  return r.facts[code]?.[h] ?? ''
}

/** Known means right the last two times. */
export function strengthOf(r: RecallRecord, fact: Fact): Strength {
  const h = historyOf(r, fact.id)
  return !h ? 'new' : h.endsWith('11') ? 'known' : 'shaky'
}

export function recordAnswer(r: RecallRecord, fact: Fact, right: boolean, now = new Date()): RecallRecord {
  const [code, h] = fact.id.split(':')
  const next = (historyOf(r, fact.id) + (right ? '1' : '0')).slice(-KEEP)
  const today = toDateKey(now)
  const days = Object.fromEntries(Object.entries({ ...r.days, [today]: (r.days?.[today] ?? 0) + 1 }).sort().slice(-DAYS_KEPT))
  return { ...r, days, facts: { ...r.facts, [code]: { ...r.facts[code], [h]: next } }, at: { ...r.at, [code]: now.toISOString() }, mem: { ...r.mem, [code]: { ...r.mem?.[code], [h]: reschedule(memoryOf(r, fact.id), right, dayNumber(now)) } } }
}

/** Local calendar days since 1970, so that a fact comes due in the morning and not at the hour you last saw it. */
export const dayNumber = (at: Date) => Math.floor((at.getTime() - at.getTimezoneOffset() * 60_000) / 86_400_000)

const save = (day: number, m: Memory): Saved => [day, Number(m.stability.toFixed(2)), Number(m.difficulty.toFixed(2))]

/** Answers from before the schedule existed start it on the day their subtopic was last played. */
function memoryOf(r: RecallRecord, id: string): Saved | null {
  const [code, h] = id.split(':')
  const kept = r.mem?.[code]?.[h]
  if (kept) return kept
  const history = historyOf(r, id)
  return history && r.at[code] ? save(dayNumber(new Date(r.at[code])), remember(null, 0, history.endsWith('1'))) : null
}

/** Playing a fact again on the same day proves little, so only a miss changes its schedule then. */
function reschedule(before: Saved | null, right: boolean, today: number): Saved {
  if (!before) return save(today, remember(null, 0, right))
  const [day, stability, difficulty] = before
  if (day >= today && right) return before
  return save(today, remember({ stability, difficulty }, Math.max(0, today - day), right))
}

/** The day a fact comes due, or null when you never played it. */
export function dueDay(r: RecallRecord, fact: Fact): number | null {
  const m = memoryOf(r, fact.id)
  return m && m[0] + daysUntilDue({ stability: m[1], difficulty: m[2] })
}

const ALL = [...factsOf(Object.keys(FACTS)), ...EXTRA_FACTS]

/** Every played fact that is due today or earlier, the ones you are likeliest to have lost first. */
export function dueFacts(r: RecallRecord, now = new Date()): Fact[] {
  const today = dayNumber(now)
  /** Days past due compared with how long the fact lasts. */
  const lost = (f: Fact) => {
    const [day, stability] = memoryOf(r, f.id)!
    return (today - day) / Math.max(0.1, stability)
  }
  return ALL.filter((f) => {
    const due = dueDay(r, f)
    return due !== null && due <= today
  }).sort((a, b) => lost(b) - lost(a))
}

/** When the next facts come due after today, and how many: null when none are waiting. */
export function nextDue(r: RecallRecord, now = new Date()): { inDays: number; count: number } | null {
  const today = dayNumber(now)
  const later = ALL.map((f) => dueDay(r, f)).filter((d): d is number => d !== null && d > today)
  if (!later.length) return null
  const first = Math.min(...later)
  return { inDays: first - today, count: later.filter((d) => d === first).length }
}

/** New facts a day in the daily mix, on top of the due ones. */
export const NEW_IN_MIX = 10
export const MIX_SIZE = 30

/** Today's mix: due facts first, then a few you never played, from the subtopics you finished in Learn. */
export function dailyMix(r: RecallRecord, finished: string[], now = new Date()): { due: Fact[]; fresh: Fact[]; round: Fact[] } {
  const due = dueFacts(r, now)
  const today = dayNumber(now)
  const begun = Object.entries(r.mem ?? {}).reduce((n, [code, facts]) => n + Object.entries(facts).filter(([h, m]) => m[0] === today && (r.facts[code]?.[h]?.length ?? 0) === 1).length, 0)
  // Spread over the subtopics: the first new fact of each, then the second of each.
  const waiting = finished.map((c) => factsOf([c]).filter((f) => strengthOf(r, f) === 'new'))
  const fresh = waiting.flatMap((facts) => facts.map((fact, i) => ({ fact, i }))).sort((a, b) => a.i - b.i).slice(0, Math.max(0, NEW_IN_MIX - begun)).map((x) => x.fact)
  return { due, fresh, round: [...due.slice(0, MIX_SIZE - Math.min(fresh.length, NEW_IN_MIX)), ...fresh].slice(0, MIX_SIZE) }
}

/** Reads whatever is saved, dropping malformed parts and facts that no longer exist. */
export function cleanRecall(raw: unknown): RecallRecord {
  if (!raw || typeof raw !== 'object') return EMPTY_RECALL
  const r = raw as Record<string, unknown>
  const facts: RecallRecord['facts'] = {}
  if (r.facts && typeof r.facts === 'object') {
    for (const [code, saved] of Object.entries(r.facts)) {
      if (!FACTS[code] || !saved || typeof saved !== 'object') continue
      const real = new Set(factsOf([code]).map((f) => f.id))
      const kept = Object.entries(saved).filter((e): e is [string, string] => {
        const [h, v] = e
        return (real.has(`${code}:${h}`) || EXTRA_IDS.has(`${code}:${h}`)) && typeof v === 'string' && /^[01]{1,5}$/.test(v)
      })
      if (kept.length) facts[code] = Object.fromEntries(kept)
    }
  }
  const dates = r.at && typeof r.at === 'object' ? Object.entries(r.at) : []
  const at = Object.fromEntries(dates.filter((e): e is [string, string] => Boolean(facts[e[0]]) && typeof e[1] === 'string' && !Number.isNaN(Date.parse(e[1]))))
  const mem: NonNullable<RecallRecord['mem']> = {}
  if (r.mem && typeof r.mem === 'object') {
    for (const [code, saved] of Object.entries(r.mem)) {
      if (!facts[code] || !saved || typeof saved !== 'object') continue
      const kept = Object.entries(saved).filter((e): e is [string, Saved] => Boolean(facts[code][e[0]]) && Array.isArray(e[1]) && e[1].length === 3 && e[1].every((n) => typeof n === 'number' && Number.isFinite(n)) && e[1][1] > 0)
      if (kept.length) mem[code] = Object.fromEntries(kept)
    }
  }
  const days = r.days && typeof r.days === 'object' ? Object.fromEntries(Object.entries(r.days).filter((e): e is [string, number] => /^\d{4}-\d\d-\d\d$/.test(e[0]) && typeof e[1] === 'number' && e[1] > 0)) : {}
  return { v: 1, facts, at, mem, days, last: Array.isArray(r.last) ? r.last.filter((c): c is string => typeof c === 'string' && Boolean(FACTS[c])) : [] }
}

/**
 * What the Brain Model gets: one result per fact you have played, right or
 * wrong the latest time. Replaying a fact updates it and never adds weight.
 */
export function recallResults(r: RecallRecord): { id: string; code: string; right: boolean; at: string }[] {
  return Object.entries(r.facts).flatMap(([code, facts]) =>
    r.at[code] ? Object.entries(facts).map(([h, answers]) => ({ id: `${code}:${h}`, code, right: answers.endsWith('1'), at: r.at[code] })) : [],
  )
}

export interface Tally {
  total: number
  seen: number
  known: number
  shaky: number
}

export const tallyOf = (r: RecallRecord, codes: string[]): Tally => tallyFacts(r, factsOf(codes))

export function tallyFacts(r: RecallRecord, facts: Fact[]): Tally {
  const t: Tally = { total: 0, seen: 0, known: 0, shaky: 0 }
  for (const f of facts) {
    const s = strengthOf(r, f)
    t.total++
    if (s !== 'new') t.seen++
    if (s === 'known') t.known++
    if (s === 'shaky') t.shaky++
  }
  return t
}

export interface RecallQuestion {
  fact: Fact
  /** Shown big on the card. */
  prompt: string
  answer: string
  /** The answer and wrong ones from the same set, in random order. */
  choices: string[]
}

export const CHOICES = 6

/** Sorting sets are asked left to right only; the others in a random direction. */
export function ask(fact: Fact, rng: () => number = Math.random): RecallQuestion {
  const flip = !fact.set.oneWay && rng() < 0.5
  const prompt = flip ? fact.back : fact.front
  const answer = flip ? fact.front : fact.back
  const wrong = (facts: Fact[]) => shuffle([...new Set(facts.map((f) => (flip ? f.front : f.back)))].filter((x) => x !== answer && x !== prompt && !fact.never?.includes(x)), rng)
  // Themes run across subtopics; up to three wrong choices come from the same one, so they look alike.
  const near = wrong(fact.set.facts.filter((f) => f.code === fact.code)).slice(0, 3)
  const others = [...new Set([...(fact.lure ? [fact.lure] : []), ...near, ...wrong(fact.set.facts)])].slice(0, CHOICES - 1)
  return { fact, prompt, answer, choices: shuffle([answer, ...others], rng) }
}

/** Picks a round: shaky facts first, then new ones, then what you already know. */
export function pickRound(r: RecallRecord, pool: Fact[], size: number, rng: () => number = Math.random): RecallQuestion[] {
  const rank: Record<Strength, number> = { shaky: 0, new: 1, known: 2 }
  const picked = shuffle(pool, rng)
    .sort((a, b) => rank[strengthOf(r, a)] - rank[strengthOf(r, b)])
    .slice(0, size)
  return shuffle(picked, rng).map((f) => ask(f, rng))
}

/** After a miss the fact comes back a few cards later. */
export const RETRY_GAP = 3
export function requeue(queue: RecallQuestion[], at: number, rng: () => number = Math.random): RecallQuestion[] {
  const next = [...queue]
  next.splice(Math.min(at + 1 + RETRY_GAP, next.length), 0, ask(queue[at].fact, rng))
  return next
}

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
