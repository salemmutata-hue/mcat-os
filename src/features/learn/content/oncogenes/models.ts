import type { SortCard } from '../../SortLab'
/** Cancer genes and cell death for the 2C.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Does the cell divide on its own? gas = mutated proto-oncogene copies, brake = lost suppressor copies (0 to 2). */
export const runaway = (gas: number, brake: number) => (gas > 0 ? 1 : 0) + (brake > 1 ? 1 : 0)
/** Chance (percent) that both suppressor copies are lost by an age, over a million vulnerable cells. born = copies already lost at birth. A simple model. */
export const lost = (age: number, born: 0 | 1) => { const u = 1 - Math.exp(-2.2e-7 * age), cell = born ? u : u * u; return 100 * (1 - Math.exp(-1e6 * cell)) }
export const GENES: SortCard[] = [
  { say: 'RAS is stuck in the “on” position.', pick: 'Oncogene', why: 'One changed copy is enough: the gas sticks.' },
  { say: 'Both copies of RB are gone.', pick: 'Lost suppressor', why: 'Nobody holds the door to S phase shut.' },
  { say: 'HER2, a growth factor receptor, exists in 20 copies instead of 2.', pick: 'Oncogene', why: 'Too much of a normal gas pedal.' },
  { say: 'p53 can no longer bind DNA.', pick: 'Lost suppressor', why: 'The guard is there but does nothing.' },
  { say: 'MYC works in every cell cycle, healthy and controlled.', pick: 'Proto-oncogene', why: 'The normal gene. Not harmful.' },
]
export const DEATH: SortCard[] = [
  { say: 'The cell shrinks and breaks into small wrapped packages.', pick: 'Apoptosis', why: 'Blebs, tidy, contents stay inside.' },
  { say: 'After a burn, cells swell and burst.', pick: 'Necrosis', why: 'Injury, contents leak.' },
  { say: 'The neighborhood turns red and swollen.', pick: 'Necrosis', why: 'Leaked contents cause inflammation.' },
  { say: 'Caspases cut the cell’s proteins.', pick: 'Apoptosis', why: 'An orderly program that needs ATP.' },
  { say: 'The webbing between an embryo’s fingers disappears.', pick: 'Apoptosis', why: 'Death as a building tool.' },
]
/** Passage: made-up shares of dead cells (%) after a day. */
export const KILL = [{ id: 'normal', fas: 80, uv: 78 }, { id: 'P', fas: 9, uv: 77 }, { id: 'Q', fas: 79, uv: 12 }, { id: 'normal + drug Z', fas: 7, uv: 8 }] as const
