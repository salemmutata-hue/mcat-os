import { useRepoQuery } from '@/data/DataProvider'
import { analyse } from '@/features/analytics/analysis'
import { diagnose, type Diagnosis } from '@/features/analytics/diagnose'
import { dueReviews } from '@/features/flashcards/decks'
import { cleanPhasePlan, currentPhase, phaseTimeline } from '@/features/planner/phases'
import { learnedCodes } from '@/features/planner/schedule'
import { cleanRecall, dueFacts } from '@/features/quick-recall/recall'
import { matchesFilter, redoQueue, reviewItems, weakTopicQueue } from '@/features/review/review'
import { addDays, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { categoryTitle } from '@/data/curriculum'
import type { Reflection } from '@/data/types'
import { buildBriefing, type CoachStep } from './briefing'
import { loadTestDay } from './testDay'
import { isHidden, useHiddenSteps } from './hidden'

/** Loads your records and works out today's briefing (shared by the Coach page and the Dashboard). */
export function useBriefing() {
  const today = todayKey()
  const hidden = useHiddenSteps()
  const q = useRepoQuery('coach', async (r) => {
    const since = new Date(Date.now() - 31 * 86400000).toISOString()
    const [profile, tasks, topics, milestones, cards, reviews, answered, reflections, scores] = await Promise.all([
      r.getProfile(), r.listTasks(), r.listTopics(), r.listMilestones().catch(() => []),
      r.listFlashcards().catch(() => []), r.listFlashcardReviews(since).catch(() => []), r.listAnsweredPracticeQuestions(),
      // Before migration 002200 there is no reflections table: brief without check-ins.
      r.listReflections(toDateKey(addDays(parseDateKey(today), -30))).catch(() => []),
      // Before migration 002300 there is no score log: skip the full-length step.
      r.listScoreLogs().catch(() => null),
    ])
    return { profile, tasks, topics, milestones, cards, reviews, answered, reflections, scores }
  })
  if (!q.data) return { loading: q.loading, error: q.error, briefing: null, findings: [] as Diagnosis[], reflections: [] as Reflection[], hiddenSteps: [] as CoachStep[] }
  const d = q.data
  const dueCards = dueReviews(d.cards).length
  const analysis = analyse(d.answered)
  const missedNow = reviewItems(d.answered).filter((i) => matchesFilter(i, 'missed')).length
  const findings = analysis.answered ? diagnose({ analysis, learned: learnedCodes(d.topics), missedNow, tasks: d.tasks, reviews: d.reviews, dueCards, today }) : []
  const phasePlan = cleanPhasePlan(d.profile?.preferences?.phases)
  // Phase dates do not depend on your hours, so an empty week is enough here.
  const span = phasePlan ? currentPhase(phaseTimeline(phasePlan, { week: [0, 0, 0, 0, 0, 0, 0], daysOff: [] }, null), today) : null
  const studyPhase = span ? { n: span.phase.n, name: span.phase.name, goal: span.phase.goal, to: span.to } : null
  const briefing = buildBriefing({ today, examDate: d.profile?.exam_date ?? null, tasks: d.tasks, topics: d.topics, milestones: d.milestones, dueCards, dueFacts: dueFacts(cleanRecall(d.profile?.preferences?.quickRecall)).length, findings, reflections: d.reflections, dueRedos: redoQueue(d.answered, today).due.length, weakTopics: weakTopicQueue(d.answered, today, categoryTitle).due.slice(0, 3), lastScoreOn: d.scores ? (d.scores.at(-1)?.taken_on ?? null) : undefined, testDay: loadTestDay(), studyPhase })
  // Steps you hid (for today or for good) are left out everywhere the briefing shows.
  const hiddenSteps = briefing.steps.filter((s) => isHidden(hidden, s.id, today))
  const shown = { ...briefing, steps: briefing.steps.filter((s) => !isHidden(hidden, s.id, today)) }
  return { loading: q.loading, error: q.error, briefing: shown, findings, reflections: d.reflections, hiddenSteps }
}
