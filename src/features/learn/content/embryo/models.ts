import type { SortCard } from '../../SortLab'
/** Embryo for the 2C.4 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Cleavage: more cells, same total volume. Relative cell radius and surface per volume (zygote = 1). */
export const cells = (k: number) => 2 ** k
export const radius = (k: number) => 2 ** (-k / 3)
/** Twins from one egg, by the day of the split. */
export const twins = (day: number) => (day <= 3 ? 'two placentas, two sacs' : day <= 8 ? 'one placenta, two sacs' : day <= 12 ? 'one placenta, one sac' : 'joined twins')
const L = (say: string, pick: string, why: string): SortCard => ({ say, pick, why })
export const LAYERS: SortCard[] = [
  L('Skin surface, hair, nails', 'Ectoderm', 'What touches the outside.'),
  L('Heart and blood', 'Mesoderm', 'The middle layer: what moves and carries.'),
  L('Lining of the lungs', 'Endoderm', 'Inner lining.'),
  L('Brain and spinal cord', 'Ectoderm', 'Folded in from the outer layer.'),
  L('Liver and pancreas', 'Endoderm', 'Budded off the gut.'),
  L('Kidneys and gonads', 'Mesoderm', 'The middle.'),
  L('The muscle layer of the stomach', 'Mesoderm', 'Only the LINING is endoderm. The gut’s muscle wall is the middle layer.'),
  L('Adrenal cortex', 'Mesoderm', 'The boss question, part 1.'),
  L('Adrenal medulla', 'Ectoderm', 'Part 2: from the neural crest.'),
]
/** Sensitive weeks after fertilization, approximate, from standard embryology charts. */
export const WINDOWS = [
  { id: 'brain', from: 3, to: 16, tint: 2 }, { id: 'heart', from: 3, to: 6, tint: 7 }, { id: 'limbs', from: 4, to: 7, tint: 4 }, { id: 'eyes', from: 4, to: 8, tint: 1 }, { id: 'palate', from: 6, to: 9, tint: 3 },
] as const
export const atRisk = (week: number) => WINDOWS.filter((w) => week >= w.from && week <= w.to).map((w) => w.id)
/** Passage: made-up results of moving tissue in frog embryos. */
export const GRAFTS = [{ id: '1', what: 'nothing', plates: '48 of 50', second: '0 of 50' }, { id: '2', what: 'notochord removed', plates: '3 of 50', second: '0 of 50' }, { id: '3', what: 'second notochord placed under the belly skin', plates: '47 of 50', second: '41 of 50' }, { id: '4', what: 'a piece of muscle placed under the belly skin', plates: '48 of 50', second: '1 of 50' }] as const
