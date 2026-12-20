import { useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { savePreference } from '@/lib/preferences'
import { cleanSpot, EMPTY_SPOT, type SpotRecord } from './spot'

/** Your Spot the Concept answers, saved in profile preferences (`spotConcept`). */
export function useSpotRecord() {
  const { repo } = useData()
  const q = useRepoQuery('spot-record', async (r) => cleanSpot((await r.getProfile())?.preferences?.spotConcept))
  const [rec, setRec] = useState<SpotRecord | null>(null)
  const latest = useRef<SpotRecord | null>(null)

  /** Applies a change and saves it. Throws if saving fails, so callers can show the error. */
  async function update(fn: (r: SpotRecord) => SpotRecord) {
    const next = fn(latest.current ?? rec ?? q.data ?? EMPTY_SPOT)
    latest.current = next
    setRec(next)
    await savePreference(repo, 'spotConcept', next)
    return next
  }

  return { rec: rec ?? q.data ?? EMPTY_SPOT, loading: q.loading && !q.data, loadError: q.error ? q.error.message : null, update }
}
