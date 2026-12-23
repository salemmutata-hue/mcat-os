import { shuffle } from '@/features/confusions/confusions'
import { FACTS, factsOf, type Fact } from './facts'
import { THEME_FACTS } from './themes/themes'

/**
 * Quick Recall: fast rounds of tiny facts, like an amino acid quiz but for
 * every AAMC subtopic. Answers are kept per fact in profiles.preferences
 * (`quickRecall`), so there is no table. The themed quizzes are kept the same
 * way, under the subtopic each card belongs to.
 */
export interface RecallRecord {
  v: 1
  /** Subtopic code → fact hash → your last answers, oldest first: 1 right, 0 wrong. */
  facts: Record<string, Record<string, string>>
  /** Subtopic code → when you last answered one of its facts (ISO). */
  at: Record<string, string>
  /** The subtopics of your last round, to start the next one with. */
  last: string[]
}

const THEME_IDS = new Set(THEME_FACTS.map((f) => f.id))
export const EMPTY_RECALL: RecallRecord = { v: 1, facts: {}, at: {}, last: [] }
const KEEP = 5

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
  return { ...r, facts: { ...r.facts, [code]: { ...r.facts[code], [h]: next } }, at: { ...r.at, [code]: now.toISOString() } }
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
        return (real.has(`${code}:${h}`) || THEME_IDS.has(`${code}:${h}`)) && typeof v === 'string' && /^[01]{1,5}$/.test(v)
      })
      if (kept.length) facts[code] = Object.fromEntries(kept)
    }
  }
  const dates = r.at && typeof r.at === 'object' ? Object.entries(r.at) : []
  const at = Object.fromEntries(dates.filter((e): e is [string, string] => Boolean(facts[e[0]]) && typeof e[1] === 'string' && !Number.isNaN(Date.parse(e[1]))))
  return { v: 1, facts, at, last: Array.isArray(r.last) ? r.last.filter((c): c is string => typeof c === 'string' && Boolean(FACTS[c])) : [] }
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
