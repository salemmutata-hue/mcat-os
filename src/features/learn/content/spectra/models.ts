/** Molecules and light for the 4D.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const MASS = { H: 1.008, C: 12, O: 16, Cl: 35 } as const
export type Atom = keyof typeof MASS
/** Stiffness by partner and bond order, rounded so typical bonds land near their usual peaks. */
const STIFF: Record<Atom, number[]> = { H: [4.8], C: [4.5, 9.6, 16], O: [5, 12], Cl: [3.4] }
/** Wavenumber in cm⁻¹ of carbon bonded to another atom, seen as two balls on a spring. order 1 to 3. */
export function vibration(order: number, atom: Atom) {
  const mu = (12 * MASS[atom]) / (12 + MASS[atom])
  return 1303 * Math.sqrt(STIFF[atom][order - 1] / mu)
}
export interface Peak { at: number; deep: number; wide: number; what: string }
/** Typical positions, simplified. */
export const IR: { id: string; formula: string; peaks: Peak[]; hint: string }[] = [
  { id: 'ethanol', formula: 'CH₃CH₂OH', peaks: [{ at: 3350, deep: 0.8, wide: 130, what: 'O–H' }, { at: 2960, deep: 0.6, wide: 45, what: 'C–H' }, { at: 1050, deep: 0.8, wide: 30, what: 'C–O' }], hint: 'Broad tongue at 3350, nothing at 1700: an alcohol.' },
  { id: 'acetone', formula: 'CH₃COCH₃', peaks: [{ at: 2970, deep: 0.25, wide: 40, what: 'C–H' }, { at: 1715, deep: 0.92, wide: 22, what: 'C=O' }, { at: 1220, deep: 0.6, wide: 22, what: '' }], hint: 'One sharp sword at 1715, no O–H: a ketone.' },
  { id: 'propanal', formula: 'CH₃CH₂CHO', peaks: [{ at: 2970, deep: 0.45, wide: 40, what: '' }, { at: 2820, deep: 0.4, wide: 20, what: '' }, { at: 2720, deep: 0.45, wide: 20, what: 'C–H of CHO' }, { at: 1730, deep: 0.92, wide: 22, what: 'C=O' }], hint: 'C=O plus two small fangs at 2820 and 2720: an aldehyde.' },
  { id: 'acetic acid', formula: 'CH₃COOH', peaks: [{ at: 3000, deep: 0.75, wide: 330, what: 'O–H of the acid' }, { at: 1710, deep: 0.92, wide: 30, what: 'C=O' }, { at: 1290, deep: 0.65, wide: 35, what: 'C–O' }], hint: 'A very broad hump from 2500 to 3300 plus C=O: a carboxylic acid.' },
  { id: 'propylamine', formula: 'CH₃CH₂CH₂NH₂', peaks: [{ at: 3370, deep: 0.35, wide: 28, what: '' }, { at: 3290, deep: 0.35, wide: 28, what: 'N–H (two teeth)' }, { at: 2960, deep: 0.7, wide: 45, what: 'C–H' }, { at: 1610, deep: 0.4, wide: 35, what: '' }], hint: 'Two small teeth at 3300 to 3400: an NH₂ group.' },
  { id: 'acetonitrile', formula: 'CH₃CN', peaks: [{ at: 2980, deep: 0.35, wide: 35, what: 'C–H' }, { at: 2250, deep: 0.6, wide: 18, what: 'C≡N' }, { at: 1420, deep: 0.5, wide: 35, what: '' }], hint: 'A peak in the quiet zone at 2250: a triple bond.' },
]
export const transmit = (peaks: Peak[], x: number) => peaks.reduce((t, p) => t * (1 - p.deep * Math.exp(-(((x - p.at) / p.wide) ** 2) / 2)), 0.95)
/** Longest absorbed wavelength (nm) for 1 to 11 double bonds in a row. Rounded; 11 is beta-carotene. */
export const CHAIN = [170, 217, 258, 290, 330, 360, 385, 410, 430, 440, 450]
export const WHEEL = [{ name: 'violet', from: 400, seen: 'yellow', tint: 2, seenTint: 6 }, { name: 'blue', from: 435, seen: 'orange', tint: 1, seenTint: 4 }, { name: 'green', from: 495, seen: 'red', tint: 5, seenTint: 7 }, { name: 'yellow', from: 570, seen: 'violet', tint: 6, seenTint: 2 }, { name: 'orange', from: 590, seen: 'blue', tint: 4, seenTint: 1 }, { name: 'red', from: 620, seen: 'green', tint: 7, seenTint: 5 }] as const
export const seenFor = (nm: number) => [...WHEEL].reverse().find((w) => nm >= w.from) ?? null
export interface Signal { ppm: number; h: number; next: number; what: string }
export const NMR: { id: string; formula: string; signals: Signal[] }[] = [
  { id: 'ethanol', formula: 'CH₃–CH₂–OH', signals: [{ ppm: 1.2, h: 3, next: 2, what: 'CH₃' }, { ppm: 3.7, h: 2, next: 3, what: 'CH₂' }, { ppm: 2.6, h: 1, next: 0, what: 'OH' }] },
  { id: 'acetone', formula: 'CH₃–CO–CH₃', signals: [{ ppm: 2.1, h: 6, next: 0, what: 'both CH₃' }] },
  { id: 'propanal', formula: 'CH₃–CH₂–CHO', signals: [{ ppm: 1.1, h: 3, next: 2, what: 'CH₃' }, { ppm: 2.5, h: 2, next: 3, what: 'CH₂' }, { ppm: 9.8, h: 1, next: 0, what: 'CHO (the CH₂ next door splits it so little that it looks like one line)' }] },
  { id: 'ethyl acetate', formula: 'CH₃–CO–O–CH₂–CH₃', signals: [{ ppm: 1.3, h: 3, next: 2, what: 'CH₃ of ethyl' }, { ppm: 2.0, h: 3, next: 0, what: 'CH₃ next to C=O' }, { ppm: 4.1, h: 2, next: 3, what: 'OCH₂' }] },
  { id: 'benzene', formula: 'C₆H₆', signals: [{ ppm: 7.3, h: 6, next: 0, what: 'all six H' }] },
  { id: '2-chloropropane', formula: 'CH₃–CHCl–CH₃', signals: [{ ppm: 1.5, h: 6, next: 1, what: 'both CH₃' }, { ppm: 4.2, h: 1, next: 6, what: 'CHCl' }] },
]
/** Heights of the n + 1 lines: Pascal's triangle. */
export function pascal(n: number) {
  let row = [1]
  for (let i = 0; i < n; i++) row = [1, ...row.slice(1).map((v, k) => v + row[k]), 1]
  return row
}
export const NAMES = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet']
export const ppm = (hz: number, mhz: number) => hz / mhz
/** The passage: isomers P and Q, C₃H₆O. Practice data. */
export const UNKNOWNS = [{ id: 'P', ir: '1715', nmr: '2.1 (6H, singlet)' }, { id: 'Q', ir: '1730, 2720, 2820', nmr: '1.1 (3H, triplet); 2.5 (2H); 9.8 (1H)' }, { id: 'R, made from Q', ir: '3350 (broad), 1050', nmr: 'not measured' }]
