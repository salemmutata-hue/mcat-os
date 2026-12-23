/** Bonding and stereochemistry used by the 5B.1 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */
import { rank, type Group } from '@/features/lab/orgo/models'

export interface Atom {
  el: string
  x: number
  y: number
  /** Directions of the lone pairs, in degrees (0 is right, 90 is up). */
  lp?: number[]
}
export interface Mol {
  id: string
  name: string
  atoms: Atom[]
  /** From atom, to atom, bond order. */
  bonds: [number, number, number][]
  charge: number
  note: string
}

export const VALENCE: Record<string, number> = { H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, Cl: 7, Br: 7, S: 6, P: 5, Si: 4 }

/** Valence electrons minus dots minus sticks. */
export function formalCharge(m: Pick<Mol, 'atoms' | 'bonds'>, i: number): number {
  const a = m.atoms[i]
  const sticks = m.bonds.reduce((s, [p, q, n]) => s + (p === i || q === i ? n : 0), 0)
  return VALENCE[a.el] - 2 * (a.lp?.length ?? 0) - sticks
}
/** Electrons around an atom: two per lone pair and two per bond. */
export function around(m: Pick<Mol, 'atoms' | 'bonds'>, i: number): number {
  return 2 * (m.atoms[i].lp?.length ?? 0) + 2 * m.bonds.reduce((s, [p, q, n]) => s + (p === i || q === i ? n : 0), 0)
}

const LEFT = [120, 180, 240]
const RIGHT = [60, 0, 300]
const UP = [30, 90, 150]
const at = (el: string, x: number, y: number, lp?: number[]): Atom => ({ el, x, y, lp })

export const LEWIS: Mol[] = [
  { id: 'water', name: 'H₂O', charge: 0, atoms: [at('O', 260, 84, [50, 130]), at('H', 180, 146), at('H', 340, 146)], bonds: [[0, 1, 1], [0, 2, 1]], note: 'Two bonds and two lone pairs. Oxygen has its octet and no charge.' },
  { id: 'ammonium', name: 'NH₄⁺', charge: 1, atoms: [at('N', 260, 110), at('H', 180, 110), at('H', 340, 110), at('H', 260, 40), at('H', 260, 180)], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]], note: 'Nitrogen owns four sticks but brings five electrons: 5 − 0 − 4 = +1.' },
  { id: 'carbonate', name: 'CO₃²⁻', charge: -2, atoms: [at('C', 260, 110), at('O', 260, 36, [35, 145]), at('O', 180, 156, [130, 210, 290]), at('O', 340, 156, [50, 330, 250])], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]], note: 'Each single-bonded oxygen has 6 − 6 − 1 = −1. Together that is the 2− of the ion.' },
  { id: 'monoxide', name: 'CO', charge: 0, atoms: [at('C', 205, 110, [180]), at('O', 315, 110, [0])], bonds: [[0, 1, 3]], note: 'A surprise: carbon is −1 and oxygen +1. Both have an octet, and the charges cancel.' },
  { id: 'cyanide', name: 'HCN', charge: 0, atoms: [at('H', 150, 110), at('C', 245, 110), at('N', 350, 110, [0])], bonds: [[0, 1, 1], [1, 2, 3]], note: 'A triple bond gives carbon and nitrogen their octets.' },
  { id: 'boron', name: 'BF₃', charge: 0, atoms: [at('B', 260, 110), at('F', 260, 36, UP), at('F', 180, 156, [130, 210, 290]), at('F', 340, 156, [50, 330, 250])], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], note: 'Boron has only six electrons around it. It is short of a pair, so it is a strong Lewis acid.' },
]

export interface Resonance { id: string; name: string; forms: (Mol & { rating: string })[]; blend: string }
const cyanate = (id: string, l: number[], r: number[], a: number, b: number, rating: string, note: string) => ({ id, name: id, charge: -1, atoms: [at('N', 150, 110, l), at('C', 260, 110), at('O', 370, 110, r)], bonds: [[0, 1, a], [1, 2, b]] as Mol['bonds'], rating, note })
const amideAtoms = (o: number[], n?: number[]) => [at('O', 230, 40, o), at('C', 230, 114), at('H', 160, 158), at('N', 310, 158, n), at('H', 384, 124), at('H', 310, 206)]
const trio = (k: number): Mol => ({ id: `c${k}`, name: '', charge: -2, atoms: [at('C', 260, 110), at('O', 260, 36, k === 0 ? [35, 145] : UP), at('O', 180, 156, k === 1 ? [150, 270] : [130, 210, 290]), at('O', 340, 156, k === 2 ? [30, 270] : [50, 330, 250])], bonds: [[0, 1, k === 0 ? 2 : 1], [0, 2, k === 1 ? 2 : 1], [0, 3, k === 2 ? 2 : 1]], note: 'All three forms are equally good, so each one counts for a third.' })
export const RESONANCE: Resonance[] = [
  { id: 'carbonate', name: 'Carbonate', forms: [0, 1, 2].map((k) => ({ ...trio(k), rating: 'one third' })), blend: 'Every C–O bond is the same: 4 sticks shared over 3 places, so a bond order of 1⅓. Each oxygen carries two thirds of a minus.' },
  { id: 'amide', name: 'Amide', forms: [
    { id: 'a1', name: '', charge: 0, atoms: amideAtoms([35, 145], [235]), bonds: [[0, 1, 2], [1, 2, 1], [1, 3, 1], [3, 4, 1], [3, 5, 1]], rating: 'major', note: 'No charges at all, so this one counts most.' },
    { id: 'a2', name: '', charge: 0, atoms: amideAtoms(UP), bonds: [[0, 1, 1], [1, 2, 1], [1, 3, 2], [3, 4, 1], [3, 5, 1]], rating: 'minor, but important', note: 'The lone pair of nitrogen forms a C=N bond. Charges are separated, but every atom still has its octet.' },
  ], blend: 'The C–N bond is partly double. So the amide is flat and can’t turn freely, and its nitrogen is a poor base. Every peptide bond is like this.' },
  { id: 'cyanate', name: 'Cyanate', forms: [
    cyanate('n1', [180], RIGHT, 3, 1, 'best', 'The minus sits on oxygen, the most electronegative atom.'),
    cyanate('n2', [140, 220], [40, 320], 2, 2, 'good', 'The minus sits on nitrogen, which holds it less well.'),
    cyanate('n3', LEFT, [0], 1, 3, 'poor', 'A 2− next to a plus on oxygen. This form hardly counts.'),
  ], blend: 'Forms don’t count equally. The best one gives the molecule most of its character.' },
]

/** Molecules for the polarity explorer. Dipole moments in debye. */
export interface PolarMol extends Mol { debye: number; pulls: [number, number][]; net: [number, number] | null }
const p = (m: Omit<PolarMol, 'charge'>): PolarMol => ({ ...m, charge: 0 })
export const POLAR: PolarMol[] = [
  p({ id: 'co2', name: 'CO₂', debye: 0, atoms: [at('O', 140, 110, [120, 240]), at('C', 260, 110), at('O', 380, 110, [60, 300])], bonds: [[0, 1, 2], [1, 2, 2]], pulls: [[1, 0], [1, 2]], net: null, note: 'Two equal pulls in opposite directions cancel.' }),
  p({ id: 'h2o', name: 'H₂O', debye: 1.85, atoms: LEWIS[0].atoms, bonds: LEWIS[0].bonds, pulls: [[1, 0], [2, 0]], net: [0, -1], note: 'Water is bent, so the two pulls add up. The lone pairs help.' }),
  p({ id: 'nh3', name: 'NH₃', debye: 1.47, atoms: [at('N', 260, 80, [90]), at('H', 170, 130), at('H', 260, 164), at('H', 350, 130)], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]], pulls: [[1, 0], [2, 0], [3, 0]], net: [0, -1], note: 'A pyramid: all three pulls point up toward nitrogen.' }),
  p({ id: 'bf3', name: 'BF₃', debye: 0, atoms: LEWIS[5].atoms, bonds: LEWIS[5].bonds, pulls: [[0, 1], [0, 2], [0, 3]], net: null, note: 'Very polar bonds, but flat and symmetric. They cancel.' }),
  p({ id: 'ch2o', name: 'CH₂O', debye: 2.33, atoms: [at('O', 260, 40, [35, 145]), at('C', 260, 116), at('H', 185, 164), at('H', 335, 164)], bonds: [[0, 1, 2], [1, 2, 1], [1, 3, 1]], pulls: [[1, 0]], net: [0, -1], note: 'Flat like BF₃, but the outer atoms differ. Oxygen wins.' }),
  p({ id: 'cis', name: 'cis-C₂H₂Cl₂', debye: 1.9, atoms: [at('C', 210, 120), at('C', 310, 120), at('Cl', 150, 60), at('H', 150, 180), at('Cl', 370, 60), at('H', 370, 180)], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], pulls: [[0, 2], [1, 4]], net: [0, -1], note: 'Both chlorines are on the same side, so the pulls add up.' }),
  p({ id: 'trans', name: 'trans-C₂H₂Cl₂', debye: 0, atoms: [at('C', 210, 120), at('C', 310, 120), at('Cl', 150, 60), at('H', 150, 180), at('H', 370, 60), at('Cl', 370, 180)], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], pulls: [[0, 2], [1, 5]], net: null, note: 'Same atoms, opposite sides. The pulls cancel exactly.' }),
]

/** Average bond lengths (pm) and energies (kJ/mol), general reference values. */
export const BONDS: Record<string, { pm: number; kj: number }[]> = {
  'C–C': [{ pm: 154, kj: 347 }, { pm: 134, kj: 614 }, { pm: 120, kj: 839 }],
  'C–N': [{ pm: 147, kj: 305 }, { pm: 129, kj: 615 }, { pm: 116, kj: 891 }],
  'N–N': [{ pm: 145, kj: 160 }, { pm: 125, kj: 418 }, { pm: 110, kj: 945 }],
}

/** Sigma and pi bonds from a list of bond orders. */
export const sigmaPi = (orders: number[]) => ({ sigma: orders.length, pi: orders.reduce((s, n) => s + n - 1, 0) })

/** Butane: energy above the anti pose (kJ/mol) for the angle between the end methyls. A smooth curve through 3.8, 16 and 19. */
export function butane(deg: number): number {
  const r = (deg * Math.PI) / 180
  return (4.53 / 2) * (1 + Math.cos(r)) + (0.54 / 2) * (1 - Math.cos(2 * r)) + (14.47 / 2) * (1 + Math.cos(3 * r))
}
export function poseOf(deg: number): string {
  const d = Math.min(deg, 360 - deg)
  const near = (x: number) => Math.abs(d - x) <= 12
  return near(180) ? 'anti: the lowest energy' : near(120) ? 'eclipsed: CH₃ behind H' : near(60) ? 'gauche: neighbors, a little crowded' : near(0) ? 'eclipsed: CH₃ behind CH₃, the highest' : 'on the way'
}

/** E or Z for C=C, or null when one end carries two equal groups. */
export function ezOf(lt: Group, lb: Group, rt: Group, rb: Group): 'E' | 'Z' | null {
  if (lt === lb || rt === rb) return null
  return rank(lt) < rank(lb) === rank(rt) < rank(rb) ? 'Z' : 'E'
}

export const GLUCOSE_ROTATION = 52.7
/** Observed rotation in degrees for a mixture: share is the fraction of the + form. */
export const observed = (specific: number, gPerMl: number, dm: number, share = 1) => specific * gPerMl * dm * (2 * share - 1)
