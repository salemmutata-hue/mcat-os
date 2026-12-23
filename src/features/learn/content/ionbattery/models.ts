import { nernstIon } from '@/features/lab/bio/models'

/** Electrochemistry at the membrane: model functions for the 3A.3 lessons. Tested in src/__tests__/learn.test.tsx. */

export const IONS = [
  { id: 'K', name: 'K⁺', z: 1, out: 4, inn: 140, tint: 2 },
  { id: 'Na', name: 'Na⁺', z: 1, out: 145, inn: 12, tint: 4 },
  { id: 'Cl', name: 'Cl⁻', z: -1, out: 110, inn: 10, tint: 5 },
  { id: 'Ca', name: 'Ca²⁺', z: 2, out: 1.2, inn: 0.0001, tint: 7 },
]
/** Balance voltage (mV, inside against outside) at 37 °C. */
export const balance = (z: number, out: number, inn: number) => nernstIon(z, out, inn)
/** Goldman-Hodgkin-Katz for K⁺ and Na⁺ alone; `na` = how leaky the membrane is to Na⁺, compared with K⁺. */
export const mix = (na: number) => nernstIon(1, 4 + na * 145, 140 + na * 12)

/** The passage: voltage at which no current flows through an unknown channel. */
export const CHANNEL = [
  { id: 'Normal bath', K: 4, Na: 145, Cl: 149, mV: -94 },
  { id: 'Ten times the K⁺', K: 40, Na: 109, Cl: 149, mV: -34 },
  { id: 'Half of the Cl⁻ replaced', K: 4, Na: 145, Cl: 75, mV: -94 },
]
