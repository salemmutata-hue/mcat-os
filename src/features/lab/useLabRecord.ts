import { useRef, useState } from 'react'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { savePreference } from '@/lib/preferences'
import { cleanRecord, EMPTY_RECORD, recordAnswer, type LabRecord, type Mode } from './progress'

/** Your lab record, kept locally after the first load so quick answers never overwrite each other. */
export function useLabRecord() {
  const { repo } = useData()
  const q = useRepoQuery('lab-record', async (r) => cleanRecord((await r.getProfile())?.preferences?.lab))
  const [rec, setRec] = useState<LabRecord | null>(null)
  const [error, setError] = useState<string | null>(null)
  const latest = useRef<LabRecord | null>(null)

  async function answer(id: string, mode: Mode, right: boolean) {
    const next = recordAnswer(latest.current ?? rec ?? q.data ?? EMPTY_RECORD, id, mode, right)
    latest.current = next
    setRec(next)
    try {
      await savePreference(repo, 'lab', next)
      setError(null)
    } catch (e) {
      setError(`Your answer counts here, but it could not be saved: ${e instanceof Error ? e.message : String(e)}`)
    }
    return next
  }

  return { rec: rec ?? q.data ?? EMPTY_RECORD, loading: q.loading && !q.data, error: error ?? (q.error ? q.error.message : null), answer }
}
