import { useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Confidence } from '@/data/catalog'
import { ensureTopic } from '@/features/content-map/actions'
import { entryByCode, subjectOf } from '@/features/content-map/contentMap'
import { savePreference } from '@/lib/preferences'
import { cleanGuided, EMPTY_GUIDED, type GuidedRecord } from './progress'
import type { Skill } from './types'

/** Saves run one after another; a page opened mid-save waits for it. */
let pending: Promise<unknown> = Promise.resolve()

/** Your guided-problem progress. With `off` (Learn's look-around mode) nothing is saved. */
export function useGuided(off: boolean) {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('guided', async (r) => {
    await pending
    return cleanGuided((await r.getProfile())?.preferences?.guided)
  })
  const [rec, setRec] = useState<GuidedRecord | null>(null)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef<GuidedRecord | null>(null)

  function enqueue(job: () => Promise<unknown>) {
    pending = pending.then(job).catch((e: unknown) => setError(`Your progress shows here, but it could not be saved: ${e instanceof Error ? e.message : String(e)}`))
  }

  function update(change: (r: GuidedRecord) => GuidedRecord) {
    if (off) return
    latest.current = change(latest.current ?? q.data ?? EMPTY_GUIDED)
    setRec(latest.current)
    enqueue(() => savePreference(repo, 'guided', latest.current))
  }

  /** Sends a problem you did alone to the question log, which the Brain Model reads as Application. */
  function logSolo(skill: Skill, problem: number, ok: boolean, confidence: Confidence, seconds: number) {
    if (off) return
    const entry = entryByCode(skill.code)!
    enqueue(async () => {
      const topic = await ensureTopic(repo, entry, await repo.listTopics())
      await repo.createAttempt({
        attempted_at: new Date().toISOString(),
        source: 'Guided problems',
        question_ref: `guided:${skill.id}:${problem}`,
        section_id: entry.section,
        subject: subjectOf(entry),
        topic_id: topic.id,
        category_code: entry.category,
        question_type: 'calculation',
        is_correct: ok,
        confidence,
        time_seconds: seconds,
        needs_review: !ok,
      })
      invalidate()
    })
  }

  return { rec: rec ?? q.data ?? EMPTY_GUIDED, ready: !!(rec ?? q.data), error: error ?? (q.error ? q.error.message : null), update, logSolo }
}
