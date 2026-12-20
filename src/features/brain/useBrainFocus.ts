import { useEffect, useMemo, useState } from 'react'
import { useData } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { findTutorNotebook } from '@/features/tutor/tutor'
import { explainChecks, type BrainInput } from './brain'
import { brainFocus, type BrainFocus } from './focus'

/** Loads everything the brain model counts. */
export async function loadBrainInput(r: Repository): Promise<BrainInput> {
  const [answered, attempts, topics, cards, reviews, notebooks] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listAttempts(),
    r.listTopics(),
    r.listFlashcards(),
    r.listFlashcardReviews(),
    r.listNotebooks(),
  ])
  const tutor = findTutorNotebook(notebooks)
  const explains = tutor ? explainChecks(await r.listNotebookItems(tutor.id)) : []
  return { answered, attempts, topics, cards, reviews, explains }
}

// Several cards on one screen (Today's Loop, Study Next) ask at once: share one load per repository and data version.
const cache = new WeakMap<Repository, { version: number; promise: Promise<BrainInput> }>()

function sharedLoad(repo: Repository, version: number): Promise<BrainInput> {
  const hit = cache.get(repo)
  if (hit && hit.version === version) return hit.promise
  const promise = loadBrainInput(repo)
  cache.set(repo, { version, promise })
  promise.catch(() => cache.get(repo)?.promise === promise && cache.delete(repo))
  return promise
}

export interface BrainFocusState {
  /** The focus list; empty when the evidence shows no clear gap yet. Null while loading. */
  focus: BrainFocus[] | null
  input: BrainInput | null
  error: Error | null
}

/** The brain model's focus list, for pages that pick your work. */
export function useBrainFocus(): BrainFocusState {
  const { repo, version } = useData()
  const [state, setState] = useState<{ input: BrainInput | null; error: Error | null }>({ input: null, error: null })
  useEffect(() => {
    let cancelled = false
    sharedLoad(repo, version).then(
      (input) => !cancelled && setState({ input, error: null }),
      (e: unknown) => !cancelled && setState((s) => ({ input: s.input, error: e instanceof Error ? e : new Error(String(e)) })),
    )
    return () => {
      cancelled = true
    }
  }, [repo, version])
  const focus = useMemo(() => (state.input ? brainFocus(state.input) : null), [state.input])
  // A failed load still lets pages fall back to their own rules (with the error shown).
  return { focus: focus ?? (state.error ? [] : null), input: state.input, error: state.error }
}
