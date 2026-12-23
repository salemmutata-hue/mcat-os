/** Touch, taste, smell and balance for the 6A.4 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Smallest gap (mm) felt as two points. Rounded typical values. */
export const SPOTS = [{ id: 'fingertip', mm: 3, cortex: 100 }, { id: 'lip', mm: 5, cortex: 85 }, { id: 'palm', mm: 10, cortex: 45 }, { id: 'forearm', mm: 38, cortex: 18 }, { id: 'back', mm: 42, cortex: 12 }]
/** Speed (m/s) of the fibers and when the feeling arrives over 1 m, in seconds. */
export const FIBERS = [{ id: 'A-beta', v: 50 }, { id: 'A-delta', v: 15 }, { id: 'C', v: 1 }]
export const arrives = (v: number, metres = 1) => metres / v
/** Pain that gets through the gate (%), from pain and touch input. Example model. */
export const gate = (pain: number, touch: number) => Math.max(0, Math.min(100, pain * (1 - 0.6 * (touch / 100))))
/** What the fluid in a semicircular canal does: you spin from 5 s to 25 s. Positive = feels like turning that way. */
export function spin(t: number, on = 5, off = 25, tau = 6) {
  if (t < on) return 0
  if (t < off) return Math.exp(-(t - on) / tau)
  return Math.exp(-(t - on) / tau) - Math.exp(-(t - off) / tau)
}
/** The passage: licks in 5 seconds. Practice data. */
export const MICE = [{ id: 'Normal', water: 22, sweet: 48, bitter: 3 }, { id: 'No sweet receptor', water: 21, sweet: 22, bitter: 3 }, { id: 'Bitter receptor in the sweet cells', water: 22, sweet: 47, bitter: 44 }]
