/** Alcohol data and rules used by the 5D.8 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** Boiling points in °C (rounded) of straight 1-alcohols and the alkanes with the same number of carbons; solubility in g per 100 mL of water. */
export const CHAIN = [
  { n: 1, alcohol: 'methanol', bp: 65, alkane: -161, sol: null },
  { n: 2, alcohol: 'ethanol', bp: 78, alkane: -89, sol: null },
  { n: 3, alcohol: '1-propanol', bp: 97, alkane: -42, sol: null },
  { n: 4, alcohol: '1-butanol', bp: 118, alkane: 0, sol: 7 },
  { n: 5, alcohol: '1-pentanol', bp: 138, alkane: 36, sol: 2 },
  { n: 6, alcohol: '1-hexanol', bp: 157, alkane: 69, sol: 0.6 },
]

export type Grade = 'primary' | 'secondary' | 'tertiary'
export type Oxidant = 'pcc' | 'chromic'
export const EXAMPLE: Record<Grade, { formula: string; name: string; h: number }> = {
  primary: { formula: 'CH₃–CH₂–OH', name: 'ethanol', h: 2 },
  secondary: { formula: 'CH₃–CH(OH)–CH₃', name: '2-propanol', h: 1 },
  tertiary: { formula: '(CH₃)₃C–OH', name: 'tert-butanol', h: 0 },
}
export function oxidize(g: Grade, o: Oxidant): { formula: string; kind: string } {
  if (g === 'tertiary') return { formula: 'no reaction', kind: 'no H on the carbon with the OH' }
  if (g === 'secondary') return { formula: 'CH₃–CO–CH₃', kind: 'a ketone' }
  return o === 'pcc' ? { formula: 'CH₃–CHO', kind: 'an aldehyde, and it stops here' } : { formula: 'CH₃–COOH', kind: 'a carboxylic acid (the aldehyde is only a stop on the way)' }
}

export type Substrate = 'methyl' | Grade
export type Path = 'SN2' | 'SN1' | 'mixed' | 'both' | 'slow' | 'elimination'
/** weak: water. good: strong nucleophile, weak base (N₃⁻, CN⁻, I⁻). base: strong nucleophile and strong base (HO⁻, RO⁻). */
export type Attacker = 'weak' | 'good' | 'base'
/** The usual verdict for a substrate with a good leaving group. */
export function pathway(s: Substrate, a: Attacker, protic: boolean): Path {
  if (s === 'methyl' || s === 'primary') return a === 'weak' ? 'slow' : 'SN2'
  if (a === 'base') return s === 'tertiary' ? 'elimination' : 'both'
  if (s === 'secondary' && a === 'good') return protic ? 'mixed' : 'SN2'
  return protic ? 'SN1' : 'slow'
}
/** How the rate changes if substrate and nucleophile are multiplied by these factors. */
export const rateFactor = (p: 'SN1' | 'SN2', substrate: number, nucleophile: number) => (p === 'SN2' ? substrate * nucleophile : substrate)
