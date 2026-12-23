import type { SortCard } from '../../SortLab'
/** Skin for the 3B.11 lessons. Tested in src/__tests__/learn.test.tsx. */
export const LAYERS = [
  { id: 'epidermis', say: 'Stratified squamous epithelium in five layers, mostly keratinocytes, no vessels. It lives on what seeps up from below. The top is dead, and that’s the point.' },
  { id: 'dermis', say: 'Connective tissue with collagen and elastin. Vessels, nerve endings, sweat glands, hair roots. This is what leather is made of.' },
  { id: 'hypodermis', say: 'Fat and loose tissue. Insulates, cushions, stores. Strictly speaking it lies UNDER the skin.' },
] as const
export const PARTS: SortCard[] = [
  { say: 'Dead cells full of keratin, 20 to 30 layers', pick: 'Stratum corneum', why: 'Keeps water in and germs out.' },
  { say: 'Stem cells that keep dividing', pick: 'Stratum basale', why: 'New ones push the old ones up.' },
  { say: 'Makes brown pigment', pick: 'Melanocyte', why: 'Melanin shields the DNA from UV. Everybody has about equally many; how active they are differs.' },
  { say: 'Presents germs to T cells', pick: 'Langerhans cell', why: 'The skin’s dendritic cell (3B.4).' },
  { say: 'Feels light touch at the base of the epidermis', pick: 'Merkel cell', why: 'Joined to a nerve ending (6A.5).' },
  { say: 'Oils skin and hair', pick: 'Sebaceous gland', why: 'Sebum keeps water in and slows bacteria.' },
]
/** Response to outside temperature (0 to 1): vessels wide, sweat, shivering, hair up. */
const s = (x: number) => 1 / (1 + Math.exp(-x))
export const wide = (t: number) => s((t - 24) / 3.5)
export const sweat = (t: number) => s((t - 32) / 2)
export const shiver = (t: number) => s((9 - t) / 2)
/** Heat carried off when sweat evaporates: about 2400 kJ per liter. */
export const KJ = 2400
export const cooled = (sweatL: number, dripL: number) => (sweatL - dripL) * KJ
/** Passage: made-up data. Half an hour on a bike at 38 °C. */
export const ROOM = [{ id: 'dry air', sweat: 0.45, drip: 0, rise: 0.3 }, { id: 'humid air', sweat: 0.6, drip: 0.35, rise: 2.1 }, { id: 'humid air + fan', sweat: 0.6, drip: 0.2, rise: 0.8 }] as const
