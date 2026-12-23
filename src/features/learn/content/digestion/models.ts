import type { SortCard } from '../../SortLab'
/** Digestion for the 3B.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STOMACH: SortCard[] = [
  { say: 'Releases HCl. Also intrinsic factor for vitamin B12.', pick: 'Parietal cell', why: 'pH about 2. Without intrinsic factor B12 can’t be taken up: anemia.' },
  { say: 'Releases pepsinogen, harmless for now.', pick: 'Chief cell', why: 'Only acid turns it into pepsin.' },
  { say: 'Sends the hormone gastrin into the blood.', pick: 'G cell', why: 'More acid, more churning. Histamine from neighboring cells helps it.' },
  { say: 'Covers the wall with slime and bicarbonate.', pick: 'Mucous cell', why: 'If this layer fails, often because of H. pylori, an ulcer forms.' },
]
/** Relative activity of an enzyme by pH (percent). */
export const ENZYMES = [{ id: 'pepsin', tint: 7, best: 2, wide: 1.1 }, { id: 'salivary amylase', tint: 6, best: 6.8, wide: 1.1 }, { id: 'trypsin', tint: 1, best: 8, wide: 1.1 }] as const
export const activity = (pH: number, best: number, wide: number) => 100 * Math.exp(-(((pH - best) / wide) ** 2))
/** Fat ball of radius 1 split into n equal ones: total surface grows with the cube root of n. */
export const surface = (n: number) => Math.cbrt(n)
export const WHO: SortCard[] = [
  { say: 'Starch in the small intestine', pick: 'Pancreatic amylase', why: 'Cuts starch into maltose. Saliva has one, too.' },
  { say: 'Triglycerides', pick: 'Lipase', why: 'Into monoglycerides and free fatty acids. Bile must split up the drops first.' },
  { say: 'Proteins in the small intestine', pick: 'Trypsin', why: 'Comes as trypsinogen, switched on by enteropeptidase, and then switches on the others.' },
  { say: 'Proteins in the stomach', pick: 'Pepsin', why: 'The only one that likes pH 2.' },
  { say: 'Milk sugar', pick: 'Lactase', why: 'Sits on the brush border. If it’s missing, bacteria in the colon make gas.' },
]
/** Tube of the small intestine: folds ×3, villi ×10, microvilli ×20. */
export const FOLDS = [{ id: 'smooth tube', x: 1 }, { id: 'folds', x: 3 }, { id: 'villi', x: 10 }, { id: 'microvilli', x: 20 }] as const
export const area = (level: number) => 0.33 * FOLDS.slice(0, level + 1).reduce((a, f) => a * f.x, 1)
/** Water in liters a day passing each point. Typical values: 2 drunk, 7 as juices. */
export const WATER = [{ id: 'enters the small intestine', l: 9 }, { id: 'enters the colon', l: 1.5 }, { id: 'leaves in stool', l: 0.1 }] as const
export const SIGNALS = [
  { id: 'steak and butter in the duodenum', h: 'CCK', to: ['Pancreas: enzymes', 'Gallbladder: squeeze', 'Stomach: slower', 'Brain: full'] },
  { id: 'acid in the duodenum', h: 'secretin', to: ['Pancreas: bicarbonate', 'Stomach: less acid'] },
  { id: 'food in the stomach', h: 'gastrin', to: ['Parietal cells: acid', 'Muscle: churn'] },
  { id: 'empty stomach for hours', h: 'ghrelin', to: ['Brain: hungry'] },
  { id: 'full fat stores', h: 'leptin', to: ['Brain: enough'] },
] as const
/** Passage: made-up data. Undigested fat (g) left after 2 h from 20 g. */
export const TUBES = [{ id: '1', add: 'nothing', left: 20 }, { id: '2', add: 'bile', left: 20 }, { id: '3', add: 'lipase', left: 15 }, { id: '4', add: 'bile + lipase', left: 3 }, { id: '5', add: 'bile + boiled lipase', left: 20 }] as const
