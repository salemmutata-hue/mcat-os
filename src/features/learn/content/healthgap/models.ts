import type { SortCard } from '../../SortLab'
/** Health disparities for the 10A.3 lessons. Invented numbers. Tested in src/__tests__/learn.test.tsx. */
export const SPLIT: SortCard[] = [
  { say: 'In district A more babies die than in district B.', pick: 'Health disparity', why: 'A difference in the OUTCOME.' },
  { say: 'Women with the same chest pain wait longer for an ECG.', pick: 'Health CARE disparity', why: 'A difference in TREATMENT.' },
  { say: 'Night-shift workers have more diabetes.', pick: 'Health disparity', why: 'Who gets ill?' },
  { say: 'Only half of the immigrants have insurance.', pick: 'Health CARE disparity', why: 'A difference in ACCESS.' },
  { say: 'Men die younger on average.', pick: 'Health disparity', why: 'Outcome.' },
  { say: 'The clinic has no interpreter.', pick: 'Health CARE disparity', why: 'Quality and access.' },
]
/** Load that adds up: yearly weight of circumstances, minus a buffer. */
export const CARDS = [{ id: 'damp, moldy flat', w: 1 }, { id: 'night shifts', w: 1.2 }, { id: 'constant money worries', w: 1.4 }, { id: 'being treated unfairly', w: 1.2 }, { id: 'little time for sleep and sport', w: 0.9 }] as const
export const load = (age: number, on: readonly string[], from = 20) => Math.min(100, 8 + 0.35 * age + Math.max(0, age - from) * 0.3 * CARDS.filter((c) => on.includes(c.id)).reduce((s, c) => s + c.w, 0))
/** Ratio and difference of two rates per 1,000. */
export const compare = (a: number, b: number) => ({ ratio: a / b, diff: a - b })
/** Passage: made-up data. High blood pressure per 100 adults. */
export const PRESSURE = [{ inc: 'low', blue: 36, red: 44 }, { inc: 'middle', blue: 28, red: 35 }, { inc: 'high', blue: 20, red: 27 }] as const
