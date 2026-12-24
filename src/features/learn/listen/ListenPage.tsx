import { ArrowLeft, Moon, Pause, Play, RotateCcw, SkipBack, SkipForward, Sun } from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Select, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { pickVoices } from '@/features/notebooks/AudioPlayer'
import { cn } from '@/lib/cn'
import { useTheme } from '@/theme/ThemeProvider'
import { learnSubtopic, lessonInfo, loadLessons, OUTLINES, useLessons } from '../content/library'
import { Rich } from '../Rich'
import type { Lesson } from '../types'
import { worldOf } from '../worlds'
import { loadHow, placeIn, RATES, saveHow, savePlace, WAITS, type How } from './place'
import { lessonScript, minutes } from './script'
import { canSpeak, Speaker, type SpeakerState } from './speaker'
import { useAwake } from './useAwake'

const ORDER = OUTLINES.flatMap((s) => s.lessons.map((l) => l.id))
const lessonAfter = (id: string) => lessonInfo(ORDER[ORDER.indexOf(id) + 1])

/** /learn/lesson/:lessonId/listen — a lesson read out loud, with silences to answer in. */
export function ListenPage() {
  const { lessonId } = useParams()
  const found = lessonInfo(lessonId)
  const lessons = useLessons(found ? [found.sub.code] : [])
  if (!found)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="That lesson isn’t here" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        It may not be built yet.
      </EmptyState>
    )
  if (lessons.error) return <Alert tone="error">{lessons.error}</Alert>
  const sub = learnSubtopic(found.sub.code)
  if (!sub) return <Spinner label="Opening the lesson" />
  return <Listen key={found.lesson.id} first={sub.lessons[found.index]} />
}

/** The voices this device has for English, once the browser has listed them. */
function useVoices(): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  useEffect(() => {
    if (!canSpeak()) return
    const synth = window.speechSynthesis
    const fill = () => setVoices(synth.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang)))
    fill()
    synth.addEventListener?.('voiceschanged', fill)
    return () => synth.removeEventListener?.('voiceschanged', fill)
  }, [])
  return voices
}

function Listen({ first }: { first: Lesson }) {
  const [lesson, setLesson] = useState(first)
  const [how, setHow] = useState<How>(loadHow)
  const { resolved } = useTheme()
  const [night, setNight] = useState(false)
  const [black, setBlack] = useState(false)
  const [finished, setFinished] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const script = useMemo(() => lessonScript(lesson), [lesson])
  const voices = useVoices()
  const [now, setNow] = useState<SpeakerState>(() => ({ at: Math.min(placeIn(first.id), script.lines.length - 1), playing: false, left: null, stuck: false }))
  const awake = useAwake(now.playing)

  // The speaker outlives renders, so it reads the latest values through this.
  const live = useRef({ how, lesson, ended: () => {} })
  const speaker = useRef<Speaker | null>(null)

  /** At the end of a lesson: on to the next one, or stop. */
  async function ended() {
    savePlace({ lesson: lesson.id, at: 0 })
    const next = how.onward ? lessonAfter(lesson.id) : undefined
    if (!next) return setFinished(true)
    try {
      await loadLessons([next.sub.code])
    } catch {
      setFinished(true)
      setError('The next lesson could not be downloaded. Check your connection, then open it again.')
      return
    }
    // Left the page, or started this one again, while it was loading.
    if (!speaker.current || speaker.current.state.playing) return
    const to = learnSubtopic(next.sub.code)!.lessons[next.index]
    setLesson(to)
    speaker.current.load(lessonScript(to).lines)
    speaker.current.play()
  }
  useEffect(() => {
    live.current = { how, lesson, ended: () => void ended() }
  })

  // Before paint, so that a tap on Play never comes too early for it.
  useLayoutEffect(() => {
    const s = new Speaker(
      () => ({
        rate: live.current.how.rate,
        wait: live.current.how.wait,
        voice: () => {
          const all = window.speechSynthesis.getVoices()
          return all.find((v) => v.voiceURI === live.current.how.voice) ?? pickVoices(all).A
        },
      }),
      setNow,
      () => live.current.ended(),
    )
    s.load(lessonScript(first).lines, placeIn(first.id))
    speaker.current = s
    const seen = () => { if (document.visibilityState === 'visible') s.back() }
    document.addEventListener('visibilitychange', seen)
    return () => {
      document.removeEventListener('visibilitychange', seen)
      s.stop()
      speaker.current = null
    }
  }, [first])

  // Remember the line. The first render is left out, so just opening a lesson doesn't lose your place in another.
  useEffect(() => {
    if (now.playing) savePlace({ lesson: lesson.id, at: now.at })
  }, [now.at, now.playing, lesson.id])

  // The colours are set on the whole document, so night view borrows the dark theme and gives your own back.
  useEffect(() => {
    if (!night) return
    const root = document.documentElement.classList
    root.add('dark')
    return () => { root.toggle('dark', resolved === 'dark') }
  }, [night, resolved])

  // Night view covers the page: Escape leaves it, and the page behind doesn't scroll. The black screen handles its own Escape.
  useEffect(() => {
    if (!night || black) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNight(false) }
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [night, black])

  function change(h: Partial<How>) {
    const next = { ...how, ...h }
    setHow(next)
    saveHow(next)
    live.current.how = next
    // A new speed or voice starts with the line being read.
    if (now.playing && now.left === null && ('rate' in h || 'voice' in h)) speaker.current?.play()
  }

  function toggle() {
    setFinished(false)
    setError(null)
    if (now.playing) speaker.current?.pause()
    else speaker.current?.play(finished ? 0 : undefined)
  }
  const go = (at: number) => {
    setFinished(false)
    speaker.current?.go(at)
  }

  const info = lessonInfo(lesson.id)!
  const entry = entryByCode(info.sub.code)!
  const T = tint(worldOf(entry.concept).tint)
  const line = script.lines[now.at]
  const part = script.parts[line.part]
  const partStart = script.lines.findIndex((l) => l.part === line.part)
  // Like a music player: back goes to the start of this part, and again to the one before.
  const partBack = now.at > partStart ? partStart : Math.max(0, script.lines.findIndex((l) => l.part === line.part - 1))
  const partNext = script.lines.findIndex((l) => l.part === line.part + 1)
  const next = lessonAfter(lesson.id)

  if (!canSpeak())
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Alert tone="info">This browser can’t read out loud. Open the app in Safari, Chrome or Edge to listen, or read the lesson instead.</Alert>
        <Link to={`/learn/lesson/${lesson.id}`} className="text-sm font-medium text-primary hover:underline">Open the lesson</Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl space-y-5 max-sm:pr-5">
      <Link to={`/learn/${info.sub.code}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> {info.sub.code} {entry.name}</Link>
      <div>
        <p className={cn('text-xs font-bold tracking-wide uppercase', T.text)}>🎧 Listen</p>
        <h1 className="mt-0.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">{lesson.title}</h1>
        <p className="mt-1 text-sm text-muted">Lesson {info.index + 1} of {info.sub.lessons.length} · about {minutes(script, how.wait, how.rate)} min · free, with your device’s own voice</p>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {now.stuck && <Alert tone="error">Your device’s voice isn’t answering. Turn the volume up, check the silent switch, then press Play. If it stays quiet, pick another voice below.</Alert>}

      {/* Night view is the same player over the whole screen, always in dark colours and warmed up. */}
      <div className={cn(night && 'listen-night fixed inset-0 z-[90] !m-0 flex flex-col overflow-y-auto bg-bg p-4 text-ink')}>
        {night && (
          <div className="mx-auto mb-4 flex w-full max-w-3xl items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm text-muted">🎧 {lesson.title}</p>
            <Button variant="secondary" className="min-h-10 shrink-0 rounded-full" onClick={() => setNight(false)}><Sun className="size-4" /> Day view</Button>
          </div>
        )}
        <section aria-label="Player" className={cn('rounded-3xl p-5 sm:p-8', night ? 'm-auto w-full max-w-3xl' : T.soft)}>
          <div className="flex h-2 gap-1" role="progressbar" aria-label="Lesson progress" aria-valuemin={1} aria-valuemax={script.lines.length} aria-valuenow={now.at + 1}>
            {script.parts.map((_, k) => <span key={k} className={cn('flex-1 rounded-full transition-colors', k <= line.part ? T.bg : 'bg-line')} />)}
          </div>
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 py-5 text-center">
            {finished ? (
              <>
                <div className="text-6xl" aria-hidden>🏁</div>
                <p className="font-serif text-xl font-semibold text-ink">You heard the whole lesson</p>
                <p className="max-w-md text-sm text-muted">Listening doesn’t tick a lesson off. Open it on screen for the pictures and the checks that count.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to={`/learn/lesson/${lesson.id}`} className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">Open the lesson</Link>
                  {next && <Link to={`/learn/lesson/${next.lesson.id}/listen`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-2">🎧 Next: {next.lesson.title}</Link>}
                </div>
              </>
            ) : now.left !== null ? (
              <>
                <p className="text-ink"><Rich text={line.ask ?? line.text} /></p>
                <div className={cn('flex size-28 items-center justify-center rounded-full bg-surface text-5xl font-bold tabular-nums', T.text)} role="timer" aria-label={`${now.left} seconds to answer`}>{now.left}</div>
                <p className="text-sm font-semibold text-ink">🗣️ Your turn. Say it out loud.</p>
                <Button className="min-h-11 rounded-full px-6" onClick={() => speaker.current?.answered()}>I’ve said it</Button>
              </>
            ) : (
              <>
                <div className="text-5xl" aria-hidden>{part.emoji}</div>
                <p className={cn('text-sm font-bold', T.text)}>{part.title}</p>
                <p className="text-lg leading-relaxed text-ink"><Rich text={line.text} /></p>
              </>
            )}
          </div>
          <div className="flex items-center justify-center gap-3 sm:gap-5">
            <Round label="Back a part" onClick={() => go(partBack)}><SkipBack className="size-6" /></Round>
            <Round label="Say that line again" onClick={() => { setFinished(false); speaker.current?.play() }}><RotateCcw className="size-6" /></Round>
            <button type="button" onClick={toggle} aria-label={now.playing ? 'Pause' : 'Play'} className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary text-primary-ink shadow-md hover:opacity-90">
              {now.playing ? <Pause className="size-9" /> : <Play className="ml-1 size-9" />}
            </button>
            <Round label="Next part" disabled={partNext < 0} onClick={() => go(partNext)}><SkipForward className="size-6" /></Round>
            <Round label={night ? 'Day view' : 'Night view'} onClick={() => setNight(!night)}>{night ? <Sun className="size-6" /> : <Moon className="size-6" />}</Round>
          </div>
          {!now.playing && now.at > 0 && !finished && <p className="mt-4 text-center text-sm text-muted">Play carries on from here. <button type="button" className="font-medium text-primary hover:underline" onClick={() => go(0)}>Start over</button></p>}
          <div className="mt-4 text-center">
            <button type="button" onClick={() => setBlack(true)} className="min-h-10 rounded-full px-4 text-sm font-medium text-muted hover:text-ink">Turn the screen black</button>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-3">
        <label className="space-y-1 text-sm text-muted">Speed
          <Select value={String(how.rate)} onChange={(e) => change({ rate: Number(e.target.value) })}>{RATES.map((r) => <option key={r} value={r}>{r}×</option>)}</Select>
        </label>
        <label className="space-y-1 text-sm text-muted">Time to answer
          <Select value={String(how.wait)} onChange={(e) => change({ wait: Number(e.target.value) })}>{WAITS.map((w) => <option key={w} value={w}>{w} seconds</option>)}</Select>
        </label>
        <label className="col-span-2 space-y-1 text-sm text-muted sm:col-span-1">Voice
          <Select value={voices.some((v) => v.voiceURI === how.voice) ? how.voice : ''} onChange={(e) => change({ voice: e.target.value })}>
            <option value="">Your device’s usual voice</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
          </Select>
        </label>
        <label className="col-span-2 flex min-h-11 items-center gap-2 text-sm text-ink sm:col-span-3">
          <input type="checkbox" className="size-5 accent-primary" checked={how.onward} onChange={(e) => change({ onward: e.target.checked })} />
          Keep going with the next lesson
        </label>
      </div>

      <div className="space-y-2 rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
        <p className="font-semibold text-ink">📱 On a walk or in the car</p>
        <p>
          Leave this page open and don’t lock your phone: phones can cut the voice off when the screen locks.{' '}
          {awake === false ? 'This browser can’t keep the screen on by itself, so set your phone’s auto-lock to a longer time.' : 'While it plays, the app keeps your screen on.'}{' '}
          The moon button dims the player to a warm night view. “Turn the screen black” is for a pocket: the voice goes on, and stray taps on the player do nothing.
        </p>
        <p>In the car, press Play before you set off and leave the phone alone. The answers come by themselves.</p>
      </div>

      <details className="rounded-2xl border border-line bg-surface p-4">
        <summary className="cursor-pointer text-sm font-semibold text-ink">Read along, or tap a line to hear it</summary>
        <ol className="mt-3 space-y-1">
          {script.lines.map((l, i) => (
            <li key={i}>
              {(i === 0 || script.lines[i - 1].part !== l.part) && <p className={cn('mt-3 mb-1 text-xs font-bold', T.text)}><span aria-hidden>{script.parts[l.part].emoji}</span> {script.parts[l.part].title}</p>}
              <button type="button" aria-current={i === now.at ? 'true' : undefined} onClick={() => { setFinished(false); speaker.current?.play(i) }} className={cn('w-full rounded-lg px-2 py-1.5 text-left text-sm text-ink hover:bg-surface-2', i === now.at && T.soft)}>
                <Rich text={l.text} />
              </button>
            </li>
          ))}
        </ol>
      </details>

      {black && <BlackScreen title={lesson.title} now={now} onClose={() => setBlack(false)} />}
    </div>
  )
}

function Round({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-ink hover:bg-surface-2 disabled:opacity-40">
      {children}
    </button>
  )
}

const DOUBLE_TAP_MS = 500

/** A black screen for a pocket. The button in the middle, two quick taps anywhere, or Escape bring the page back. */
function BlackScreen({ title, now, onClose }: { title: string; now: SpeakerState; onClose: () => void }) {
  const last = useRef(0)
  const back = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    back.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow }
  }, [])
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Black screen"
      onKeyDown={(e) => { if (e.key === 'Escape') onClose() }}
      onClick={(e) => {
        if (e.timeStamp - last.current < DOUBLE_TAP_MS) onClose()
        last.current = e.timeStamp
      }}
      className="fixed inset-0 z-[100] flex touch-manipulation flex-col items-center justify-center gap-4 bg-black p-6 text-center text-sm text-white/70 select-none"
    >
      <p>{now.left !== null ? '🗣️ Your turn' : now.playing ? `🎧 ${title}` : 'Paused'}</p>
      <button ref={back} type="button" onClick={onClose} className="min-h-12 rounded-full border border-white/50 px-6 text-base font-semibold text-white/90 hover:bg-white/10">Show the screen</button>
    </div>
  )
}
