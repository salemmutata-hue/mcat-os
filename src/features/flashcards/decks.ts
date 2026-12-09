import { DECK_SEPARATOR, inDeck } from '@/data/repository'
import type { Flashcard, FlashcardDeck, FlashcardReview } from '@/data/types'
import { toDateKey, parseDateKey } from '@/lib/dates'
import { NEW_PER_DAY, startOfDay } from './schedule'

/**
 * Anki-style decks. A deck is named by its cards' `deck`; "Parent::Child"
 * nests Child under Parent. Each deck has its own new-cards-per-day limit,
 * which a finish-by date can set for you.
 */

export interface DeckCounts {
  /** New cards allowed today. */
  fresh: number
  /** Cards in (re)learning due today. */
  learn: number
  /** Review cards due today. */
  due: number
}

export interface DeckNode {
  /** Full name, e.g. "MCAT::Biochem". */
  name: string
  /** Last part, e.g. "Biochem". */
  label: string
  depth: number
  children: DeckNode[]
  /** Cards in this deck and every deck under it. */
  cards: Flashcard[]
  counts: DeckCounts
  options: FlashcardDeck | null
}

/** Whole days from `today` to `target`, counting both (at least 1). */
export function daysLeft(target: string, today: string): number {
  const ms = parseDateKey(target).getTime() - parseDateKey(today).getTime()
  return Math.max(1, Math.round(ms / 86_400_000) + 1)
}

/** The deck's new-card limit for today, before subtracting the new cards already seen today. */
export function dailyNewLimit(options: Pick<FlashcardDeck, 'target_date' | 'new_per_day'> | null, newLeft: number, seenToday: number, today: string): number {
  if (options?.target_date) {
    if (options.target_date < today) return newLeft + seenToday
    return Math.ceil((newLeft + seenToday) / daysLeft(options.target_date, today))
  }
  return options?.new_per_day ?? NEW_PER_DAY
}

/** New cards seen today, per exact deck name. */
export function newSeenByDeck(cards: Pick<Flashcard, 'id' | 'deck'>[], reviews: Pick<FlashcardReview, 'card_id' | 'state' | 'review'>[], at: Date = new Date()): Map<string, number> {
  const start = startOfDay(at).toISOString()
  const deckOf = new Map(cards.map((c) => [c.id, c.deck]))
  const out = new Map<string, number>()
  for (const r of reviews) {
    if (r.state !== 0 || r.review < start) continue
    const d = deckOf.get(r.card_id)
    if (d != null) out.set(d, (out.get(d) ?? 0) + 1)
  }
  return out
}

/**
 * The cards that may be studied today: everything except new cards beyond
 * each deck's daily limit (oldest new cards are kept first).
 */
export function studyable(cards: Flashcard[], decks: FlashcardDeck[], reviews: Pick<FlashcardReview, 'card_id' | 'state' | 'review'>[], at: Date = new Date()): Flashcard[] {
  const today = toDateKey(at)
  const seen = newSeenByDeck(cards, reviews, at)
  const opts = new Map(decks.map((d) => [d.name, d]))
  const newByDeck = new Map<string, Flashcard[]>()
  for (const c of cards) if (c.state === 0 && !c.suspended) newByDeck.set(c.deck, [...(newByDeck.get(c.deck) ?? []), c])
  const allowed = new Set<string>()
  for (const [deck, list] of newByDeck) {
    const s = seen.get(deck) ?? 0
    const limit = Math.max(0, dailyNewLimit(opts.get(deck) ?? null, list.length, s, today) - s)
    for (const c of [...list].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(0, limit)) allowed.add(c.id)
  }
  return cards.filter((c) => c.state !== 0 || allowed.has(c.id))
}

/** New, learning and due counts for today (on cards already limited by `studyable`). */
export function countsOf(cards: Flashcard[], at: Date = new Date()): DeckCounts {
  const end = startOfDay(at).getTime() + 86_400_000
  let fresh = 0
  let learn = 0
  let due = 0
  for (const c of cards) {
    if (c.suspended) continue
    if (c.state === 0) fresh++
    else if (Date.parse(c.due) < end) {
      if (c.state === 2) due++
      else learn++
    }
  }
  return { fresh, learn, due }
}

/** Every deck name, with the parents of nested decks added. */
export function allDeckNames(cards: Pick<Flashcard, 'deck'>[], decks: Pick<FlashcardDeck, 'name'>[]): string[] {
  const names = new Set<string>()
  for (const n of [...cards.map((c) => c.deck), ...decks.map((d) => d.name)]) {
    const parts = n.split(DECK_SEPARATOR)
    for (let i = 1; i <= parts.length; i++) names.add(parts.slice(0, i).join(DECK_SEPARATOR))
  }
  return [...names].sort((a, b) => a.localeCompare(b))
}

/** The deck tree, with counts that include nested decks. `studyCards` are the cards from `studyable`. */
export function deckTree(cards: Flashcard[], studyCards: Flashcard[], decks: FlashcardDeck[], at: Date = new Date()): DeckNode[] {
  const opts = new Map(decks.map((d) => [d.name, d]))
  const names = allDeckNames(cards, decks)
  const make = (name: string, depth: number): DeckNode => {
    const children = names.filter((n) => n.startsWith(name + DECK_SEPARATOR) && !n.slice(name.length + DECK_SEPARATOR.length).includes(DECK_SEPARATOR)).map((n) => make(n, depth + 1))
    return {
      name,
      label: name.split(DECK_SEPARATOR).at(-1)!,
      depth,
      children,
      cards: cards.filter((c) => inDeck(c.deck, name)),
      counts: countsOf(studyCards.filter((c) => inDeck(c.deck, name)), at),
      options: opts.get(name) ?? null,
    }
  }
  return names.filter((n) => !n.includes(DECK_SEPARATOR)).map((n) => make(n, 0))
}

/** Review cards due by the end of today in these cards (what "Postpone" moves). */
export function dueReviews(cards: Flashcard[], at: Date = new Date()): Flashcard[] {
  const end = startOfDay(at).getTime() + 86_400_000
  return cards.filter((c) => !c.suspended && c.state === 2 && Date.parse(c.due) < end)
}

/** "12 new a day to finish by Dec 20" for a deck with a finish-by date. */
export function targetSummary(node: Pick<DeckNode, 'name' | 'cards' | 'options'>, reviews: Pick<FlashcardReview, 'card_id' | 'state' | 'review'>[], at: Date = new Date()): string | null {
  const t = node.options?.target_date
  if (!t) return null
  const today = toDateKey(at)
  const own = node.cards.filter((c) => c.deck === node.name)
  const left = own.filter((c) => c.state === 0 && !c.suspended).length
  const seen = newSeenByDeck(own, reviews, at).get(node.name) ?? 0
  const when = parseDateKey(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  if (left === 0) return `All new cards started · goal ${when}`
  if (t < today) return `Goal ${when} has passed · ${left} new left`
  return `${dailyNewLimit(node.options, left, seen, today)} new a day to finish by ${when}`
}
