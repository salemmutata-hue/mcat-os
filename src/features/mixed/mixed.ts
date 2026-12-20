import { categoryTitle, type SectionId } from '@/data/curriculum'
import type { Repository } from '@/data/repository'
import type { BankQuestionSummary, NewPracticeQuestion, PracticeQuestion, PracticeSet, Resource } from '@/data/types'
import { categoryOf } from '@/features/brain/brain'
import { focusReason, type BrainFocus } from '@/features/brain/focus'
import { sectionOfQuestion } from '@/features/exam/exam'
import { bankToPractice, isPlayable } from '@/features/question-bank/importFiles'
import { questionKey, redoQueue, redoQuestions, sectionOf, weakTopicQueue, type ReviewItem } from '@/features/review/review'

/**
 * Interleaved mixed sets: one set that jumps between topics and sections,
 * weighted toward what is due (spaced redos of misses), what is weak (topics
 * you keep missing) and the rest fresh from your own question files. Mixing
 * topics makes you pick the right idea each time, the way the real exam does.
 */

export const MIX_PREFIX = 'Mixed set'
export const MIX_SIZES = [10, 20, 30] as const
/** At most this share of the set is due redos, and at most this share weak-area questions. */
export const REDO_SHARE = 0.4
export const WEAK_SHARE = 0.4

export type MixReason = 'redo' | 'brain' | 'weak' | 'fresh'

export interface MixItem {
  reason: MixReason
  /** Grouping key used to keep neighbours apart: the AAMC category, else the section. */
  key: string
  section: SectionId | null
  label: string
  /** A due redo: a question you missed before (copied fresh into the new set). */
  redo?: ReviewItem
  /** A question from your files. */
  bank?: BankQuestionSummary
  /** Brain-model picks: the gap it works on, in one line with the numbers. */
  why?: string
}

export interface MixInput {
  answered: PracticeQuestion[]
  summaries: BankQuestionSummary[]
  resources: Pick<Resource, 'id' | 'title' | 'subject' | 'folder_path'>[]
  used: Set<string>
  size: number
  today: string
  rand?: () => number
  /** Gaps from the brain model, most solid first. They get the weak-area share first; empty = the usual weak topics. */
  focus?: BrainFocus[]
}

/** Small seeded generator so the same day gives the same mix until you start it. */
export function seeded(seed: string): () => number {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const labelFor = (code: string | undefined, section: SectionId | null) =>
  code ? `${code} · ${categoryTitle(code)}` : section ? SECTION_LABEL[section] : 'Unsorted'

export const SECTION_LABEL: Record<SectionId, string> = { cp: 'Chem/Phys', cars: 'CARS', bb: 'Bio/Biochem', ps: 'Psych/Soc' }

/** Picks up to `size` questions for today's mix, then interleaves them. */
export function buildMix({ answered, summaries, resources, used, size, today, rand = Math.random, focus = [] }: MixInput): MixItem[] {
  const byRes = new Map(resources.map((r) => [r.id, r]))
  const taken = new Set<string>()
  const out: MixItem[] = []

  // 1. Due redos of missed questions, oldest due first.
  const redoCap = Math.round(size * REDO_SHARE)
  for (const e of redoQueue(answered, today).due.slice(0, redoCap)) {
    const q = e.item.latest
    const section = sectionOf(q) as SectionId | null
    taken.add(questionKey(q))
    if (q.bank_question_id) taken.add(q.bank_question_id)
    out.push({ reason: 'redo', key: q.category_codes[0] ?? section ?? 'none', section, label: labelFor(q.category_codes[0], section), redo: e.item })
  }

  // Questions from your files you could play (unused first).
  const playable = summaries.filter((q) => isPlayable(q) && !taken.has(q.id))
  const fresh = shuffle(playable.filter((q) => !used.has(q.id)), rand)
  const pool = fresh.length ? fresh : shuffle(playable, rand)
  const sectionOfBank = (q: BankQuestionSummary) => sectionOfQuestion(q, byRes.get(q.resource_id))
  const bankItem = (q: BankQuestionSummary, reason: MixReason): MixItem => {
    const section = sectionOfBank(q)
    return { reason, key: q.category_codes[0] ?? section ?? 'none', section, label: labelFor(q.category_codes[0], section), bank: q }
  }

  // 2. Weak areas: brain-model gaps first (with why), then topics you keep missing that are due. Spread across them.
  const weakCap = Math.round(size * WEAK_SHARE)
  const targets: { code: string; reason: MixReason; focus?: BrainFocus }[] = focus.map((f) => ({ code: f.code, reason: 'brain' as const, focus: f }))
  for (const t of weakTopicQueue(answered, today, categoryTitle).due) {
    if (!targets.some((x) => categoryOf(x.code) === categoryOf(t.code))) targets.push({ code: t.code, reason: 'weak' })
  }
  const weakPicks: MixItem[] = []
  for (let round = 0; weakPicks.length < weakCap && round < weakCap; round++) {
    let added = false
    for (const t of targets) {
      if (weakPicks.length >= weakCap || out.length + weakPicks.length >= size) break
      const q = pickFor(pool, taken, t.code, t.focus)
      if (!q) continue
      taken.add(q.id)
      const key = categoryOf(t.code)
      weakPicks.push({ ...bankItem(q, t.reason), key, label: labelFor(key, sectionOfBank(q)), ...(t.focus ? { why: focusReason(t.focus) } : {}) })
      added = true
    }
    if (!added) break
  }
  out.push(...weakPicks)

  // 3. Fill with fresh questions, round-robin across sections, then categories.
  const groups = new Map<string, BankQuestionSummary[]>()
  for (const q of pool) {
    if (taken.has(q.id)) continue
    const k = `${sectionOfBank(q) ?? 'none'}|${q.category_codes[0] ?? ''}`
    groups.set(k, [...(groups.get(k) ?? []), q])
  }
  const keys = shuffle([...groups.keys()], rand).sort((a, b) => a.split('|')[0].localeCompare(b.split('|')[0]))
  // Alternate sections: order keys so neighbouring keys come from different sections.
  const bySection = new Map<string, string[]>()
  for (const k of keys) bySection.set(k.split('|')[0], [...(bySection.get(k.split('|')[0]) ?? []), k])
  const orderedKeys: string[] = []
  while ([...bySection.values()].some((l) => l.length)) for (const l of bySection.values()) if (l.length) orderedKeys.push(l.shift()!)
  while (out.length < size && orderedKeys.some((k) => groups.get(k)!.length)) {
    for (const k of orderedKeys) {
      if (out.length >= size) break
      const q = groups.get(k)!.shift()
      if (!q) continue
      taken.add(q.id)
      out.push(bankItem(q, 'fresh'))
    }
  }

  return interleave(out, rand)
}

/**
 * A question for a weak area. A subtopic focus prefers questions tagged with
 * that subtopic; a "connections" gap prefers questions that mix in another
 * category; otherwise any question in the category.
 */
function pickFor(pool: BankQuestionSummary[], taken: Set<string>, code: string, focus?: BrainFocus): BankQuestionSummary | undefined {
  const cat = categoryOf(code)
  const open = pool.filter((x) => !taken.has(x.id) && x.category_codes.some((c) => categoryOf(c) === cat))
  if (code.includes('.')) {
    const exact = open.find((x) => x.category_codes.includes(code))
    if (exact) return exact
  }
  if (focus?.weak === 'connections') {
    const mixed = open.find((x) => new Set(x.category_codes.map(categoryOf)).size > 1)
    if (mixed) return mixed
  }
  return open[0]
}

/**
 * Orders items so no two neighbours share a topic (and, where possible, a
 * section): always take from the largest remaining group that differs from
 * the last one.
 */
export function interleave(items: MixItem[], rand: () => number = Math.random): MixItem[] {
  const groups = new Map<string, MixItem[]>()
  for (const it of shuffle(items, rand)) groups.set(it.key, [...(groups.get(it.key) ?? []), it])
  const out: MixItem[] = []
  while (out.length < items.length) {
    const last = out[out.length - 1]
    const options = [...groups.entries()].filter(([, l]) => l.length).sort((a, b) => b[1].length - a[1].length)
    const pick =
      options.find(([k, l]) => k !== last?.key && l[0].section !== last?.section) ??
      options.find(([k]) => k !== last?.key) ??
      options[0]
    out.push(pick[1].shift()!)
  }
  return out
}

/** How many neighbours share a topic: 0 is perfectly mixed. */
export function repeats(items: Pick<MixItem, 'key'>[]): number {
  let n = 0
  for (let i = 1; i < items.length; i++) if (items[i].key === items[i - 1].key) n++
  return n
}

/** Makes the practice set for a mix, in the mixed order. Redos are fresh copies; file questions are copied from your files. */
export async function createMixSet(repo: Repository, items: MixItem[], title: string): Promise<PracticeSet> {
  const ids = items.flatMap((i) => (i.bank ? [i.bank.id] : []))
  const full = new Map((ids.length ? await repo.getBankQuestions(ids) : []).map((q) => [q.id, q]))
  const questions: NewPracticeQuestion[] = []
  for (const it of items) {
    if (it.redo) questions.push(redoQuestions([it.redo])[0])
    else if (it.bank) {
      const q = full.get(it.bank.id)
      if (q) questions.push(bankToPractice(q))
    }
  }
  if (!questions.length) throw new Error('None of these questions could be loaded. Try again, or re-read your question files.')
  const codes = [...new Set(questions.flatMap((q) => q.category_codes))].slice(0, 20)
  return repo.createPracticeSet({ title, category_codes: codes, origin: questions.every((q) => q.bank_question_id) ? 'files' : 'ai' }, questions)
}
