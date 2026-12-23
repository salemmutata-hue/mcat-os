/** Speed and balance of reactions for the 5E.4 lessons. Tested in src/__tests__/learn.test.tsx. */
const R = 8.314
/** What is left of 1 M after t seconds, for order 0, 1 or 2. */
export const left = (order: number, k: number, t: number) => (order === 0 ? Math.max(0, 1 - k * t) : order === 1 ? Math.exp(-k * t) : 1 / (1 + k * t))
/** Half-life for a starting amount a0. */
export const halfLife = (order: number, k: number, a0: number) => (order === 0 ? a0 / (2 * k) : order === 1 ? Math.log(2) / k : 1 / (k * a0))
export const rate = (k: number, a: number, m: number, b: number, n: number) => k * a ** m * b ** n
/** Secret rate laws for the detective lab. */
export const CASES = [{ id: 'one', m: 1, n: 2 }, { id: 'two', m: 2, n: 0 }, { id: 'three', m: 1, n: 1 }]
/** How many times faster at T2 than at T1 (Ea in kJ/mol). */
export const speedUp = (Ea: number, T1: number, T2: number) => Math.exp(((-Ea * 1000) / R) * (1 / T2 - 1 / T1))
/** Activation energy (kJ/mol) from a speed-up between two temperatures. */
export const eaFrom = (ratio: number, T1: number, T2: number) => (R * Math.log(ratio)) / (1 / T1 - 1 / T2) / 1000
/** Height of a smooth energy hill: starts at 0, ends at dH, top at Ea. */
export function hill(x: number, Ea: number, dH: number) {
  const s = (u: number) => u * u * (3 - 2 * u)
  return x <= 0.5 ? Ea * s(x * 2) : dH + (Ea - dH) * s((1 - x) * 2)
}
/** Two products from one start. F needs a lower hill, S lies deeper (kJ/mol, example). */
export const FORK = { F: { Ea: 60, dH: -15 }, S: { Ea: 72, dH: -30 } }
/** Percent of the faster product F: only speed counts when cold, only stability once all can go back. */
export function shareF(T: number, reversible: boolean) {
  const d = reversible ? FORK.F.dH - FORK.S.dH : FORK.F.Ea - FORK.S.Ea
  const r = Math.exp((-d * 1000) / (R * T))
  return (100 * r) / (1 + r)
}
/** A ⇌ B from A0 = 100 balls: balls on side A after time t. */
export const ballsA = (kf: number, kr: number, start: number, t: number) => { const eq = (100 * kr) / (kf + kr); return eq + (start - eq) * Math.exp(-(kf + kr) * t) }
/** The passage. Rates in 10⁻⁴ M/s. Practice data. */
export const TRIALS = [
  { id: 1, x: 0.1, y: 0.1, T: 300, cat: false, r: 2 }, { id: 2, x: 0.2, y: 0.1, T: 300, cat: false, r: 8 }, { id: 3, x: 0.1, y: 0.2, T: 300, cat: false, r: 2 },
  { id: 4, x: 0.1, y: 0.1, T: 320, cat: false, r: 8 }, { id: 5, x: 0.1, y: 0.1, T: 300, cat: true, r: 20 },
]
