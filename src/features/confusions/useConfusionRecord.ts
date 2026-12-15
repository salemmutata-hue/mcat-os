import { useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { savePreference } from '@/lib/preferences'
import { cleanConfusions, EMPTY_CONFUSIONS, type ConfusionRecord } from './confusions'

/** Your sorting-game scores and own comparisons, saved in your profile preferences. */
export function useConfusionRecord() {
  const { repo } = useData()
  const q = useRepoQuery('confusion-record', async (r) => cleanConfusions((await r.getProfile())?.preferences?.confusions))
  const [rec, setRec] = useState<ConfusionRecord | null>(null)
  const latest = useRef<ConfusionRecord | null>(null)

  /** Applies a change and saves it. Throws if saving fails, so callers can show the error. */
  async function update(fn: (r: ConfusionRecord) => ConfusionRecord) {
    const next = fn(latest.current ?? rec ?? q.data ?? EMPTY_CONFUSIONS)
    latest.current = next
    setRec(next)
    await savePreference(repo, 'confusions', next)
    return next
  }

  return { rec: rec ?? q.data ?? EMPTY_CONFUSIONS, loading: q.loading && !q.data, loadError: q.error ? q.error.message : null, update }
}
