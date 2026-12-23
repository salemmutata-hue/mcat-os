/** Control of enzymes: model functions for the 1A.5 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */
import { mmRate } from '@/features/lab/biochem/models'
import { bound } from '../binding/models'

/** The passage: apparent Vmax and Km of one enzyme alone and with four molecules. */
export const RIVALS = [
  { id: 'none', name: 'Nothing', vmax: 100, km: 5, washed: 50 },
  { id: 'A', name: 'Molecule A', vmax: 100, km: 15, washed: 50 },
  { id: 'B', name: 'Molecule B', vmax: 50, km: 5, washed: 50 },
  { id: 'C', name: 'Molecule C', vmax: 50, km: 2.5, washed: 50 },
  { id: 'D', name: 'Molecule D', vmax: 40, km: 5, washed: 20 },
]
export const rate = (id: string, s: number) => { const r = RIVALS.find((x) => x.id === id)!; return mmRate(s, r.vmax, r.km) }

/** Allosteric enzyme: Vmax 100, Hill 3; an effector moves the half point K. */
export const EFFECTORS = { none: 5, activator: 2.5, inhibitor: 10 } as const
export type Effector = keyof typeof EFFECTORS
export const allosteric = (s: number, e: Effector) => 100 * bound(s, EFFECTORS[e], 3)

/** Level of an end product when a pathway makes it (up to 10 per minute) and the cell uses it at rate use × level. */
export function productLevel(use: number, feedback: boolean): number {
  if (!feedback) return 10 / use
  let lo = 0
  let hi = 10 / use
  for (let i = 0; i < 60; i++) { const p = (lo + hi) / 2; if (10 / (1 + (p / 5) ** 4) > use * p) lo = p; else hi = p }
  return (lo + hi) / 2
}
/** Active enzyme after each step of a cascade in which every molecule switches on `gain` others. */
export const cascade = (steps: number, gain = 100) => gain ** steps
