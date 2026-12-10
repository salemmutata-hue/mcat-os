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

/** Days until a weak topic comes back, by how many good days in a row it has had. */
export const TOPIC_DAYS = [1, 3, 7, 14] as const
/** A day of practice in a topic counts as good at this share right or better. */
export const GOOD_DAY = 0.6
/** A topic is weak when at least this share of its last answers were wrong. */
export const WEAK_TOPIC = 0.4
/** How many recent answers in a topic decide whether it is weak. */
export const TOPIC_WINDOW = 10
/** Fewest answers before a topic can be called weak. */
export const TOPIC_MIN = 5

export interface TopicEntry {
  code: string
  label: string
  /** Answers in this topic, all time. */
  answers: number
  /** Share wrong among the last TOPIC_WINDOW answers. */
  recentMissRate: number
  /** Good practice days in a row, newest backwards. */
  goodDays: number
  lastDay: string
  dueOn: string
}

export interface TopicQueue {
  due: TopicEntry[]
  upcoming: TopicEntry[]
  /** Topics that were weak overall but whose recent answers are now mostly right. */
  strengthened: TopicEntry[]
}

/**
 * Spaced review of weak topics (AAMC content categories). A topic is weak when
 * 40%+ of its last 10 answers were wrong. It comes back 1 day after you last
 * practised it, then 3, 7 and 14 days as you string together good days (60%+
 * right). Worked out from your answers alone, so nothing new is stored.
 */
export function weakTopicQueue(answered: Pick<PracticeQuestion, 'category_codes' | 'is_correct' | 'answered_at'>[], today: string, labelOf: (code: string) => string): TopicQueue {
  const byCode = new Map<string, { day: string; right: boolean }[]>()
  for (const q of answered) {
    if (!q.answered_at || q.is_correct == null) continue
    const day = dayOf(q.answered_at)
    for (const code of new Set(q.category_codes)) {
      const list = byCode.get(code) ?? []
      list.push({ day, right: q.is_correct })
      byCode.set(code, list)
    }
  }
  const out: TopicQueue = { due: [], upcoming: [], strengthened: [] }
  for (const [code, list] of byCode) {
    if (list.length < TOPIC_MIN) continue
    list.sort((a, b) => a.day.localeCompare(b.day))
    const recent = list.slice(-TOPIC_WINDOW)
    const recentMissRate = recent.filter((x) => !x.right).length / recent.length
    const overallMissRate = list.filter((x) => !x.right).length / list.length
    const days = new Map<string, { n: number; right: number }>()
    for (const x of list) {
      const d = days.get(x.day) ?? { n: 0, right: 0 }
      d.n++
      if (x.right) d.right++
      days.set(x.day, d)
    }
    const ordered = [...days.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    let goodDays = 0
    for (let i = ordered.length - 1; i >= 0 && ordered[i][1].right / ordered[i][1].n >= GOOD_DAY; i--) goodDays++
    const lastDay = ordered[ordered.length - 1][0]
    const dueOn = toDateKey(addDays(parseDateKey(lastDay), TOPIC_DAYS[Math.min(goodDays, TOPIC_DAYS.length - 1)]))
    const entry: TopicEntry = { code, label: labelOf(code), answers: list.length, recentMissRate, goodDays, lastDay, dueOn }
    if (recentMissRate >= WEAK_TOPIC) (dueOn <= today ? out.due : out.upcoming).push(entry)
    else if (overallMissRate >= WEAK_TOPIC) out.strengthened.push(entry)
  }
  out.due.sort((a, b) => b.recentMissRate - a.recentMissRate || a.dueOn.localeCompare(b.dueOn) || a.code.localeCompare(b.code))
  out.upcoming.sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.code.localeCompare(b.code))
  out.strengthened.sort((a, b) => a.code.localeCompare(b.code))
  return out
}
