/** Separation helpers for the 5C.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Wash = 'water' | 'NaHCO₃' | 'NaOH' | 'HCl'
export const MOLS = [
  { id: 'benzoic acid', kind: 'carboxylic acid', why: 'pKa about 4' },
  { id: 'phenol', kind: 'phenol', why: 'pKa about 10' },
  { id: 'aniline', kind: 'amine', why: 'a base' },
  { id: 'naphthalene', kind: 'neutral', why: 'no acid, no base' },
] as const
export type Kind = (typeof MOLS)[number]['kind']
/** Does the wash turn it into an ion, which then moves to the water layer? */
export const ionized = (kind: Kind, wash: Wash) => (kind === 'carboxylic acid' ? wash === 'NaHCO₃' || wash === 'NaOH' : kind === 'phenol' ? wash === 'NaOH' : kind === 'amine' ? wash === 'HCl' : false)
export const SOLVENTS = [{ id: 'ethyl acetate', density: 0.9 }, { id: 'dichloromethane', density: 1.33 }] as const
export const organicOnTop = (density: number) => density < 1
/** Share left in the water after splitting the organic solvent into n equal portions. K = concentration in organic / in water. */
export const left = (K: number, water: number, organic: number, n: number) => (water / (water + (K * organic) / n)) ** n
export function distillation(a: number, b: number): 'vacuum' | 'fractional' | 'simple' {
  if (Math.max(a, b) > 150) return 'vacuum'
  return Math.abs(a - b) < 25 ? 'fractional' : 'simple'
}
/** How far a spot climbs on silica (0 to 1). Both polarities run from 0 (nonpolar) to 1. A simple model. */
export const rf = (spot: number, solvent: number) => Math.min(0.99, 1 / (1 + Math.exp(9 * (spot - solvent))))
export const PROTEINS = [
  { id: 'A', kDa: 20, pI: 9.5, tag: false, tint: 1 }, { id: 'B', kDa: 60, pI: 5, tag: true, tint: 3 }, { id: 'C', kDa: 150, pI: 6, tag: false, tint: 5 }, { id: 'D', kDa: 300, pI: 8.5, tag: false, tint: 4 },
] as const
export type Mode = 'size' | 'cation' | 'anion' | 'affinity'
/** Does the protein stick to this column at this pH? Size exclusion holds nothing, it only delays. */
export const sticks = (p: { pI: number; tag: boolean }, mode: Mode, pH: number) => (mode === 'cation' ? p.pI > pH : mode === 'anion' ? p.pI < pH : mode === 'affinity' ? p.tag : false)
/** Order in which proteins leave a size exclusion column. */
export const sizeOrder = () => [...PROTEINS].sort((a, b) => b.kDa - a.kDa).map((p) => p.id)
/** Bands (kDa) of the puzzle protein: two 100s joined by a disulfide, plus a loosely held 50. */
export const bands = (sds: boolean, reducing: boolean) => (!sds ? [250] : reducing ? [100, 50] : [200, 50])
/** Height of a band on the gel: distance falls with the log of the mass. 0 = top, 1 = bottom. */
export const run = (kDa: number) => (Math.log10(400) - Math.log10(kDa)) / (Math.log10(400) - Math.log10(15))
/** Isoelectric focusing: charge sign at a pH, and position after some time. Starts at pH 7. */
export const sign = (pI: number, pH: number) => (Math.abs(pI - pH) < 0.05 ? 0 : pI > pH ? 1 : -1)
export const focused = (pI: number, t: number) => pI + (7 - pI) * Math.exp(-t / 2)
export const PURIFY = [
  { step: 'Crude extract', mg: 20000, units: 4000000 }, { step: 'Ammonium sulfate', mg: 5000, units: 3000000 }, { step: 'Ion exchange', mg: 1500, units: 1000000 }, { step: 'Size exclusion', mg: 500, units: 750000 }, { step: 'Affinity', mg: 45, units: 675000 },
] as const
export const specific = (s: { mg: number; units: number }) => s.units / s.mg
export const fold = (i: number) => specific(PURIFY[i]) / specific(PURIFY[0])
export const yieldOf = (i: number) => (100 * PURIFY[i].units) / PURIFY[0].units
/** Passage tables, practice data. */
export const FLASK = [{ mol: 'W', nahco3: 'water layer', naoh: 'water layer', hcl: 'organic layer' }, { mol: 'X', nahco3: 'organic layer', naoh: 'water layer', hcl: 'organic layer' }, { mol: 'Y', nahco3: 'organic layer', naoh: 'organic layer', hcl: 'water layer' }, { mol: 'Z', nahco3: 'organic layer', naoh: 'organic layer', hcl: 'organic layer' }] as const
export const ENZYME = [{ step: 'Crude extract', mg: 500, units: 10000 }, { step: 'Cation exchanger, pH 7', mg: 80, units: 8000 }, { step: 'Affinity column', mg: 4, units: 6000 }] as const
