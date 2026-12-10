import { isConfident } from '@/data/catalog'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { sectionOfCategory } from '@/data/curriculum'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'

/** One question as you last answered it, with how often you have tried it. */
export interface ReviewItem {
  latest: PracticeQuestion
  tries: number
  misses: number
}

export type ReviewFilter = 'missed' | 'unsure' | 'all'

/** The same question asked again (in a redo set) is matched by its file question or by its wording and choices. */
export function questionKey(q: Pick<PracticeQuestion, 'bank_question_id' | 'stem' | 'options'>): string {
  return q.bank_question_id ? `b:${q.bank_question_id}` : `t:${q.stem.trim()}|${q.options.join('|')}`
}

/** Groups answered questions so each appears once, judged by your latest answer. */
export function reviewItems(answered: PracticeQuestion[]): ReviewItem[] {
  const sorted = [...answered].sort((a, b) => (b.answered_at ?? '').localeCompare(a.answered_at ?? ''))
  const byKey = new Map<string, ReviewItem>()
  for (const q of sorted) {
    const k = questionKey(q)
    const item = byKey.get(k)
    if (item) {
      item.tries++
      if (q.is_correct === false) item.misses++
    } else byKey.set(k, { latest: q, tries: 1, misses: q.is_correct === false ? 1 : 0 })
  }
  return [...byKey.values()]
}

export function matchesFilter(item: ReviewItem, filter: ReviewFilter): boolean {
  const q = item.latest
  if (filter === 'missed') return q.is_correct === false
  if (filter === 'unsure') return q.is_correct === true && q.confidence != null && !isConfident(q.confidence)
  return true
}

export function sectionOf(q: Pick<PracticeQuestion, 'category_codes'>): string | null {
  for (const c of q.category_codes) {
    const s = sectionOfCategory(c)
    if (s) return s
  }
  return null
}

/** Fresh, unanswered copies of these questions for a redo set. */
export function redoQuestions(items: ReviewItem[]): NewPracticeQuestion[] {
  return items.map(({ latest: q }) => ({
    question_type: q.question_type,
    passage_title: q.passage_title,
    passage: q.passage,
    stem: q.stem,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
    skill: q.skill,
    category_codes: q.category_codes,
    resource_id: q.resource_id,
    cited_pages: q.cited_pages,
    ...(q.bank_question_id ? { bank_question_id: q.bank_question_id } : {}),
  }))
}

/** Days after a miss for the first and second spaced redo. */
export const REDO_DAYS = [3, 7] as const

export interface RedoEntry {
  item: ReviewItem
  /** 1 = first redo (3 days after the miss), 2 = second redo (7 days after). */
  stage: 1 | 2
  /** Day (YYYY-MM-DD) the redo is due. */
  dueOn: string
}

export interface RedoQueue {
  due: RedoEntry[]
  /** Redos coming up later, soonest first. */
  upcoming: RedoEntry[]
  /** Missed questions answered right on both spaced redos. */
  lockedIn: number
}

const dayOf = (iso: string) => toDateKey(new Date(iso))

/**
 * Spaced redos of missed questions: redo each miss 3 days later, and once
 * more 7 days after the miss. A wrong redo starts the clock again from that
 * miss. Two right redos in a row after the last miss and it is locked in.
 * Worked out from your answers alone, so nothing new is stored.
 */
export function redoQueue(answered: PracticeQuestion[], today: string): RedoQueue {
  const history = new Map<string, PracticeQuestion[]>()
  for (const q of answered) {
    if (!q.answered_at) continue
    const k = questionKey(q)
    const list = history.get(k)
    if (list) list.push(q)
    else history.set(k, [q])
  }
  const due: RedoEntry[] = []
  const upcoming: RedoEntry[] = []
  let lockedIn = 0
  for (const list of history.values()) {
    list.sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
    let last = -1
    list.forEach((q, i) => { if (q.is_correct === false) last = i })
    if (last < 0) continue
    const after = list.length - 1 - last
    if (after >= 2) { lockedIn++; continue }
    const stage = (after + 1) as 1 | 2
    const missDay = dayOf(list[last].answered_at!)
    let dueOn = toDateKey(addDays(parseDateKey(missDay), REDO_DAYS[stage - 1]))
    // The second redo is never due the same day as the first.
    if (stage === 2) {
      const firstRedo = toDateKey(addDays(parseDateKey(dayOf(list[last + 1].answered_at!)), 1))
      if (firstRedo > dueOn) dueOn = firstRedo
    }
    const latest = list[list.length - 1]
    const entry: RedoEntry = { item: { latest, tries: list.length, misses: list.filter((q) => q.is_correct === false).length }, stage, dueOn }
    ;(dueOn <= today ? due : upcoming).push(entry)
  }
  due.sort((a, b) => a.dueOn.localeCompare(b.dueOn))
  upcoming.sort((a, b) => a.dueOn.localeCompare(b.dueOn))
  return { due, upcoming, lockedIn }
}
