/** Carbonyl chemistry used by the 5D.7 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** How much of a carbonyl compound sits as its hydrate in water: K = [hydrate]/[C=O], rounded textbook values at 25 °C. */
export const HYDRATES = [
  { id: 'chloral', name: 'Chloral', formula: 'CCl₃–CHO', K: 2000, why: 'Three chlorines pull electrons away, so the carbon is very δ+.' },
  { id: 'formaldehyde', name: 'Formaldehyde', formula: 'H–CHO', K: 2300, why: 'Two tiny H: no crowding and nothing that gives electrons.' },
  { id: 'acetaldehyde', name: 'Acetaldehyde', formula: 'CH₃–CHO', K: 1.1, why: 'One methyl gives some electrons and takes some room.' },
  { id: 'acetone', name: 'Acetone', formula: 'CH₃–CO–CH₃', K: 0.0014, why: 'Two methyls calm the carbon and crowd it.' },
]
export const hydrated = (K: number) => K / (1 + K)

export type Start = 'aldehyde' | 'ketone'
export type Reagent = 'nabh4' | 'hcn' | 'one' | 'two' | 'primary' | 'secondary' | 'oxidant'
export interface Product { formula: string; name: string; kind: string; note: string }
const P = (formula: string, name: string, kind: string, note: string): Product => ({ formula, name, kind, note })
/** Products of acetaldehyde (aldehyde) and acetone (ketone). */
export const PRODUCTS: Record<Start, Record<Reagent, Product>> = {
  aldehyde: {
    nabh4: P('CH₃–CH₂–OH', 'ethanol', 'primary alcohol', 'H⁻ attacks, then water adds H⁺.'),
    hcn: P('CH₃–CH(OH)–C≡N', 'lactonitrile', 'cyanohydrin', 'A new C–C bond. The new center is racemic.'),
    one: P('CH₃–CH(OH)–OCH₃', '1-methoxyethanol', 'hemiacetal', 'One OH and one OR on the same carbon. It falls apart again easily.'),
    two: P('CH₃–CH(OCH₃)₂', '1,1-dimethoxyethane', 'acetal', 'Two OR. Needs acid, and water has to leave.'),
    primary: P('CH₃–CH=N–CH₃', 'an N-methyl imine', 'imine', 'Water leaves. The nitrogen had two H to give.'),
    secondary: P('CH₂=CH–N(CH₃)₂', 'an enamine', 'enamine', 'The nitrogen has no second H, so the α-carbon gives one.'),
    oxidant: P('CH₃–COOH', 'acetic acid', 'carboxylic acid', 'The H on the C=O carbon is replaced by OH.'),
  },
  ketone: {
    nabh4: P('CH₃–CH(OH)–CH₃', '2-propanol', 'secondary alcohol', 'H⁻ attacks, then water adds H⁺.'),
    hcn: P('(CH₃)₂C(OH)–C≡N', 'acetone cyanohydrin', 'cyanohydrin', 'A new C–C bond.'),
    one: P('(CH₃)₂C(OH)–OCH₃', 'a hemiketal', 'hemiacetal of a ketone', 'Even less stable than that of an aldehyde.'),
    two: P('(CH₃)₂C(OCH₃)₂', '2,2-dimethoxypropane', 'acetal of a ketone (ketal)', 'Needs acid, and water has to leave.'),
    primary: P('(CH₃)₂C=N–CH₃', 'an N-methyl imine', 'imine', 'Water leaves.'),
    secondary: P('CH₂=C(CH₃)–N(CH₃)₂', 'an enamine', 'enamine', 'The α-carbon gives the H.'),
    oxidant: P('no reaction', 'acetone stays', 'ketone', 'There is no H on the C=O carbon to remove.'),
  },
}

export const PARTNERS = [
  { id: 'acetaldehyde', name: 'Acetaldehyde', formula: 'CH₃–CHO', alpha: 3 },
  { id: 'propanal', name: 'Propanal', formula: 'CH₃CH₂–CHO', alpha: 2 },
  { id: 'benzaldehyde', name: 'Benzaldehyde', formula: 'C₆H₅–CHO', alpha: 0 },
  { id: 'formaldehyde', name: 'Formaldehyde', formula: 'H–CHO', alpha: 0 },
]
/** Number of different aldol products from mixing two carbonyl compounds in base (stereoisomers not counted). */
export function aldolCount(a: string, b: string): number {
  const givers = [...new Set([a, b])].filter((id) => PARTNERS.find((p) => p.id === id)!.alpha > 0).length
  return givers * new Set([a, b]).size
}
