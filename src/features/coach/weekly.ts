import type { FlashcardReview, PracticeQuestion, Reflection, StudySession, StudyTask, Topic } from '@/data/types'
import { addDays, parseDateKey, startOfWeek, toDateKey } from '@/lib/dates'

/** Real counts for one Monday–Sunday week. */
export interface WeekStats {
  /** Monday, YYYY-MM-DD. */
  start: string
  /** Sunday, YYYY-MM-DD. */
  end: string
  tasksPlanned: number
  tasksDone: number
  /** Minutes from the Study Log. */
  minutes: number
  /** Days with any study record (log, finished task, answer, card review or learned area). */
  studyDays: number
  answered: number
  correct: number
  cardsReviewed: number
  /** AAMC areas whose topic was checked off as learned this week. */
  learnedAreas: string[]
  checkIns: number
  /** Check-in moods (1–5), in day order. */
  moods: number[]
  /** What you wrote under "What confused me?" this week, oldest first. */
  confused: { day: string; text: string }[]
}

export interface WeekInput {
  tasks: StudyTask[]
  sessions: Pick<StudySession, 'started_at' | 'actual_minutes'>[]
  answered: Pick<PracticeQuestion, 'is_correct' | 'answered_at'>[]
  reviews: Pick<FlashcardReview, 'review'>[]
  topics: Pick<Topic, 'category_codes' | 'learned_at'>[]
  reflections: Reflection[]
}

const dayOf = (iso: string) => toDateKey(new Date(iso))

/** Monday of the week that holds `day`. */
export function weekStartOf(day: string): string {
  return toDateKey(startOfWeek(parseDateKey(day)))
}

/** Counts every record in the week starting `start` (a Monday). Nothing is estimated. */
export function weekStats(input: WeekInput, start: string): WeekStats {
  const end = toDateKey(addDays(parseDateKey(start), 6))
  const inWeek = (d: string | null | undefined) => !!d && d >= start && d <= end
  const days = new Set<string>()

  const planned = input.tasks.filter((t) => inWeek(t.scheduled_date) && t.status !== 'skipped')
  const done = planned.filter((t) => t.status === 'done')
  for (const t of input.tasks) if (t.status === 'done' && t.completed_at && inWeek(dayOf(t.completed_at))) days.add(dayOf(t.completed_at))

  let minutes = 0
  for (const s of input.sessions) {
    const d = dayOf(s.started_at)
    if (!inWeek(d)) continue
    minutes += s.actual_minutes
    days.add(d)
  }

  let answered = 0
  let correct = 0
  for (const q of input.answered) {
    if (q.is_correct == null || !q.answered_at) continue
    const d = dayOf(q.answered_at)
    if (!inWeek(d)) continue
    answered++
    if (q.is_correct) correct++
    days.add(d)
  }

  let cardsReviewed = 0
  for (const r of input.reviews) {
    const d = dayOf(r.review)
    if (!inWeek(d)) continue
    cardsReviewed++
    days.add(d)
  }

  const learned = new Set<string>()
  for (const t of input.topics) {
    if (!t.learned_at || !inWeek(dayOf(t.learned_at))) continue
    days.add(dayOf(t.learned_at))
    for (const c of t.category_codes) learned.add(c)
  }

  const refl = input.reflections.filter((r) => inWeek(r.day)).sort((a, b) => a.day.localeCompare(b.day))

  return {
    start,
    end,
    tasksPlanned: planned.length,
    tasksDone: done.length,
    minutes,
    studyDays: days.size,
    answered,
    correct,
    cardsReviewed,
    learnedAreas: [...learned].sort(),
    checkIns: refl.length,
    moods: refl.map((r) => r.mood).filter((m): m is number => m != null),
    confused: refl.filter((r) => r.confused).map((r) => ({ day: r.day, text: r.confused! })),
  }
}

export interface SummaryLine {
  id: string
  emoji: string
  text: string
  to?: string
  action?: string
}

const pct = (n: number, d: number) => Math.round((100 * n) / d)
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const hours = (m: number) => (m < 60 ? `${m} min` : `${Math.round(m / 6) / 10} h`)

/** Change against the week before, as words; empty when there is nothing to compare. */
function versus(now: number, before: number, unit: (n: number) => string): string {
  if (before === 0) return ''
  if (now === before) return ' (same as the week before)'
  return ` (${unit(before)} the week before)`
}

/**
 * The weekly summary: what happened (only real counts, compared with the
 * week before) and simple, rule-based suggestions for next week. Each
 * suggestion names the numbers it is based on.
 */
export function weeklySummary(week: WeekStats, prev: WeekStats): { happened: SummaryLine[]; next: SummaryLine[] } {
  const happened: SummaryLine[] = []
  const next: SummaryLine[] = []

  happened.push({ id: 'days', emoji: '📆', text: week.studyDays ? `You studied on ${plural(week.studyDays, 'day')} of 7${versus(week.studyDays, prev.studyDays, (n) => plural(n, 'day'))}.` : 'Nothing recorded for this week.' })
  if (week.tasksPlanned) happened.push({ id: 'tasks', emoji: '✅', text: `${week.tasksDone} of ${plural(week.tasksPlanned, 'planned task')} done (${pct(week.tasksDone, week.tasksPlanned)}%)${prev.tasksPlanned ? `; ${pct(prev.tasksDone, prev.tasksPlanned)}% the week before` : ''}.`, to: '/planner', action: 'Planner' })
  if (week.minutes) happened.push({ id: 'minutes', emoji: '⏱️', text: `${hours(week.minutes)} in the Study Log${versus(week.minutes, prev.minutes, hours)}.`, to: '/study-log', action: 'Study Log' })
  if (week.answered) happened.push({ id: 'answers', emoji: '🎯', text: `${plural(week.answered, 'question')} answered, ${pct(week.correct, week.answered)}% correct${prev.answered ? ` (${pct(prev.correct, prev.answered)}% on ${prev.answered} the week before)` : ''}.`, to: '/analytics', action: 'Analytics' })
  if (week.cardsReviewed) happened.push({ id: 'cards', emoji: '🃏', text: `${plural(week.cardsReviewed, 'flashcard review')}${versus(week.cardsReviewed, prev.cardsReviewed, (n) => `${n}`)}.`, to: '/flashcards', action: 'Flashcards' })
  if (week.learnedAreas.length) happened.push({ id: 'learned', emoji: '🧠', text: `Checked off ${plural(week.learnedAreas.length, 'AAMC area')} as learned: ${week.learnedAreas.join(', ')}.`, to: '/knowledge-map', action: 'Road map' })
  if (week.moods.length) {
    const avg = week.moods.reduce((s, m) => s + m, 0) / week.moods.length
    happened.push({ id: 'mood', emoji: avg >= 3.5 ? '🙂' : avg >= 2.5 ? '😐' : '😕', text: `${plural(week.checkIns, 'check-in')}; mood averaged ${avg.toFixed(1)} of 5.` })
  }

  if (week.tasksPlanned >= 5 && week.tasksDone / week.tasksPlanned < 0.6) next.push({ id: 'too-much', emoji: '🧹', text: `Only ${pct(week.tasksDone, week.tasksPlanned)}% of planned tasks got done. Plan a little less, or let Catch up move the rest into free time.`, to: '/planner', action: 'Catch up' })
  if (week.answered >= 20 && week.correct / week.answered < 0.6) next.push({ id: 'accuracy', emoji: '🔍', text: `${pct(week.correct, week.answered)}% correct on ${week.answered} questions. Review the misses before doing more.`, to: '/exam-review', action: 'Review misses' })
  if (week.studyDays >= 3 && week.answered < 10) next.push({ id: 'questions', emoji: '📝', text: `${week.answered === 0 ? 'No' : `Only ${week.answered}`} practice questions this week. A short set after each reading helps it stick.`, to: '/practice', action: 'Practice' })
  if (week.studyDays >= 3 && week.cardsReviewed === 0) next.push({ id: 'cards', emoji: '🃏', text: 'No flashcard reviews this week. Ten minutes a day keeps them from piling up.', to: '/flashcards', action: 'Flashcards' })
  const rough = week.moods.filter((m) => m <= 2).length
  if (rough >= 2) next.push({ id: 'rest', emoji: '🌿', text: `${plural(rough, 'check-in')} felt rough or meh. Plan a lighter day or a rest day.`, to: '/planner', action: 'Planner' })
  if (week.confused.length) next.push({ id: 'confused', emoji: '🤔', text: `You noted ${plural(week.confused.length, 'thing')} that confused you (below). Clear ${week.confused.length === 1 ? 'it' : 'them'} up before moving on.` })
  if (week.studyDays > 0 && week.checkIns === 0) next.push({ id: 'checkin', emoji: '📝', text: 'No check-ins yet this week. Two minutes at night makes tomorrow’s plan better.', to: '/coach#check-in', action: 'Check in' })

  return { happened, next }
}
