/** Electrochemistry: model functions for the 4C.4 lessons, on top of the Science Lab models. Tested in src/__tests__/learn.test.tsx. */
import { cell, F, HALF_CELLS, nernst } from '@/features/lab/genchem/models'

/** Galvanic cell from two half-cells: the lower potential becomes the anode. */
export function pairUp(a: string, b: string) {
  const [x, y] = [a, b].map((id) => HALF_CELLS.find((h) => h.id === id)!)
  return x.e0 <= y.e0 ? cell(a, b) : cell(b, a)
}
/** Voltage (mV) of a concentration cell at 25 °C; positive, whatever side is stronger. */
export const concentrationCell = (c1: number, c2: number, n: number) => Math.abs(nernst(0, n, Math.min(c1, c2) / Math.max(c1, c2))) * 1000
/** Grams of metal deposited by a current I (A) in t seconds; n electrons per ion, M g/mol. */
export const plated = (I: number, t: number, n: number, M: number) => ((I * t) / (n * F)) * M

export const METALS = [
  { id: 'Ag', name: 'Silver Ag⁺', n: 1, M: 107.9, tint: 12 },
  { id: 'Cu', name: 'Copper Cu²⁺', n: 2, M: 63.5, tint: 7 },
  { id: 'Cr', name: 'Chromium Cr³⁺', n: 3, M: 52, tint: 1 },
] as const

/** The passage: copper on both sides, one side always 1.0 M. */
export const SAMPLES = [
  { id: 1, c: 1 },
  { id: 2, c: 0.1 },
  { id: 3, c: 0.01 },
  { id: 4, c: 0.001 },
]
