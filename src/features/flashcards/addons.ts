import { useCallback, useState } from 'react'

/** Optional extras for flashcards, like Anki add-ons. Saved per device. */
export interface Addons {
  /** Confetti when you finish the cards that are due. */
  confetti: boolean
  /** A cat that reacts to each rating (like Ankitty). */
  buddy: boolean
  /** The review heatmap and streak. */
  heatmap: boolean
  /** The true retention table. */
  retention: boolean
}

export const ADDON_INFO: { id: keyof Addons; label: string; hint: string }[] = [
  { id: 'confetti', label: 'Confetti', hint: 'A burst of confetti when you finish what is due.' },
  { id: 'buddy', label: 'Study cat', hint: 'A cat that cheers each answer, like Ankitty.' },
  { id: 'heatmap', label: 'Review heatmap', hint: 'Your flashcard streak and a calendar of reviews.' },
  { id: 'retention', label: 'True retention', hint: 'How many review cards you passed, young and mature.' },
]

const KEY = 'mcat-os:flashcard-addons'
export const DEFAULT_ADDONS: Addons = { confetti: true, buddy: false, heatmap: true, retention: true }

export function loadAddons(): Addons {
  try {
    return { ...DEFAULT_ADDONS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Addons>) }
  } catch {
    return DEFAULT_ADDONS
  }
}

export function useAddons(): [Addons, (id: keyof Addons, on: boolean) => void] {
  const [addons, setAddons] = useState(loadAddons)
  const set = useCallback((id: keyof Addons, on: boolean) => {
    setAddons((a) => {
      const next = { ...a, [id]: on }
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])
  return [addons, set]
}

