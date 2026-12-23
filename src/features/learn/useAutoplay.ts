import { useEffect } from 'react'

/** Plays through steps on its own when asked; used by animated slides. */
export function useAutoplay(on: boolean, step: number, last: number, next: () => void, ms = 4500) {
  useEffect(() => {
    if (!on || step >= last) return
    const t = window.setTimeout(next, ms)
    return () => window.clearTimeout(t)
    // Restart the clock on each step only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, step, last])
}
