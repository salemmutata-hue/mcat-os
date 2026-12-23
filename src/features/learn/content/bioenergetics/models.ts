/** Free energy in the cell for the 5E.2 lessons. kJ/mol. Tested in src/__tests__/learn.test.tsx. */
const R = 0.008314
export const standard = (K: number, T = 298.15) => -R * T * Math.log(K)
export const actual = (dG0: number, Q: number, T = 298.15) => dG0 + R * T * Math.log(Q)
export const keq = (dG0: number, T = 298.15) => Math.exp(-dG0 / (R * T))
/** ATP hydrolysis at 37 °C with concentrations in mM. */
export const atpEnergy = (atp: number, adp: number, pi: number) => actual(-30.5, ((adp / 1000) * (pi / 1000)) / (atp / 1000), 310.15)
export const energyCharge = (atp: number, adp: number, amp: number) => (atp + adp / 2) / (atp + adp + amp)

/** Phosphate transfer: standard free energy of hydrolysis. */
export const LADDER = [
  { id: 'PEP', g: -61.9 }, { id: '1,3-BPG', g: -49.4 }, { id: 'creatine phosphate', g: -43.1 }, { id: 'ATP', g: -30.5 }, { id: 'glucose 6-phosphate', g: -13.8 },
]
/** Handing phosphate from one to the (empty form of the) other. */
export const transfer = (from: string, to: string) => LADDER.find((l) => l.id === from)!.g - LADDER.find((l) => l.id === to)!.g

/** Standard biological reduction potentials in volts, two electrons each here. */
export const REDOX = [
  { id: 'NAD⁺ / NADH', e: -0.32 }, { id: 'pyruvate / lactate', e: -0.19 }, { id: 'fumarate / succinate', e: 0.03 }, { id: 'ubiquinone / QH₂', e: 0.045 }, { id: 'cytochrome c', e: 0.235 }, { id: '½ O₂ / H₂O', e: 0.82 },
]
export const electronEnergy = (donor: number, acceptor: number, n = 2) => (-n * 96.485 * (REDOX[acceptor].e - REDOX[donor].e))
/** The passage: A turns into B with ΔG°′ = +5.7 kJ/mol at 25 °C. Practice data, mM. */
export const CELLS = [{ id: 'Liver', a: 5, b: 0.05 }, { id: 'Muscle', a: 1, b: 0.1 }, { id: 'Yeast', a: 0.2, b: 0.2 }]
