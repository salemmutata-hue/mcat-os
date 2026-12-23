import type { SortCard } from '../../SortLab'
/** Lymph for the 3B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Liters a day: what the capillaries lose, take back, and leave for the lymph. Typical values. */
export const DAY = { out: 20, back: 17 } as const
/** Extra fluid in the tissue (liters) after some hours if the lymph carries only part of its share. */
export const swelling = (hours: number, open: number) => Math.round((((DAY.out - DAY.back) * hours) / 24) * (1 - open / 100) * 100) / 100
export const PLACES: SortCard[] = [
  { say: 'Bean-shaped, in the armpit, neck and groin. Swells when you’re ill.', pick: 'Lymph node', why: 'Filters lymph; here B and T cells meet the germ.' },
  { say: 'Upper left in the belly. Filters BLOOD and recycles old red cells.', pick: 'Spleen', why: 'Without it, some bacteria in the blood become dangerous.' },
  { say: 'Behind the breastbone, large in children, shrinks later. A school.', pick: 'Thymus', why: 'T cells mature here.' },
  { say: 'Inside flat bones and the hip. All blood cells are born here.', pick: 'Bone marrow', why: 'B cells also mature here.' },
  { say: 'In the throat, catching what you breathe and swallow.', pick: 'Tonsils', why: 'Lymph tissue at the entrance. The gut has some too (Peyer’s patches).' },
]
/** What enters by which way after a meal. */
export const ROUTES: SortCard[] = [
  { say: 'Glucose from bread', pick: 'Portal vein to the liver', why: 'Small and water-loving: straight into the blood.' },
  { say: 'Chylomicrons from butter', pick: 'Lymph (lacteal)', why: 'Too large for the capillary wall.' },
  { say: 'Amino acids from beans', pick: 'Portal vein to the liver', why: 'Small and water-loving.' },
  { say: 'Vitamin D, dissolved in fat', pick: 'Lymph (lacteal)', why: 'Fat-soluble vitamins ride in the chylomicrons.' },
]
/** Passage: made-up data. Flow in a lymph vessel of the leg (µL/min). */
export const FLOW = [{ id: 'lying still', normal: 10, valve: 6 }, { id: 'standing still', normal: 7, valve: 1 }, { id: 'walking', normal: 60, valve: 11 }, { id: 'machine massage', normal: 38, valve: 8 }] as const
