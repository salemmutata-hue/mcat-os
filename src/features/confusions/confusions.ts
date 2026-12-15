import type { Mistake, QuestionAttempt, Topic } from '@/data/types'
import { CONFUSIONS, type ConfusionPair } from './library'

/** A piece of your own writing about a miss: a mistake note or what you wrote on an attempt. */
export interface MissText {
  text: string
  at: string
}

/** Everything you wrote about your misses. */
export function missTexts(mistakes: Mistake[], attempts: QuestionAttempt[], topics: Topic[] = []): MissText[] {
  const topicName = new Map(topics.map((t) => [t.id, t.name]))
  const out: MissText[] = []
  for (const m of mistakes) {
    const text = [m.description, m.lesson ?? '', m.topic_id ? (topicName.get(m.topic_id) ?? '') : ''].join(' ').trim()
    if (text) out.push({ text, at: m.created_at })
  }
  for (const a of attempts) {
    if (a.is_correct) continue
    const text = [a.what_confused ?? '', a.my_reasoning ?? '', a.what_learned ?? '', a.topic_id ? (topicName.get(a.topic_id) ?? '') : ''].join(' ').trim()
    if (text) out.push({ text, at: a.attempted_at })
  }
  return out
}

const norm = (s: string) => s.toLowerCase().replace(/[‐-―]/g, '-')

export interface PairSuggestion {
  pair: ConfusionPair
  /** How many of your misses mention it. */
  hits: number
  /** A short quote from the most recent one. */
  example: string
}

function snippet(text: string, max = 110) {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > max ? `${t.slice(0, max - 1)}…` : t
}

/** Built-in comparisons your misses point to, most-mentioned first. */
export function suggestPairs(texts: MissText[], pairs: ConfusionPair[] = CONFUSIONS): PairSuggestion[] {
  const out: PairSuggestion[] = []
  for (const pair of pairs) {
    const hits = texts.filter((t) => pair.keywords.some((k) => norm(t.text).includes(k)))
    if (!hits.length) continue
    const latest = [...hits].sort((x, y) => y.at.localeCompare(x.at))[0]
    out.push({ pair, hits: hits.length, example: snippet(latest.text) })
  }
  return out.sort((x, y) => y.hits - x.hits || x.pair.title.localeCompare(y.pair.title))
}

export interface NewPairIdea {
  a: string
  b: string
  hits: number
  example: string
}

const PATTERNS = [
  /\b(?:confused|confusing|confuse|mixed up|mix up|mixing up)\s+(?:the\s+)?(.{2,40}?)\s+(?:with|and)\s+(?:the\s+)?(.{2,40}?)(?=[.,;:!?)]|\s+(?:again|because|since|when|but)\b|$)/gi,
  /\b(?:chose|picked|thought it was|said|used|wrote)\s+(?:the\s+)?(.{2,40}?)\s+instead of\s+(?:the\s+)?(.{2,40}?)(?=[.,;:!?)]|\s+(?:again|because|since|when|but)\b|$)/gi,
  /\b([a-z0-9][\w'’-]*(?:\s[\w'’-]+){0,2})\s+(?:vs\.?|versus)\s+([\w'’-]+(?:\s[\w'’-]+){0,2})/gi,
]

const tidy = (s: string) =>
  s
    .replace(/^(?:a|an|the|my|that)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim()

/** True when both terms already fall inside one built-in pair. */
function covered(a: string, b: string, pairs: ConfusionPair[]) {
  const x = norm(a)
  const y = norm(b)
  return pairs.some((p) => p.keywords.some((k) => x.includes(k) || k.includes(x)) && p.keywords.some((k) => y.includes(k) || k.includes(y)))
}

/**
 * New comparisons your own words suggest: "confused X with Y", "picked X
 * instead of Y", "X vs Y". Skips pairs the library already covers and the
 * ones you've already made.
 */
export function suggestNewPairs(texts: MissText[], existing: { a: string; b: string }[] = [], pairs: ConfusionPair[] = CONFUSIONS): NewPairIdea[] {
  const found = new Map<string, NewPairIdea>()
  const mine = new Set(existing.map((p) => [norm(p.a), norm(p.b)].sort().join('|')))
  for (const t of texts) {
    for (const re of PATTERNS) {
      for (const m of t.text.matchAll(re)) {
        const a = tidy(m[1])
        const b = tidy(m[2])
        if (a.length < 2 || b.length < 2 || norm(a) === norm(b)) continue
        if (/^(it|this|that|them|one|other)$/i.test(a) || /^(it|this|that|them|one|other)$/i.test(b)) continue
        const key = [norm(a), norm(b)].sort().join('|')
        if (mine.has(key) || covered(a, b, pairs)) continue
        const prev = found.get(key)
        if (prev) prev.hits++
        else found.set(key, { a, b, hits: 1, example: snippet(t.text) })
      }
    }
  }
  return [...found.values()].sort((x, y) => y.hits - x.hits).slice(0, 8)
}

// ---------- your record and your own comparisons (profiles.preferences.confusions) ----------

export interface CustomPair {
  id: string
  a: string
  b: string
  /** How to tell them apart. */
  tell: string
  rows: { aspect: string; a: string; b: string }[]
  traps: string
  created: string
}

export interface ConfusionRecord {
  v: 1
  /** [right, tried] in the sorting game per pair. */
  scores: Record<string, [number, number]>
  custom: CustomPair[]
}

export const EMPTY_CONFUSIONS: ConfusionRecord = { v: 1, scores: {}, custom: [] }
export const MAX_CUSTOM = 30
export const LIMITS = { name: 60, tell: 240, aspect: 60, cell: 200, rows: 8, traps: 600 }

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

export function cleanConfusions(raw: unknown): ConfusionRecord {
  if (!raw || typeof raw !== 'object') return EMPTY_CONFUSIONS
  const r = raw as Record<string, unknown>
  const scores: Record<string, [number, number]> = {}
  if (r.scores && typeof r.scores === 'object') {
    for (const [id, v] of Object.entries(r.scores as Record<string, unknown>)) {
      if (!Array.isArray(v) || v.length !== 2 || !/^[\w-]{1,60}$/.test(id)) continue
      const [a, b] = v.map((x) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0))
      scores[id] = [Math.min(a, b), b]
    }
  }
  const custom: CustomPair[] = []
  if (Array.isArray(r.custom)) {
    for (const c of r.custom.slice(0, MAX_CUSTOM)) {
      if (!c || typeof c !== 'object') continue
      const x = c as Record<string, unknown>
      const a = str(x.a, LIMITS.name).trim()
      const b = str(x.b, LIMITS.name).trim()
      const id = str(x.id, 60)
      if (!a || !b || !/^[\w-]{1,60}$/.test(id)) continue
      const rows = Array.isArray(x.rows)
        ? x.rows
            .slice(0, LIMITS.rows)
            .map((row) => {
              const o = (row ?? {}) as Record<string, unknown>
              return { aspect: str(o.aspect, LIMITS.aspect), a: str(o.a, LIMITS.cell), b: str(o.b, LIMITS.cell) }
            })
            .filter((row) => row.aspect || row.a || row.b)
        : []
      custom.push({ id, a, b, tell: str(x.tell, LIMITS.tell), rows, traps: str(x.traps, LIMITS.traps), created: str(x.created, 40) })
    }
  }
  return { v: 1, scores, custom }
}

export function recordSort(rec: ConfusionRecord, id: string, right: number, tried: number): ConfusionRecord {
  const [r, t] = rec.scores[id] ?? [0, 0]
  return { ...rec, scores: { ...rec.scores, [id]: [r + right, t + tried] } }
}

/** Shuffles a copy (Fisher–Yates). */
export function shuffle<T>(list: T[], rng: () => number = Math.random): T[] {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
