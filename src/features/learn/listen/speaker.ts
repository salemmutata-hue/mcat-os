import { waitTime, type Line } from './script'
import { pieces } from './speakable'

export interface SpeakerState {
  at: number
  playing: boolean
  /** Whole seconds left to answer in, or null while a line is being read. */
  left: number | null
  /** The device's voice doesn't answer. */
  stuck: boolean
}

export interface SpeakerSettings {
  rate: number
  wait: number
  /** Asked for before every line: some browsers fill their voice list late. */
  voice: () => SpeechSynthesisVoice | null
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'

/** Silent checks in a row (one a second) before a line counts as lost. */
const LOST_AFTER = 4
const MAX_RETRIES = 2

/**
 * Reads lines with the device's own free voice and keeps the silences.
 *
 * Pausing stops the line and playing starts it again from its beginning,
 * because a real mid-word pause doesn't work on Android. A phone may also
 * stop the voice without telling the page (screen locked, a call): `check`
 * notices and reads the line again.
 */
export class Speaker {
  state: SpeakerState = { at: 0, playing: false, left: null, stuck: false }
  private lines: Line[] = []
  /** Every start gets a number, so a cancelled line's late "end" is ignored. */
  private turn = 0
  private timer: number | undefined
  private silent = 0
  private retries = 0
  /** What is being read. Chrome can drop a line half-way when nothing holds on to it. */
  current: SpeechSynthesisUtterance | null = null

  private settings: () => SpeakerSettings
  private changed: (s: SpeakerState) => void
  private ended: () => void

  /** `ended` runs after the last line. */
  constructor(settings: () => SpeakerSettings, changed: (s: SpeakerState) => void, ended: () => void) {
    this.settings = settings
    this.changed = changed
    this.ended = ended
  }

  private set(s: Partial<SpeakerState>) {
    this.state = { ...this.state, ...s }
    this.changed(this.state)
  }

  private quiet() {
    this.turn++
    window.clearInterval(this.timer)
    this.current = null
    if (canSpeak()) window.speechSynthesis.cancel()
  }

  load(lines: Line[], at = 0) {
    this.quiet()
    this.lines = lines
    this.retries = 0
    this.set({ at: Math.min(Math.max(0, at), Math.max(0, lines.length - 1)), playing: false, left: null, stuck: false })
  }

  /** Must first be called from a tap: phones only let a page speak after one. */
  play(at = this.state.at) {
    if (!canSpeak()) return
    this.retries = 0
    this.start(at)
  }

  pause() {
    this.quiet()
    this.set({ playing: false, left: null })
  }

  /** Moves to a line, reading on only if it was reading. */
  go(at: number) {
    const to = Math.min(Math.max(0, at), this.lines.length - 1)
    if (this.state.playing) this.play(to)
    else this.set({ at: to, left: null })
  }

  /** Ends the silence early. */
  answered() {
    if (this.state.left !== null) this.next()
  }

  private next() {
    this.retries = 0
    if (this.state.at + 1 < this.lines.length) return this.start(this.state.at + 1)
    this.quiet()
    this.set({ playing: false, left: null })
    this.ended()
  }

  private start(at: number) {
    this.quiet()
    this.silent = 0
    this.set({ at, playing: true, left: null, stuck: false })
    this.read(pieces(this.lines[at].say), 0, this.turn)
    this.timer = window.setInterval(() => this.check(), 1000)
  }

  private read(parts: string[], k: number, turn: number) {
    if (turn !== this.turn) return
    if (k >= parts.length) return this.lineDone()
    const { rate, voice } = this.settings()
    const u = new window.SpeechSynthesisUtterance(parts[k])
    const v = voice()
    if (v) {
      u.voice = v
      u.lang = v.lang
    } else u.lang = 'en-US'
    u.rate = rate
    u.onend = () => {
      this.silent = 0
      this.read(parts, k + 1, turn)
    }
    u.onerror = () => {
      if (turn === this.turn) this.lost()
    }
    this.current = u
    window.speechSynthesis.speak(u)
  }

  private lineDone() {
    const { wait } = this.lines[this.state.at]
    if (!wait) return this.next()
    this.quiet()
    const end = Date.now() + waitTime(wait, this.settings().wait) * 1000
    const tick = () => {
      const left = Math.ceil((end - Date.now()) / 1000)
      if (left <= 0) this.next()
      else if (left !== this.state.left) this.set({ left })
    }
    tick()
    this.timer = window.setInterval(tick, 250)
  }

  /** Notices a voice that went silent without saying so. */
  check() {
    if (!this.state.playing || this.state.left !== null) return
    const s = window.speechSynthesis
    this.silent = s.paused === true || (s.speaking === false && s.pending === false) ? this.silent + 1 : 0
    if (this.silent >= LOST_AFTER) this.lost()
  }

  private lost() {
    // Nothing can be heard while the page is hidden on a phone; `back` picks it up.
    if (document.visibilityState === 'hidden') return
    if (this.retries++ < MAX_RETRIES) return this.start(this.state.at)
    this.quiet()
    this.set({ playing: false, left: null, stuck: true })
  }

  /** Back on the page: if the voice was cut off, read the line again. */
  back() {
    if (!this.state.playing || this.state.left !== null) return
    const s = window.speechSynthesis
    if (s.paused === true || s.speaking === false) {
      this.retries = 0
      this.start(this.state.at)
    }
  }

  stop() {
    this.quiet()
  }
}
