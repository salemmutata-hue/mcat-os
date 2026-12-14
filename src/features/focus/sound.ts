/**
 * Focus sounds made in the browser with the Web Audio API: background noise
 * (white, pink, brown, or soft rain) and a gentle chime when a block ends.
 * Nothing is downloaded and nothing costs anything.
 */

export const SOUNDS = [
  { id: 'off', name: 'No sound', emoji: '🔇' },
  { id: 'brown', name: 'Brown noise', emoji: '🟤' },
  { id: 'pink', name: 'Pink noise', emoji: '🌸' },
  { id: 'white', name: 'White noise', emoji: '⚪' },
  { id: 'rain', name: 'Soft rain', emoji: '🌧️' },
] as const
export type SoundId = (typeof SOUNDS)[number]['id']

type Ctx = AudioContext

function audioContext(): Ctx | null {
  const C = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ??
    (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  return C ? new C() : null
}

/** Fills a buffer with noise of the given colour (2 s, looped). */
export function noiseSamples(kind: Exclude<SoundId, 'off'>, length: number, random = Math.random): Float32Array {
  const out = new Float32Array(length)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0
  for (let i = 0; i < length; i++) {
    const w = random() * 2 - 1
    if (kind === 'white') out[i] = w * 0.25
    else if (kind === 'brown') {
      last = (last + 0.02 * w) / 1.02
      out[i] = last * 3.5
    } else {
      // Paul Kellet's pink filter (rain uses pink noise, then a filter below).
      b0 = 0.99886 * b0 + w * 0.0555179
      b1 = 0.99332 * b1 + w * 0.0750759
      b2 = 0.969 * b2 + w * 0.153852
      b3 = 0.8665 * b3 + w * 0.3104856
      b4 = 0.55 * b4 + w * 0.5329522
      b5 = -0.7616 * b5 - w * 0.016898
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11
      b6 = w * 0.115926
    }
  }
  for (let i = 0; i < length; i++) out[i] = Math.max(-1, Math.min(1, out[i]))
  return out
}

export class FocusSound {
  private ctx: Ctx | null = null
  private source: AudioBufferSourceNode | null = null
  private gain: GainNode | null = null
  private volume = 0.5

  get supported(): boolean {
    return Boolean((globalThis as { AudioContext?: unknown }).AudioContext ?? (globalThis as { webkitAudioContext?: unknown }).webkitAudioContext)
  }

  private context(): Ctx | null {
    if (!this.ctx) this.ctx = audioContext()
    if (this.ctx?.state === 'suspended') void this.ctx.resume()
    return this.ctx
  }

  play(kind: SoundId) {
    this.stop()
    if (kind === 'off') return
    const ctx = this.context()
    if (!ctx) return
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    buf.getChannelData(0).set(noiseSamples(kind, buf.length))
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    const gain = ctx.createGain()
    gain.gain.value = this.volume
    let node: AudioNode = src
    if (kind === 'rain') {
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 400
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 6000
      src.connect(hp).connect(lp)
      node = lp
    }
    node.connect(gain).connect(ctx.destination)
    src.start()
    this.source = src
    this.gain = gain
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v))
    if (this.gain) this.gain.gain.value = this.volume
  }

  stop() {
    try {
      this.source?.stop()
    } catch {
      /* already stopped */
    }
    this.source?.disconnect()
    this.source = null
    this.gain = null
  }

  /** A soft two-note chime. */
  chime() {
    const ctx = this.context()
    if (!ctx) return
    const t = ctx.currentTime
    for (const [i, f] of [659.25, 987.77].entries()) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, t + i * 0.35)
      g.gain.exponentialRampToValueAtTime(0.35, t + i * 0.35 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.35 + 1.4)
      o.connect(g).connect(ctx.destination)
      o.start(t + i * 0.35)
      o.stop(t + i * 0.35 + 1.5)
    }
  }
}
