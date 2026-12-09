import { categoryTitle } from '@/data/curriculum'
import type { Flashcard, FlashcardReview, NewStudyTask } from '@/data/types'
import { addDays, toDateKey } from '@/lib/dates'
import { cardPreview } from './cardMedia'

/**
 * Which kinds of cards you keep missing. A card counts as "hard" when you've
 * forgotten it 3+ times (Anki calls these leeches) or pressed Again on it
 * twice or more in the last 30 days. Hard cards are grouped by AAMC
 * category, else by deck.
 */

export const LEECH_LAPSES = 3
export const RECENT_AGAINS = 2

export interface HardGroup {
  key: string
  label: string
  /** AAMC code when grouped by category. */
  code: string | null
  cards: Flashcard[]
  /** Forgotten count across the group's cards. */
  lapses: number
  againsRecent: number
}

export function recentAgains(reviews: Pick<FlashcardReview, 'card_id' | 'rating' | 'review'>[], at: Date = new Date()): Map<string, number> {
  const since = addDays(at, -30).toISOString()
  const out = new Map<string, number>()
  for (const r of reviews) if (r.rating === 1 && r.review >= since) out.set(r.card_id, (out.get(r.card_id) ?? 0) + 1)
  return out
}

export function hardCards(cards: Flashcard[], reviews: Pick<FlashcardReview, 'card_id' | 'rating' | 'review'>[], at: Date = new Date()): Flashcard[] {
  const again = recentAgains(reviews, at)
  return cards.filter((c) => c.lapses >= LEECH_LAPSES || (again.get(c.id) ?? 0) >= RECENT_AGAINS)
}

export function hardGroups(cards: Flashcard[], reviews: Pick<FlashcardReview, 'card_id' | 'rating' | 'review'>[], at: Date = new Date()): HardGroup[] {
  const again = recentAgains(reviews, at)
  const groups = new Map<string, HardGroup>()
  for (const c of hardCards(cards, reviews, at)) {
    const key = c.category_code ? `cat:${c.category_code}` : `deck:${c.deck}`
    const g = groups.get(key) ?? {
      key,
      label: c.category_code ? `${c.category_code} · ${categoryTitle(c.category_code)}` : c.deck.split('::').join(' › '),
      code: c.category_code,
      cards: [],
      lapses: 0,
      againsRecent: 0,
    }
    g.cards.push(c)
    g.lapses += c.lapses
    g.againsRecent += again.get(c.id) ?? 0
    groups.set(key, g)
  }
  return [...groups.values()].sort((a, b) => b.cards.length - a.cards.length || b.lapses - a.lapses || a.label.localeCompare(b.label))
}

/** Planner tasks for a group: review the content today, drill the cards tomorrow. */
export function planForGroup(g: HardGroup, at: Date = new Date()): NewStudyTask[] {
  const examples = g.cards.slice(0, 5).map((c) => `• ${cardPreview(c.front).split('\n')[0].slice(0, 120)}`).join('\n')
  const topicId = g.cards.find((c) => c.topic_id)?.topic_id ?? null
  return [
    {
      title: `Review ${g.label}`.slice(0, 200),
      task_type: 'content_review',
      priority: 'high',
      scheduled_date: toDateKey(at),
      estimated_minutes: 30,
      topic_id: topicId,
      resource_note: 'From your flashcards: cards you keep forgetting',
      notes: `${g.cards.length} hard card${g.cards.length === 1 ? '' : 's'}, forgotten ${g.lapses} time${g.lapses === 1 ? '' : 's'} in all. For example:\n${examples}`.slice(0, 5000),
    },
    {
      title: `Flashcards: ${g.cards.length} hard card${g.cards.length === 1 ? '' : 's'} in ${g.code ?? g.label}`.slice(0, 200),
      task_type: 'flashcards',
      priority: 'medium',
      scheduled_date: toDateKey(addDays(at, 1)),
      estimated_minutes: 15,
      topic_id: topicId,
      resource_note: 'Flashcards → Hard cards → Explain / Mnemonic',
      notes: 'Ask for an explanation or a mnemonic on each, and add the good ones to the card.',
    },
  ]
}

export type HelpMode = 'explain' | 'mnemonic'
export const HELP_LABEL: Record<HelpMode, string> = { explain: 'AI explanation', mnemonic: 'AI mnemonic' }

/** The note added to a card's Extra field, labelled as AI-written. */
export function extraWithHelp(extra: string | null | undefined, mode: HelpMode, text: string): string {
  const block = `${mode === 'mnemonic' ? '💡' : '🤖'} ${HELP_LABEL[mode]} (AI-written, general knowledge):\n${text.trim()}`
  return (extra?.trim() ? `${extra.trim()}\n\n${block}` : block).slice(0, 10000)
}

