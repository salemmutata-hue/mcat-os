import { learnSubtopic } from '@/features/learn/content'
import type { FlashcardReview, Mistake, QuestionAttempt, Reflection, StudySession, Topic } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * Today's Loop: one daily path through the whole app.
 * Warm up (due cards) → Learn (a Content Map topic) → Practise (questions)
 * → Fix (each miss gets a cause) → Reflect (check-in).
 * Every step fills from records you made today. Nothing is estimated.
 */

export type LoopStepId = 'warmup' | 'learn' | 'practise' | 'fix' | 'reflect'

export interface LoopStep {
  id: LoopStepId
  n: number
  emoji: string
  label: string
  /** 0–1. */
  progress: number
  done: boolean
  /** Short count, e.g. "12/20 cards". */
  status: string
  /** One plain sentence: what to do and why. */
  why: string
  to: string
  action: string
  tint: number
}

export interface LoopInput {
  today: string
  /** Cards due right now (after today's reviews). */
  dueCards: number
  /** Quick Recall facts due right now. */
  dueFacts?: number
  /** Day → Quick Recall cards answered. */
  factDays?: Record<string, number>
  reviews: Pick<FlashcardReview, 'review'>[]
  attempts: Pick<QuestionAttempt, 'id' | 'attempted_at' | 'is_correct' | 'what_learned'>[]
  mistakes: Pick<Mistake, 'attempt_id' | 'created_at'>[]
  sessions: Pick<StudySession, 'started_at' | 'actual_minutes' | 'activity_type'>[]
  topics: Pick<Topic, 'learned_at' | 'updated_at' | 'outline_code' | 'study_status'>[]
  reflections: Pick<Reflection, 'day'>[]
  /** Practice target per day (questions). */
  questionGoal?: number
  /** Learning target per day (minutes). */
  learnGoal?: number
  /** The Content Map code picked by Study Next, if any. */
  nextCode?: string | null
  /** Why Study Next picked it, when the brain model chose it. */
  nextReason?: string | null
  /** The brain model's top gaps ("1A · Application"); empty when the evidence shows none. */
  focus?: string[]
}

export const DEFAULT_QUESTION_GOAL = 20
export const DEFAULT_LEARN_GOAL = 25
/** At most this many cards make up the warm-up. */
export const WARMUP_CAP = 20

/** Session kinds that count as learning (not answering questions or reviewing cards). */
const LEARN_KINDS = new Set(['reading', 'video', 'note_taking', 'active_recall', 'other'])

const dayOf = (iso: string) => toDateKey(new Date(iso))
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

/** What one day looked like, step by step. `dueCards` is only known for today. */
export function loopFor(input: LoopInput, day = input.today): LoopStep[] {
  const isToday = day === input.today
  const qGoal = input.questionGoal ?? DEFAULT_QUESTION_GOAL
  const lGoal = input.learnGoal ?? DEFAULT_LEARN_GOAL

  // 1. Warm up: today's due cards and Quick Recall facts, capped so it stays a warm-up.
  const reviewed = input.reviews.filter((r) => dayOf(r.review) === day).length + (input.factDays?.[day] ?? 0)
  const due = input.dueCards + (input.dueFacts ?? 0)
  const warmTarget = isToday ? Math.min(WARMUP_CAP, reviewed + due) : Math.min(WARMUP_CAP, Math.max(reviewed, 1))
  const warmDone = isToday ? reviewed >= warmTarget : reviewed > 0
  const warm: LoopStep = {
    id: 'warmup', n: 1, emoji: '🃏', label: 'Warm up', tint: 3, to: '/flashcards', action: 'Study cards',
    progress: warmTarget === 0 ? 1 : Math.min(1, reviewed / warmTarget),
    done: warmDone,
    status: warmTarget === 0 ? 'No cards due' : `${Math.min(reviewed, warmTarget)}/${warmTarget} cards`,
    why: warmTarget === 0 ? 'Nothing is due, so the warm-up is free today.' : `Review ${plural(Math.max(0, warmTarget - reviewed), 'due card')} first: these are the ones you are about to forget.`,
  }

  // 2. Learn: learning minutes logged today, or a Content Map topic you worked on.
  const learnMin = input.sessions.filter((s) => dayOf(s.started_at) === day && LEARN_KINDS.has(s.activity_type)).reduce((a, s) => a + (s.actual_minutes ?? 0), 0)
  const learnedTopic = input.topics.some((t) => (t.learned_at && dayOf(t.learned_at) === day) || (t.outline_code && t.study_status && t.study_status !== 'not_started' && dayOf(t.updated_at) === day))
  const learnDone = learnedTopic || learnMin >= lGoal
  const learn: LoopStep = {
    id: 'learn', n: 2, emoji: '📖', label: 'Learn', tint: 1,
    to: input.nextCode ? `/${learnSubtopic(input.nextCode) ? 'learn' : 'content-map'}/${input.nextCode}` : '/content-map', action: input.nextCode ? `Open ${input.nextCode}` : 'Content Map',
    progress: learnDone ? 1 : Math.min(1, learnMin / lGoal),
    done: learnDone,
    status: learnedTopic ? 'Topic updated' : `${learnMin}/${lGoal} min`,
    why: input.nextCode
      ? input.nextReason
        ? `🧠 Picked from your brain model: ${input.nextCode}. ${input.nextReason.replace(/^Your brain model: /, '')} Study it, then mark your progress on the topic.`
        : `Study Next picked ${input.nextCode}. Read it, try its Lab simulation or video, then mark your progress on the topic.`
      : 'Pick a Content Map topic, study it, then mark your progress on it.',
  }

  // 3. Practise: questions answered today.
  const todays = input.attempts.filter((a) => dayOf(a.attempted_at) === day)
  const prac: LoopStep = {
    id: 'practise', n: 3, emoji: '🎯', label: 'Practise', tint: 2, to: '/mixed', action: 'Mixed set',
    progress: Math.min(1, todays.length / qGoal),
    done: todays.length >= qGoal,
    status: `${Math.min(todays.length, qGoal)}/${qGoal} questions`,
    why: input.focus?.length
      ? `A mixed set leans toward your brain model's gaps (${input.focus.join(', ')}) and your due redos, so practice goes where points are.`
      : 'A mixed set leans toward your due redos and weak areas, so practice goes where points are.',
  }

  // 4. Fix: every miss today gets a cause (a Mistake Notebook entry or a "what I learned").
  const logged = new Set(input.mistakes.filter((m) => m.attempt_id).map((m) => m.attempt_id))
  const misses = todays.filter((a) => !a.is_correct)
  const fixed = misses.filter((a) => logged.has(a.id) || (a.what_learned ?? '').trim()).length
  const fix: LoopStep = {
    id: 'fix', n: 4, emoji: '🔧', label: 'Fix', tint: 4, to: '/recovery', action: 'Fix misses',
    progress: misses.length ? fixed / misses.length : todays.length ? 1 : 0,
    done: misses.length ? fixed === misses.length : todays.length > 0,
    status: misses.length ? `${fixed}/${misses.length} misses` : todays.length ? 'No misses 🎉' : 'Practise first',
    why: misses.length ? 'Give each miss a cause in the Mistake Notebook, or write what you learned. Causes feed Point Recovery and tomorrow’s redos.' : 'Misses from today’s practice land here.',
  }

  // 5. Reflect: the 2-minute check-in.
  const checked = input.reflections.some((r) => r.day === day)
  const reflect: LoopStep = {
    id: 'reflect', n: 5, emoji: '📝', label: 'Reflect', tint: 6, to: '/coach#check-in', action: 'Check in',
    progress: checked ? 1 : 0, done: checked,
    status: checked ? 'Checked in' : 'Not yet',
    why: 'Two minutes: how it went and what confused you. Tomorrow’s coach steps are built from it.',
  }
  return [warm, learn, prac, fix, reflect]
}

/** The first step that isn't done, or null when the loop is closed. */
export const nextStep = (steps: LoopStep[]) => steps.find((s) => !s.done) ?? null

export interface LoopDay { day: string; done: number }

/** Steps done on each of the last `n` days, oldest first (today last). */
export function loopHistory(input: LoopInput, n = 7): LoopDay[] {
  const out: LoopDay[] = []
  for (let i = n - 1; i >= 0; i--) {
    const day = toDateKey(addDays(parseDateKey(input.today), -i))
    out.push({ day, done: loopFor(input, day).filter((s) => s.done).length })
  }
  return out
}

/** Full loops in a row, counting back from today (today counts only once it's closed). */
export function loopStreak(input: LoopInput, max = 60): number {
  let run = 0
  for (let i = 0; i < max; i++) {
    const day = toDateKey(addDays(parseDateKey(input.today), -i))
    const closed = loopFor(input, day).every((s) => s.done)
    if (closed) run++
    else if (i > 0) break
  }
  return run
}
