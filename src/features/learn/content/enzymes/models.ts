/** Enzyme facts and model curves used by the 1A.4 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

const RT = 0.008314 * 310
/** How many times faster a reaction runs at 37 °C when its activation energy falls by `drop` kJ/mol. */
export const speedUp = (drop: number) => Math.exp(drop / RT)

export const CLASSES = [
  { id: 'ox', name: 'Oxidoreductase', does: 'moves electrons', tint: 7 },
  { id: 'tr', name: 'Transferase', does: 'moves a group from one molecule to another', tint: 4 },
  { id: 'hy', name: 'Hydrolase', does: 'cuts with water', tint: 1 },
  { id: 'ly', name: 'Lyase', does: 'cuts without water or electrons, often leaving a double bond', tint: 6 },
  { id: 'is', name: 'Isomerase', does: 'rearranges one molecule', tint: 2 },
  { id: 'li', name: 'Ligase', does: 'joins two molecules and pays with ATP', tint: 5 },
  { id: 'tl', name: 'Translocase', does: 'moves something across a membrane', tint: 3 },
] as const
export type ClassId = (typeof CLASSES)[number]['id']
export const CASES: { name: string; reaction: string; cls: ClassId; why: string }[] = [
  { name: 'Lactate dehydrogenase', reaction: 'pyruvate + NADH → lactate + NAD⁺', cls: 'ox', why: 'Electrons go from NADH to pyruvate. “Dehydrogenase” is the clue.' },
  { name: 'Hexokinase', reaction: 'glucose + ATP → glucose 6-phosphate + ADP', cls: 'tr', why: 'A kinase moves a phosphate group. It is no ligase: nothing is joined except the moved group.' },
  { name: 'Lactase', reaction: 'lactose + H₂O → glucose + galactose', cls: 'hy', why: 'Water cuts the bond.' },
  { name: 'Aldolase', reaction: 'fructose 1,6-bisphosphate → two pieces of three carbons', cls: 'ly', why: 'A C–C bond is cut without water.' },
  { name: 'Triose phosphate isomerase', reaction: 'dihydroxyacetone phosphate → glyceraldehyde 3-phosphate', cls: 'is', why: 'Same formula before and after.' },
  { name: 'DNA ligase', reaction: 'two DNA ends + ATP → one strand', cls: 'li', why: 'Two ends are joined and ATP pays.' },
  { name: 'Glycogen phosphorylase', reaction: 'glycogen + phosphate → glucose 1-phosphate', cls: 'tr', why: 'Phosphate, not water, cuts the bond, and glucose is moved onto it.' },
  { name: 'Glucose 6-phosphatase', reaction: 'glucose 6-phosphate + H₂O → glucose + phosphate', cls: 'hy', why: 'A phosphatase takes phosphate off with water.' },
  { name: 'Na⁺/K⁺ pump', reaction: '3 Na⁺ out, 2 K⁺ in, ATP → ADP', cls: 'tl', why: 'Ions cross the membrane.' },
]

/** Bell curve from two groups: one must be without H⁺ (pK1), the other with H⁺ (pK2). Scaled to a maximum of 1. */
export function pHActivity(pH: number, pK1: number, pK2: number): number {
  const f = (x: number) => 1 / (1 + 10 ** (pK1 - x) + 10 ** (x - pK2))
  return f(pH) / f((pK1 + pK2) / 2)
}
export const PLACES = [
  { id: 'pepsin', name: 'Pepsin (stomach)', pK1: 1, pK2: 3, tint: 7 },
  { id: 'amylase', name: 'Amylase (saliva)', pK1: 5.4, pK2: 8.4, tint: 5 },
  { id: 'trypsin', name: 'Trypsin (small intestine)', pK1: 6.5, pK2: 9.5, tint: 1 },
]
/** Model: the rate doubles every 10 °C, times the share of enzyme that is still folded. */
export const heatActivity = (t: number, tm: number) => (2 ** ((t - 37) / 10)) / (1 + Math.exp((t - tm) / 1.5))
/** One purification, made up for practice: total protein (mg) and total activity (U) after each step. */
export const PURIFY = [
  { id: 'crude', name: 'Broken cells', how: 'Everything the cells contained.', mg: 800, units: 4000 },
  { id: 'salt', name: 'Salting out', how: 'Much ammonium sulfate makes some proteins fall out before others.', mg: 320, units: 3200 },
  { id: 'ion', name: 'Ion exchange', how: 'Sorted by charge.', mg: 50, units: 2500 },
  { id: 'aff', name: 'Affinity', how: 'Only what holds on to the bait stays.', mg: 20, units: 2000 },
]
/** Specific activity (U/mg), fold purity and yield (%) after step i. */
export const purity = (i: number) => {
  const p = PURIFY[i], c = PURIFY[0]
  return { specific: p.units / p.mg, fold: p.units / p.mg / (c.units / c.mg), yield: (100 * p.units) / c.units }
}
/** Share of a group with this pKa that is free of H⁺. */
export const free = (pH: number, pKa: number) => 1 / (1 + 10 ** (pKa - pH))
