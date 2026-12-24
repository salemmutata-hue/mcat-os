import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Button } from '@/components/ui'
import { getFocus } from '@/features/focus/store'
import { isEmbedded } from '@/features/split/split'
import { isQuiet, liveBuild, runningBuild } from '@/lib/appVersion'

const TRIED_KEY = 'mcat-os:updated-to'
const EVERY = 10 * 60_000
const AT_MOST_EVERY = 60_000
/** Pages with a running test never reload by themselves. */
const TESTING = /^\/(exam-simulator|practice)\//

/** Something a reload would stop: a video, music, a second page alongside, or a focus sound. */
const playing = () => !!document.querySelector('iframe, video, audio') || getFocus().sound !== 'off'

/**
 * Keeps an open tab on the newest version. It looks when you come back to the
 * tab, when you change pages and every ten minutes. It reloads by itself only
 * when that loses nothing: you haven't clicked or typed on this page yet,
 * nothing is being saved and nothing is playing. Otherwise a small note offers it.
 */
export function UpdateWatcher({ reload = () => window.location.reload() }: { reload?: () => void }) {
  const { pathname } = useLocation()
  const [mine] = useState(() => (isEmbedded() ? null : runningBuild()))
  const [next, setNext] = useState<string | null>(null)
  const [later, setLater] = useState(false)
  const [asked, setAsked] = useState(false)
  const touched = useRef(false)
  const checked = useRef(0)
  const go = useRef(reload)

  useEffect(() => {
    touched.current = false
  }, [pathname])

  useEffect(() => {
    if (!mine) return
    const touch = () => { touched.current = true }
    // A finger that only scrolls ends in pointercancel, not pointerup.
    const kinds = ['pointerup', 'keydown', 'input'] as const
    kinds.forEach((k) => window.addEventListener(k, touch, true))
    return () => kinds.forEach((k) => window.removeEventListener(k, touch, true))
  }, [mine])

  useEffect(() => {
    if (!mine) return
    const look = async () => {
      if (document.visibilityState !== 'visible' || Date.now() - checked.current < AT_MOST_EVERY) return
      checked.current = Date.now()
      const live = await liveBuild()
      if (live) setNext(live === mine ? null : live)
    }
    void look()
    const id = window.setInterval(() => void look(), EVERY)
    const back = () => void look()
    document.addEventListener('visibilitychange', back)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', back)
    }
  }, [mine, pathname])

  useEffect(() => {
    if (!next) return
    const id = window.setInterval(() => {
      if (!isQuiet()) return
      // One try per version, so a slow rollout can't cause reload after reload.
      const free = !touched.current && !playing() && !TESTING.test(pathname) && sessionStorage.getItem(TRIED_KEY) !== next
      if (!asked && !free) return
      window.clearInterval(id)
      sessionStorage.setItem(TRIED_KEY, next)
      go.current()
    }, 500)
    return () => window.clearInterval(id)
  }, [next, asked, pathname])

  if (!next || later) return null
  return (
    <div role="status" className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3 text-sm text-ink shadow-2xl print:hidden">
      <span className="min-w-0 flex-1">✨ A new version of MCAT OS is ready.</span>
      <Button className="min-h-10 rounded-full" disabled={asked} onClick={() => setAsked(true)}>{asked ? 'Updating…' : 'Update now'}</Button>
      <Button variant="ghost" className="min-h-10 rounded-full" onClick={() => setLater(true)}>Later</Button>
    </div>
  )
}
