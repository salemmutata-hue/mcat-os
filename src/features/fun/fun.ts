import { toDateKey } from '@/lib/dates'

/**
 * The fun layer: points, levels, small daily goals and surprise quotes.
 * Points are worked out from what you actually did (answers, cards, tasks,
 * exams, check-ins), so they can't drift from your real work and nothing
 * new is stored.
 */

export const POINTS = {
  answer: 1,
  correct: 1,
  card: 1,
  task: 5,
  exam: 50,
  checkIn: 3,
  /** Per full 10 minutes in one logged study session (focus timer or Study Log). */
  tenMinutes: 1,
} as const

export interface Activity {
  answers: { is_correct: boolean | null; answered_at: string | null }[]
  reviews: { review: string }[]
  tasks: { status: string; completed_at: string | null }[]
  exams: { status: string; completed_at: string | null }[]
  checkIns: { day: string }[]
  /** Logged study sessions (optional so older callers still work). */
  sessions?: { started_at: string; actual_minutes: number }[]
}

export interface PointsBreakdown {
  total: number
  today: number
  parts: { label: string; emoji: string; points: number }[]
}

const dayOf = (iso: string) => toDateKey(new Date(iso))

export function points(a: Activity, today: string): PointsBreakdown {
  const answered = a.answers.filter((x) => x.answered_at && x.is_correct != null)
  const right = answered.filter((x) => x.is_correct)
  const done = a.tasks.filter((t) => t.status === 'done')
  const exams = a.exams.filter((e) => e.status === 'done')
  const parts = [
    { label: 'Questions answered', emoji: '✍️', points: answered.length * POINTS.answer },
    { label: 'Right answers (bonus)', emoji: '✅', points: right.length * POINTS.correct },
    { label: 'Flashcards reviewed', emoji: '🃏', points: a.reviews.length * POINTS.card },
    { label: 'Planner tasks done', emoji: '📋', points: done.length * POINTS.task },
    { label: 'Full-lengths finished', emoji: '🏁', points: exams.length * POINTS.exam },
    { label: 'Daily check-ins', emoji: '🪞', points: a.checkIns.length * POINTS.checkIn },
    { label: 'Study time (per 10 min)', emoji: '⏱️', points: sessionPoints(a.sessions ?? []) },
  ]
  const onToday = (iso: string | null) => iso != null && dayOf(iso) === today
  const todayPts =
    answered.filter((x) => onToday(x.answered_at)).length * POINTS.answer +
    right.filter((x) => onToday(x.answered_at)).length * POINTS.correct +
    a.reviews.filter((r) => onToday(r.review)).length * POINTS.card +
    done.filter((t) => onToday(t.completed_at)).length * POINTS.task +
    exams.filter((e) => onToday(e.completed_at)).length * POINTS.exam +
    a.checkIns.filter((c) => c.day === today).length * POINTS.checkIn +
    sessionPoints((a.sessions ?? []).filter((x) => onToday(x.started_at)))
  return { total: parts.reduce((n, p) => n + p.points, 0), today: todayPts, parts }
}

export function sessionPoints(list: { actual_minutes: number }[]): number {
  return list.reduce((n, x) => n + Math.floor(Math.max(0, x.actual_minutes) / 10) * POINTS.tenMinutes, 0)
}

/** Levels get a little further apart as you go: 100, 250, 450, 700… */
export function level(total: number): { level: number; into: number; span: number; name: string } {
  let lvl = 1
  let floor = 0
  let span = 100
  while (total >= floor + span) {
    floor += span
    lvl++
    span += 50
  }
  return { level: lvl, into: total - floor, span, name: LEVEL_NAMES[Math.min(lvl - 1, LEVEL_NAMES.length - 1)] }
}

export const LEVEL_NAMES = ['Pre-med Rookie', 'Flashcard Flipper', 'Passage Reader', 'Pathway Tracer', 'Equation Wrangler', 'CARS Climber', 'Concept Connector', 'Full-length Finisher', 'Exam Strategist', 'MCAT Machine']

export interface SmallGoal {
  id: 'questions' | 'cards' | 'task'
  emoji: string
  label: string
  done: number
  target: number
}

/** Three bite-size goals for today, from today's real activity. */
export function smallGoals(a: Activity, today: string, targets = { questions: 20, cards: 30, tasks: 1 }): SmallGoal[] {
  const on = (iso: string | null) => iso != null && dayOf(iso) === today
  return [
    { id: 'questions', emoji: '✍️', label: `Answer ${targets.questions} questions`, done: a.answers.filter((x) => on(x.answered_at)).length, target: targets.questions },
    { id: 'cards', emoji: '🃏', label: `Review ${targets.cards} flashcards`, done: a.reviews.filter((r) => on(r.review)).length, target: targets.cards },
    { id: 'task', emoji: '📋', label: `Finish ${targets.tasks} planner task${targets.tasks === 1 ? '' : 's'}`, done: a.tasks.filter((t) => t.status === 'done' && on(t.completed_at)).length, target: targets.tasks },
  ]
}

/** Original pick-me-ups (written for MCAT OS, not quotes from anyone). */
export const QUOTES = [
  'Every missed question today is one you won’t miss on test day. 🎯',
  'Slow is smooth, smooth is fast. Read the stem twice. 🐢➡️🐇',
  'You don’t have to feel ready. You just have to show up again tomorrow. 🌅',
  'Amino acids, one at a time. Big things are built from small pieces. 🧬',
  'CARS is a muscle. Today counts as a rep. 💪',
  'Future you, in a white coat, says thanks for this session. 🩺',
  'A wrong answer you understand beats a right guess. 🔍',
  'Hydrate, stretch, then crush the next passage. 💧',
  'Progress, not perfection. Today’s % is data, not a verdict. 📈',
  'You’ve already done harder things than this passage. 🔥',
  'Breaks are part of the plan, not a break from it. ☕',
  'Krebs cycle? More like Krebs cycle of success. Keep spinning. 🔄',
  'The MCAT rewards patience. So does your brain. 🧠',
  'Ten good minutes beat zero perfect hours. ⏱️',
  'Name the mistake, fix the habit, move on. 🛠️',
] as const

/** A quote for this day and slot, so it changes daily but not on every render. */
export function quoteFor(day: string, slot = 0): string {
  let h = slot * 7919
  for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return QUOTES[h % QUOTES.length]
}

/** Celebrate a moment once per key (e.g. all of today's goals), remembered in this browser. */
export function firstTime(key: string): boolean {
  const k = `mcat-os:celebrated:${key}`
  if (localStorage.getItem(k)) return false
  localStorage.setItem(k, '1')
  return true
}

/** Everything points are worked out from (light queries, so it can run on every page). */
export async function loadActivity(r: import('@/data/repository').Repository): Promise<Activity> {
  const [answers, reviews, tasks, exams, checkIns, sessions] = await Promise.all([
    r.listAnswerMarks(),
    r.listFlashcardReviews().catch(() => []),
    r.listTasks(),
    r.listExams().catch(() => []),
    r.listReflections().catch(() => []),
    r.listSessions().catch(() => []),
  ])
  return { answers, reviews, tasks, exams, checkIns, sessions }
}
