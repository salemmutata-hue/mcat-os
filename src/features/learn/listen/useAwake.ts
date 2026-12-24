import { useEffect, useState } from 'react'

/**
 * Keeps the screen on while `on`. Phones may stop a web page's voice when the
 * screen locks, so listening depends on it. The browser takes the lock back
 * whenever the page is hidden; it is asked for again on return.
 * Returns whether the screen is being kept on (null = not asked yet).
 */
export function useAwake(on: boolean): boolean | null {
  const [awake, setAwake] = useState<boolean | null>(null)
  useEffect(() => {
    if (!on) return
    let lock: WakeLockSentinel | null = null
    let off = false
    const ask = async () => {
      if (off || document.visibilityState !== 'visible' || (lock && !lock.released)) return
      try {
        if (!('wakeLock' in navigator)) throw new Error('not supported')
        const got = await navigator.wakeLock.request('screen')
        if (off) return void got.release()
        lock = got
        setAwake(true)
      } catch {
        if (!off) setAwake(false)
      }
    }
    void ask()
    const again = () => void ask()
    document.addEventListener('visibilitychange', again)
    return () => {
      off = true
      document.removeEventListener('visibilitychange', again)
      void lock?.release().catch(() => {})
    }
  }, [on])
  return on ? awake : null
}
