/** Nuclear physics used by the 4E.1 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

export const ELEMENTS: Record<number, [symbol: string, name: string]> = {
  1: ['H', 'hydrogen'], 2: ['He', 'helium'], 3: ['Li', 'lithium'], 4: ['Be', 'beryllium'], 5: ['B', 'boron'], 6: ['C', 'carbon'], 7: ['N', 'nitrogen'], 8: ['O', 'oxygen'], 9: ['F', 'fluorine'], 10: ['Ne', 'neon'],
  43: ['Tc', 'technetium'], 53: ['I', 'iodine'], 54: ['Xe', 'xenon'], 86: ['Rn', 'radon'], 88: ['Ra', 'radium'], 90: ['Th', 'thorium'], 91: ['Pa', 'protactinium'], 92: ['U', 'uranium'],
}
export const symbolOf = (z: number) => ELEMENTS[z]?.[0] ?? '?'
export const nameOf = (z: number) => ELEMENTS[z]?.[1] ?? 'unknown'

export interface Nuclide {
  z: number
  a: number
}

export type Decay = 'alpha' | 'beta-minus' | 'beta-plus' | 'electron-capture' | 'gamma'

/** What each decay does to the atomic number and the mass number. */
export const DECAY_CHANGE: Record<Decay, { dz: number; da: number }> = {
  alpha: { dz: -2, da: -4 },
  'beta-minus': { dz: 1, da: 0 },
  'beta-plus': { dz: -1, da: 0 },
  'electron-capture': { dz: -1, da: 0 },
  gamma: { dz: 0, da: 0 },
}
export const decay = (n: Nuclide, d: Decay): Nuclide => ({ z: n.z + DECAY_CHANGE[d].dz, a: n.a + DECAY_CHANGE[d].da })

/** Fraction left after time t. */
export const remaining = (t: number, half: number) => 0.5 ** (t / half)
export const decayConstant = (half: number) => Math.LN2 / half
/** Physical decay and biological clearance act together, so their rates add. */
export const effectiveHalfLife = (physical: number, biological: number) => 1 / (1 / physical + 1 / biological)

/** Masses in atomic mass units (bare particles and the bare helium-4 nucleus). */
export const PROTON = 1.007276
export const NEUTRON = 1.008665
export const HE4_NUCLEUS = 4.001506
/** Energy of one atomic mass unit, in MeV. */
export const MEV_PER_U = 931.494
export const helium4 = () => {
  const parts = 2 * PROTON + 2 * NEUTRON
  const defect = parts - HE4_NUCLEUS
  return { parts, defect, energy: defect * MEV_PER_U, perNucleon: (defect * MEV_PER_U) / 4 }
}

/** Average binding energy per nucleon (MeV), rounded, for a few nuclides. */
export const BINDING: { label: string; a: number; mev: number }[] = [
  { label: 'H-2', a: 2, mev: 1.11 },
  { label: 'He-4', a: 4, mev: 7.07 },
  { label: 'C-12', a: 12, mev: 7.68 },
  { label: 'O-16', a: 16, mev: 7.98 },
  { label: 'Fe-56', a: 56, mev: 8.79 },
  { label: 'Kr-84', a: 84, mev: 8.72 },
  { label: 'I-127', a: 127, mev: 8.45 },
  { label: 'Pb-208', a: 208, mev: 7.87 },
  { label: 'U-238', a: 238, mev: 7.57 },
]

export const averageMass = (list: [mass: number, percent: number][]) => list.reduce((s, [m, p]) => s + m * p, 0) / list.reduce((s, [, p]) => s + p, 0)

/** Radius in a magnetic sector after acceleration through V, relative to m/z = 1: r ∝ √(m/z). */
export const relativeRadius = (mz: number) => Math.sqrt(mz)
