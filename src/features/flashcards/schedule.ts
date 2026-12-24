import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs'
import type { Flashcard, FlashcardSchedule, NewFlashcardReview } from '@/data/types'

/**
 * Spaced repetition with FSRS (the scheduler Anki uses), via the ts-fsrs
 * library. Cards aim for 90% recall when they come due. Fuzz is off so the
 * intervals shown on the buttons are exactly what you get.
 */
const scheduler = fsrs(generatorParameters({ request_retention: 0.9, enable_fuzz: false, maximum_interval: 3650 }))

export type CardRating = 1 | 2 | 3 | 4
export const RATINGS: { rating: CardRating; label: string; key: string; tone: string }[] = [
  { rating: 1, label: 'Again', key: '1', tone: 'bg-danger-soft text-danger border-danger/40' },
  { rating: 2, label: 'Hard', key: '2', tone: 'bg-tint-4-soft text-tint-4 border-tint-4/40' },
  { rating: 3, label: 'Good', key: '3', tone: 'bg-primary-soft text-primary border-primary/40' },
  { rating: 4, label: 'Easy', key: '4', tone: 'bg-tint-1-soft text-tint-1 border-tint-1/40' },
]

/** How early a learning card may be shown when nothing else is due (Anki's learn-ahead limit). */
export const LEARN_AHEAD_MS = 20 * 60_000

/** New cards introduced per day, like Anki's default. */
export const NEW_PER_DAY = 20

function toCard(s: FlashcardSchedule): Card {
  return {
    due: new Date(s.due),
    stability: s.stability,
    difficulty: s.difficulty,
    elapsed_days: s.elapsed_days,
    scheduled_days: s.scheduled_days,
    learning_steps: s.learning_steps,
    reps: s.reps,
    lapses: s.lapses,
    state: s.state as State,
    last_review: s.last_review ? new Date(s.last_review) : undefined,
  }
}

function fromCard(c: Card): FlashcardSchedule {
  return {
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: Math.max(0, Math.round(c.elapsed_days)),
    scheduled_days: Math.max(0, Math.round(c.scheduled_days)),
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as FlashcardSchedule['state'],
    last_review: c.last_review ? c.last_review.toISOString() : null,
  }
}

export function scheduleOf(c: FlashcardSchedule): FlashcardSchedule {
  const { due, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps, lapses, state, last_review } = c
  return { due, stability, difficulty, elapsed_days, scheduled_days, learning_steps, reps, lapses, state, last_review }
}

export function newSchedule(at: Date = new Date()): FlashcardSchedule {
  return fromCard(createEmptyCard(at))
}

/** The card's new schedule and the review log after rating it. */
export function rate(card: FlashcardSchedule, rating: CardRating, at: Date = new Date(), durationMs: number | null = null): { schedule: FlashcardSchedule; log: NewFlashcardReview } {
  const { card: next, log } = scheduler.next(toCard(card), at, rating as Grade)
  return {
    schedule: fromCard(next),
    log: {
      rating,
      state: log.state as FlashcardSchedule['state'],
      due: log.due.toISOString(),
      stability: log.stability,
      difficulty: log.difficulty,
      elapsed_days: Math.max(0, Math.round(log.elapsed_days)),
      last_elapsed_days: Math.max(0, Math.round(log.last_elapsed_days)),
      scheduled_days: Math.max(0, Math.round(log.scheduled_days)),
      learning_steps: log.learning_steps,
      duration_ms: durationMs == null ? null : Math.min(86_400_000, Math.max(0, Math.round(durationMs))),
      review: at.toISOString(),
    },
  }
}

/** What FSRS remembers about a fact: how long it lasts (days) and how hard it is for you. */
export interface Memory {
  stability: number
  difficulty: number
}

/** The memory after a right or wrong answer `days` after the last one; the same scheduler and settings as your cards. */
export function remember(before: Memory | null, days: number, right: boolean): Memory {
  const { stability, difficulty } = scheduler.next_state(before, days, right ? Rating.Good : Rating.Again)
  return { stability, difficulty }
}

/** Whole days until a fact with this memory comes due, at least 1. */
export const daysUntilDue = (m: Memory): number => Math.max(1, scheduler.next_interval(m.stability, 0))

/** When the card would next come back for each rating, as "10m", "3d", "2mo". */
export function previewIntervals(card: FlashcardSchedule, at: Date = new Date()): Record<CardRating, string> {
  const p = scheduler.repeat(toCard(card), at)
  const out = {} as Record<CardRating, string>
  for (const r of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const) out[r as CardRating] = formatInterval(p[r].card.due.getTime() - at.getTime())
  return out
}

export function formatInterval(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000))
  if (min < 60) return `${min}m`
  const h = Math.round(min / 60)
  if (h < 24) return `${h}h`
  const d = Math.round(h / 24)
  if (d < 31) return `${d}d`
  const mo = Math.round(d / 30.4)
  if (mo < 12) return `${mo}mo`
  return `${Math.round((d / 365) * 10) / 10}y`
}

export function isNew(c: Pick<Flashcard, 'state'>) {
  return c.state === 0
}

/** Local midnight that starts the day of `at`. */
export function startOfDay(at: Date): Date {
  const d = new Date(at)
  d.setHours(0, 0, 0, 0)
  return d
}

export interface DueQueue {
  /** Cards to study now, in order: learning steps first, then reviews (oldest due first), then new cards. */
  queue: Flashcard[]
  learning: number
  review: number
  fresh: number
}

/**
 * The cards to study now. Cards in learning come first, then reviews that are
 * due today, then up to `newLeft` new cards (oldest first).
 */
export function dueQueue(cards: Flashcard[], at: Date = new Date(), newLeft = NEW_PER_DAY): DueQueue {
  const now = at.getTime()
  const endOfDay = startOfDay(at).getTime() + 86_400_000
  const active = cards.filter((c) => !c.suspended)
  const learning = active.filter((c) => (c.state === 1 || c.state === 3) && Date.parse(c.due) <= now).sort((a, b) => a.due.localeCompare(b.due))
  const review = active.filter((c) => c.state === 2 && Date.parse(c.due) < endOfDay).sort((a, b) => a.due.localeCompare(b.due))
  const fresh = active.filter(isNew).sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(0, Math.max(0, newLeft))
  // Like Anki: when nothing else is left, cards in learning that come due within 20 minutes are shown early.
  if (!learning.length && !review.length && !fresh.length) {
    const soon = active.filter((c) => (c.state === 1 || c.state === 3) && Date.parse(c.due) <= now + LEARN_AHEAD_MS).sort((a, b) => a.due.localeCompare(b.due))
    return { queue: soon, learning: soon.length, review: 0, fresh: 0 }
  }
  return { queue: [...learning, ...review, ...fresh], learning: learning.length, review: review.length, fresh: fresh.length }
}

/** How many new cards are still allowed today, given today's reviews. */
export function newLeftToday(reviews: { state: number; review: string }[], at: Date = new Date(), perDay = NEW_PER_DAY): number {
  const start = startOfDay(at).toISOString()
  const seen = reviews.filter((r) => r.state === 0 && r.review >= start).length
  return Math.max(0, perDay - seen)
}

/** The next time a learning card in this list comes due (to wait for it), or null. */
export function nextLearningDue(cards: Flashcard[], at: Date = new Date()): string | null {
  const endOfDay = startOfDay(at).getTime() + 86_400_000
  const soon = cards.filter((c) => !c.suspended && (c.state === 1 || c.state === 3) && Date.parse(c.due) > at.getTime() && Date.parse(c.due) < endOfDay).map((c) => c.due).sort()
  return soon[0] ?? null
}
