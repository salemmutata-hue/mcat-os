import { useEffect, useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { savePreference } from '@/lib/preferences'
import { cleanRecall, EMPTY_RECALL, type RecallRecord } from './recall'

/** Saves run one after another; a page opened mid-save waits for it. */
let pending: Promise<unknown> = Promise.resolve()
const SAVE_EVERY = 5

/**
 * Your Quick Recall answers. They show at once and are saved every few
 * answers, at the end of a round and when you leave, because a fast round
 * would otherwise save once a second. With `off` nothing is saved.
 */
export function useRecallRecord(off: boolean) {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('quick-recall', async (r) => {
    await pending
    return cleanRecall((await r.getProfile())?.preferences?.quickRecall)
  })
  const [rec, setRec] = useState<RecallRecord | null>(null)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef<RecallRecord | null>(null)
  const unsaved = useRef(0)

  /** With `share`, pages that read your answers (the Brain Model) load them again. */
  function flush(share = true) {
    if (!unsaved.current) return
    unsaved.current = 0
    pending = pending
      .then(() => savePreference(repo, 'quickRecall', latest.current))
      .then(() => {
        setError(null)
        if (share) invalidate()
      })
      .catch((e: unknown) => {
        unsaved.current++
        setError(`Your answers show here, but they could not be saved: ${e instanceof Error ? e.message : String(e)}`)
      })
  }

  function update(change: (r: RecallRecord) => RecallRecord) {
    latest.current = change(latest.current ?? q.data ?? EMPTY_RECALL)
    setRec(latest.current)
    if (off) return
    unsaved.current++
    if (unsaved.current >= SAVE_EVERY) flush(false)
  }

  const leave = useRef(flush)
  useEffect(() => {
    leave.current = flush
  })
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && leave.current()
    document.addEventListener('visibilitychange', onHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      leave.current()
    }
  }, [])

  return { rec: rec ?? q.data ?? EMPTY_RECALL, loading: q.loading && !q.data, error: error ?? (q.error ? q.error.message : null), update, flush }
}
