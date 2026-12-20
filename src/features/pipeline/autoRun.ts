import { useEffect } from 'react'
import type { Repository } from '@/data/repository'
import { SandboxRepository } from '@/data/sandboxRepository'
import { loadBrainInput } from '@/features/brain/load'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { addBatch, failedBatch, PREF_KEY, readPipeline, runBatch, targetsFor, triedToday } from './pipeline'

/** Guards against two runs on one day in the same browser (e.g. two tabs opening at once). */
const GUARD_KEY = 'mcat-os:pipeline-auto'

/**
 * When "Write a batch automatically each day" is on, writes one batch the
 * first time the app opens on a day. Never in local mode, the sandbox, or a
 * side of the split view. Failures are logged on the pipeline page.
 */
export function usePipelineAutoRun(repo: Repository, enabled: boolean) {
  useEffect(() => {
    if (!enabled || repo instanceof SandboxRepository) return
    const day = todayKey()
    if (localStorage.getItem(GUARD_KEY) === day) return
    let cancelled = false
    void (async () => {
      const profile = await repo.getProfile()
      const state = readPipeline(profile?.preferences)
      if (cancelled || !state.auto || triedToday(state.log, day)) return
      localStorage.setItem(GUARD_KEY, day)
      const targets = targetsFor(await loadBrainInput(repo), state)
      if (!targets.length) return
      let next
      try {
        next = addBatch(state, (await runBatch(repo, targets, state.daily, () => {}, new Date(), day)).batch)
      } catch (e) {
        next = addBatch(state, failedBatch(e instanceof Error ? e.message : String(e), new Date(), day))
      }
      // Re-read so a settings change made meanwhile isn't lost.
      const fresh = readPipeline((await repo.getProfile())?.preferences)
      await savePreference(repo, PREF_KEY, { ...fresh, log: next.log })
    })().catch(() => {})
    return () => {
      cancelled = true
    }
  }, [repo, enabled])
}
