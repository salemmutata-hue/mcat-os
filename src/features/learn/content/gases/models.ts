/** Gases for the 4B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const R = 0.0821 // L·atm/(mol·K)
export const RJ = 8.31 // J/(mol·K)
export const kB = 1.38e-23
export const kelvin = (c: number) => c + 273
export const pressure = (n: number, T: number, V: number) => (n * R * T) / V
export const volume = (n: number, T: number, P: number) => (n * R * T) / P
/** Average kinetic energy of one particle, joules. The gas does not matter. */
export const meanKE = (T: number) => 1.5 * kB * T
/** Root mean square speed, m/s. M in g/mol. */
export const vrms = (M: number, T: number) => Math.sqrt((3 * RJ * T) / (M / 1000))
/** Maxwell's distribution of speeds, per m/s. */
export function maxwell(v: number, M: number, T: number) {
  const a = M / 1000 / (2 * RJ * T)
  return 4 * Math.PI * (a / Math.PI) ** 1.5 * v * v * Math.exp(-a * v * v)
}
/** Height of the column in a barometer, metres (g = 9.8). */
export const column = (mmHg: number, rho: number) => (mmHg * 133.3) / (rho * 9.8)
/** Graham: how many times faster gas 1 leaks than gas 2. */
export const graham = (M1: number, M2: number) => Math.sqrt(M2 / M1)
export const partials = (moles: number[], total: number) => { const n = moles.reduce((a, b) => a + b, 0); return moles.map((m) => (n ? (m / n) * total : 0)) }
export const GASES = [
  { id: 'He', name: 'He', M: 4, a: 0.0346, b: 0.0238, tint: 4 },
  { id: 'N2', name: 'N₂', M: 28, a: 1.37, b: 0.0387, tint: 1 },
  { id: 'CO2', name: 'CO₂', M: 44, a: 3.64, b: 0.0427, tint: 7 },
]
/** Van der Waals pressure of one mole. */
export const waals = (V: number, T: number, a: number, b: number) => (R * T) / (V - b) - a / V ** 2
/** Real compared with ideal volume (PV/RT) against pressure, for one mole. */
export function squeeze(T: number, a: number, b: number, maxP = 800) {
  const pts: [number, number][] = []
  for (let V = 20; V > b * 1.05; V *= 0.96) { const P = waals(V, T, a, b); if (P > maxP) break; pts.push([P, (P * V) / (R * T)]) }
  return pts
}
/** Heating one mole of a gas of single atoms by 100 J. */
export const heat = (open: boolean) => ({ inner: open ? 60 : 100, work: open ? 40 : 0, rise: 100 / ((open ? 2.5 : 1.5) * RJ) })
/** The passage: a diver's tank. */
export const TANK = { V: 12, P: 200, T: 300, o2: 0.32, depth: 30 }
