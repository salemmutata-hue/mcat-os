import { useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Confidence } from '@/data/catalog'
import type { Topic, TopicUpdate } from '@/data/types'
import { ensureTopic } from '@/features/content-map/actions'
import { statusChange, statusOf, subjectOf, type MapEntry } from '@/features/content-map/contentMap'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { cleanLearn, EMPTY_LEARN, type LearnRecord } from './progress'
import { learnSource } from './source'
import type { Lesson, LevelQuestion } from './types'

const LETTERS = ['A', 'B', 'C', 'D'] as const

/** Saves run one after another across pages; a page that opens mid-save waits for it, so it never starts from old progress. */
let pending: Promise<unknown> = Promise.resolve()

/** Your place in the course. Changes show at once and are saved one after another. */
export function useLearnRecord() {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('learn-record', async (r) => {
    await pending
    return cleanLearn((await r.getProfile())?.preferences?.learn)
  })
  const [rec, setRec] = useState<LearnRecord | null>(null)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef<LearnRecord | null>(null)
  const current = () => latest.current ?? q.data ?? EMPTY_LEARN

  /** Runs saves in order; a failure is shown and doesn't stop later ones. */
  function enqueue(job: () => Promise<unknown>) {
    pending = pending.then(job).catch((e: unknown) => setError(`Your progress shows here, but it could not be saved: ${e instanceof Error ? e.message : String(e)}`))
    return pending
  }

  function update(change: (r: LearnRecord) => LearnRecord) {
    const next = change(current())
    latest.current = next
    setRec(next)
    return enqueue(() => savePreference(repo, 'learn', latest.current))
  }

  /** Ticks the lesson's outline points on the Content Map topic and moves its status on. */
  function markCovered(entry: MapEntry, lesson: Pick<Lesson, 'covers'>, allDone: boolean) {
    return enqueue(async () => {
      const topics = await repo.listTopics()
      const topic: Topic | undefined = topics.find((t) => t.outline_code === entry.code)
      const covered = [...new Set([...(topic?.covered_items ?? []), ...lesson.covers])].sort((a, b) => a - b)
      const u: TopicUpdate = { covered_items: covered }
      const status = statusOf(topic)
      if (allDone && (status === 'not_started' || status === 'learning')) Object.assign(u, statusChange(topic, 'practicing', todayKey()))
      else if (status === 'not_started') Object.assign(u, statusChange(topic, 'learning', todayKey()))
      await ensureTopic(repo, entry, topics, null, u)
      invalidate()
    })
  }

  /** Saves a level question to the question log, which the Brain Model reads. */
  function logAnswer(entry: MapEntry, question: LevelQuestion, picked: number, confidence: Confidence, seconds: number) {
    return enqueue(async () => {
      const topic = await ensureTopic(repo, entry, await repo.listTopics())
      const ok = picked === question.answer
      await repo.createAttempt({
        attempted_at: new Date().toISOString(),
        source: learnSource(question.level),
        question_ref: question.id,
        section_id: entry.section,
        subject: subjectOf(entry),
        topic_id: topic.id,
        category_code: entry.category,
        question_type: question.type,
        selected_answer: LETTERS[picked],
        correct_answer: LETTERS[question.answer],
        is_correct: ok,
        confidence,
        time_seconds: seconds,
        needs_review: !ok,
      })
    })
  }

  return { rec: rec ?? q.data ?? EMPTY_LEARN, ready: !!(rec ?? q.data), error: error ?? (q.error ? q.error.message : null), update, markCovered, logAnswer }
}
