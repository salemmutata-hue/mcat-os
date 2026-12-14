import { Hourglass } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useData } from '@/data/DataProvider'
import { todayKey } from '@/lib/dates'
import { blockSession, clock, left, PHASE_LABEL, tick } from './focus'
import { focusSound, getFocus, reloadFocus, setFocus, useFocus } from './store'

/**
 * Runs the focus timer in the background on every page: moves between focus
 * and breaks, logs each finished focus block as a study session, plays the
 * chime, and shows a small countdown in the top bar.
 */
export function FocusRunner() {
  const { repo, invalidate } = useData()
  const f = useFocus()
  const [now, setNow] = useState(() => Date.now())
  const [logError, setLogError] = useState<string | null>(null)
  const title = useRef<string | null>(null)
  const running = f.timer.phase !== 'idle' && f.timer.pausedLeft == null

  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === 'mcat-os:focus' && reloadFocus()
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  useEffect(() => {
    if (!running) return
    const step = () => {
      const t = Date.now()
      setNow(t)
      const cur = getFocus()
      const r = tick(cur.timer, t, todayKey())
      if (!r.changed) return
      const finished = r.finished && r.finished.startedAt !== cur.lastLogged ? r.finished : null
      setFocus({ ...cur, timer: r.state, lastLogged: finished ? finished.startedAt : cur.lastLogged })
      const ended = r.finished?.endedAt ?? t
      if (t - ended < 10_000) focusSound.chime()
      if (r.state.phase !== 'focus') focusSound.stop()
      if (finished) {
        repo.createSession(blockSession(finished, cur)).then(
          () => { setLogError(null); invalidate() },
          (e: unknown) => setLogError(`A focus block finished but couldn't be logged: ${e instanceof Error ? e.message : String(e)}`),
        )
        notify(`Focus block done: ${finished.minutes} min logged. Time for a break.`)
      } else if (r.state.phase === 'idle') notify('Break over. Ready for the next focus block?')
    }
    step()
    const id = window.setInterval(step, 1000)
    return () => window.clearInterval(id)
  }, [running, repo, invalidate])

  // Countdown in the browser tab title while the timer runs.
  useEffect(() => {
    if (title.current == null) title.current = document.title
    if (f.timer.phase === 'idle') {
      document.title = title.current
      return
    }
    document.title = `${clock(left(f.timer, now))} ${f.timer.phase === 'focus' ? '🎯' : '☕'} ${title.current}`
  }, [f.timer, now])

  return <FocusPill now={now} error={logError} />
}

function notify(text: string) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || !document.hidden) return
  try {
    new Notification('MCAT OS', { body: text, tag: 'mcat-os-focus' })
  } catch {
    /* some phones only allow notifications from the service worker */
  }
}

function FocusPill({ now, error }: { now: number; error: string | null }) {
  const f = useFocus()
  const { pathname } = useLocation()
  if (error) return <Link to="/focus" role="alert" className="rounded-full bg-danger-soft px-3 py-1 text-xs text-danger">{error}</Link>
  if (f.timer.phase === 'idle' || pathname === '/focus') return null
  const paused = f.timer.pausedLeft != null
  return (
    <Link
      to="/focus"
      className={f.timer.phase === 'focus' ? 'flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-ink tabular-nums' : 'flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent tabular-nums'}
      aria-label={`${PHASE_LABEL[f.timer.phase]}${paused ? ' (paused)' : ''}: ${clock(left(f.timer, now))} left. Open focus timer`}
    >
      <Hourglass className="size-3.5" /> {clock(left(f.timer, now))}{paused ? ' ⏸' : ''}
    </Link>
  )
}
