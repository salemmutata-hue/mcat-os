import type { Flashcard, NewFlashcard } from '@/data/types'
import type { AnkiNoteInfo, NewAnkiNote } from '@/lib/ankiConnect'
import { ankiHtmlToText } from './apkg'

/**
 * Two-way sync of card text between MCAT OS and Anki (through AnkiConnect).
 *
 * - A card and an Anki note are linked when the card came from that note
 *   (source_ref "anki:<noteId>:…", as .apkg import and pull both write) or
 *   the note carries the tag "mcatos::<card id>" (written when we push).
 * - New cards in the decks you pick go to Anki; new notes in the Anki decks
 *   you pick come here.
 * - For linked pairs, what each side looked like at the last sync is kept on
 *   this device. If only one side changed since then, the change is copied
 *   over; if both changed you choose. Without a record, a difference is a
 *   choice too.
 * - Nothing is ever deleted on either side. Review history stays in each app.
 */

export const LINK_TAG = 'mcatos::'
export const SYNC_TAG = 'mcat-os'
const BASE_KEY = 'mcat-os:anki-sync'

export interface AnkiNoteInDeck extends AnkiNoteInfo {
  deck: string
}

export interface SyncSides {
  front: string
  back: string
}

export interface LinkedPair {
  card: Flashcard
  note: AnkiNoteInDeck
  /** The note's first two field names (Front/Back for Basic). */
  frontField: string
  backField: string
  anki: SyncSides
}

export interface SyncPlan {
  toAnki: { card: Flashcard; note: NewAnkiNote }[]
  toApp: { note: AnkiNoteInDeck; card: NewFlashcard }[]
  /** Anki changed since the last sync: update the card. */
  updateApp: LinkedPair[]
  /** The card changed since the last sync: update the note. */
  updateAnki: LinkedPair[]
  conflicts: LinkedPair[]
  same: LinkedPair[]
  /** Skipped, with why (cloze notes, notes with pictures or sounds we can't edit as text…). */
  skipped: { what: string; why: string }[]
}

/** Card text → Anki field HTML. */
export function textToAnkiHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')
}

export function noteSides(note: AnkiNoteInfo): { front: string; back: string; frontField: string; backField: string } | null {
  const f = Object.entries(note.fields).sort((a, b) => a[1].order - b[1].order)
  if (f.length < 2) return null
  return { front: ankiHtmlToText(f[0][1].value), back: ankiHtmlToText(f[1][1].value), frontField: f[0][0], backField: f[1][0] }
}

/** Anki note id a card is linked to, from its source. */
export function linkedNoteId(card: Pick<Flashcard, 'source_ref'>): number | null {
  const m = /^anki:(\d+)(?::|$)/.exec(card.source_ref ?? '')
  return m ? Number(m[1]) : null
}

const hasMedia = (html: string) => /<img|\[sound:/i.test(html)
const isCloze = (n: AnkiNoteInfo) => /cloze/i.test(n.modelName) || Object.values(n.fields).some((x) => /\{\{c\d+::/.test(x.value))

/** "front\u0000back" for a pair of sides, the record kept per link. */
/** What a card's text looks like after a trip through Anki (for the record after a push). */
export function roundTrip(s: SyncSides): SyncSides {
  return { front: ankiHtmlToText(textToAnkiHtml(s.front)), back: ankiHtmlToText(textToAnkiHtml(s.back)) }
}

export function sideKey(s: SyncSides): string {
  return `${s.front}\u0000${s.back}`
}

/** Per link: [card text, note text] as they were at the last sync. */
export type Baseline = Record<string, [string, string]>

export function loadBaseline(): Baseline {
  try {
    return JSON.parse(localStorage.getItem(BASE_KEY) ?? '{}') as Baseline
  } catch {
    return {}
  }
}

export function saveBaseline(b: Baseline) {
  localStorage.setItem(BASE_KEY, JSON.stringify(b))
}

export const pairKey = (cardId: string, noteId: number) => `${cardId}:${noteId}`

export function planSync(opts: {
  cards: Flashcard[]
  notes: AnkiNoteInDeck[]
  /** MCAT OS decks whose new cards go to Anki (a deck includes its subdecks). */
  pushDecks: string[]
  /** Anki decks whose new notes come here (notes are fetched per picked deck). */
  pullDecks: string[]
  model: { name: string; front: string; back: string }
  baseline: Baseline
}): SyncPlan {
  const plan: SyncPlan = { toAnki: [], toApp: [], updateApp: [], updateAnki: [], conflicts: [], same: [], skipped: [] }
  const cardsById = new Map(opts.cards.map((c) => [c.id, c]))
  const notesById = new Map(opts.notes.map((n) => [n.noteId, n]))
  const linkedCards = new Set<string>()
  const linkedNotes = new Set<number>()
  const pairs: { card: Flashcard; note: AnkiNoteInDeck }[] = []

  for (const n of opts.notes) {
    const tag = n.tags.find((t) => t.startsWith(LINK_TAG))
    const card = tag ? cardsById.get(tag.slice(LINK_TAG.length)) : undefined
    if (card && !linkedCards.has(card.id)) {
      pairs.push({ card, note: n })
      linkedCards.add(card.id)
      linkedNotes.add(n.noteId)
    }
  }
  for (const c of opts.cards) {
    if (linkedCards.has(c.id)) continue
    const id = linkedNoteId(c)
    if (id == null) continue
    linkedCards.add(c.id) // linked even if its note isn't in the picked decks: never push it as new
    const n = notesById.get(id)
    if (n && !linkedNotes.has(n.noteId)) {
      pairs.push({ card: c, note: n })
      linkedNotes.add(n.noteId)
    }
  }

  for (const { card, note } of pairs) {
    const sides = noteSides(note)
    if (!sides) {
      plan.skipped.push({ what: card.front.slice(0, 60), why: 'The Anki note has only one field.' })
      continue
    }
    const pair: LinkedPair = { card, note, frontField: sides.frontField, backField: sides.backField, anki: { front: sides.front, back: sides.back } }
    const app = sideKey(card)
    const ank = sideKey(pair.anki)
    const base = opts.baseline[pairKey(card.id, note.noteId)]
    const appChanged = base ? base[0] !== app : app !== ank
    const ankiChanged = base ? base[1] !== ank : app !== ank
    if (!appChanged && !ankiChanged) {
      plan.same.push(pair)
      continue
    }
    if (!base && app === ank) {
      plan.same.push(pair)
      continue
    }
    const media = hasMedia(note.fields[sides.frontField].value) || hasMedia(note.fields[sides.backField].value)
    const cloze = isCloze(note)
    if (ankiChanged && !appChanged) plan.updateApp.push(pair)
    else if (appChanged && !ankiChanged && !media && !cloze) plan.updateAnki.push(pair)
    else if (appChanged && !ankiChanged) plan.skipped.push({ what: card.front.slice(0, 60), why: cloze ? 'Cloze notes are edited in Anki only.' : 'This note has pictures or sounds; edit it in Anki.' })
    else plan.conflicts.push(pair)
  }

  const inDecks = (deck: string, list: string[]) => list.some((d) => deck === d || deck.startsWith(d + '::'))
  for (const c of opts.cards) {
    if (linkedCards.has(c.id) || c.suspended || !inDecks(c.deck, opts.pushDecks)) continue
    if (/\[(image|audio):/.test(c.front + c.back)) {
      plan.skipped.push({ what: c.front.slice(0, 60), why: 'Cards with pictures or sounds stay in MCAT OS.' })
      continue
    }
    plan.toAnki.push({
      card: c,
      note: { deckName: c.deck, modelName: opts.model.name, fields: { [opts.model.front]: textToAnkiHtml(c.front), [opts.model.back]: textToAnkiHtml(c.back) }, tags: [SYNC_TAG, `${LINK_TAG}${c.id}`] },
    })
  }

  for (const n of opts.notes) {
    if (linkedNotes.has(n.noteId) || n.tags.some((t) => t.startsWith(LINK_TAG)) || !inDecks(n.deck, opts.pullDecks)) continue
    const sides = noteSides(n)
    if (!sides || !sides.front.trim() || !sides.back.trim()) {
      plan.skipped.push({ what: sides?.front.slice(0, 60) || `Anki note ${n.noteId}`, why: 'Empty front or back.' })
      continue
    }
    if (isCloze(n)) {
      plan.skipped.push({ what: sides.front.slice(0, 60), why: 'Cloze notes: import them with the .apkg file instead.' })
      continue
    }
    plan.toApp.push({
      note: n,
      card: { front: sides.front.slice(0, 5000), back: sides.back.slice(0, 10000), deck: n.deck, source: 'anki', source_ref: `anki:${n.noteId}:0`, tags: n.tags.filter((t) => t !== SYNC_TAG).slice(0, 20) },
    })
  }
  return plan
}

export function planCounts(p: SyncPlan) {
  return { toAnki: p.toAnki.length, toApp: p.toApp.length, updateApp: p.updateApp.length, updateAnki: p.updateAnki.length, conflicts: p.conflicts.length, same: p.same.length, skipped: p.skipped.length }
}

export type Choice = 'app' | 'anki' | 'skip'

export interface SyncResult {
  addedToAnki: number
  addedHere: number
  updatedHere: number
  updatedInAnki: number
  refused: number
}

/**
 * Carries out a plan. `choices` settles conflicts: 'app' keeps the MCAT OS
 * text (and copies it to Anki), 'anki' keeps Anki's, 'skip' leaves both.
 */
export async function runSync(
  plan: SyncPlan,
  choices: Record<string, Choice>,
  anki: Pick<import('@/lib/ankiConnect').AnkiConnect, 'createDeck' | 'addNotes' | 'updateNoteFields'>,
  repo: Pick<import('@/data/repository').Repository, 'createFlashcards' | 'updateFlashcard'>,
  baseline: Baseline,
  onStep: (s: string) => void = () => {},
): Promise<SyncResult> {
  const out: SyncResult = { addedToAnki: 0, addedHere: 0, updatedHere: 0, updatedInAnki: 0, refused: 0 }
  const record = (cardId: string, noteId: number, app: SyncSides, ank: SyncSides) => (baseline[pairKey(cardId, noteId)] = [sideKey(app), sideKey(ank)])

  for (const p of plan.same) record(p.card.id, p.note.noteId, p.card, p.anki)

  if (plan.toAnki.length) {
    onStep(`Adding ${plan.toAnki.length} card(s) to Anki…`)
    for (const deck of new Set(plan.toAnki.map((x) => x.note.deckName))) await anki.createDeck(deck)
    const ids = await anki.addNotes(plan.toAnki.map((x) => x.note))
    ids.forEach((id, i) => {
      const c = plan.toAnki[i].card
      if (id == null) out.refused++
      else {
        out.addedToAnki++
        record(c.id, id, c, roundTrip(c))
      }
    })
  }

  if (plan.toApp.length) {
    onStep(`Adding ${plan.toApp.length} Anki note(s) here…`)
    for (let i = 0; i < plan.toApp.length; i += 200) {
      const chunk = plan.toApp.slice(i, i + 200)
      const saved = await repo.createFlashcards(chunk.map((x) => x.card))
      saved.forEach((c, j) => {
        const sides = noteSides(chunk[j].note)!
        record(c.id, chunk[j].note.noteId, c, sides)
      })
      out.addedHere += saved.length
    }
  }

  const toHere = [...plan.updateApp, ...plan.conflicts.filter((p) => choices[pairKey(p.card.id, p.note.noteId)] === 'anki')]
  const toAnki = [...plan.updateAnki, ...plan.conflicts.filter((p) => choices[pairKey(p.card.id, p.note.noteId)] === 'app')]
  if (toHere.length) onStep(`Updating ${toHere.length} card(s) from Anki…`)
  for (const p of toHere) {
    const c = await repo.updateFlashcard(p.card.id, { front: p.anki.front.slice(0, 5000), back: p.anki.back.slice(0, 10000) })
    record(c.id, p.note.noteId, c, p.anki)
    out.updatedHere++
  }
  if (toAnki.length) onStep(`Updating ${toAnki.length} note(s) in Anki…`)
  for (const p of toAnki) {
    await anki.updateNoteFields(p.note.noteId, { [p.frontField]: textToAnkiHtml(p.card.front), [p.backField]: textToAnkiHtml(p.card.back) })
    record(p.card.id, p.note.noteId, p.card, roundTrip(p.card))
    out.updatedInAnki++
  }
  return out
}
