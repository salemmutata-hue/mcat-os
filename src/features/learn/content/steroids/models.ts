/** Lipids as signals: model facts for the 3A.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export const TERPENES = [
  { units: 2, name: 'monoterpene', eg: 'the smell of lemons and mint' },
  { units: 3, name: 'sesquiterpene', eg: 'the smell of ginger' },
  { units: 4, name: 'diterpene', eg: 'the building block of vitamin A' },
  { units: 6, name: 'triterpene', eg: 'squalene, which becomes cholesterol' },
  { units: 8, name: 'tetraterpene', eg: 'the orange of carrots (carotene)' },
]
export const carbons = (units: number) => units * 5

export const FAMILY = [
  { id: 'cortisol', name: 'Cortisol', from: 'adrenal cortex', tint: 4, more: 'Stress over hours and days: more sugar in the blood, less inflammation.' },
  { id: 'aldosterone', name: 'Aldosterone', from: 'adrenal cortex', tint: 1, more: 'The kidney keeps Na⁺ and gives away K⁺. Water follows: blood pressure rises.' },
  { id: 'testosterone', name: 'Testosterone', from: 'testes', tint: 5, more: 'Sperm, muscles, deep voice, beard.' },
  { id: 'estradiol', name: 'Estradiol', from: 'ovaries', tint: 7, more: 'Builds up the lining of the uterus, protects bone. It is made FROM testosterone.' },
  { id: 'progesterone', name: 'Progesterone', from: 'ovaries', tint: 2, more: 'Keeps the lining ready for a pregnancy. Pro gestation.' },
  { id: 'vitd', name: 'Vitamin D', from: 'skin, liver, kidney', tint: 6, more: 'The odd one out: sunlight opens one of its rings. It lets the gut take up calcium.' },
]

/** The passage: marked carbon found in squalene and cholesterol of cultured cells (percent of untreated). */
export const MARKED = [
  { id: 'Untreated', squalene: 100, cholesterol: 100 },
  { id: 'Drug 1', squalene: 5, cholesterol: 5 },
  { id: 'Drug 2', squalene: 900, cholesterol: 4 },
  { id: 'Drug 1 and mevalonate', squalene: 95, cholesterol: 98 },
]
