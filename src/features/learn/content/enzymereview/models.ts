/** Enzyme review for the 5E.1 lessons. Tested in src/__tests__/learn.test.tsx. */
import { mmRate } from '@/features/lab/biochem/models'

/** What an inhibitor does to Vmax and Km (factors for one dose). */
export const BLOCK = {
  none: { label: 'nothing', v: 1, k: 1, line: 'At S = Km the enzyme runs at half speed.' },
  competitive: { label: 'competitive', v: 1, k: 3, line: 'Km up, Vmax the same. Enough substrate beats it.' },
  noncompetitive: { label: 'pure noncompetitive', v: 0.5, k: 1, line: 'Vmax down, Km the same. More substrate doesn’t help.' },
  uncompetitive: { label: 'uncompetitive', v: 0.5, k: 0.5, line: 'Both down by the same factor. It binds only the enzyme with substrate.' },
} as const
export type Block = keyof typeof BLOCK
export const velocity = (s: number, b: Block) => mmRate(s, 100 * BLOCK[b].v, 4 * BLOCK[b].k)

export const CLASSES = [
  { name: 'Oxidoreductase', does: 'moves electrons', eg: 'Alcohol → aldehyde, NAD⁺ → NADH' },
  { name: 'Transferase', does: 'moves a group from one molecule to another', eg: 'Glucose + ATP → glucose 6-phosphate + ADP' },
  { name: 'Hydrolase', does: 'cuts with water', eg: 'Peptide + H₂O → two pieces' },
  { name: 'Lyase', does: 'cuts or adds without water or oxidation, often leaving a double bond', eg: 'Fumarate + H₂O ⇌ malate' },
  { name: 'Isomerase', does: 'rearranges within one molecule', eg: 'Glucose 6-phosphate ⇌ fructose 6-phosphate' },
  { name: 'Ligase', does: 'joins two molecules and pays with ATP', eg: 'Two DNA ends + ATP → one strand' },
]
/** The passage: activity of an enzyme from a hot spring (% of the first row). Practice data. */
export const SPRING = [
  { id: 'pH 7, 80 °C', act: 100 }, { id: '+ metal catcher (EDTA)', act: 4 }, { id: '+ EDTA, then Zn²⁺', act: 93 },
  { id: '+ EDTA, then Mg²⁺', act: 6 }, { id: 'pH 4', act: 11 }, { id: '30 °C', act: 9 }, { id: '30 °C, then back to 80 °C', act: 98 },
]
