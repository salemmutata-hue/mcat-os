/**
 * Voice input with the browser's own speech-to-text (Web Speech API):
 * free, no key. Chrome and Safari may send the audio to Google or Apple to
 * turn it into text. Firefox has none, so callers hide the mic there.
 */

export interface SpeechResultLike {
  readonly isFinal: boolean
  readonly 0: { transcript: string }
}
export interface SpeechEventLike {
  readonly resultIndex: number
  readonly results: ArrayLike<SpeechResultLike>
}
export interface RecognitionLike {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: SpeechEventLike) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
}
type RecognitionCtor = new () => RecognitionLike

/** The browser's speech recognition constructor, or null when there is none. */
export function recognitionCtor(w: Window | undefined = typeof window === 'undefined' ? undefined : window): RecognitionCtor | null {
  if (!w) return null
  const any = w as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return any.SpeechRecognition ?? any.webkitSpeechRecognition ?? null
}

/** Adds spoken words to what is already typed: a space between, a capital letter at a sentence start. */
export function appendSpeech(prev: string, spoken: string): string {
  const add = spoken.trim()
  if (!add) return prev
  const startsSentence = !prev.trim() || /[.!?]\s*$/.test(prev)
  const piece = startsSentence ? add[0].toUpperCase() + add.slice(1) : add
  if (!prev) return piece
  return /\s$/.test(prev) ? prev + piece : `${prev} ${piece}`
}

/** Plain-language message for a speech recognition error code; null when it needs none. */
export function dictationError(code: string): string | null {
  switch (code) {
    case 'aborted':
      return null
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access is blocked. Allow the microphone for this site in your browser settings, then try again.'
    case 'no-speech':
      return 'Didn’t hear anything. Tap the mic and speak again.'
    case 'audio-capture':
      return 'No microphone was found.'
    case 'network':
      return 'Voice typing needs an internet connection.'
    default:
      return `Voice typing stopped (${code}).`
  }
}
