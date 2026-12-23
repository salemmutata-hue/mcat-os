/** Periodic trend data used by the 4E.4 lessons: rounded reference values. Tested in src/__tests__/learn.test.tsx. */

export interface Element {
  z: number
  symbol: string
  /** Column 1 to 8 of the representative elements, and row. */
  col: number
  row: number
  /** Covalent radius (pm). */
  radius: number
  /** First ionization energy (kJ/mol). */
  ie: number
  /** Electron affinity as energy released (kJ/mol). Zero means the extra electron isn't held. */
  ea: number
  /** Pauling electronegativity, or null where none is usually given. */
  en: number | null
}

const e = (z: number, symbol: string, col: number, row: number, radius: number, ie: number, ea: number, en: number | null): Element => ({ z, symbol, col, row, radius, ie, ea, en })
export const ELEMENTS: Element[] = [
  e(1, 'H', 1, 1, 31, 1312, 73, 2.2), e(2, 'He', 8, 1, 28, 2372, 0, null),
  e(3, 'Li', 1, 2, 128, 520, 60, 0.98), e(4, 'Be', 2, 2, 96, 900, 0, 1.57), e(5, 'B', 3, 2, 84, 801, 27, 2.04), e(6, 'C', 4, 2, 76, 1086, 122, 2.55), e(7, 'N', 5, 2, 71, 1402, 0, 3.04), e(8, 'O', 6, 2, 66, 1314, 141, 3.44), e(9, 'F', 7, 2, 57, 1681, 328, 3.98), e(10, 'Ne', 8, 2, 58, 2081, 0, null),
  e(11, 'Na', 1, 3, 166, 496, 53, 0.93), e(12, 'Mg', 2, 3, 141, 738, 0, 1.31), e(13, 'Al', 3, 3, 121, 578, 42, 1.61), e(14, 'Si', 4, 3, 111, 787, 134, 1.9), e(15, 'P', 5, 3, 107, 1012, 72, 2.19), e(16, 'S', 6, 3, 105, 1000, 200, 2.58), e(17, 'Cl', 7, 3, 102, 1251, 349, 3.16), e(18, 'Ar', 8, 3, 106, 1521, 0, null),
  e(19, 'K', 1, 4, 203, 419, 48, 0.82), e(20, 'Ca', 2, 4, 176, 590, 2, 1), e(31, 'Ga', 3, 4, 122, 579, 29, 1.81), e(32, 'Ge', 4, 4, 120, 762, 119, 2.01), e(33, 'As', 5, 4, 119, 947, 78, 2.18), e(34, 'Se', 6, 4, 120, 941, 195, 2.55), e(35, 'Br', 7, 4, 120, 1140, 325, 2.96), e(36, 'Kr', 8, 4, 116, 1351, 0, 3),
  e(37, 'Rb', 1, 5, 220, 403, 47, 0.82), e(38, 'Sr', 2, 5, 195, 549, 5, 0.95), e(49, 'In', 3, 5, 142, 558, 37, 1.78), e(50, 'Sn', 4, 5, 139, 709, 107, 1.96), e(51, 'Sb', 5, 5, 139, 834, 101, 2.05), e(52, 'Te', 6, 5, 138, 869, 190, 2.1), e(53, 'I', 7, 5, 139, 1008, 295, 2.66), e(54, 'Xe', 8, 5, 140, 1170, 0, 2.6),
]
export const find = (symbol: string) => ELEMENTS.find((x) => x.symbol === symbol)!

/** Successive ionization energies (kJ/mol). */
export const LADDERS: Record<string, number[]> = {
  Na: [496, 4562, 6910, 9543, 13354],
  Mg: [738, 1451, 7733, 10543, 13630],
  Al: [578, 1817, 2745, 11577, 14842],
  Si: [787, 1577, 3232, 4356, 16091],
}
/** How many electrons come off before the big jump: the number of valence electrons. */
export const beforeJump = (l: number[]) => l.slice(1).reduce((best, v, i) => (v / l[i] > l[best] / l[best - 1] ? i + 1 : best), 1)

/** Six ions with ten electrons each, and their radii (pm). */
export const TEN = [
  { z: 7, name: 'N³⁻', pm: 146 }, { z: 8, name: 'O²⁻', pm: 140 }, { z: 9, name: 'F⁻', pm: 133 }, { z: 11, name: 'Na⁺', pm: 102 }, { z: 12, name: 'Mg²⁺', pm: 72 }, { z: 13, name: 'Al³⁺', pm: 54 },
]

export type Bond = 'nonpolar covalent' | 'polar covalent' | 'ionic'
/** The usual textbook cutoffs, 0.5 and 1.7. Two nonmetals share electrons however large the gap (HF), so only a metal can make the bond ionic. */
export function bondOf(a: number, b: number, hasMetal: boolean): Bond {
  const d = Math.abs(a - b)
  return d < 0.5 ? 'nonpolar covalent' : d <= 1.7 || !hasMetal ? 'polar covalent' : 'ionic'
}
