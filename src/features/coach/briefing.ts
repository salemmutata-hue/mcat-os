import { clock, rhythm, type TestDay } from './testDay'
import { categoryTitle, CONTENT_CATEGORIES } from '@/data/curriculum'
import { prereqsOf } from '@/features/knowledge-map/map'
import type { Milestone, Reflection, StudyTask, Topic } from '@/data/types'
import type { Diagnosis } from '@/features/analytics/diagnose'
import { overdueTasks } from '@/features/planner/catchup'
import { countdown, kindOf, upcoming } from '@/features/planner/milestones'
import { areaOfTask, learnedCodes, orderAreas, SCHEDULE_NOTE } from '@/features/planner/schedule'
import { addDays, parseDateKey, startOfWeek, toDateKey } from '@/lib/dates'

/** One thing to do today, with why and where. */
export interface CoachStep {
  id: string
  emoji: string
  title: string
  why: string
  to: string
  action: string
  tint: number
}

export interface Briefing {
  /** Days until the exam; null when no exam date is set. */
  daysToExam: number | null
  phase: { name: string; detail: string } | null
  today: { count: number; minutes: number; done: number }
  yesterday: { planned: number; done: number }
  overdue: number
  dueCards: number
  learned: { areas: number; total: number }
  nextGoal: { title: string; when: string; emoji: string } | null
  /** Your most recent check-in before today (within the last 3 days), if any. */
  lastCheckIn: Reflection | null
  /** This Monday–Sunday's content review from your schedule: areas in plan order, and tasks done. */
  weekPlan: { codes: string[]; done: number; total: number } | null
  checkedInToday: boolean
  steps: CoachStep[]
}

export interface BriefingInput {
  today: string
  examDate: string | null
  tasks: StudyTask[]
  topics: Pick<Topic, 'category_codes' | 'learned_at'>[]
  milestones: Milestone[]
  dueCards: number
  /** Quick Recall facts due today; they are on the same schedule as your cards. */
  dueFacts?: number
  findings: Diagnosis[]
  /** Recent daily check-ins (any order). */
  reflections?: Reflection[]
  /** Missed questions due for a spaced redo today. */
  dueRedos?: number
  /** Weak topics due for a spaced review today, worst first. */
  weakTopics?: { code: string; label: string }[]
  /** Day of the latest full-length score in the Score Log (undefined = not loaded). */
  lastScoreOn?: string | null
  /** Test-day times saved on this device (undefined = not loaded). */
  testDay?: TestDay | null
  /** Your saved study phase for today (Planner → Study phases), if any. */
  studyPhase?: { n: number; name: string; goal: string; to: string } | null
}

/** Shortens a check-in answer for a one-line step title. */
export function clip(text: string, max = 70): string {
  const one = text.replace(/\s+/g, ' ').trim()
  return one.length <= max ? one : `${one.slice(0, max - 1).trimEnd()}…`
}

/** "yesterday" / "on Monday" for a past check-in. */
function checkInDay(day: string, today: string): string {
  return dayDiff(day, today) === 1 ? 'yesterday' : `on ${parseDateKey(day).toLocaleDateString(undefined, { weekday: 'long' })}`
}

const open = (t: StudyTask) => t.status !== 'done' && t.status !== 'skipped'
const dayDiff = (a: string, b: string) => Math.round((parseDateKey(b).getTime() - parseDateKey(a).getTime()) / 86_400_000)

/**
 * The daily briefing: simple rules over your own planner, flashcards, goals,
 * checked-off topics and answers. Nothing is invented: every line counts
 * real records, and with no records it says so.
 */
export function buildBriefing(input: BriefingInput): Briefing {
  const { today, tasks } = input
  const yesterday = toDateKey(addDays(parseDateKey(today), -1))
  const todays = tasks.filter((t) => t.scheduled_date === today && t.status !== 'skipped')
  const yest = tasks.filter((t) => t.scheduled_date === yesterday && t.status !== 'skipped')
  const overdue = overdueTasks(tasks, today).length
  const learnedSet = learnedCodes(input.topics as Topic[])
  const learned = learnedSet.size
  const total = CONTENT_CATEGORIES.length
  const daysToExam = input.examDate ? dayDiff(today, input.examDate) : null
  const goal = upcoming(input.milestones, today)[0] ?? null
  const reflections = input.reflections ?? []
  const monday = toDateKey(startOfWeek(parseDateKey(today)))
  const sunday = toDateKey(addDays(parseDateKey(monday), 6))
  const weekTasks = tasks
    .filter((t) => t.notes?.includes(SCHEDULE_NOTE) && t.scheduled_date && t.scheduled_date >= monday && t.scheduled_date <= sunday && t.status !== 'skipped')
    .sort((a, b) => (a.scheduled_date ?? '').localeCompare(b.scheduled_date ?? ''))
  const weekCodes = [...new Set(weekTasks.map((t) => areaOfTask(t.title)).filter((c): c is string => c != null))]
  const weekPlan = weekTasks.length ? { codes: weekCodes, done: weekTasks.filter((t) => t.status === 'done').length, total: weekTasks.length } : null
  const checkedInToday = reflections.some((r) => r.day === today)
  const lastCheckIn = [...reflections].filter((r) => r.day < today && dayDiff(r.day, today) <= 3).sort((a, b) => b.day.localeCompare(a.day))[0] ?? null

  let phase: Briefing['phase'] = null
  if (input.studyPhase) {
    const p = input.studyPhase
    phase = { name: `Phase ${p.n}: ${p.name}`, detail: `${p.goal} Until ${parseDateKey(p.to).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}.` }
  } else if (daysToExam != null && daysToExam >= 0) {
    if (daysToExam <= 7) phase = { name: 'Final week', detail: 'Light review, sleep and one last full-length at most. No new content.' }
    else if (daysToExam <= 70 || learned >= total) phase = { name: 'Practice phase', detail: 'Full-lengths, question blocks and reviewing every miss matter most now.' }
    else phase = { name: 'Content review', detail: `${learned} of ${total} AAMC areas checked off. Read, then do a few questions on each area.` }
  }

  const steps: CoachStep[] = []
  if (!input.examDate) steps.push({ id: 'exam', emoji: '📅', title: 'Set your exam date', why: 'Countdowns, phases and schedules all work from it.', to: '/settings', action: 'Open Settings', tint: 1 })
  if (lastCheckIn?.focus) steps.push({ id: 'focus', emoji: '🎯', title: `Your focus: ${clip(lastCheckIn.focus)}`, why: `You chose this in your check-in ${checkInDay(lastCheckIn.day, today)}.`, to: `/planner?day=${today}`, action: 'Open today', tint: 1 })
  if (overdue) steps.push({ id: 'catchup', emoji: '🧹', title: `Catch up on ${overdue} missed task${overdue === 1 ? '' : 's'}`, why: 'Fit them into your next free days so the plan stays honest.', to: '/planner', action: 'Open Catch up', tint: 4 })
  const left = todays.filter(open)
  if (left.length) {
    const minutes = left.reduce((s, t) => s + (t.estimated_minutes ?? 0), 0)
    steps.push({ id: 'today', emoji: '✅', title: `Do today's ${left.length} task${left.length === 1 ? '' : 's'}`, why: `${left.slice(0, 2).map((t) => t.title).join(' · ')}${left.length > 2 ? ` and ${left.length - 2} more` : ''}${minutes ? ` (about ${Math.round(minutes / 6) / 10}h)` : ''}.`, to: `/planner?day=${today}`, action: 'Open today', tint: 2 })
  }
  const dueToday = [input.dueCards && `${input.dueCards} due flashcard${input.dueCards === 1 ? '' : 's'}`, input.dueFacts && `${input.dueFacts} due fact${input.dueFacts === 1 ? '' : 's'}`].filter(Boolean).join(' and ')
  if (dueToday) steps.push({ id: 'cards', emoji: '🃏', title: `Review ${dueToday}`, why: 'What is due is what you are about to forget; skipping it costs the most.', to: '/flashcards', action: 'Study cards', tint: 3 })
  if (input.weakTopics?.length) {
    const [first, ...rest] = input.weakTopics
    steps.push({ id: 'weak-topic', emoji: '🧩', title: `Practise ${first.label}${rest.length ? ` (+${rest.length} more weak topic${rest.length === 1 ? '' : 's'})` : ''}`, why: 'You missed 4+ of your last 10 here. Weak topics come back 1, 3, 7 and 14 days apart as you get them right.', to: '/exam-review#weak-topics', action: 'Practise it', tint: 2 })
  }
  if (input.dueRedos) steps.push({ id: 'redo', emoji: '🔁', title: `Redo ${input.dueRedos} missed question${input.dueRedos === 1 ? '' : 's'}`, why: 'Misses come back 3 and 7 days later. Getting them right on a delay is what makes them stick.', to: '/exam-review', action: 'Start the redo', tint: 4 })
  const road = orderAreas(CONTENT_CATEGORIES.map((c) => c.code), 'roadmap')
  const next = road.find((c) => !learnedSet.has(c))
  if (next) {
    const pre = prereqsOf(next)
    const done = pre.filter((p) => learnedSet.has(p))
    steps.push({
      id: 'roadmap',
      emoji: '🧭',
      title: `Next on your road map: ${next} ${categoryTitle(next)}`,
      why: `Step ${road.indexOf(next) + 1} of ${road.length}. ` + (pre.length === 0 ? 'A starting point: it builds on nothing else.' : done.length === pre.length ? `Its groundwork (${pre.join(', ')}) is checked off.` : `Builds on ${pre.join(', ')}${done.length ? ` (${done.join(', ')} done)` : ''}. Check areas off in Subjects & Topics as you learn them.`),
      to: '/knowledge-map',
      action: 'See the map',
      tint: 1,
    })
  }
  if (lastCheckIn?.confused) steps.push({ id: 'confused', emoji: '🤔', title: `Clear up: ${clip(lastCheckIn.confused)}`, why: 'You said this confused you. The AI Tutor explains it from your own books, with pages.', to: `/tutor?ask=${encodeURIComponent(`Explain this, it confused me: ${lastCheckIn.confused.slice(0, 800)}`)}`, action: 'Ask the tutor', tint: 4 })
  if (lastCheckIn?.to_review) steps.push({ id: 'to-review', emoji: '🔁', title: `Review: ${clip(lastCheckIn.to_review)}`, why: `You flagged this to review ${checkInDay(lastCheckIn.day, today)}. The tutor can quiz you on it from your books.`, to: `/tutor?ask=${encodeURIComponent(`Quiz me on: ${lastCheckIn.to_review.slice(0, 800)}`)}`, action: 'Quiz me', tint: 3 })
  for (const f of input.findings.filter((x) => x.weight === 'high').slice(0, 2)) {
    steps.push({ id: `finding-${f.id}`, emoji: f.emoji, title: f.title, why: f.evidence, to: f.action?.to ?? '/analytics', action: f.action?.label ?? 'See why', tint: 5 })
  }
  if (input.lastScoreOn !== undefined && daysToExam != null && daysToExam > 7 && daysToExam <= 70 && (!input.lastScoreOn || dayDiff(input.lastScoreOn, today) > 14)) {
    steps.push({ id: 'full-length', emoji: '🏁', title: 'Take a full-length and log the score', why: input.lastScoreOn ? `Your last logged score was ${dayDiff(input.lastScoreOn, today)} days ago. In the last 10 weeks, a full-length every 1–2 weeks shows where you stand.` : 'No full-length score logged yet. In the last 10 weeks, a full-length every 1–2 weeks shows where you stand.', to: '/scores', action: 'Open Score Log', tint: 5 })
  }
  if (input.testDay !== undefined && daysToExam != null && daysToExam > 0) {
    if (input.testDay && daysToExam <= input.testDay.weeks * 7) {
      const r = rhythm(input.testDay)
      steps.push({ id: 'rhythm', emoji: '⏰', title: `Keep test-day hours: up by ${clock(r.wake)}, in bed by ${clock(r.bed)}`, why: `Your exam starts at ${clock(r.start)}. Living on that clock now makes test morning feel normal.`, to: '/coach#test-day', action: 'See your times', tint: 6 })
    } else if (!input.testDay && daysToExam <= 42) {
      steps.push({ id: 'rhythm', emoji: '⏰', title: 'Set your test-day times', why: 'With your exam start time, rehearsals and your sleep can match test day.', to: '/coach#test-day', action: 'Set times', tint: 6 })
    }
  }
  const nextWeek = tasks.filter((t) => t.scheduled_date && t.scheduled_date >= today && t.scheduled_date <= toDateKey(addDays(parseDateKey(today), 6)) && open(t))
  if (!nextWeek.length) steps.push({ id: 'plan', emoji: '🗺️', title: 'Nothing planned for the next 7 days', why: 'Build a content review schedule from your own books, or add tasks.', to: '/planner/review-schedule', action: 'Build a schedule', tint: 6 })

  return {
    daysToExam,
    phase,
    today: { count: todays.length, minutes: todays.reduce((s, t) => s + (t.estimated_minutes ?? 0), 0), done: todays.filter((t) => t.status === 'done').length },
    yesterday: { planned: yest.length, done: yest.filter((t) => t.status === 'done').length },
    overdue,
    dueCards: input.dueCards,
    learned: { areas: learned, total },
    nextGoal: goal ? { title: goal.title, when: countdown(goal.due_date, today), emoji: kindOf(goal.kind).emoji } : null,
    lastCheckIn,
    weekPlan,
    checkedInToday,
    steps: checkedInToday ? steps : [...steps, { id: 'checkin', emoji: '📝', title: 'Do your 2-minute check-in', why: 'How you felt, what stuck and what didn’t. Tomorrow’s briefing is built from it.', to: '/coach#check-in', action: 'Check in', tint: 6 }],
  }
}

/** "Days to your MCAT" line. */
export function examLine(days: number | null): string {
  return days == null ? 'No exam date yet' : days < 0 ? 'Your exam date has passed' : days === 0 ? 'Exam day. You’ve got this.' : `${days} day${days === 1 ? '' : 's'} to your MCAT`
}

/** "This week: 1A Proteins, 4A Motion…" for the coach. */
export function weekPlanLine(w: NonNullable<Briefing['weekPlan']>, max = 4): string {
  const names = w.codes.slice(0, max).map((c) => `${c} ${categoryTitle(c)}`)
  const more = w.codes.length > max ? ` and ${w.codes.length - max} more` : ''
  return w.codes.length ? `${names.join(' · ')}${more}` : 'the tasks in your schedule'
}
