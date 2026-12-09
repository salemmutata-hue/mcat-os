import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Select } from '@/components/ui'
import type { AudioLine, Citation } from '@/data/types'
import { cn } from '@/lib/cn'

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
  const listRef = useRef<HTMLOListElement>(null)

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
      const u = new window.SpeechSynthesisUtterance(line.text)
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

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-line="${index}"]`)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [index])

  const byN = new Map(citations.map((c) => [c.n, c]))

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
      <ol ref={listRef} className="space-y-1.5">
        {lines.map((line, i) => (
          <li key={i} data-line={i}>
            <div
              className={cn(
                'rounded-lg px-2 py-1.5 text-sm',
                i === index && (playing || index > 0) ? 'bg-primary-soft' : '',
                line.speaker === 'B' ? 'ml-6' : 'mr-6',
              )}
              aria-current={i === index && playing ? 'true' : undefined}
            >
              <button className="w-full text-left" onClick={() => (supported ? speak(i) : undefined)} disabled={!supported}>
                <span className={cn('mr-1 font-semibold', line.speaker === 'A' ? 'text-primary' : 'text-accent')}>{HOST_NAMES[line.speaker]}:</span>
                <span className="text-ink">{line.text}</span>
              </button>
              {line.sources.length > 0 && (
                <span className="mt-0.5 flex flex-wrap gap-1">
                  {line.sources.map((n) => {
                    const c = byN.get(n)
                    return c ? (
                      <button key={n} onClick={() => onCite(c)} className="rounded bg-surface px-1 text-xs text-muted hover:text-primary" aria-label={`Source ${n}, page ${c.page}`}>
                        p. {c.page}
                      </button>
                    ) : null
                  })}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
