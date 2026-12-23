/** Proteins on a two-dimensional gel, used by the 1A.2 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** Made-up proteins for practice. pI and mass in kDa. */
export const SPOTS = [
  { id: 'A', pI: 4.5, kDa: 60, tint: 7 },
  { id: 'B', pI: 4.5, kDa: 20, tint: 4 },
  { id: 'C', pI: 6.5, kDa: 60, tint: 2 },
  { id: 'D', pI: 8.5, kDa: 35, tint: 5 },
  { id: 'E', pI: 9.5, kDa: 20, tint: 1 },
]
/** Sign of the net charge: positive below the pI, negative above it. */
export const chargeSign = (pI: number, pH: number) => Math.sign(Math.round((pI - pH) * 100))
export const pole = (pI: number, pH: number) => (['anode (+)', 'no movement', 'cathode (−)'] as const)[chargeSign(pI, pH) + 1]
/** Rough mass in kDa of a chain, with 110 Da per amino acid. */
export const roughMass = (residues: number) => (residues * 110) / 1000
