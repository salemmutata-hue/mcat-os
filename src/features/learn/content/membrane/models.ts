/** Plasma membrane: model functions for the 2A.1 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Energy (kJ/mol) to move a solute with charge z from `from` to `to` (same units) at 37 °C, through a voltage dV = V(to) - V(from) in mV. Negative runs by itself. */
export const moveCost = (z: number, from: number, to: number, dV: number) => (8.314 * 310.15 * Math.log(to / from) + z * 96485 * (dV / 1000)) / 1000
/** Cost of one turn of the Na+/K+ pump per mole, at a membrane voltage Vm (inside, mV): 3 Na+ out, 2 K+ in. */
export const pumpCost = (Vm: number, naIn = 12, naOut = 145, kIn = 140, kOut = 4) => 3 * moveCost(1, naIn, naOut, -Vm) + 2 * moveCost(1, kOut, kIn, Vm)

/** Melting points (°C) of pure bilayers: DPPC with two 16:0 tails, DOPC with two 18:1 tails. */
export const TAILS = [
  { id: 'sat', label: 'Straight tails', tm: 41 },
  { id: 'unsat', label: 'Kinked tails', tm: -17 },
] as const
/** Teaching scale from -1 (stiff) to +1 (runny). Cholesterol pulls both ends toward the middle. Not measured data. */
export const looseness = (T: number, tm: number, cholesterol: boolean) => Math.tanh((T - tm) / 22) * (cholesterol ? 0.4 : 1)

/** Rough permeability of a bare lipid bilayer, as powers of ten in cm/s. */
export const PERMEABILITY = [
  { id: 'O2', name: 'O₂', log: 1, why: 'Small and nonpolar: it dissolves in the fat and passes.' },
  { id: 'H2O', name: 'Water', log: -2, why: 'Polar, but tiny. It slips through, faster still through aquaporins.' },
  { id: 'urea', name: 'Urea', log: -6, why: 'Small but polar: slow.' },
  { id: 'glucose', name: 'Glucose', log: -7, why: 'Large and polar. It needs a carrier.' },
  { id: 'Na', name: 'Na⁺', log: -13, why: 'Charged and wrapped in water: it practically never gets through without a protein.' },
] as const

/** The passage: glucose taken up by small vesicles made of gut cell membrane, in 30 s. */
export const UPTAKE = [
  { id: 'Na⁺ outside, none inside', glucose: 48 },
  { id: 'Na⁺ equal on both sides', glucose: 9 },
  { id: 'K⁺ outside, none inside', glucose: 6 },
  { id: 'Na⁺ outside, plus drug P', glucose: 5 },
]
