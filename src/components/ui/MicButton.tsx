import { Mic, MicOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { dictationError, recognitionCtor, type RecognitionLike } from '@/lib/dictation'

/**
 * Tap to talk, tap again to stop. Each finished phrase goes to `onText`.
 * Renders nothing in browsers without speech recognition.
 */
export function MicButton({ onText, label = 'Voice typing', className }: { onText: (text: string) => void; label?: string; className?: string }) {
  const Ctor = recognitionCtor()
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<RecognitionLike | null>(null)
  const send = useRef(onText)
  useEffect(() => {
    send.current = onText
  }, [onText])
  useEffect(() => () => rec.current?.stop(), [])

  if (!Ctor) return null

  function toggle() {
    if (listening) {
      rec.current?.stop()
      return
    }
    setError(null)
    const r = new Ctor!()
    r.lang = navigator.language || 'en-US'
    r.continuous = true
    r.interimResults = false
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) send.current(res[0].transcript)
      }
    }
    r.onerror = (e) => setError(dictationError(e.error))
    r.onend = () => {
      setListening(false)
      rec.current = null
    }
    rec.current = r
    try {
      r.start()
      setListening(true)
    } catch {
      setError('Voice typing could not start. Try again.')
    }
  }

  return (
    <span className={cn('relative inline-flex flex-col items-end', className)}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={listening}
        aria-label={listening ? `${label}: stop listening` : label}
        title={listening ? 'Listening… tap to stop' : 'Talk instead of typing. Your browser turns speech into text (it may send the audio to Google or Apple to do this).'}
        className={cn(
          'inline-flex size-10 shrink-0 items-center justify-center rounded-lg border transition',
          listening ? 'animate-pulse border-danger bg-danger-soft text-danger' : 'border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink',
        )}
      >
        {listening ? <MicOff className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
      </button>
      <span role="status" className="sr-only">{listening ? 'Listening' : ''}</span>
      {error && <span role="alert" className="absolute right-0 top-full z-10 mt-1 w-64 rounded-lg border border-line bg-surface p-2 text-xs text-danger shadow-sm">{error}</span>}
    </span>
  )
}
