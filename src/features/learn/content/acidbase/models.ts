/** Acids and bases: model functions for the 5A.1 lessons. Tested in src/__tests__/learn.test.tsx. */
import { bufferPH, hh, percentIonized, solvePH } from '@/features/lab/genchem/models'

export const EVERYDAY = [
  { pH: 1.5, name: 'stomach acid' },
  { pH: 2.3, name: 'lemon juice' },
  { pH: 3, name: 'vinegar' },
  { pH: 5, name: 'black coffee' },
  { pH: 6.6, name: 'milk' },
  { pH: 7.4, name: 'blood' },
  { pH: 8.3, name: 'baking soda in water' },
  { pH: 9.5, name: 'soapy water' },
  { pH: 11.5, name: 'household ammonia' },
  { pH: 13, name: 'drain cleaner' },
]
export const nearest = (pH: number) => EVERYDAY.reduce((a, b) => (Math.abs(b.pH - pH) < Math.abs(a.pH - pH) ? b : a))
/** Tint for a pH: red, orange, teal, blue, purple. */
export const phTint = (pH: number) => (pH < 3 ? 7 : pH < 6.3 ? 4 : pH < 7.8 ? 5 : pH < 11 ? 1 : 2)

/** Pure water: pKw at a few temperatures (reference values, rounded). */
export const HOT = [
  { t: 0, pKw: 14.94 },
  { t: 25, pKw: 14 },
  { t: 60, pKw: 13.02 },
  { t: 100, pKw: 12.26 },
]

export const ACIDS = [
  { id: 'hcl', name: 'HCl', Ka: 1e7, tint: 7 },
  { id: 'hf', name: 'HF', Ka: 6.8e-4, tint: 4 },
  { id: 'benzoic', name: 'benzoic acid', Ka: 6.3e-5, tint: 5 },
  { id: 'acetic', name: 'acetic acid', Ka: 1.8e-5, tint: 1 },
]
export const ionized = (id: string, c: number) => percentIonized(c, ACIDS.find((a) => a.id === id)!.Ka)
export const pHof = (id: string, c: number) => solvePH({ cA: c, Ka: ACIDS.find((a) => a.id === id)!.Ka })

/** Salts at 0.10 M. Ka is that of an acidic cation, Kb that of a basic anion. */
export const SALTS = [
  { id: 'NaCl', acid: 'HCl', acidStrong: true, base: 'NaOH', baseStrong: true, pH: 7 },
  { id: 'NaCH₃COO', acid: 'CH₃COOH', acidStrong: false, base: 'NaOH', baseStrong: true, pH: solvePH({ cB: 0.1, Kb: 1e-14 / 1.8e-5 }) },
  { id: 'NH₄Cl', acid: 'HCl', acidStrong: true, base: 'NH₃', baseStrong: false, pH: solvePH({ cA: 0.1, Ka: 1e-14 / 1.8e-5, na: 0 }) },
  { id: 'NaF', acid: 'HF', acidStrong: false, base: 'NaOH', baseStrong: true, pH: solvePH({ cB: 0.1, Kb: 1e-14 / 6.8e-4 }) },
  { id: 'KNO₃', acid: 'HNO₃', acidStrong: true, base: 'KOH', baseStrong: true, pH: 7 },
]

/** One liter of water, or of acetate buffer with `c` M of each partner; `added` mol of strong base (+) or strong acid (−). */
export const waterPH = (added: number) => solvePH({ na: added })
export const beaker = (c: number, added: number) => bufferPH(4.76, c, c, added)

/** Blood: bicarbonate in mM, CO₂ pressure in mm Hg. */
export const blood = (hco3: number, pco2: number) => hh(6.1, hco3, 0.03 * pco2)

/** The passage: 1 L of each solution, before and after 0.010 mol of HCl. */
export const BEAKERS = [
  { id: 'Water', what: 'pure water', before: waterPH(0), after: waterPH(-0.01) },
  { id: 'A', what: '0.10 M acetic acid + 0.10 M acetate', before: beaker(0.1, 0), after: beaker(0.1, -0.01) },
  { id: 'B', what: '0.010 M acetic acid + 0.010 M acetate', before: beaker(0.01, 0), after: beaker(0.01, -0.01) },
  { id: 'C', what: '0.20 M acetic acid only', before: bufferPH(4.76, 0.2, 0, 0), after: bufferPH(4.76, 0.2, 0, -0.01) },
]
