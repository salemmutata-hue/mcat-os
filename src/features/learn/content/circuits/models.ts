/** Circuit elements: model functions for the 4C.2 lessons. Pure functions in SI units, tested in src/__tests__/learn.test.tsx. */

/** A real battery with inner resistance r feeding a load R. */
export function realBattery(emf: number, r: number, R: number) {
  const i = emf / (R + r)
  return { i, v: emf - i * r, pLoad: i * i * R, pInside: i * i * r }
}
/** The passage: a 9 V battery with 1 Ω inside, four loads. */
export const LOADS = [8, 3.5, 2, 1.25]

export const WIRES = [
  { id: 'copper', name: 'Copper', rho: 1.7e-8, tint: 7 },
  { id: 'iron', name: 'Iron', rho: 1e-7, tint: 12 },
  { id: 'nichrome', name: 'Nichrome (heating wire)', rho: 1.1e-6, tint: 4 },
] as const
/** R = ρL/A for a round wire: length in m, diameter in mm. */
export const wireResistance = (rho: number, L: number, mm: number) => (rho * L) / (Math.PI * (mm / 2000) ** 2)

/** Brightness (power, as a share of one bulb alone) of equal bulbs on an ideal battery. */
export const bulbPower = (n: number, net: 'series' | 'parallel') => (net === 'series' ? 1 / n ** 2 : 1)

const EPS0 = 8.85e-12
/** Plate capacitor charged with 100 V at 2 mm gap and 100 cm² without filling; then changed with or without the battery. */
export function plates(gapMm: number, areaCm2: number, kappa: number, battery: boolean) {
  const cap = (g: number, a: number, k: number) => (k * EPS0 * a * 1e-4) / (g * 1e-3)
  const C = cap(gapMm, areaCm2, kappa)
  const Q0 = cap(2, 100, 1) * 100
  const V = battery ? 100 : Q0 / C
  const Q = battery ? C * V : Q0
  return { C, V, Q, E: V / (gapMm * 1e-3), U: 0.5 * C * V * V }
}
export const capParallel = (...c: number[]) => c.reduce((a, b) => a + b, 0)
export const capSeries = (...c: number[]) => 1 / c.reduce((a, b) => a + 1 / b, 0)
