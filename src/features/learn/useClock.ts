import { useEffect, useState } from 'react'

/** Seconds since start while `on`; keeps its value when paused. For drawings that move by themselves. */
export function useClock(on: boolean) {
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!on) return
    let id = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setT((x) => x + dt)
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [on])
  return t
}

/** Moving drawings start by themselves unless the device asks for less motion. */
export const wantsMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
