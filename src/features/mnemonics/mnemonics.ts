import { sectionOfCategory } from '@/data/curriculum'
import type { Mnemonic, MnemonicPart, NewFlashcard, NewMnemonic } from '@/data/types'
import { LIBRARY, libraryByKey, type LibraryMnemonic, type MnemonicSection } from './library'

/** A mnemonic as the page shows it: a built-in one, your copy of one, or your own. */
export interface MnemonicView {
  /** `lib:<key>` for a built-in one you have not saved, otherwise your row's id. */
  id: string
  title: string
  phrase: string
  parts: MnemonicPart[]
  notes: string | null
  codes: string[]
  section: MnemonicSection
  origin: 'common' | 'mcat-os' | 'mine' | 'ai'
  libraryKey: string | null
  /** Your saved row, if any. */
  saved: Mnemonic | null
}

/** The section a mnemonic belongs to, from its first AAMC code (no code = research & math skills). */
export function sectionOf(codes: string[]): MnemonicSection {
  for (const c of codes) {
    const s = sectionOfCategory(c)
    if (s === 'bb' || s === 'cp' || s === 'ps') return s
  }
  return 'skills'
}

export function fromLibrary(m: LibraryMnemonic, saved: Mnemonic | null = null): MnemonicView {
  if (saved) return fromSaved(saved)
  return { id: `lib:${m.key}`, title: m.title, phrase: m.phrase, parts: m.parts, notes: m.notes ?? null, codes: m.codes, section: m.section, origin: m.origin, libraryKey: m.key, saved: null }
}

/**
 * Copies of built-in mnemonics saved before word rows and pair colours existed
 * have the old piece order and no groups. When the copy still has the same
 * letters as the built-in one, show (and edit) it in the built-in layout,
 * keeping your own wording for each piece.
 */
export function withLibraryLayout(m: Mnemonic): Mnemonic {
  const lib = libraryByKey(m.library_key)
  const mine = m.parts ?? []
  if (!lib || !lib.parts.some((x) => x.group !== undefined) || mine.some((x) => x.group !== undefined)) return m
  if (m.phrase.trim().toUpperCase() !== lib.phrase.trim().toUpperCase()) return m
  const key = (x: MnemonicPart) => x.cue.trim().toUpperCase()
  if (mine.length !== lib.parts.length || mine.map(key).sort().join('|') !== lib.parts.map(key).sort().join('|')) return m
  const left = [...mine]
  const parts = lib.parts.map((l) => {
    let i = left.findIndex((x) => key(x) === key(l) && x.meaning.trim() === l.meaning.trim())
    if (i < 0) i = left.findIndex((x) => key(x) === key(l))
    const [x] = left.splice(i, 1)
    return { ...x, group: l.group }
  })
  return { ...m, phrase: lib.phrase, parts }
}

export function fromSaved(saved: Mnemonic): MnemonicView {
  const m = withLibraryLayout(saved)
  const lib = libraryByKey(m.library_key)
  return {
    id: m.id,
    title: m.title,
    phrase: m.phrase,
    parts: m.parts ?? [],
    notes: m.notes,
    codes: m.category_codes,
    section: m.category_codes.length ? sectionOf(m.category_codes) : (lib?.section ?? 'skills'),
    origin: lib ? lib.origin : m.source === 'ai' ? 'ai' : 'mine',
    libraryKey: m.library_key,
    saved: m,
  }
}

/** The built-in list, with your saved copy in place of the original where you have one. */
export function libraryViews(saved: Mnemonic[]): MnemonicView[] {
  const byKey = new Map(saved.filter((m) => m.library_key).map((m) => [m.library_key as string, m]))
  return LIBRARY.map((m) => fromLibrary(m, byKey.get(m.key) ?? null))
}

/** Everything you saved, newest first. */
export function myViews(saved: Mnemonic[]): MnemonicView[] {
  return [...saved].reverse().map(fromSaved)
}

export interface MnemonicFilter {
  q: string
  section: MnemonicSection | 'all'
  code: string
}
export const NO_FILTER: MnemonicFilter = { q: '', section: 'all', code: '' }

export function filterViews(list: MnemonicView[], f: MnemonicFilter): MnemonicView[] {
  const q = f.q.trim().toLowerCase()
  return list.filter((m) => {
    if (f.section !== 'all' && m.section !== f.section) return false
    if (f.code && !m.codes.includes(f.code)) return false
    if (!q) return true
    const hay = [m.title, m.phrase, m.notes ?? '', ...m.codes, ...m.parts.flatMap((p) => [p.cue, p.meaning])].join(' ').toLowerCase()
    return hay.includes(q)
  })
}

/**
 * Starter pieces for a phrase you typed: one per letter for an acronym
 * ("FLAT PEG" → F, L, A, T, P, E, G), otherwise one per word.
 * Meanings you already wrote for the same cues are kept.
 */
export function partsFromPhrase(phrase: string, existing: MnemonicPart[] = []): MnemonicPart[] {
  const words = phrase.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const acronym = words.every((w) => /^[A-Z]{1,12}[!?.,]?$/.test(w)) && words.join('').length <= 24
  const cues = acronym ? words.join('').replace(/[^A-Z]/g, '').split('') : words.map((w) => w.replace(/[.,!?;:"“”()]/g, '')).filter(Boolean)
  const left = [...existing]
  return cues.map((cue) => {
    const i = left.findIndex((p) => p.cue.toLowerCase() === cue.toLowerCase())
    const meaning = i >= 0 ? left.splice(i, 1)[0].meaning : ''
    return { cue, meaning }
  })
}

/** An acronym from a list of things to remember: first letters become the phrase. */
export function acronymFrom(items: string[]): { phrase: string; parts: MnemonicPart[] } {
  const clean = items.map((s) => s.trim()).filter(Boolean)
  const parts = clean.map((item) => ({ cue: (item.match(/[A-Za-z0-9]/)?.[0] ?? item[0]).toUpperCase(), meaning: item }))
  return { phrase: parts.map((p) => p.cue).join(''), parts }
}

/** What you'd save to keep a built-in mnemonic as your own copy. */
export function libraryCopy(m: LibraryMnemonic): NewMnemonic {
  return { title: m.title, phrase: m.phrase, parts: m.parts, notes: m.notes ?? null, category_codes: m.codes, source: 'library', library_key: m.key }
}

export const MNEMONIC_DECK = 'Mnemonics'

/** A flashcard that asks you to decode the mnemonic. */
export function flashcardFor(m: MnemonicView): NewFlashcard {
  const lines = m.parts.filter((p) => p.cue || p.meaning).map((p) => (p.meaning ? `${p.cue} — ${p.meaning}` : p.cue))
  return {
    deck: MNEMONIC_DECK,
    front: `${m.title}\n\nWhat does “${m.phrase}” stand for?`,
    back: lines.length ? lines.join('\n') : m.phrase,
    extra: m.notes,
    category_code: m.codes[0] ?? null,
    topic_id: m.saved?.topic_id ?? null,
    source: 'manual',
    source_ref: m.saved ? `mnemonic:${m.saved.id}` : null,
    tags: ['mnemonic'],
  }
}

/**
 * A recall round: mnemonics you're still learning first (shuffled), then
 * the rest, up to `size`. Each needs at least one piece to recall.
 */
export function recallRound(list: MnemonicView[], size: number, random: () => number = Math.random): MnemonicView[] {
  const usable = list.filter((m) => m.parts.length > 0)
  const shuffle = (xs: MnemonicView[]) => {
    const a = [...xs]
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const learning = shuffle(usable.filter((m) => m.saved?.status !== 'known'))
  const known = shuffle(usable.filter((m) => m.saved?.status === 'known'))
  return [...learning, ...known].slice(0, size)
}

/** Twelve tile colours, picked by position so neighbouring tiles differ. */
export const TILE_TINTS = [
  'bg-tint-1-soft text-tint-1 border-tint-1/40',
  'bg-tint-2-soft text-tint-2 border-tint-2/40',
  'bg-tint-3-soft text-tint-3 border-tint-3/40',
  'bg-tint-4-soft text-tint-4 border-tint-4/40',
  'bg-tint-5-soft text-tint-5 border-tint-5/40',
  'bg-tint-6-soft text-tint-6 border-tint-6/40',
  'bg-tint-7-soft text-tint-7 border-tint-7/40',
  'bg-tint-8-soft text-tint-8 border-tint-8/40',
  'bg-tint-9-soft text-tint-9 border-tint-9/40',
  'bg-tint-10-soft text-tint-10 border-tint-10/40',
  'bg-tint-11-soft text-tint-11 border-tint-11/40',
  'bg-tint-12-soft text-tint-12 border-tint-12/40',
]

/**
 * For an acronym made of words ("SNOW DROP", "FLAT PEG"), the number of
 * pieces on each row, so the tiles read across word by word and line up
 * down the columns. Null when the pieces don't spell the phrase letter by
 * letter (sentences, or words too long for a phone).
 */
export function tileRows(phrase: string, parts: MnemonicPart[]): number[] | null {
  const words = phrase.replace(/[!?.,;:"“”]/g, '').trim().split(/\s+/).filter(Boolean)
  if (words.length < 2 || !words.every((w) => /^[A-Z0-9]+$/.test(w))) return null
  const letters = words.join('')
  if (letters.length !== parts.length || Math.max(...words.map((w) => w.length)) > 7) return null
  if (!parts.every((p, i) => p.cue.trim().toUpperCase() === letters[i])) return null
  return words.map((w) => w.length)
}

/** The colour slot for piece i: its group when set, else its position. */
export function tintIndex(parts: MnemonicPart[], i: number): number {
  return (parts[i]?.group ?? i) % TILE_TINTS.length
}

/** Pieces coloured so that letters in the same column share a colour (for rows of equal length). */
export function pairByColumn(parts: MnemonicPart[], rows: number[]): MnemonicPart[] {
  const out: MnemonicPart[] = []
  let i = 0
  for (const n of rows) for (let c = 0; c < n; c++, i++) out.push({ ...parts[i], group: c })
  return out
}

/** Pieces without colour groups (coloured by position again). */
export function ungroup(parts: MnemonicPart[]): MnemonicPart[] {
  return parts.map(({ cue, meaning }) => ({ cue, meaning }))
}
