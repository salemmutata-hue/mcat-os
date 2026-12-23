import type { Repository } from '@/data/repository'
import { findTutorNotebook } from '@/features/tutor/tutor'
import { cleanRecall, recallResults } from '@/features/quick-recall/recall'
import { explainChecks, type BrainInput } from './brain'

/** Everything the Brain Model is built from. */
export async function loadBrainInput(r: Repository): Promise<BrainInput> {
  const [answered, attempts, topics, cards, reviews, notebooks, profile] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listAttempts(),
    r.listTopics(),
    r.listFlashcards(),
    r.listFlashcardReviews(),
    r.listNotebooks(),
    r.getProfile(),
  ])
  const tutor = findTutorNotebook(notebooks)
  const explains = tutor ? explainChecks(await r.listNotebookItems(tutor.id)) : []
  return { answered, attempts, topics, cards, reviews, explains, facts: recallResults(cleanRecall(profile?.preferences?.quickRecall)) }
}
