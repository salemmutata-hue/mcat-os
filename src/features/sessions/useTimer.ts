import { useEffect, useState } from 'react'

const KEY = 'mcat-os:active-timer'

/** A study timer that survives page reloads (start time stored in localStorage). */
export function useStudyTimer() {
  const [startedAt, setStartedAt] = useState<number | null>(() => {
    const v = localStorage.getItem(KEY)
    return v ? Number(v) : null
  })
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (startedAt == null) return
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [startedAt])

  return {
    running: startedAt != null,
    startedAt: startedAt != null ? new Date(startedAt) : null,
    elapsedMs: startedAt != null ? Math.max(0, now - startedAt) : 0,
    start() {
      const t = Date.now()
      localStorage.setItem(KEY, String(t))
      setStartedAt(t)
      setNow(t)
    },
    reset() {
      localStorage.removeItem(KEY)
      setStartedAt(null)
    },
  }
}

export function formatElapsed(ms: number) {
  const s = Math.floor(ms / 1000)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}
