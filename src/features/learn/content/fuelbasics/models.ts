/** Energy basics for metabolism (1D.1 lessons). Tested in src/__tests__/learn.test.tsx. */
const R = 0.008314
/** Two tanks joined by a pipe, 100 units in A at the start. Closed: levels even out. Open: water keeps coming and going. */
export function tanks(t: number, open: boolean) {
  if (!open) { const d = 50 * Math.exp(-0.4 * t); return { a: 50 + d, b: 50 - d } }
  return { a: 70 + 30 * Math.exp(-0.5 * t), b: 40 - 40 * Math.exp(-0.5 * t) }
}
/** Free energy of A → B at 37 °C with K = 1, from the two amounts. kJ/mol. */
export const drive = (a: number, b: number) => R * 310.15 * Math.log(b / a)
export const gFromK = (K: number, T = 310.15) => -R * T * Math.log(K)
/** Free energy for pushing one step uphill by joining it with ATP. */
export const joined = (step: number, atp = -30.5) => step + atp
/** How often each ATP is recharged per day: ATP used (kg) over ATP in the body (kg). */
export const recharges = (used = 50, stock = 0.05) => used / stock
/** The passage: a heart cell pathway A → B → C → D. kJ/mol, practice data. */
export const STEPS = [{ id: 'A → B', std: 1.5, real: -0.6 }, { id: 'B → C', std: -15, real: -27 }, { id: 'C → D', std: 21, real: -1.1 }]
