import { sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Exam, FlashcardReview, Mistake, PracticeQuestion, Reflection, StudySession, StudyTask } from '@/data/types'
import { questionKey } from '@/features/review/review'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Achievement badges and subject awards. Every badge is worked out from what
 * you actually did, with the day you crossed the line, so nothing is stored
 * and nothing can be unlocked without the work behind it.
 */

export interface History {
  answered: Pick<PracticeQuestion, 'id' | 'set_id' | 'stem' | 'options' | 'bank_question_id' | 'category_codes' | 'is_correct' | 'answered_at'>[]
  sessions: Pick<StudySession, 'started_at' | 'actual_minutes'>[]
  reviews: Pick<FlashcardReview, 'card_id' | 'review' | 'rating' | 'state' | 'scheduled_days'>[]
  tasks: Pick<StudyTask, 'status' | 'completed_at'>[]
  exams: Pick<Exam, 'status' | 'completed_at'>[]
  checkIns: Pick<Reflection, 'day'>[]
  mistakes: Pick<Mistake, 'mastery_log'>[]
}

export const EMPTY_HISTORY: History = { answered: [], sessions: [], reviews: [], tasks: [], exams: [], checkIns: [], mistakes: [] }

export const dayOf = (iso: string) => toDateKey(new Date(iso))

export const SECTION_INFO: Record<SectionId, { short: string; emoji: string; tint: string; bar: string }> = {
  bb: { short: 'Bio/Biochem', emoji: '🧬', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1' },
  cp: { short: 'Chem/Phys', emoji: '⚗️', tint: 'bg-tint-2-soft text-tint-2', bar: 'bg-tint-2' },
  ps: { short: 'Psych/Soc', emoji: '🧠', tint: 'bg-tint-4-soft text-tint-4', bar: 'bg-tint-4' },
  cars: { short: 'CARS', emoji: '📚', tint: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5' },
}
export const SECTION_ORDER: SectionId[] = ['cp', 'cars', 'bb', 'ps']

export function sectionOfCodes(codes: string[]): SectionId | null {
  for (const c of codes) {
    const s = sectionOfCategory(c)
    if (s) return s
  }
  return null
}

/** Graded answers, oldest first. */
export function gradedAnswers<T extends Pick<PracticeQuestion, 'is_correct' | 'answered_at'>>(list: T[]): (T & { answered_at: string })[] {
  return list.filter((q): q is T & { answered_at: string } => q.answered_at != null && q.is_correct != null).sort((a, b) => a.answered_at.localeCompare(b.answered_at))
}

/** How much you did each day (answers, card reviews, sessions, tasks, exams, check-ins). */
export function activityByDay(h: History): Map<string, number> {
  const m = new Map<string, number>()
  const add = (d: string, n = 1) => m.set(d, (m.get(d) ?? 0) + n)
  for (const q of gradedAnswers(h.answered)) add(dayOf(q.answered_at))
  for (const r of h.reviews) add(dayOf(r.review))
  for (const s of h.sessions) if (s.actual_minutes > 0) add(dayOf(s.started_at))
  for (const t of h.tasks) if (t.status === 'done' && t.completed_at) add(dayOf(t.completed_at))
  for (const e of h.exams) if (e.status === 'done' && e.completed_at) add(dayOf(e.completed_at))
  for (const c of h.checkIns) add(c.day)
  return m
}

/** Every run of active days in a row: where each ends and how long it is. */
export function streakRuns(days: Iterable<string>): { end: string; length: number }[] {
  const sorted = [...new Set(days)].sort()
  const runs: { end: string; length: number }[] = []
  let prev: string | null = null
  let len = 0
  for (const d of sorted) {
    if (prev && toDateKey(addDays(parseDateKey(prev), 1)) === d) len++
    else {
      if (prev) runs.push({ end: prev, length: len })
      len = 1
    }
    prev = d
  }
  if (prev) runs.push({ end: prev, length: len })
  return runs
}

/** The first day a streak of `need` days was reached, or null. */
function streakReached(days: Iterable<string>, need: number): string | null {
  const runs = streakRuns(days)
  for (const r of runs) {
    if (r.length >= need) return toDateKey(addDays(parseDateKey(r.end), need - r.length))
  }
  return null
}

/** Mistakes taken to "mastered" (step 3), with the day each got there. */
export function masteredDays(mistakes: History['mistakes']): string[] {
  const out: string[] = []
  for (const m of mistakes) {
    const hit = (m.mastery_log ?? []).filter((c) => c.ok && c.step >= 3).sort((a, b) => a.at.localeCompare(b.at))[0]
    if (hit) out.push(dayOf(hit.at))
  }
  return out.sort()
}

/** Cards whose interval first reached 21 days ("mature", as Anki counts it), with that day. */
export function maturedDays(reviews: History['reviews']): string[] {
  const first = new Map<string, string>()
  for (const r of [...reviews].sort((a, b) => a.review.localeCompare(b.review))) {
    if (r.scheduled_days >= 21 && !first.has(r.card_id)) first.set(r.card_id, dayOf(r.review))
  }
  return [...first.values()].sort()
}

/** Right answers on questions you had missed before (the redo came good). */
export function comebacks<T extends History['answered'][number]>(answered: T[]): (T & { answered_at: string })[] {
  const missed = new Set<string>()
  const out: (T & { answered_at: string })[] = []
  for (const q of gradedAnswers(answered)) {
    const k = questionKey(q)
    if (q.is_correct && missed.has(k)) {
      out.push(q)
      missed.delete(k)
    } else if (!q.is_correct) missed.add(k)
  }
  return out
}

export type BadgeGroup = 'questions' | 'cards' | 'streaks' | 'exams' | 'mastery' | 'time' | 'fun' | 'subject'

export interface Badge {
  id: string
  name: string
  emoji: string
  detail: string
  group: BadgeGroup
  /** Day it was earned, or null. */
  unlockedOn: string | null
  have: number
  need: number
  /** For subject awards. */
  section?: SectionId
  tier?: 'bronze' | 'silver' | 'gold'
}

export const GROUP_LABEL: Record<BadgeGroup, string> = {
  questions: '✍️ Questions',
  cards: '🃏 Flashcards',
  streaks: '🔥 Streaks',
  exams: '🏁 Full-lengths',
  mastery: '🪜 Mastery',
  time: '⏱️ Study time',
  fun: '🎈 Just for fun',
  subject: '🏅 Subject awards',
}

const nth = (sortedDays: string[], need: number) => (sortedDays.length >= need ? sortedDays[need - 1] : null)

export const TIERS = [
  { tier: 'bronze', need: 50, emoji: '🥉' },
  { tier: 'silver', need: 200, emoji: '🥈' },
  { tier: 'gold', need: 500, emoji: '🥇' },
] as const

/** Every badge, earned or not, with progress. */
export function badges(h: History): Badge[] {
  const out: Badge[] = []
  const add = (b: Omit<Badge, 'unlockedOn' | 'have'> & { days: string[] }) => {
    const { days, ...rest } = b
    out.push({ ...rest, have: Math.min(days.length, b.need), unlockedOn: nth(days, b.need) })
  }
  const graded = gradedAnswers(h.answered)
  const answerDays = graded.map((q) => dayOf(q.answered_at))
  for (const [need, name, emoji] of [[1, 'First step', '👣'], [100, 'Century', '💯'], [500, 'Question machine', '⚙️'], [1000, 'Thousand club', '🏛️'], [2500, 'Relentless', '🌋'], [5000, 'Bank breaker', '🏦']] as const) {
    add({ id: `q${need}`, name, emoji, detail: `Answer ${need.toLocaleString()} practice question${need === 1 ? '' : 's'}`, group: 'questions', need, days: answerDays })
  }
  // Right answers in a row.
  let run = 0
  let runDay: string | null = null
  for (const q of graded) {
    run = q.is_correct ? run + 1 : 0
    if (run >= 10 && !runDay) runDay = dayOf(q.answered_at)
  }
  let best = 0
  run = 0
  for (const q of graded) {
    run = q.is_correct ? run + 1 : 0
    best = Math.max(best, run)
  }
  out.push({ id: 'run10', name: 'Hot hand', emoji: '🎯', detail: 'Get 10 questions right in a row', group: 'questions', need: 10, have: Math.min(best, 10), unlockedOn: runDay })
  // A whole set right (10+ questions).
  const bySet = new Map<string, typeof graded>()
  for (const q of graded) bySet.set(q.set_id, [...(bySet.get(q.set_id) ?? []), q])
  const perfect = [...bySet.values()].filter((l) => l.length >= 10 && l.every((q) => q.is_correct)).map((l) => dayOf(l[l.length - 1].answered_at)).sort()
  add({ id: 'perfect', name: 'Flawless set', emoji: '💎', detail: 'Get every question right in a set of 10 or more', group: 'questions', need: 1, days: perfect })

  const reviewDays = h.reviews.map((r) => dayOf(r.review)).sort()
  for (const [need, name, emoji] of [[100, 'Card shark', '🦈'], [1000, 'Deck master', '🗃️'], [5000, 'Memory palace', '🏰']] as const) {
    add({ id: `c${need}`, name, emoji, detail: `Review ${need.toLocaleString()} flashcards`, group: 'cards', need, days: reviewDays })
  }
  add({ id: 'mature50', name: 'Long-term memory', emoji: '🌳', detail: 'Grow 50 cards to a 21-day interval', group: 'cards', need: 50, days: maturedDays(h.reviews) })

  const active = [...activityByDay(h).keys()]
  for (const [need, name, emoji] of [[3, 'Warming up', '🕯️'], [7, 'One full week', '🔥'], [14, 'Fortnight of focus', '☄️'], [30, 'Unstoppable', '🌟']] as const) {
    const on = streakReached(active, need)
    const longest = Math.max(0, ...streakRuns(active).map((r) => r.length))
    out.push({ id: `s${need}`, name, emoji, detail: `Study ${need} days in a row`, group: 'streaks', need, have: Math.min(longest, need), unlockedOn: on })
  }

  const examDays = h.exams.filter((e) => e.status === 'done' && e.completed_at).map((e) => dayOf(e.completed_at!)).sort()
  add({ id: 'fl1', name: 'Full-length finisher', emoji: '🏁', detail: 'Finish a practice exam in the simulator', group: 'exams', need: 1, days: examDays })
  add({ id: 'fl5', name: 'Test-day ready', emoji: '🎓', detail: 'Finish 5 practice exams', group: 'exams', need: 5, days: examDays })

  const mastered = masteredDays(h.mistakes)
  add({ id: 'm1', name: 'Fixed for good', emoji: '🔧', detail: 'Take a mistake all the way to mastered', group: 'mastery', need: 1, days: mastered })
  add({ id: 'm10', name: 'Mistake tamer', emoji: '🦁', detail: 'Master 10 mistakes', group: 'mastery', need: 10, days: mastered })
  add({ id: 'm25', name: 'Error eraser', emoji: '🧽', detail: 'Master 25 mistakes', group: 'mastery', need: 25, days: mastered })
  const back = comebacks(h.answered).map((q) => dayOf(q.answered_at))
  add({ id: 'comeback10', name: 'Comeback kid', emoji: '🔁', detail: 'Get 10 questions right that you had missed before', group: 'mastery', need: 10, days: back })

  const sessions = [...h.sessions].sort((a, b) => a.started_at.localeCompare(b.started_at))
  add({ id: 'deep60', name: 'Deep work', emoji: '🧘', detail: 'Log one study session of 60 minutes or more', group: 'time', need: 1, days: sessions.filter((s) => s.actual_minutes >= 60).map((s) => dayOf(s.started_at)) })
  let mins = 0
  let tenHours: string | null = null
  let fiftyHours: string | null = null
  for (const s of sessions) {
    mins += Math.max(0, s.actual_minutes)
    if (mins >= 600 && !tenHours) tenHours = dayOf(s.started_at)
    if (mins >= 3000 && !fiftyHours) fiftyHours = dayOf(s.started_at)
  }
  out.push({ id: 'h10', name: 'Ten-hour club', emoji: '⏳', detail: 'Log 10 hours of study', group: 'time', need: 600, have: Math.min(mins, 600), unlockedOn: tenHours })
  out.push({ id: 'h50', name: 'Fifty-hour club', emoji: '🕰️', detail: 'Log 50 hours of study', group: 'time', need: 3000, have: Math.min(mins, 3000), unlockedOn: fiftyHours })
  add({ id: 'checkin7', name: 'Self-aware', emoji: '🪞', detail: 'Do 7 evening check-ins', group: 'time', need: 7, days: h.checkIns.map((c) => c.day).sort() })

  const hourOf = (iso: string) => new Date(iso).getHours()
  add({ id: 'owl', name: 'Night owl', emoji: '🦉', detail: 'Answer 25 questions between 10 pm and 4 am', group: 'fun', need: 25, days: graded.filter((q) => { const x = hourOf(q.answered_at); return x >= 22 || x < 4 }).map((q) => dayOf(q.answered_at)) })
  add({ id: 'lark', name: 'Early bird', emoji: '🐦', detail: 'Answer 25 questions between 5 and 8 am', group: 'fun', need: 25, days: graded.filter((q) => { const x = hourOf(q.answered_at); return x >= 5 && x < 8 }).map((q) => dayOf(q.answered_at)) })
  const weekendDays = graded.filter((q) => [0, 6].includes(new Date(q.answered_at).getDay())).map((q) => dayOf(q.answered_at))
  add({ id: 'weekend', name: 'Weekend warrior', emoji: '🛡️', detail: 'Answer 100 questions on weekends', group: 'fun', need: 100, days: weekendDays })

  // Subject awards: right answers per section.
  for (const s of SECTION_ORDER) {
    const days = graded.filter((q) => q.is_correct && sectionOfCodes(q.category_codes) === s).map((q) => dayOf(q.answered_at))
    for (const t of TIERS) {
      add({ id: `sub-${s}-${t.tier}`, name: `${SECTION_INFO[s].short} ${t.tier}`, emoji: t.emoji, detail: `${t.need} right answers in ${SECTION_INFO[s].short}`, group: 'subject', need: t.need, days, section: s, tier: t.tier })
    }
  }
  return out
}

export function earnedBetween(list: Badge[], start: string, end: string): Badge[] {
  return list.filter((b) => b.unlockedOn != null && b.unlockedOn >= start && b.unlockedOn <= end)
}
