import { Pause, Play, SkipBack, SkipForward, Sparkles, Volume2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { AudioLine, Citation, LessonAudio, NotebookItem } from '@/data/types'
import { estimateRecording, recordLesson } from './lessonAudio'
import { SourceChips } from './SourceChips'
import { cn } from '@/lib/cn'
import { mathToText } from '@/lib/math'
import { MathText } from './MathText'

export const HOST_NAMES: Record<AudioLine['speaker'], string> = { A: 'Sam', B: 'Riley' }
const RATES = [0.8, 1, 1.25, 1.5, 1.75, 2]

/** Picks two different English voices for the two hosts, if the device has them. */
export function pickVoices(voices: SpeechSynthesisVoice[]): Record<AudioLine['speaker'], SpeechSynthesisVoice | null> {
  const english = voices.filter((v) => /^en([-_]|$)/i.test(v.lang))
  const pool = english.length ? english : voices
  const local = pool.filter((v) => v.localService)
  const list = local.length >= 2 ? local : pool
  const a = list.find((v) => v.default) ?? list[0] ?? null
  const b = list.find((v) => v !== a && v.lang === a?.lang) ?? list.find((v) => v !== a) ?? a
  return { A: a, B: b }
}

function speechAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'
}

/**
 * Plays an audio lesson with the device's own text-to-speech (free, offline on most devices),
 * one line at a time, two voices for the two hosts. The transcript doubles as the playlist.
 */
export function AudioPlayer({ lines, citations, onCite }: { lines: AudioLine[]; citations: Citation[]; onCite: (c: Citation) => void }) {
  const supported = speechAvailable()
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState(1)
  // Each speak() gets a token, so the end event of a cancelled line doesn't advance playback.
  const token = useRef(0)

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    // Chrome loads its voice list lazily; asking once early starts that.
    synth.getVoices()
    return () => {
      token.current++
      synth.cancel()
    }
  }, [supported])

  const speak = useCallback(
    (i: number) => {
      if (!supported) return
      const line = lines[i]
      const synth = window.speechSynthesis
      const mine = ++token.current
      synth.cancel()
      if (!line) {
        setPlaying(false)
        setIndex(0)
        return
      }
      setIndex(i)
      setPlaying(true)
      const u = new window.SpeechSynthesisUtterance(mathToText(line.text))
      // Read the list each time: some browsers only fill it in after a moment.
      const voice = pickVoices(synth.getVoices())[line.speaker]
      if (voice) {
        u.voice = voice
        u.lang = voice.lang
      }
      // With only one voice available, a slightly different pitch still tells the hosts apart.
      u.pitch = line.speaker === 'B' ? 1.15 : 0.95
      u.rate = rate
      u.onend = () => {
        if (token.current === mine) speak(i + 1)
      }
      u.onerror = () => {
        if (token.current === mine) setPlaying(false)
      }
      synth.speak(u)
    },
    [lines, rate, supported],
  )

  function stop() {
    token.current++
    if (supported) window.speechSynthesis.cancel()
    setPlaying(false)
  }


  return (
    <div className="space-y-3">
      {!supported && <Alert tone="info">This browser can't read aloud, so here is the script to read instead.</Alert>}
      {supported && (
        <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2 p-2">
          <Button size="sm" variant="ghost" aria-label="Previous line" disabled={index === 0} onClick={() => (playing ? speak(index - 1) : setIndex(Math.max(0, index - 1)))}>
            <SkipBack className="size-4" aria-hidden />
          </Button>
          {playing ? (
            <Button size="sm" onClick={stop}><Pause className="size-4" aria-hidden /> Pause</Button>
          ) : (
            <Button size="sm" onClick={() => speak(index)}><Play className="size-4" aria-hidden /> {index === 0 ? 'Play' : 'Resume'}</Button>
          )}
          <Button size="sm" variant="ghost" aria-label="Next line" disabled={index >= lines.length - 1} onClick={() => (playing ? speak(index + 1) : setIndex(Math.min(lines.length - 1, index + 1)))}>
            <SkipForward className="size-4" aria-hidden />
          </Button>
          <span className="text-xs text-muted">{index + 1} / {lines.length}</span>
          <label className="ml-auto flex items-center gap-1 text-xs text-muted">
            Speed
            <Select
              aria-label="Speed"
              className="h-8 w-20"
              value={String(rate)}
              onChange={(e) => {
                setRate(Number(e.target.value))
                stop()
              }}
            >
              {RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
            </Select>
          </label>
        </div>
      )}
      <LineList lines={lines} index={index} active={playing || index > 0} onJump={supported ? speak : undefined} citations={citations} onCite={onCite} />
    </div>
  )
}

/** The lesson's lines, two hosts as chat bubbles; the current line is highlighted and kept in view. */
function LineList({ lines, index, active, onJump, citations, onCite }: { lines: AudioLine[]; index: number; active: boolean; onJump?: (i: number) => void; citations: Citation[]; onCite: (c: Citation) => void }) {
  const listRef = useRef<HTMLOListElement>(null)
  useEffect(() => {
    if (active) listRef.current?.querySelector<HTMLElement>(`[data-line="${index}"]`)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [index, active])
  return (
    <ol ref={listRef} className="space-y-1.5">
      {lines.map((line, i) => {
        const current = active && i === index
        return (
          <li key={i} data-line={i} className={cn('flex', line.speaker === 'B' ? 'justify-end' : 'justify-start')}>
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-3 py-2 text-sm transition-shadow',
                line.speaker === 'A' ? 'rounded-bl-sm bg-tint-1-soft' : 'rounded-br-sm bg-tint-3-soft',
                current && 'ring-2 ring-primary',
              )}
              aria-current={current ? 'true' : undefined}
            >
              <button className="w-full text-left" onClick={() => onJump?.(i)} disabled={!onJump}>
                <span className={cn('mr-1 font-semibold', line.speaker === 'A' ? 'text-tint-1' : 'text-tint-3')}>{HOST_NAMES[line.speaker]}:</span>
                <span className="text-ink"><MathText text={line.text} /></span>
              </button>
              <SourceChips className="mt-0.5" sources={line.sources} citations={citations} onCite={onCite} />
            </div>
          </li>
        )
      })}
    </ol>
  )
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

/** Plays a saved expressive-voice recording, highlighting the line being spoken. */
function RecordedPlayer({ audio, lines, citations, onCite }: { audio: LessonAudio; lines: AudioLine[]; citations: Citation[]; onCite: (c: Citation) => void }) {
  const url = useRepoQuery(`lesson-audio:${audio.ref}`, async (r) => (await r.canvasImageUrls([audio.ref])).get(audio.ref) ?? null)
  const el = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [rate, setRate] = useState(1)
  const index = Math.max(0, audio.marks.reduce((found, m, i) => (m <= time + 0.05 ? i : found), 0))
  const seek = (i: number) => {
    const a = el.current
    if (!a) return
    a.currentTime = audio.marks[Math.max(0, Math.min(lines.length - 1, i))] ?? 0
    setTime(a.currentTime)
    void a.play().catch(() => setPlaying(false))
  }
  if (url.error) return <Alert tone="error">{url.error.message}</Alert>
  if (!url.data) return <Spinner label="Loading the recording" />
  return (
    <div className="space-y-3">
      <audio
        ref={el}
        src={url.data}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => { e.currentTarget.playbackRate = rate }}
      />
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-2 p-2">
        <Button size="sm" variant="ghost" aria-label="Previous line" disabled={index === 0} onClick={() => seek(index - 1)}><SkipBack className="size-4" aria-hidden /></Button>
        {playing ? (
          <Button size="sm" onClick={() => el.current?.pause()}><Pause className="size-4" aria-hidden /> Pause</Button>
        ) : (
          <Button size="sm" onClick={() => void el.current?.play().catch(() => setPlaying(false))}><Play className="size-4" aria-hidden /> {time > 0 ? 'Resume' : 'Play'}</Button>
        )}
        <Button size="sm" variant="ghost" aria-label="Next line" disabled={index >= lines.length - 1} onClick={() => seek(index + 1)}><SkipForward className="size-4" aria-hidden /></Button>
        <span className="text-xs text-muted">{fmt(time)} / {fmt(audio.seconds)}</span>
        <label className="ml-auto flex items-center gap-1 text-xs text-muted">
          Speed
          <Select aria-label="Speed" className="h-8 w-20" value={String(rate)} onChange={(e) => { const r = Number(e.target.value); setRate(r); if (el.current) el.current.playbackRate = r }}>
            {RATES.map((r) => <option key={r} value={r}>{r}×</option>)}
          </Select>
        </label>
      </div>
      <LineList lines={lines} index={index} active={playing || time > 0} onJump={seek} citations={citations} onCite={onCite} />
    </div>
  )
}

/**
 * An audio lesson: free device voices by default; "Make it expressive" records it
 * once with lively AI voices (a few cents, from the Gemini balance), saved for free replays.
 */
export function AudioLesson({ item, citations, onCite, sleep }: { item: NotebookItem; citations: Citation[]; onCite: (c: Citation) => void; sleep?: (ms: number) => Promise<void> }) {
  const { repo, invalidate } = useData()
  const [current, setCurrent] = useState(item)
  const data = (current.data ?? {}) as { lines?: AudioLine[]; audio?: LessonAudio }
  const lines = data.lines ?? []
  const [mode, setMode] = useState<'expressive' | 'device'>(data.audio ? 'expressive' : 'device')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const est = estimateRecording(lines)

  async function record() {
    setError(null)
    setConfirm(false)
    setStep('Starting…')
    try {
      const saved = await recordLesson(repo, current, lines, setStep, sleep)
      setCurrent(saved)
      setMode('expressive')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  return (
    <div className="space-y-3">
      {data.audio ? (
        <div className="flex rounded-lg border border-line p-0.5 text-sm" role="group" aria-label="Voices">
          {(['expressive', 'device'] as const).map((m) => (
            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={cn('flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5', mode === m ? 'bg-primary text-primary-ink' : 'text-ink hover:bg-surface-2')}>
              {m === 'expressive' ? <><Sparkles className="size-4" aria-hidden /> Expressive voices</> : <><Volume2 className="size-4" aria-hidden /> Device voices</>}
            </button>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-primary/40 bg-primary-soft p-3 text-sm">
          <p className="flex items-center gap-1.5 font-medium text-ink"><Sparkles className="size-4 text-accent" aria-hidden /> Make it expressive</p>
          <p className="mt-1 text-muted">Record this lesson once with lively AI voices that have personality (Google Gemini). About {est.cents}¢ for this ~{est.minutes}-minute lesson, from your Gemini balance. It's saved, so replays are free.</p>
          {step ? (
            <p className="mt-2 flex items-center gap-2 text-muted"><Spinner /> {step}</p>
          ) : confirm ? (
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" onClick={record}>Record for about {est.cents}¢</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Not now</Button>
            </div>
          ) : (
            <Button size="sm" className="mt-2" onClick={() => setConfirm(true)}><Sparkles className="size-4" aria-hidden /> Make it expressive</Button>
          )}
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {mode === 'expressive' && data.audio ? (
        <RecordedPlayer audio={data.audio} lines={lines} citations={citations} onCite={onCite} />
      ) : (
        <AudioPlayer lines={lines} citations={citations} onCite={onCite} />
      )}
    </div>
  )
}
