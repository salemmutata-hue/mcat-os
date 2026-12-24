import type { FlashcardReview, NotebookItem, PracticeSet, QuestionAttempt } from '@/data/types'
import { explainChecks } from '@/features/brain/brain'
import { dailyTitle, isCarsSet } from '@/features/cars/cars'
import { entryByCode } from '@/features/content-map/contentMap'
import { lessonInfo } from '@/features/learn/content/library'
import { lessonOf, nextStep as nextOnPath, subtopicState, type LearnRecord } from '@/features/learn/progress'
import { isLearnSource } from '@/features/learn/source'
import { LEVELS, type SubtopicOutline } from '@/features/learn/types'
import { loopFor } from '@/features/loop/loop'
import { toDateKey } from '@/lib/dates'
import type { DayStepId } from './store'

/**
 * Start my day: one routine, one step at a time.
 * Lesson → Explain it back → due cards → a few questions → one CARS passage.
 * Like Today's Loop, every step fills from records you made today; the only
 * thing kept on its own is which steps you skipped (store.ts).
 */
/** "A few" practice questions. */
export const QUESTION_GOAL = 10
/** The shortest AAMC passage has five questions, so this many CARS answers is a passage. */
export const PASSAGE_ANSWERS = 5

export interface DayStep {
  id: DayStepId
  n: number
  emoji: string
  label: string
  done: boolean
  /** Short count, e.g. "4/10 questions". */
  status: string
  why: string
  to: string
  action: string
  /** A second way to do the step. */
  other?: { to: string; label: string }
  tint: number
}

export interface LessonFacts { rec: LearnRecord; subs: SubtopicOutline[] }
export interface ExplainFacts { rec: LearnRecord; items: Pick<NotebookItem, 'kind' | 'body' | 'data' | 'created_at'>[] }
export interface CardFacts { dueCards: number; dueFacts: number; factDays: Record<string, number>; reviews: Pick<FlashcardReview, 'review'>[] }
export interface AnswerFacts {
  attempts: Pick<QuestionAttempt, 'id' | 'attempted_at' | 'source' | 'question_ref' | 'section_id'>[]
  sets: Pick<PracticeSet, 'id' | 'title' | 'status' | 'completed_at'>[]
  /** Question-log ids of answers given in CARS sets (their questions don't always carry a CARS tag). */
  carsIds: Set<string>
}

const dayOf = (iso: string) => toDateKey(new Date(iso))
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`

export function lessonStep({ rec, subs }: LessonFacts, today: string): DayStep {
  const finished = Object.values(rec.lessons).filter((l) => l.done && dayOf(l.done) === today).length
  const sub = subs.find((s) => !['done', 'skipped'].includes(subtopicState(rec, s)))
  const lesson = sub?.lessons.find((l) => !lessonOf(rec, l.id).done)
  const resume = lesson && lessonOf(rec, lesson.id).slide > 0
  return {
    id: 'lesson', n: 1, emoji: '📖', label: 'Learn', tint: 1,
    done: finished > 0 || !lesson,
    status: finished ? `${plural(finished, 'lesson')} done` : lesson ? 'One lesson' : 'Every lesson done',
    why: lesson
      ? `${resume ? 'Pick up where you left off' : 'Next on your path'}: ${lesson.emoji} ${lesson.title} (${sub!.code} ${entryByCode(sub!.code)?.name ?? ''}). One is enough, two if you have the energy.`
      : 'You finished every lesson in the course.',
    to: lesson ? `/learn/lesson/${lesson.id}` : '/learn',
    action: resume ? 'Continue lesson' : 'Open lesson',
  }
}

/** The lesson finished last. */
function latestLesson(rec: LearnRecord) {
  const last = Object.entries(rec.lessons).filter(([id, l]) => l.done && lessonInfo(id)).sort(([, a], [, b]) => b.done!.localeCompare(a.done!))[0]
  return last && lessonInfo(last[0])
}

export function explainStep(facts: ExplainFacts, today: string): DayStep {
  const n = explainChecks(facts.items).filter((e) => dayOf(e.at) === today).length
  const found = latestLesson(facts.rec)
  // The subtopic's own name, because that is what your books and the Brain Model know it by.
  const topic = found && entryByCode(found.sub.code)?.name
  return {
    id: 'explain', n: 2, emoji: '🗣️', label: 'Explain it back', tint: 4,
    done: n > 0,
    status: n ? `${plural(n, 'topic')} explained` : 'One topic',
    why: found
      ? `Without looking, explain what “${found.lesson.title}” taught you, out loud or typed. The AI checks it against your books.`
      : 'Pick a topic and explain it from memory, out loud or typed. The AI checks it against your books.',
    to: `/tutor?mode=recall${topic ? `&topic=${encodeURIComponent(topic)}` : ''}`,
    action: 'Explain it',
  }
}

/** The same count and cap as the warm-up in Today's Loop. */
export function cardStep(facts: CardFacts, today: string): DayStep {
  const warm = loopFor({ today, ...facts, attempts: [], mistakes: [], sessions: [], topics: [], reflections: [] })[0]
  return { id: 'cards', n: 3, emoji: warm.emoji, label: 'Flashcards', tint: warm.tint, done: warm.done, status: warm.status, why: warm.why, to: warm.to, action: warm.action }
}

/** Today's answers split into CARS and everything else. */
function splitAnswers(f: AnswerFacts, today: string) {
  const todays = f.attempts.filter((a) => dayOf(a.attempted_at) === today)
  const isCars = (a: (typeof todays)[number]) => a.section_id === 'cars' || f.carsIds.has(a.id)
  return { cars: todays.filter(isCars), other: todays.filter((a) => !isCars(a)) }
}

export function questionStep(f: AnswerFacts & LessonFacts, today: string): DayStep {
  const { other } = splitAnswers(f, today)
  // A course question tried again within a week isn't logged a second time, but it is still practice.
  const course = new Set(Object.entries(f.rec.answers).filter(([, a]) => dayOf(a.at) === today).map(([id]) => id))
  for (const a of other) if (isLearnSource(a.source) && a.question_ref) course.add(a.question_ref)
  const n = other.filter((a) => !isLearnSource(a.source)).length + course.size
  const next = nextOnPath(f.rec, f.subs)
  const level = next?.kind === 'level' ? next : null
  const base = { id: 'questions' as const, n: 4, emoji: '🎯', label: 'Practice', tint: 2, done: n >= QUESTION_GOAL, status: `${Math.min(n, QUESTION_GOAL)}/${QUESTION_GOAL} questions` }
  if (level) {
    const name = LEVELS.find((l) => l.level === level.level)!.name
    return {
      ...base,
      why: `You finished the lessons of ${level.sub.code} ${entryByCode(level.sub.code)?.name ?? ''}, so practise those: level ${level.level}, ${name}.`,
      to: `/learn/${level.sub.code}/level/${level.level}`, action: `Start level ${level.level}`, other: { to: '/mixed', label: 'Mixed set instead' },
    }
  }
  return { ...base, why: 'A mixed set leans toward your due redos and weak areas. Pick the 10-question size.', to: '/mixed', action: 'Mixed set' }
}

export function carsStep(f: AnswerFacts, today: string): DayStep {
  const { cars } = splitAnswers(f, today)
  const finished = f.sets.some((s) => isCarsSet(s) && s.status === 'done' && s.completed_at && dayOf(s.completed_at) === today)
  const done = finished || cars.length >= PASSAGE_ANSWERS
  const open = f.sets.find((s) => s.title === dailyTitle(today) && s.status !== 'done')
  return {
    id: 'cars', n: 5, emoji: '📜', label: 'CARS', tint: 6, done,
    status: done ? 'Passage done' : cars.length ? `${plural(cars.length, 'answer')} so far` : 'One passage',
    why: 'One passage, at exam pace. CARS can’t be crammed, so a little every day works best.',
    to: open ? `/practice/${open.id}` : '/cars', action: open ? 'Finish the passage' : 'Open CARS',
  }
}

/** Shown when a step's records could not be read. The step still opens; it just can't tick itself. */
export function unread(id: 'explain' | 'cards'): DayStep {
  const step = id === 'cards' ? { ...cardStep({ dueCards: 0, dueFacts: 0, factDays: {}, reviews: [] }, ''), done: false } : explainStep({ rec: { v: 1, lessons: {}, answers: {}, skipped: {} }, items: [] }, '')
  return { ...step, status: 'Couldn’t check', why: 'Your records for this step could not be loaded, so it can’t tick itself right now. You can still do it, or skip it.' }
}

export const isOpen = (s: DayStep, skipped: DayStepId[]) => !s.done && !skipped.includes(s.id)
/** The first step still to do, or null when the day is done. */
export const nextOpen = (steps: DayStep[], skipped: DayStepId[]) => steps.find((s) => isOpen(s, skipped)) ?? null
