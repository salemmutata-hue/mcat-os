import type { TaskType } from '@/data/catalog'
import type { NewStudyTask, StudyTask } from '@/data/types'
import type { Availability } from '@/lib/availability'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Study phases: six stretches between today and the exam, each with its own
 * focus and its own mix of activities. Lengths are yours to change; the app
 * only suggests a starting split from the days you have.
 */
export type PhaseId = 'diagnostic' | 'content' | 'integrated' | 'advanced' | 'full-length' | 'final'

export interface PhaseDef {
  id: PhaseId
  n: number
  name: string
  emoji: string
  /** Tint 1–6 from the design tokens. */
  tint: number
  goal: string
  /** What to do in this phase. */
  focus: string[]
  /** Move on when… (guidance, not a test). */
  exit: string
  /** Activities and their share of a day's minutes; a practice_exam entry is placed once a week instead (its share is unused). */
  mix: { type: TaskType; share: number; label: string }[]
  /** Relative length when splitting the middle of the plan. */
  weight: number
}

export const PHASES: PhaseDef[] = [
  {
    id: 'diagnostic', n: 1, name: 'Diagnostic and baseline', emoji: '🩺', tint: 1, weight: 0,
    goal: 'Find out where you start, so the rest of the plan aims at real gaps.',
    focus: ['Take one full-length or diagnostic under test conditions', 'Review every miss and tag why you missed it', 'Check off the AAMC areas you already know'],
    exit: 'You have one logged baseline score and your misses are tagged.',
    mix: [
      { type: 'practice_exam', share: 0.5, label: 'Diagnostic full-length' },
      { type: 'exam_review', share: 0.35, label: 'Review the diagnostic' },
      { type: 'content_review', share: 0.15, label: 'Skim the AAMC outline' },
    ],
  },
  {
    id: 'content', n: 2, name: 'Content review', emoji: '📚', tint: 2, weight: 0.45,
    goal: 'Learn or relearn the content, in Knowledge Map order, with recall every day.',
    focus: ['Read or watch one area at a time', 'A few questions on each area the same day', 'Flashcards daily so early areas stay fresh', 'One CARS passage or two most days'],
    exit: 'Most AAMC areas are checked off and your daily flashcard reviews are under control.',
    mix: [
      { type: 'content_review', share: 0.55, label: 'Content review' },
      { type: 'practice_questions', share: 0.15, label: 'Questions on what you read' },
      { type: 'flashcards', share: 0.2, label: 'Flashcards' },
      { type: 'cars_passages', share: 0.1, label: 'CARS passages' },
    ],
  },
  {
    id: 'integrated', n: 3, name: 'Integrated practice', emoji: '🔗', tint: 3, weight: 0.2,
    goal: 'Mix subjects in passages so you can pull the right content from a cold start.',
    focus: ['Mixed passage sets across sections', 'Review every miss the same day', 'Patch weak areas with short content reviews', 'Keep flashcards and CARS going'],
    exit: 'Mixed sets feel routine and your misses point to a few areas, not everything.',
    mix: [
      { type: 'practice_questions', share: 0.45, label: 'Mixed passage practice' },
      { type: 'exam_review', share: 0.15, label: 'Review your misses' },
      { type: 'content_review', share: 0.15, label: 'Patch weak areas' },
      { type: 'flashcards', share: 0.15, label: 'Flashcards' },
      { type: 'cars_passages', share: 0.1, label: 'CARS passages' },
    ],
  },
  {
    id: 'advanced', n: 4, name: 'Advanced application', emoji: '🧪', tint: 4, weight: 0.12,
    goal: 'Hard passages, experiments and data: reasoning, not recall.',
    focus: ['Experiment and data passages', 'Timed sets with blind review', 'Distractor and trap training', 'Weak areas from your mistake log'],
    exit: 'Timed sets hold up and your recurring trap types are shrinking.',
    mix: [
      { type: 'practice_questions', share: 0.5, label: 'Timed hard passages' },
      { type: 'exam_review', share: 0.2, label: 'Blind review and misses' },
      { type: 'cars_passages', share: 0.15, label: 'CARS passages' },
      { type: 'flashcards', share: 0.15, label: 'Flashcards' },
    ],
  },
  {
    id: 'full-length', n: 5, name: 'Full-length exam preparation', emoji: '🏁', tint: 5, weight: 0.23,
    goal: 'Full-lengths on test-day hours, each followed by a full review.',
    focus: ['A full-length every 1–2 weeks (more near the end)', 'Review each one over the next day or two', 'Targeted practice from what each one shows', 'Keep test-day sleep times'],
    exit: 'Your last few full-lengths are near your target and you know your pacing.',
    mix: [
      { type: 'practice_exam', share: 0.35, label: 'Full-length on test-day hours' },
      { type: 'exam_review', share: 0.35, label: 'Full-length review' },
      { type: 'practice_questions', share: 0.15, label: 'Targeted practice' },
      { type: 'flashcards', share: 0.15, label: 'Flashcards' },
    ],
  },
  {
    id: 'final', n: 6, name: 'Final review and readiness', emoji: '🎯', tint: 6, weight: 0,
    goal: 'Light review, sleep and confidence. No new content.',
    focus: ['Review your mistake notebook and high-yield sheets', 'Short mixed sets to stay sharp', 'Test-day rehearsal and logistics', 'Rest the day before'],
    exit: 'Exam day.',
    mix: [
      { type: 'exam_review', share: 0.4, label: 'Mistake notebook review' },
      { type: 'flashcards', share: 0.3, label: 'Flashcards' },
      { type: 'practice_questions', share: 0.3, label: 'Short mixed set' },
    ],
  },
]

export const phaseById = (id: PhaseId) => PHASES.find((p) => p.id === id)!

export interface PhasePlan {
  v: 1
  /** First day of phase 1 (YYYY-MM-DD). */
  start: string
  /** Days in each phase, in PHASES order. */
  days: number[]
  /** Share of your available time to plan (0.5–1). The rest is slack for life and catch-up. */
  capacity: number
  /** Most minutes to plan on one day, whatever the availability says. */
  maxDaily: number
}

export const CAPACITIES = [
  { value: 0.6, label: 'Light', hint: '60% of your free time. Leaves room for a busy job or school.' },
  { value: 0.8, label: 'Steady', hint: '80% of your free time. Room to catch up when a day goes wrong.' },
  { value: 1, label: 'Full', hint: 'All of your free time. No slack for missed days.' },
] as const

const DATE = /^\d{4}-\d{2}-\d{2}$/
const dayDiff = (a: string, b: string) => Math.round((parseDateKey(b).getTime() - parseDateKey(a).getTime()) / 86_400_000)
const plus = (key: string, n: number) => toDateKey(addDays(parseDateKey(key), n))

/** Keeps only sane values from saved preferences. */
export function cleanPhasePlan(raw: unknown): PhasePlan | null {
  if (!raw || typeof raw !== 'object') return null
  const p = raw as Partial<PhasePlan>
  if (typeof p.start !== 'string' || !DATE.test(p.start)) return null
  if (!Array.isArray(p.days) || p.days.length !== PHASES.length) return null
  const days = p.days.map((d) => (typeof d === 'number' && Number.isFinite(d) ? Math.min(Math.max(Math.round(d), 0), 730) : 0))
  const capacity = typeof p.capacity === 'number' && p.capacity >= 0.3 && p.capacity <= 1 ? p.capacity : 0.8
  const maxDaily = typeof p.maxDaily === 'number' && p.maxDaily >= 30 && p.maxDaily <= 16 * 60 ? Math.round(p.maxDaily) : 8 * 60
  return { v: 1, start: p.start, days, capacity, maxDaily }
}

/**
 * A starting split of the days from `start` to the day before the exam:
 * a short diagnostic, a final week, and the middle shared by weight.
 * Short runways shrink content review first.
 */
export function suggestDays(start: string, examDate: string): number[] {
  const total = Math.max(0, dayDiff(start, examDate))
  if (total === 0) return PHASES.map(() => 0)
  if (total < 6) return PHASES.map((p) => (p.id === 'final' ? total : 0))
  const diag = Math.min(7, Math.max(1, Math.round(total * 0.05)))
  const final = Math.min(7, Math.max(2, Math.round(total * 0.08)))
  const middle = total - diag - final
  const weights = PHASES.map((p) => p.weight)
  const sum = weights.reduce((a, b) => a + b, 0)
  const mids = weights.map((w) => Math.floor((middle * w) / sum))
  // Leftover days go to content review, the phase that most often runs long.
  mids[1] += middle - mids.reduce((a, b) => a + b, 0)
  return PHASES.map((p, i) => (p.id === 'diagnostic' ? diag : p.id === 'final' ? final : mids[i]))
}

export function defaultPhasePlan(today: string, examDate: string | null): PhasePlan {
  return { v: 1, start: today, days: examDate ? suggestDays(today, examDate) : [7, 56, 28, 14, 28, 7], capacity: 0.8, maxDaily: 8 * 60 }
}

/** Minutes you can study on `key`: your usual weekday time, 0 on days off. */
export function availableOn(key: string, a: Availability): number {
  return a.daysOff.includes(key) ? 0 : (a.week[parseDateKey(key).getDay()] ?? 0)
}

/** Minutes to plan on `key` after capacity and the daily cap. */
export function plannedCapacity(key: string, a: Availability, plan: Pick<PhasePlan, 'capacity' | 'maxDaily'>): number {
  return Math.min(plan.maxDaily, Math.floor((availableOn(key, a) * plan.capacity) / 15) * 15)
}

export interface PhaseSpan {
  phase: PhaseDef
  /** First day (inclusive). */
  from: string
  /** Last day (inclusive); before `from` when the phase has 0 days. */
  to: string
  days: number
  studyDays: number
  /** Minutes to plan in this phase, after capacity. */
  minutes: number
}

export interface PhaseTimeline {
  spans: PhaseSpan[]
  end: string
  /** Days between the end of phase 6 and the exam: >0 = slack, <0 = phases run past the exam. */
  slack: number | null
}

export function phaseTimeline(plan: PhasePlan, a: Availability, examDate: string | null): PhaseTimeline {
  let d = plan.start
  const spans = PHASES.map((phase, i) => {
    const from = d
    let studyDays = 0
    let minutes = 0
    for (let k = 0; k < plan.days[i]; k++) {
      const key = plus(from, k)
      const m = plannedCapacity(key, a, plan)
      if (m > 0) studyDays++
      minutes += m
    }
    d = plus(from, plan.days[i])
    return { phase, from, to: plus(d, -1), days: plan.days[i], studyDays, minutes }
  })
  return { spans, end: plus(d, -1), slack: examDate ? dayDiff(d, examDate) : null }
}

/** The phase that `today` falls in; null before the start or after the last phase. */
export function currentPhase(t: PhaseTimeline, today: string): PhaseSpan | null {
  return t.spans.find((s) => s.days > 0 && s.from <= today && today <= s.to) ?? null
}

export const PHASE_NOTE = 'From your study phases.'
/** A full-length MCAT sitting with breaks, in minutes. */
const FULL_LENGTH = 450

export interface Block {
  date: string
  task: NewStudyTask
}

/**
 * Blocks for the days `from`..`to` following each day's phase mix, sized to
 * what is left of that day's capacity after the tasks already planned.
 * A practice exam goes once a week on the roomiest day (at most a full
 * sitting); other days share their time by the rest of the mix. Small
 * slivers (under 15 minutes) are dropped. Nothing is saved here.
 */
export function phaseBlocks(plan: PhasePlan, a: Availability, tasks: StudyTask[], from: string, to: string): Block[] {
  const t = phaseTimeline(plan, a, null)
  const load = new Map<string, number>()
  for (const task of tasks) {
    if (!task.scheduled_date || task.status === 'skipped') continue
    load.set(task.scheduled_date, (load.get(task.scheduled_date) ?? 0) + (task.estimated_minutes ?? 0))
  }
  const free = (d: string) => plannedCapacity(d, a, plan) - (load.get(d) ?? 0)
  // A practice exam is one long sitting, not a daily slice: it goes once a week, on the roomiest day.
  const examDay = new Map<string, string>()
  for (let d = from; d <= to; d = plus(d, 1)) {
    const span = currentPhase(t, d)
    if (!span || !span.phase.mix.some((m) => m.type === 'practice_exam')) continue
    const week = `${span.phase.id}:${Math.floor(dayDiff(from, d) / 7)}`
    const best = examDay.get(week)
    if (free(d) >= 120 && (!best || free(d) > free(best))) examDay.set(week, d)
  }
  const examDays = new Set(examDay.values())
  const out: Block[] = []
  for (let d = from; d <= to; d = plus(d, 1)) {
    const span = currentPhase(t, d)
    if (!span) continue
    let left = free(d)
    if (left < 15) continue
    const push = (label: string, type: TaskType, minutes: number) =>
      out.push({ date: d, task: { title: `${span.phase.emoji} ${label}`, task_type: type, scheduled_date: d, estimated_minutes: minutes, priority: 'medium', notes: PHASE_NOTE } })
    const exam = span.phase.mix.find((m) => m.type === 'practice_exam')
    if (exam && examDays.has(d)) {
      const minutes = Math.min(FULL_LENGTH, Math.floor(left / 15) * 15)
      push(minutes >= FULL_LENGTH ? exam.label : `${exam.label} (timed sections)`, 'practice_exam', minutes)
      left -= minutes
    }
    const rest = span.phase.mix.filter((m) => m.type !== 'practice_exam')
    const sum = rest.reduce((x, m) => x + m.share, 0)
    for (const m of rest) {
      const minutes = Math.floor((left * m.share) / sum / 15) * 15
      if (minutes >= 15) push(m.label, m.type, minutes)
    }
  }
  return out
}
