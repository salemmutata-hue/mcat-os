/** Periodic table facts used by the 4E.3 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

const SYMBOLS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn'.split(' ')
export const symbol = (z: number) => SYMBOLS[z - 1]

export interface Place {
  period: number
  group: number
}

/** Period and group for Z = 1 to 86. Cerium to lutetium sit in the separate f row, so they have none. */
export function placeOf(z: number): Place | null {
  if (z === 1) return { period: 1, group: 1 }
  if (z === 2) return { period: 1, group: 18 }
  for (const [period, start] of [[2, 3], [3, 11]] as const) if (z >= start && z < start + 8) return { period, group: z - start < 2 ? z - start + 1 : z - start + 11 }
  for (const [period, start] of [[4, 19], [5, 37]] as const) if (z >= start && z < start + 18) return { period, group: z - start + 1 }
  if (z >= 55 && z <= 57) return { period: 6, group: z - 54 }
  if (z >= 72 && z <= 86) return { period: 6, group: z - 68 }
  return null
}

export type Kind = 'alkali' | 'alkaline' | 'transition' | 'metal' | 'metalloid' | 'nonmetal' | 'halogen' | 'noble'
export const KIND_NAME: Record<Kind, string> = { alkali: 'alkali metal', alkaline: 'alkaline earth metal', transition: 'transition metal', metal: 'other metal', metalloid: 'metalloid', nonmetal: 'nonmetal', halogen: 'halogen', noble: 'noble gas' }

const METALLOIDS = [5, 14, 32, 33, 51, 52]
const NONMETALS = [1, 6, 7, 8, 15, 16, 34]
export function kindOf(z: number): Kind | null {
  const p = placeOf(z)
  if (!p) return null
  if (NONMETALS.includes(z)) return 'nonmetal'
  if (METALLOIDS.includes(z)) return 'metalloid'
  if (p.group === 1) return 'alkali'
  if (p.group === 2) return 'alkaline'
  if (p.group <= 12) return 'transition'
  if (p.group === 17) return 'halogen'
  if (p.group === 18) return 'noble'
  return 'metal'
}
/** Main-group (s and p block) elements. */
export const isRepresentative = (group: number) => group <= 2 || group >= 13
export const isMetal = (k: Kind) => k === 'alkali' || k === 'alkaline' || k === 'transition' || k === 'metal'
export const blockOf = (z: number): 's' | 'p' | 'd' | 'f' => {
  const p = placeOf(z)
  if (!p) return 'f'
  if (p.group <= 2 || z === 2) return 's'
  return p.group <= 12 ? 'd' : 'p'
}
/** Outer electrons of a representative element. */
export const valence = (z: number): number | null => {
  const p = placeOf(z)
  if (!p || !isRepresentative(p.group)) return null
  if (z === 2) return 2
  return p.group <= 2 ? p.group : p.group - 10
}
/** The simple ion a representative element tends to form, or null when it usually shares instead. */
export const usualCharge = (z: number): number | null => {
  const p = placeOf(z)
  if (!p || z === 1) return null
  if (p.group <= 2) return p.group
  if (z === 13) return 3
  if (p.group === 17) return -1
  if (z === 8 || z === 16 || z === 34) return -2
  if (z === 7) return -3
  return p.group === 18 ? 0 : null
}

/** Rounded ionization energies in kJ/mol. */
export const GIVERS = [
  { z: 3, ie: [520, 7298], show: 'fizzes steadily' }, { z: 11, ie: [496, 4562], show: 'melts into a ball and darts around' }, { z: 19, ie: [419, 3052], show: 'catches fire with a lilac flame' }, { z: 37, ie: [403, 2633], show: 'explodes' }, { z: 55, ie: [376, 2234], show: 'explodes violently' },
  { z: 4, ie: [900, 1757], show: 'does nothing, even when heated in water' }, { z: 12, ie: [738, 1451], show: 'reacts very slowly in cold water, fast in steam' }, { z: 20, ie: [590, 1145], show: 'bubbles steadily' }, { z: 38, ie: [549, 1064], show: 'bubbles quickly' }, { z: 56, ie: [503, 965], show: 'reacts strongly' },
]

/** Halogens with melting and boiling points in °C at 1 atm. */
export const HALOGENS = [
  { z: 9, name: 'fluorine', melt: -220, boil: -188, look: 'pale yellow', tint: 6 },
  { z: 17, name: 'chlorine', melt: -101, boil: -34, look: 'yellow-green', tint: 8 },
  { z: 35, name: 'bromine', melt: -7, boil: 59, look: 'red-brown', tint: 4 },
  { z: 53, name: 'iodine', melt: 114, boil: 184, look: 'violet vapor, dark solid', tint: 2 },
]
export const stateAt = (h: { melt: number; boil: number }, t: number) => (t < h.melt ? 'solid' : t < h.boil ? 'liquid' : 'gas')
/** A halogen takes electrons from the ions of any halogen below it. */
export const displaces = (free: number, ion: number) => free < ion

/** Noble gas boiling points in °C at 1 atm. */
export const NOBLES = [{ z: 2, boil: -269 }, { z: 10, boil: -246 }, { z: 18, boil: -186 }, { z: 36, boil: -153 }, { z: 54, boil: -108 }]
