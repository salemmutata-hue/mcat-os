/** Tissues: data for the 2A.4 lesson. Tested in src/__tests__/learn.test.tsx. */
export const LAYERS = [
  { id: 'simple', label: 'Simple', rows: 1 },
  { id: 'stratified', label: 'Stratified', rows: 4 },
  { id: 'pseudo', label: 'Pseudostratified', rows: 1 },
] as const
export const SHAPES = [
  { id: 'squamous', label: 'Squamous', w: 104, h: 22 },
  { id: 'cuboidal', label: 'Cuboidal', w: 52, h: 48 },
  { id: 'columnar', label: 'Columnar', w: 40, h: 104 },
] as const
export const PLACES: Record<string, string> = {
  'simple squamous': 'Air sacs of the lung, lining of blood vessels. So thin that gases pass quickly.',
  'simple cuboidal': 'Kidney tubules, glands. Room for pumps and factories.',
  'simple columnar': 'Gut. Tall cells with microvilli, for absorbing and for mucus.',
  'stratified squamous': 'Skin, mouth, esophagus, vagina. What rubs off is replaced from below.',
  'stratified cuboidal': 'Rare: ducts of sweat glands.',
  'stratified columnar': 'Rare: parts of large gland ducts.',
  pseudo: 'Windpipe, with cilia. It looks like several layers, because the nuclei lie at different heights, but EVERY cell touches the base.',
}
export const placeOf = (layer: string, shape: string) => PLACES[layer === 'pseudo' ? 'pseudo' : `${layer} ${shape}`]

/** The passage: a layer of gut cells on a filter, 24 h after each treatment. */
export const FILTER = [
  { id: 'None', ohm: 1200, dye: 1 },
  { id: 'Ca²⁺ taken away', ohm: 90, dye: 31 },
  { id: 'Ca²⁺ taken away, then given back', ohm: 1100, dye: 2 },
  { id: 'Signal S for 3 days', ohm: 100, dye: 28 },
]
