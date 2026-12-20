import type { TrainingEntry } from '@/data/types'
import { BUILT_IN, type ChairItem, type TrapQuestion, type WorkshopPassage } from './workshopContent'

/**
 * Author's chair and CARS trap training: the seven kinds of CARS wrong
 * answers, AI-made rounds kept on this device, and stats from your log.
 */
export type CarsTrapId = 'extreme' | 'unsupported' | 'outside_knowledge' | 'half_right' | 'misrepresented' | 'scope_shift' | 'contradicts'

export interface CarsTrap {
  id: CarsTrapId
  label: string
  emoji: string
  tint: string
  bar: string
  looks: string
  test: string
}

export const CARS_TRAPS: CarsTrap[] = [
  { id: 'extreme', label: 'Extreme answer', emoji: '📣', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1', looks: '“All”, “never”, “only”, “proves”: stronger than anything the author said.', test: 'Find the author’s own hedge words (“often”, “some”, “may”) and compare.' },
  { id: 'unsupported', label: 'Unsupported conclusion', emoji: '🧱', tint: 'bg-tint-2-soft text-tint-2', bar: 'bg-tint-2', looks: 'Sounds reasonable and on topic, but no line in the passage backs it.', test: 'Point to the line. No line, no answer.' },
  { id: 'outside_knowledge', label: 'Outside knowledge', emoji: '🌐', tint: 'bg-tint-3-soft text-tint-3', bar: 'bg-tint-3', looks: 'True in the real world (or feels true), but comes from you, not the passage.', test: 'Ask: would someone who only read this passage know this?' },
  { id: 'half_right', label: 'Partly correct', emoji: '🌗', tint: 'bg-tint-4-soft text-tint-4', bar: 'bg-tint-4', looks: 'Starts with something the passage says, then adds a part that is wrong.', test: 'Check every clause. One wrong half makes the whole choice wrong.' },
  { id: 'misrepresented', label: 'Misrepresented author', emoji: '🎭', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5', looks: 'Gives the author an opinion, tone or motive they do not hold (often a view they argue against).', test: 'Separate the author’s voice from the views the author reports or rejects.' },
  { id: 'scope_shift', label: 'Scope shift', emoji: '🔭', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6', looks: 'About a related topic, group or question the passage never takes up.', test: 'Is this the passage’s subject, or a neighbour of it?' },
  { id: 'contradicts', label: 'Contradicts the passage', emoji: '🔄', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7', looks: 'Says the opposite of what the passage says, often using its own words.', test: 'Re-read the line the choice echoes: same words, opposite meaning?' },
]
export const CARS_TRAP_IDS = CARS_TRAPS.map((t) => t.id)
export const carsTrap = (id: CarsTrapId) => CARS_TRAPS.find((t) => t.id === id)!
export const isCarsTrap = (v: unknown): v is CarsTrapId => typeof v === 'string' && (CARS_TRAP_IDS as string[]).includes(v)

// ---------- AI-made rounds (kept in this browser) ----------

const ROUNDS_KEY = 'mcat-os:cars-workshop'
const MAX_ROUNDS = 12

export function loadRounds(): WorkshopPassage[] {
  try {
    const raw = JSON.parse(localStorage.getItem(ROUNDS_KEY) ?? '[]') as unknown
    return Array.isArray(raw) ? raw.filter((p): p is WorkshopPassage => Boolean(p && typeof p === 'object' && typeof (p as WorkshopPassage).id === 'string' && typeof (p as WorkshopPassage).text === 'string')).map((p) => ({ ...p, chair: p.chair ?? [], traps: p.traps ?? [], source: 'ai' as const })) : []
  } catch {
    return []
  }
}

export function saveRound(p: WorkshopPassage): WorkshopPassage[] {
  const list = [p, ...loadRounds().filter((x) => x.id !== p.id)].slice(0, MAX_ROUNDS)
  try {
    localStorage.setItem(ROUNDS_KEY, JSON.stringify(list))
  } catch {
    /* storage full: the round still works this visit */
  }
  return list
}

/** Built-in passages first, then AI-made ones (newest first). */
export const allPassages = (rounds: WorkshopPassage[] = loadRounds()) => [...rounds, ...BUILT_IN]

/** Turns the AI's answer into a passage you can practise on, keeping only well-formed items. */
export function roundFromAi(raw: { passage_title?: string | null; passage: string; chair?: unknown[]; traps?: unknown[] }, id: string): WorkshopPassage | null {
  const chair: ChairItem[] = (raw.chair ?? []).flatMap((x, i) => {
    const c = x as Partial<ChairItem>
    if (typeof c.scenario !== 'string' || !Array.isArray(c.options) || c.options.length !== 4 || !Number.isInteger(c.answer) || c.answer! < 0 || c.answer! > 3) return []
    return [{ id: `${id}-c${i}`, scenario: c.scenario, options: c.options.map(String), answer: c.answer!, why: String(c.why ?? ''), line: String(c.line ?? '') }]
  })
  const traps: TrapQuestion[] = (raw.traps ?? []).flatMap((x, i) => {
    const t = x as { stem?: unknown; choices?: { text?: unknown; trap?: unknown; why?: unknown }[] }
    if (typeof t.stem !== 'string' || !Array.isArray(t.choices) || t.choices.length !== 4) return []
    const choices = t.choices.map((c) => ({ text: String(c.text ?? ''), trap: isCarsTrap(c.trap) ? c.trap : null, why: String(c.why ?? '') }))
    if (choices.filter((c) => c.trap === null).length !== 1 || choices.some((c) => !c.text)) return []
    return [{ id: `${id}-t${i}`, stem: t.stem, choices }]
  })
  if (!raw.passage?.trim() || (!chair.length && !traps.length)) return null
  return { id, title: raw.passage_title?.trim() || 'Passage from your files', kind: 'social', text: raw.passage, chair, traps, source: 'ai' }
}

// ---------- Saved results ----------

export interface ChairData {
  itemId: string
  passageId: string
  selected: number
  answer: number
  source: 'builtin' | 'ai'
}

export interface TrapCall {
  /** The trap behind the choice (null = the supported answer). */
  actual: CarsTrapId | null
  /** What you called it. */
  called: CarsTrapId | null
}

export interface TrapData {
  itemId: string
  passageId: string
  /** 'question': pick the answer, then name each wrong choice's trap. 'sort': name the trap of single choices. */
  mode: 'question' | 'sort'
  /** In question mode, whether you picked the supported answer and the trap of the wrong choice you picked. */
  right?: boolean
  fellFor?: CarsTrapId | null
  calls: TrapCall[]
  source: 'builtin' | 'ai'
}

export function chairEntries(entries: TrainingEntry[]): (ChairData & { at: string })[] {
  return entries.flatMap((e) => {
    if (e.kind !== 'author_chair') return []
    const d = e.data as Partial<ChairData>
    if (typeof d.itemId !== 'string' || typeof d.selected !== 'number' || typeof d.answer !== 'number') return []
    return [{ itemId: d.itemId, passageId: String(d.passageId ?? ''), selected: d.selected, answer: d.answer, source: d.source === 'ai' ? 'ai' : 'builtin', at: e.created_at }]
  })
}

export function trapEntries(entries: TrainingEntry[]): (TrapData & { at: string })[] {
  return entries.flatMap((e) => {
    if (e.kind !== 'cars_trap') return []
    const d = e.data as Partial<TrapData>
    if (typeof d.itemId !== 'string' || !Array.isArray(d.calls)) return []
    const calls = d.calls.filter((c): c is TrapCall => Boolean(c) && (c.actual === null || isCarsTrap(c.actual)) && (c.called === null || isCarsTrap(c.called)))
    return [{ itemId: d.itemId, passageId: String(d.passageId ?? ''), mode: d.mode === 'sort' ? 'sort' : 'question', right: typeof d.right === 'boolean' ? d.right : undefined, fellFor: isCarsTrap(d.fellFor) ? d.fellFor : null, calls, source: d.source === 'ai' ? 'ai' : 'builtin', at: e.created_at }]
  })
}

export interface TrapRow {
  trap: CarsTrapId
  /** Choices of this kind you named. */
  seen: number
  /** ...and named correctly. */
  spotted: number
  /** Times you picked a choice of this kind as your answer. */
  fell: number
  /** What you most often called it instead. */
  confusedWith: CarsTrapId | 'valid' | null
}

export function trapStats(entries: TrainingEntry[]): { rows: TrapRow[]; questions: number; right: number; validSeen: number; validSpotted: number } {
  const list = trapEntries(entries)
  const qs = list.filter((x) => x.mode === 'question')
  const calls = list.flatMap((x) => x.calls)
  const rows = CARS_TRAPS.map(({ id }) => {
    const mine = calls.filter((c) => c.actual === id)
    const wrong = new Map<string, number>()
    for (const c of mine) if (c.called !== id) wrong.set(c.called ?? 'valid', (wrong.get(c.called ?? 'valid') ?? 0) + 1)
    const top = [...wrong.entries()].sort((a, b) => b[1] - a[1])[0]
    return { trap: id, seen: mine.length, spotted: mine.filter((c) => c.called === id).length, fell: qs.filter((x) => x.fellFor === id).length, confusedWith: (top?.[0] as CarsTrapId | 'valid' | undefined) ?? null }
  })
  const valid = calls.filter((c) => c.actual === null)
  return { rows, questions: qs.length, right: qs.filter((x) => x.right).length, validSeen: valid.length, validSpotted: valid.filter((c) => c.called === null).length }
}

/** The trap that most needs work: most falls, then lowest spotting rate (with 3+ seen). */
export function weakestTrap(rows: TrapRow[]): TrapRow | null {
  const scored = rows.filter((r) => r.fell > 0 || r.seen >= 3)
  if (!scored.length) return null
  return [...scored].sort((a, b) => b.fell - a.fell || a.spotted / Math.max(1, a.seen) - b.spotted / Math.max(1, b.seen))[0]
}

/** Single choices for the sorting drill: every choice of every trap question, shuffled, the weakest trap's choices first. */
export function sortDeck(passages: WorkshopPassage[], focus: CarsTrapId | null, rand: () => number = Math.random) {
  const cards = passages.flatMap((p) => p.traps.flatMap((q) => q.choices.map((c, i) => ({ key: `${q.id}:${i}`, passage: p, question: q, choice: c }))))
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return focus ? [...cards.filter((c) => c.choice.trap === focus), ...cards.filter((c) => c.choice.trap !== focus)] : cards
}
