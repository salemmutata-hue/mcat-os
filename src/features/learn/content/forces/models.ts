/** Forces between molecules, used by the 5B.2 lessons. Boiling points are rounded reference values at 1 atm, in °C. */

export interface Substance {
  id: string
  name: string
  formula: string
  emoji: string
  /** H bonded to N, O or F. */
  donor: boolean
  /** Lone pair on N, O or F. */
  acceptor: boolean
  polar: boolean
  ion?: boolean
}
export const SUBSTANCES: Substance[] = [
  { id: 'water', name: 'water', formula: 'H₂O', emoji: '💧', donor: true, acceptor: true, polar: true },
  { id: 'ethanol', name: 'ethanol', formula: 'CH₃CH₂OH', emoji: '🍷', donor: true, acceptor: true, polar: true },
  { id: 'acetone', name: 'acetone', formula: '(CH₃)₂CO', emoji: '💅', donor: false, acceptor: true, polar: true },
  { id: 'hcl', name: 'hydrogen chloride', formula: 'HCl', emoji: '🧪', donor: false, acceptor: false, polar: true },
  { id: 'hexane', name: 'hexane', formula: 'C₆H₁₄', emoji: '⛽', donor: false, acceptor: false, polar: false },
  { id: 'iodine', name: 'iodine', formula: 'I₂', emoji: '🟣', donor: false, acceptor: false, polar: false },
  { id: 'sodium', name: 'sodium ion', formula: 'Na⁺', emoji: '🧂', donor: false, acceptor: false, polar: false, ion: true },
]
export const pick = (id: string) => SUBSTANCES.find((s) => s.id === id)!

export type Force = 'ion–ion' | 'ion–dipole' | 'hydrogen bond' | 'dipole–dipole' | 'dipole–induced dipole' | 'ion–induced dipole' | 'London'
/** The strongest attraction (or, for equal ions, repulsion) that one contact between a and b offers. */
export function strongest(a: Substance, b: Substance): Force {
  if (a.ion && b.ion) return 'ion–ion'
  if (a.ion || b.ion) return (a.ion ? b : a).polar ? 'ion–dipole' : 'ion–induced dipole'
  if ((a.donor && b.acceptor) || (b.donor && a.acceptor)) return 'hydrogen bond'
  if (a.polar && b.polar) return 'dipole–dipole'
  return a.polar || b.polar ? 'dipole–induced dipole' : 'London'
}

export const HALOGENS = [
  { id: 'F2', name: 'F₂', electrons: 18, boil: -188, melt: -220 }, { id: 'Cl2', name: 'Cl₂', electrons: 34, boil: -34, melt: -102 }, { id: 'Br2', name: 'Br₂', electrons: 70, boil: 59, melt: -7 }, { id: 'I2', name: 'I₂', electrons: 106, boil: 184, melt: 114 },
]
export const stateAt = (h: { boil: number; melt: number }, t = 25) => (t > h.boil ? 'gas' : t > h.melt ? 'liquid' : 'solid')

/** Three isomers of C5H12. */
export const PENTANES = [
  { id: 'n', name: 'pentane', boil: 36, shape: 'a long stick' }, { id: 'iso', name: '2-methylbutane', boil: 28, shape: 'a stick with one branch' }, { id: 'neo', name: '2,2-dimethylpropane', boil: 10, shape: 'a ball' },
]

/** Hydrides by period (2 to 5) for three groups. */
export const HYDRIDES: { group: number; tint: number; names: string[]; boil: number[] }[] = [
  { group: 14, tint: 5, names: ['CH₄', 'SiH₄', 'GeH₄', 'SnH₄'], boil: [-162, -112, -88, -52] },
  { group: 15, tint: 2, names: ['NH₃', 'PH₃', 'AsH₃', 'SbH₃'], boil: [-33, -88, -62, -17] },
  { group: 16, tint: 1, names: ['H₂O', 'H₂S', 'H₂Se', 'H₂Te'], boil: [100, -60, -41, -2] },
]
/** Where water would boil if it only followed the line through H2S and H2Se. */
export const waterWithout = () => { const [, s, se] = HYDRIDES[2].boil; return s - (se - s) }

/** Straight chains with 1 to 6 carbons. Solubility in g per 100 mL of water; null means it mixes in any amount. */
export const CHAINS = {
  names: ['methan', 'ethan', 'propan', 'butan', 'pentan', 'hexan'],
  alkane: [-162, -89, -42, -1, 36, 69],
  alcohol: [65, 78, 97, 118, 138, 157],
  soluble: [null, null, null, 7.3, 2.2, 0.6] as (number | null)[],
}
/** Nearly equal mass (59 to 60 g/mol), different hydrogen bonding. */
export const SAME_MASS = [
  { name: '1-propanol', group: 'O–H', nh: 1, boil: 97 }, { name: 'propylamine', group: 'two N–H', nh: 2, boil: 49 }, { name: 'N-methylethylamine', group: 'one N–H', nh: 1, boil: 37 }, { name: 'trimethylamine', group: 'no N–H', nh: 0, boil: 3 },
]
