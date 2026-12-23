/** Glands: model facts and functions for the 3A.6 lessons. Tested in src/__tests__/learn.test.tsx. */

export const GLANDS = [
  { id: 'hyp', name: 'Hypothalamus', tint: 2, hormones: 'GnRH, GHRH, TRH, CRH, somatostatin, dopamine; also ADH and oxytocin', job: 'The boss. Measures the blood and tells the pituitary what to do.' },
  { id: 'pit', name: 'Pituitary', tint: 7, hormones: 'Front: FSH, LH, ACTH, TSH, prolactin, endorphins, growth hormone. Back: releases ADH and oxytocin', job: 'The manager, as large as a pea. It drives other glands.' },
  { id: 'thy', name: 'Thyroid', tint: 5, hormones: 'T₄ and T₃, calcitonin', job: 'Sets how fast the body burns fuel. Needs iodine.' },
  { id: 'para', name: 'Parathyroids', tint: 6, hormones: 'Parathyroid hormone (PTH)', job: 'Four dots behind the thyroid. They raise blood calcium.' },
  { id: 'adr', name: 'Adrenal glands', tint: 4, hormones: 'Cortex: aldosterone, cortisol, androgens. Medulla: epinephrine, norepinephrine', job: 'Caps on the kidneys. Salt, sugar, sex, and alarm.' },
  { id: 'pan', name: 'Pancreas', tint: 1, hormones: 'Insulin (β), glucagon (α), somatostatin (δ)', job: 'Keeps blood sugar steady. It is also an exocrine gland: its enzymes go through a duct into the gut.' },
  { id: 'gon', name: 'Ovaries and testes', tint: 3, hormones: 'Estrogen, progesterone; testosterone', job: 'Eggs and sperm, body shape, the monthly cycle.' },
]

const curve = (x: number) => 1 / (1 + Math.exp(-x))
/** Hormone levels (0 to 1) for a blood calcium in mmol/L; normal is about 2.4. */
export const pth = (ca: number) => curve((2.35 - ca) / 0.08)
export const calcitonin = (ca: number) => curve((ca - 2.65) / 0.08)

/** Three kinds of trouble with water and salt; which hormones rise. */
export const WATER = {
  sweat: { name: 'A long run, nothing to drink', osm: 1, vol: -1, adh: true, aldo: true },
  salt: { name: 'A bag of salty chips', osm: 1, vol: 0, adh: true, aldo: false },
  blood: { name: 'Blood loss', osm: 0, vol: -1, adh: true, aldo: true },
  drink: { name: 'Two liters of water at once', osm: -1, vol: 1, adh: false, aldo: false },
}

/** The passage: how concentrated the urine is (mOsm/kg). */
export const URINE = [
  { id: 'Healthy', before: 300, dry: 900, shot: 910 },
  { id: 'Patient A', before: 90, dry: 100, shot: 620 },
  { id: 'Patient B', before: 90, dry: 100, shot: 110 },
]
