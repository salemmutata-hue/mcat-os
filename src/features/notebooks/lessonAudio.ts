import { withAiRetry } from '@/data/aiRetry'
import type { Repository } from '@/data/repository'
import type { AudioLine, LessonAudio, NotebookItem } from '@/data/types'
import { mathToText } from '@/lib/math'

const MAX_LINES = 14
const MAX_CHARS = 5000
/** Spoken English runs at roughly 14 characters a second. */
const CHARS_PER_SECOND = 14
/** gemini-3.8-flash-tts: $0.50 / 1M text tokens in, $9 / 1M audio tokens out, 25 audio tokens a second (until 2026-12-31; doubles on 2027-01-01). */
const PRICE = { input: 0.5, output: 9, tokensPerSecond: 25 }

/** Splits the lines into recording parts small enough for one request each. */
export function chunkLines(lines: Pick<AudioLine, 'text'>[], maxLines = MAX_LINES, maxChars = MAX_CHARS): number[][] {
  const out: number[][] = []
  let cur: number[] = []
  let chars = 0
  lines.forEach((l, i) => {
    if (cur.length && (cur.length >= maxLines || chars + l.text.length > maxChars)) {
      out.push(cur)
      cur = []
      chars = 0
    }
    cur.push(i)
    chars += l.text.length
  })
  if (cur.length) out.push(cur)
  return out
}

/** Rough length and price of recording these lines, shown before the student agrees. */
export function estimateRecording(lines: Pick<AudioLine, 'text'>[]): { minutes: number; cents: number } {
  const chars = lines.reduce((n, l) => n + l.text.length, 0)
  const seconds = chars / CHARS_PER_SECOND
  const usd = ((chars / 4) * PRICE.input + seconds * PRICE.tokensPerSecond * PRICE.output) / 1_000_000
  return { minutes: Math.max(1, Math.round(seconds / 60)), cents: Math.max(1, Math.round(usd * 100)) }
}

/** Start time of each line: parts are timed exactly, lines inside a part by their share of its text. */
export function lineMarks(lines: Pick<AudioLine, 'text'>[], chunks: number[][], chunkSeconds: number[]): number[] {
  const marks: number[] = []
  let t = 0
  chunks.forEach((idx, c) => {
    const total = idx.reduce((n, i) => n + Math.max(1, lines[i].text.length), 0)
    let inner = 0
    for (const i of idx) {
      marks[i] = Math.round((t + (inner / total) * chunkSeconds[c]) * 100) / 100
      inner += Math.max(1, lines[i].text.length)
    }
    t += chunkSeconds[c]
  })
  return marks
}

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** A mono 16-bit PCM WAV file from raw parts. */
export function buildWav(parts: Uint8Array[], sampleRate: number): Blob {
  const dataLen = parts.reduce((n, p) => n + p.length, 0)
  const header = new ArrayBuffer(44)
  const v = new DataView(header)
  const str = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + dataLen, true)
  str(8, 'WAVE')
  str(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true) // PCM
  v.setUint16(22, 1, true) // mono
  v.setUint32(24, sampleRate, true)
  v.setUint32(28, sampleRate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, dataLen, true)
  return new Blob([header, ...parts.map((p) => p.slice().buffer)], { type: 'audio/wav' })
}

/**
 * Records an audio lesson with expressive voices, part by part, saves the
 * file privately and stores where it is on the lesson. Replays are then free.
 */
export async function recordLesson(
  repo: Repository,
  item: NotebookItem,
  lines: AudioLine[],
  onStep: (label: string) => void = () => {},
  sleep?: (ms: number) => Promise<void>,
): Promise<NotebookItem> {
  const chunks = chunkLines(lines)
  const parts: Uint8Array[] = []
  const seconds: number[] = []
  let rate = 16000
  let model = ''
  for (const [c, idx] of chunks.entries()) {
    onStep(`Recording part ${c + 1} of ${chunks.length}…`)
    const out = await withAiRetry(() => repo.speakLines(idx.map((i) => ({ speaker: lines[i].speaker, text: mathToText(lines[i].text) }))), { sleep, onStep })
    const pcm = base64ToBytes(out.audio)
    parts.push(pcm)
    rate = out.sample_rate
    model = out.model
    seconds.push(pcm.length / 2 / out.sample_rate)
  }
  onStep('Saving the recording…')
  const ref = await repo.saveLessonAudio(item.notebook_id, item.id, buildWav(parts, rate))
  const audio: LessonAudio = { ref, seconds: Math.round(seconds.reduce((a, b) => a + b, 0) * 10) / 10, marks: lineMarks(lines, chunks, seconds), model }
  const data = { ...((item.data as Record<string, unknown> | null) ?? {}), audio }
  return repo.updateNotebookItem(item.id, { data })
}
