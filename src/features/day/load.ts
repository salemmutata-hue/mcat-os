import type { Repository } from '@/data/repository'
import { useRepoQuery } from '@/data/DataProvider'
import { isCarsSet } from '@/features/cars/cars'
import { dueReviews } from '@/features/flashcards/decks'
import { OUTLINES } from '@/features/learn/content/library'
import { cleanLearn } from '@/features/learn/progress'
import { cleanRecall, dueFacts } from '@/features/quick-recall/recall'
import { findTutorNotebook } from '@/features/tutor/tutor'
import { parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { cardStep, carsStep, explainStep, lessonStep, questionStep, unread, type AnswerFacts, type DayStep } from './day'
import { DAY_STEPS, type DayStepId } from './store'

const learnOf = async (r: Repository) => cleanLearn((await r.getProfile())?.preferences?.learn)

/** How many CARS sets (newest first) you could have been working on today. */
const RECENT_SETS = 6

async function answers(r: Repository, today: string): Promise<AnswerFacts> {
  const [attempts, sets] = await Promise.all([r.listAttempts(parseDateKey(today).toISOString()), r.listPracticeSets()])
  const isToday = (iso: string | null) => iso != null && toDateKey(new Date(iso)) === today
  // Question files don't always tag CARS questions, so the sets say which answers were CARS.
  const cars = attempts.length ? sets.filter((s) => isCarsSet(s) && (s.status !== 'done' || isToday(s.completed_at))).slice(0, RECENT_SETS) : []
  const questions = (await Promise.all(cars.map((s) => r.listPracticeQuestions(s.id)))).flat()
  return { attempts, sets, carsIds: new Set(questions.flatMap((q) => (q.attempt_id ? [q.attempt_id] : []))) }
}

/** Reads only what one step needs, because the guide asks again after every answer. */
export async function loadStep(r: Repository, id: DayStepId, today: string): Promise<DayStep> {
  switch (id) {
    case 'lesson':
      return lessonStep({ rec: await learnOf(r), subs: OUTLINES }, today)
    case 'explain': {
      const rec = await learnOf(r)
      try {
        const tutor = findTutorNotebook(await r.listNotebooks())
        return explainStep({ rec, items: tutor ? await r.listNotebookItems(tutor.id) : [] }, today)
      } catch {
        return unread('explain')
      }
    }
    case 'cards':
      try {
        const [cards, reviews, profile] = await Promise.all([r.listFlashcards(), r.listFlashcardReviews(parseDateKey(today).toISOString()), r.getProfile()])
        const recall = cleanRecall(profile?.preferences?.quickRecall)
        return cardStep({ dueCards: dueReviews(cards).length, dueFacts: dueFacts(recall).length, factDays: recall.days ?? {}, reviews }, today)
      } catch {
        return unread('cards')
      }
    case 'questions': {
      const [rec, facts] = await Promise.all([learnOf(r), answers(r, today)])
      return questionStep({ ...facts, rec, subs: OUTLINES }, today)
    }
    case 'cars':
      return carsStep(await answers(r, today), today)
  }
}

export const loadDay = (r: Repository, today: string) => Promise.all(DAY_STEPS.map((id) => loadStep(r, id, today)))

/** The whole routine, and whether Learn's "Just looking around" is on (then lessons don't count). */
export function useDay() {
  const today = todayKey()
  return useRepoQuery(`start-my-day:${today}`, async (r) => {
    const [steps, rec] = await Promise.all([loadDay(r, today), learnOf(r)])
    return { steps, looking: rec.look === true }
  })
}
