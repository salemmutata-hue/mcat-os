import { shuffle } from '@/features/confusions/confusions'
import { PSYCH_SOC_CODES, PSYCH_SOC_TERMS, termRef, type PsychSocTerm } from '@/features/flashcards/psychSocTerms'

/**
 * Spot the concept: read a short everyday story and pick the Psych/Soc term
 * it shows, the way MCAT Psych/Soc questions work. Stories come from the
 * starter term list; your answers are kept per term in profile preferences.
 */
export interface SpotItem {
  code: string
  term: PsychSocTerm & { story: string }
}

export interface SpotQuestion {
  item: SpotItem
  /** Four terms, one of them right, in random order. */
  choices: SpotItem[]
}

export interface TermScore {
  right: number
  wrong: number
  last: 'right' | 'wrong'
  at: string
}

export interface SpotRecord {
  /** Keyed by termRef(code, id). */
  terms: Record<string, TermScore>
  rounds: number
}

export const EMPTY_SPOT: SpotRecord = { terms: {}, rounds: 0 }
export const ROUND_SIZE = 10
export const CHOICES = 4

export type SpotMode = 'mixed' | 'missed' | 'new'

const refOf = (it: SpotItem) => termRef(it.code, it.term.id)

/** Every term that has a story, optionally only in some AAMC areas. */
export function spotItems(codes: string[] = PSYCH_SOC_CODES): SpotItem[] {
  return codes.flatMap((code) =>
    (PSYCH_SOC_TERMS[code] ?? []).filter((t): t is SpotItem['term'] => Boolean(t.story)).map((term) => ({ code, term })),
  )
}

/** Terms whose last answer was wrong. */
export function missedItems(rec: SpotRecord, codes?: string[]): SpotItem[] {
  return spotItems(codes).filter((it) => rec.terms[refOf(it)]?.last === 'wrong')
}

/** Terms you haven't answered yet. */
export function newItems(rec: SpotRecord, codes?: string[]): SpotItem[] {
  return spotItems(codes).filter((it) => !rec.terms[refOf(it)])
}

/**
 * Wrong choices for one story: other terms from the same area first (they are
 * the ones that look alike), then from other areas if the area is too small.
 */
export function distractors(item: SpotItem, n = CHOICES - 1, rng: () => number = Math.random): SpotItem[] {
  const all = spotItems()
  const same = shuffle(all.filter((it) => it.code === item.code && it.term.id !== item.term.id), rng)
  const other = shuffle(all.filter((it) => it.code !== item.code), rng)
  return [...same, ...other].slice(0, n)
}

/** A round of questions. Missed mode only uses misses; new mode only unseen terms. */
export function buildRound(opts: { codes?: string[]; mode?: SpotMode; rec?: SpotRecord; size?: number; rng?: () => number } = {}): SpotQuestion[] {
  const { codes, mode = 'mixed', rec = EMPTY_SPOT, size = ROUND_SIZE, rng = Math.random } = opts
  let pool: SpotItem[]
  if (mode === 'missed') pool = missedItems(rec, codes)
  else if (mode === 'new') pool = newItems(rec, codes)
  else {
    // Mixed: misses and unseen terms first, then the rest, so a round always teaches something.
    const all = shuffle(spotItems(codes), rng)
    const weight = (it: SpotItem) => {
      const s = rec.terms[refOf(it)]
      return !s ? 1 : s.last === 'wrong' ? 0 : 2
    }
    pool = [...all].sort((a, b) => weight(a) - weight(b))
  }
  const picked = mode === 'mixed' ? pool.slice(0, size) : shuffle(pool, rng).slice(0, size)
  return shuffle(picked, rng).map((item) => ({ item, choices: shuffle([item, ...distractors(item, CHOICES - 1, rng)], rng) }))
}

/** Records one answer. */
export function recordAnswer(rec: SpotRecord, item: SpotItem, right: boolean, at = new Date().toISOString()): SpotRecord {
  const ref = refOf(item)
  const prev = rec.terms[ref] ?? { right: 0, wrong: 0, last: 'right' as const, at }
  return {
    ...rec,
    terms: { ...rec.terms, [ref]: { right: prev.right + (right ? 1 : 0), wrong: prev.wrong + (right ? 0 : 1), last: right ? 'right' : 'wrong', at } },
  }
}

export interface AreaStat {
  code: string
  /** Terms with a story in this area. */
  terms: number
  /** Terms you have answered at least once. */
  seen: number
  answers: number
  right: number
  /** Terms whose last answer was wrong. */
  missed: number
}

/** Your answers per AAMC area, from real answers only. */
export function areaStats(rec: SpotRecord): AreaStat[] {
  return PSYCH_SOC_CODES.map((code) => {
    const items = spotItems([code])
    const scores = items.map((it) => rec.terms[refOf(it)]).filter((s): s is TermScore => Boolean(s))
    return {
      code,
      terms: items.length,
      seen: scores.length,
      answers: scores.reduce((n, s) => n + s.right + s.wrong, 0),
      right: scores.reduce((n, s) => n + s.right, 0),
      missed: scores.filter((s) => s.last === 'wrong').length,
    }
  })
}

const REF_RE = /^psychsoc:\d{1,2}[A-Z]:[\w-]{1,60}$/
const count = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), 100000) : 0)

/** Reads the saved record, dropping anything malformed. */
export function cleanSpot(raw: unknown): SpotRecord {
  if (!raw || typeof raw !== 'object') return EMPTY_SPOT
  const r = raw as Record<string, unknown>
  const terms: Record<string, TermScore> = {}
  if (r.terms && typeof r.terms === 'object') {
    for (const [ref, v] of Object.entries(r.terms as Record<string, unknown>)) {
      if (!REF_RE.test(ref) || !v || typeof v !== 'object') continue
      const o = v as Record<string, unknown>
      const right = count(o.right)
      const wrong = count(o.wrong)
      if (!right && !wrong) continue
      terms[ref] = { right, wrong, last: o.last === 'wrong' ? 'wrong' : 'right', at: typeof o.at === 'string' ? o.at.slice(0, 40) : '' }
    }
  }
  return { terms, rounds: count(r.rounds) }
}
