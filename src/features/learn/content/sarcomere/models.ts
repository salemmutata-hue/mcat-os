import type { SortCard } from '../../SortLab'
/** Muscle cell for the 3B.9 lessons. Tested in src/__tests__/learn.test.tsx. Lengths in micrometers, rounded. */
export const THICK = 1.6, THIN = 1
export const bands = (len: number) => ({ A: THICK, I: Math.max(0, len - THICK), H: Math.max(0, len - 2 * THIN) })
const PTS = [[1.27, 0], [1.67, 84], [2, 100], [2.2, 100], [3.6, 0]] as const
export const tension = (len: number) => { if (len <= 1.27 || len >= 3.6) return 0; const i = PTS.findIndex(([x]) => x >= len), [a, b] = PTS[i - 1], [c, d] = PTS[i]; return b + ((d - b) * (len - a)) / (c - a) }
/** Share of open sites (%) by calcium (micromol/L), steep because troponin helps its neighbors. */
export const open = (ca: number) => (100 * ca ** 4) / (1 + ca ** 4)
export const BANDS: SortCard[] = [
  { say: 'From one Z line to the next', pick: 'Sarcomere', why: 'The unit. About 2 µm, thousands in a row.' },
  { say: 'The whole length of the thick filaments', pick: 'A band', why: 'DArk. Always the same length.' },
  { say: 'Only thin filaments', pick: 'I band', why: 'LIght. Gets shorter.' },
  { say: 'Only thick ones, in the middle', pick: 'H zone', why: 'Gets shorter, and can vanish.' },
  { say: 'The line in the very middle that holds the thick filaments together', pick: 'M line', why: 'M for Middle and Myosin. The Z lines do that for the thin ones.' },
]
export const WHO: SortCard[] = [
  { say: 'Thick filament with heads', pick: 'Myosin', why: 'The motor. Splits ATP.' },
  { say: 'Thin filament with docking sites', pick: 'Actin', why: 'The rope. The sites for myosin are on ACTIN.' },
  { say: 'A long thread that covers the sites', pick: 'Tropomyosin', why: 'The cover.' },
  { say: 'Catches Ca²⁺ and pulls the cover aside', pick: 'Troponin', why: 'The lock. Calcium is the key.' },
  { say: 'Red oxygen store in the cell', pick: 'Myoglobin', why: 'Holds O₂ tighter than hemoglobin.' },
  { say: 'Pumps Ca²⁺ back into the store', pick: 'SERCA', why: 'Costs ATP. So relaxing costs energy too.' },
]
/** Passage: made-up data. Muscle fibers without a membrane: shortening and stiffness, %. */
export const SKIN = [{ id: 'Ca²⁺ and ATP', short: 100, stiff: 80 }, { id: 'ATP only', short: 1, stiff: 5 }, { id: 'Ca²⁺ only', short: 0, stiff: 100 }, { id: 'neither', short: 0, stiff: 98 }, { id: 'ATP only, troponin and tropomyosin removed', short: 94, stiff: 77 }] as const
