/** Acid derivative data used by the 5D.10 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

export type Kind = 'chloride' | 'anhydride' | 'ester' | 'amide' | 'carboxylate'
/** From most to least reactive. pKa is that of the acid whose base leaves. Boiling points in °C for the acetic acid family, from standard tables. */
export const FAMILY: { id: Kind; name: string; formula: string; example: string; leaves: string; pKa: number | null; bp: number | null; mass: number | null; tint: number }[] = [
  { id: 'chloride', name: 'Acid chloride', formula: 'R–CO–Cl', example: 'acetyl chloride', leaves: 'Cl⁻', pKa: -7, bp: 51, mass: 78, tint: 7 },
  { id: 'anhydride', name: 'Anhydride', formula: 'R–CO–O–CO–R', example: 'acetic anhydride', leaves: 'RCOO⁻', pKa: 4.8, bp: 140, mass: 102, tint: 4 },
  { id: 'ester', name: 'Ester', formula: 'R–CO–O–R′', example: 'ethyl acetate', leaves: 'R′O⁻', pKa: 16, bp: 77, mass: 88, tint: 6 },
  { id: 'amide', name: 'Amide', formula: 'R–CO–NH₂', example: 'acetamide', leaves: 'H₂N⁻', pKa: 38, bp: 221, mass: 59, tint: 2 },
  { id: 'carboxylate', name: 'Carboxylate', formula: 'R–COO⁻', example: 'acetate', leaves: 'O²⁻', pKa: null, bp: null, mass: null, tint: 12 },
]
export const rank = (k: Kind) => FAMILY.findIndex((f) => f.id === k)
/** Whether one derivative turns into another with the right nucleophile, without activating it first. */
export function converts(from: Kind, to: Kind): 'down' | 'same' | 'up' {
  const d = rank(to) - rank(from)
  return d > 0 ? 'down' : d < 0 ? 'up' : 'same'
}

/** Taft steric constants for the acyl side group: log of the relative rate of acid hydrolysis of the ester, methyl = 0. */
export const TAFT = [
  { id: 'methyl', name: 'Methyl', formula: 'CH₃', es: 0 },
  { id: 'ethyl', name: 'Ethyl', formula: 'CH₃CH₂', es: -0.07 },
  { id: 'isopropyl', name: 'Isopropyl', formula: '(CH₃)₂CH', es: -0.47 },
  { id: 'tertbutyl', name: 'tert-Butyl', formula: '(CH₃)₃C', es: -1.54 },
]
export const stericRate = (es: number) => 10 ** es
