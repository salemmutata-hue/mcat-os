/** Nerve cells: model functions for the 4C.5 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Hodgkin and Huxley, J Physiol 1952 (squid giant axon, 6.3 °C), with rest shifted to -65 mV. I in µA/cm², from t = 2 ms on, or a function of time. Returns [ms, mV]. */
export function hodgkinHuxley(I: number | ((t: number) => number), tEnd = 60, dt = 0.01): [number, number][] {
  const x = (y: number) => (Math.abs(y) < 1e-6 ? 1 : y / (1 - Math.exp(-y)))
  let v = -65
  let [m, h, n] = [0.0529, 0.5961, 0.3177]
  const out: [number, number][] = [[0, v]]
  const steps = Math.round(tEnd / dt)
  for (let i = 1; i <= steps; i++) {
    const t = i * dt
    m += dt * (x((v + 40) / 10) * (1 - m) - 4 * Math.exp(-(v + 65) / 18) * m)
    h += dt * (0.07 * Math.exp(-(v + 65) / 20) * (1 - h) - h / (1 + Math.exp(-(v + 35) / 10)))
    n += dt * (0.1 * x((v + 55) / 10) * (1 - n) - 0.125 * Math.exp(-(v + 65) / 80) * n)
    v += dt * ((typeof I === 'function' ? I(t) : t >= 2 ? I : 0) - 120 * m ** 3 * h * (v - 50) - 36 * n ** 4 * (v + 77) - 0.3 * (v + 54.4))
    if (i % 20 === 0) out.push([t, v])
  }
  return out
}
/** Number of spikes: upward crossings of 0 mV. */
export const spikes = (trace: [number, number][]) => trace.filter(([, v], i) => i > 0 && v >= 0 && trace[i - 1][1] < 0).length

/** Rules of thumb for speed (m/s) from the diameter in µm: bare axons go with the square root, wrapped ones in proportion (about 6 m/s per µm). */
export const speed = (um: number, myelin: boolean) => (myelin ? 6 * um : Math.sqrt(um))

/** The passage: travel time over 10 cm of nerve, and height of the spike. */
export const NERVES = [
  { id: 'Healthy', ms: 2, mV: 100 },
  { id: 'Serum of the patient', ms: 8, mV: 100 },
  { id: 'Low dose of toxin T', ms: 2.5, mV: 70 },
  { id: 'High dose of toxin T', ms: null, mV: 0 },
]
export const velocity = (ms: number) => 0.1 / (ms / 1000)
