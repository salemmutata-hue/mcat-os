import type { SortCard } from '../../SortLab'
/** Spatial inequality for the 10A.1 lessons. Invented districts. Tested in src/__tests__/learn.test.tsx. */
export const SPOTS = [
  { id: 'greens', hill: ['🌳', 'a park at the corner'], dale: ['🅿️', 'a parking lot'], then: 'Exercise, cooler summers, less stress.' },
  { id: 'food', hill: ['🥦', 'a market with fresh vegetables'], dale: ['🍟', 'a gas station and fries'], then: 'Food desert: fresh food is far away.' },
  { id: 'doctor', hill: ['🏥', 'a clinic in 5 minutes'], dale: ['🚌', 'two buses, 70 minutes'], then: 'Whoever comes late is sicker.' },
  { id: 'air', hill: ['🍃', 'a quiet street'], dale: ['🏭', 'factory and highway'], then: 'Asthma, noise, bad sleep, more cortisol.' },
  { id: 'school', hill: ['🎻', 'small classes'], dale: ['🪣', 'the roof leaks'], then: 'Where schools live on local taxes, poverty is passed on.' },
] as const
/** Index of dissimilarity (0 to 100): share of group A people who'd have to move for an even spread. */
export const dissim = (a: number[], b: number[]) => { const A = a.reduce((s, x) => s + x, 0), B = b.reduce((s, x) => s + x, 0); return 50 * a.reduce((s, x, i) => s + Math.abs(x / A - b[i] / B), 0) }
/** Two districts, 50 blue and 50 red people; `m` = percent of separation. */
export const spread = (m: number) => { const x = Math.round(25 + m / 4); return { blue: [x, 50 - x], red: [50 - x, x] } }
export const FORMS: SortCard[] = [
  { say: 'Reds and blues are spread quite differently over the districts.', pick: 'Dissimilarity', why: 'How uneven? That’s the index.' },
  { say: 'All red districts lie packed around the old town center.', pick: 'Centralization', why: 'Clustered in the middle.' },
  { say: 'Reds are squeezed into a very small area.', pick: 'Concentration', why: 'Little room for many.' },
  { say: 'The jobs have moved to the edge of town. The bus only goes to the middle.', pick: 'Spatial mismatch', why: 'Jobs and people who need them are in different places.' },
  { say: 'Hardly any red ever meets a blue in everyday life.', pick: 'Isolation', why: 'No contact, no shared network. Often not chosen.' },
]
/** Passage: made-up data. */
export const AIR = [{ id: 'district 1', inc: 82, dust: 6, ast: 5 }, { id: 'district 2', inc: 55, dust: 10, ast: 8 }, { id: 'district 3', inc: 31, dust: 17, ast: 14 }, { id: 'district 3, two years after the bypass road', inc: 32, dust: 9, ast: 10 }] as const
