/** Where you stopped listening and how you like it read, kept on this device only (nothing about your progress). */
const PLACE = 'mcat-os:listen-place'
const HOW = 'mcat-os:listen-how'

export interface Place {
  lesson: string
  at: number
}

export interface How {
  rate: number
  /** Seconds to answer in. */
  wait: number
  /** The voice's id on this device; empty = the device's own choice. */
  voice: string
  /** Go straight on to the next lesson. */
  onward: boolean
}

export const RATES = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75]
export const WAITS = [4, 6, 8, 12, 20]
export const USUAL: How = { rate: 1, wait: 8, voice: '', onward: true }

function read(key: string): Record<string, unknown> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is full or blocked: listening still works, it just won't be remembered.
  }
}

export function placeIn(lesson: string): number {
  const p = read(PLACE)
  return p.lesson === lesson && typeof p.at === 'number' && Number.isInteger(p.at) && p.at > 0 ? p.at : 0
}
export const savePlace = (p: Place) => write(PLACE, p)

export function loadHow(): How {
  const h = read(HOW)
  return {
    rate: RATES.includes(h.rate as number) ? (h.rate as number) : USUAL.rate,
    wait: WAITS.includes(h.wait as number) ? (h.wait as number) : USUAL.wait,
    voice: typeof h.voice === 'string' ? h.voice : USUAL.voice,
    onward: h.onward !== false,
  }
}
export const saveHow = (h: How) => write(HOW, h)
