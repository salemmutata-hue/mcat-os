import { hodgkinHuxley } from '../nerve/models'

/** Nerve cell: model functions for the 3A.2 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Two pushes of 1 ms on a squid axon; the second comes `gap` ms after the first and is `x` times as strong. */
export const twoPushes = (gap: number, x: number) => hodgkinHuxley((t) => (t >= 2 && t < 3 ? 20 : 0) + (t >= 2 + gap && t < 3 + gap ? 20 * x : 0), 40)

export const REST = -70
export const THRESHOLD = -55
/** Sum at the axon hillock (mV). Each input jumps by +8 (exciting) or -5 (inhibiting) and fades with 10 ms. */
export function hillock(exciting: number, every: number, inhibiting: number): { points: [number, number][]; peak: number; fires: number | null } {
  const at = (t: number) => { let v = REST; for (let i = 0; i < exciting; i++) if (t >= 5 + i * every) v += 8 * Math.exp(-(t - 5 - i * every) / 10); if (t >= 5) v -= 5 * inhibiting * Math.exp(-(t - 5) / 10); return v }
  const points: [number, number][] = []
  let peak = REST
  for (let t = 0; t <= 60; t += 0.25) {
    const v = at(t)
    peak = Math.max(peak, v)
    if (v >= THRESHOLD) return { points: [...points, [t, v], [t + 0.6, 35], [t + 1.6, -78], [t + 6, -72], [60, -70]], peak, fires: t }
    points.push([t, v])
  }
  return { points, peak, fires: null }
}

/** Transmitter in the gap (percent of the normal peak) t ms after the spike arrives, and the answer of the next cell. */
export const DRUGS = {
  none: { release: 1, clear: 1, bind: 1 },
  calcium: { release: 0, clear: 1, bind: 1 },
  clean: { release: 1, clear: 12, bind: 1 },
  block: { release: 1, clear: 1, bind: 0 },
}
export const inGap = (id: keyof typeof DRUGS, t: number) => (t < 1 ? 0 : 100 * DRUGS[id].release * Math.exp(-(t - 1) / DRUGS[id].clear))

/** The passage: nerve and muscle in a dish, one spike of the nerve each. */
export const DISH = [
  { id: 'Normal', released: 100, mV: 40, ms: 5 },
  { id: 'No Ca²⁺ outside', released: 0, mV: 0, ms: 0 },
  { id: 'Substance A', released: 100, mV: 2, ms: 5 },
  { id: 'Substance B', released: 100, mV: 45, ms: 40 },
  { id: 'Substance C', released: 5, mV: 2, ms: 5 },
]
