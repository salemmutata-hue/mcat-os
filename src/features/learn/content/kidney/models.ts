import type { SortCard } from '../../SortLab'
/** Kidney for the 3B.6 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Glomerulus as two resistors in a row: 100 mm Hg before, 10 after. Typical values, damping by the kidney left out. */
export const glom = (aff: number, eff: number) => 10 + (90 * eff) / (aff + eff)
export const net = (pg: number, capsule = 15, protein = 30) => pg - capsule - protein
export const TAPS = [
  { id: 'normal', aff: 1, eff: 1, cap: 15, prot: 30, say: 'The blood pushes out with 55. The capsule (15) and the proteins left in the blood (30) push back. 10 remain: enough for about 125 mL a minute.' },
  { id: 'inlet narrower', aff: 1.2, eff: 1, cap: 15, prot: 30, say: 'Less arrives: pressure in the ball drops, less is filtered.' },
  { id: 'outlet narrower', aff: 1, eff: 1.2, cap: 15, prot: 30, say: 'Thumb on the end of the hose: pressure in the ball rises, more is filtered.' },
  { id: 'stone in the ureter', aff: 1, eff: 1, cap: 22, prot: 30, say: 'Urine backs up into the capsule and pushes against it: less is filtered.' },
  { id: 'too little plasma protein', aff: 1, eff: 1, cap: 15, prot: 24, say: 'Less pulls the water back: more is filtered.' },
] as const
/** Glucose in mg/min at 125 mL/min of filtrate; carriers manage 375. */
export const filtered = (mgPerDl: number) => (mgPerDl / 100) * 125
export const MAX = 375
export const lost = (mgPerDl: number) => Math.max(0, filtered(mgPerDl) - MAX)
/** Urine for 600 mOsm of waste a day; concentration from 60 (no ADH) to 1200 (full). */
export const conc = (adh: number) => 60 * 20 ** (adh / 100)
export const liters = (adh: number) => 600 / conc(adh)
export const excreted = (f: number, r: number, s: number) => f - r + s
export const BACK: SortCard[] = [
  { say: 'Glucose in a healthy person', pick: 'All back', why: 'With sodium, in the proximal tubule. None in the urine.' },
  { say: 'Amino acids', pick: 'All back', why: 'Same way, own carriers.' },
  { say: 'Water', pick: 'Mostly back', why: 'About 99%. The last bit depends on ADH.' },
  { say: 'Red blood cells', pick: 'Never filtered', why: 'Too large. Blood in the urine means a leak.' },
  { say: 'Albumin', pick: 'Never filtered', why: 'Too large, and the filter repels its negative charge. (Traces slip through.)' },
  { say: 'Penicillin', pick: 'Extra pushed in', why: 'Secretion: straight from blood to tubule. That’s why it’s gone so fast.' },
  { say: 'H⁺ after a lot of meat', pick: 'Extra pushed in', why: 'Acid out, bicarbonate back.' },
]
export const HORM: SortCard[] = [
  { say: 'You’ve been sweating. Your blood is too salty.', pick: 'ADH', why: 'Water channels into the collecting duct. Made in the hypothalamus, released by the posterior pituitary.' },
  { say: 'Pressure low or potassium high. Keep salt!', pick: 'Aldosterone', why: 'Sodium in, potassium out, water follows. From the adrenal cortex.' },
  { say: 'The heart’s atria are overstretched.', pick: 'ANP', why: 'The counterplayer: salt and water out, pressure down.' },
  { say: 'The kidney senses too little oxygen.', pick: 'EPO', why: 'Marrow, make red cells!' },
  { say: 'An enzyme from the kidney when pressure drops', pick: 'Renin', why: 'Cuts angiotensinogen. The first domino.' },
]
/** Passage: made-up data. Concentration in plasma and urine (mg/mL); urine flow 1 mL/min. */
export const CLEAR = [{ id: 'inulin', p: 1, u: 120 }, { id: 'glucose', p: 1, u: 0 }, { id: 'urea', p: 0.25, u: 15 }, { id: 'substance X', p: 0.01, u: 6 }] as const
export const clearance = (p: number, u: number, v = 1) => (u * v) / p
