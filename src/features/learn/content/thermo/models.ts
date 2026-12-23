/** Heat, work, entropy and free energy for the 5E.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** How much longer (mm) a rod of L metres gets; alpha in 10⁻⁶ per kelvin. */
export const METALS = [{ id: 'invar', label: 'invar', a: 1.2 }, { id: 'steel', label: 'steel', a: 12 }, { id: 'aluminum', label: 'aluminum', a: 23 }]
export const stretch = (alpha: number, L: number, dT: number) => alpha * 1e-6 * L * dT * 1000

export type Path = 'isobaric' | 'isothermal' | 'adiabatic' | 'isochoric'
/** One mole-like sample from 4 atm and 2 L. Pressure at volume V on each path (monatomic ideal gas). */
export const pressure = (p: Path, V: number) => (p === 'isobaric' ? 4 : p === 'isothermal' ? 8 / V : 4 * (2 / V) ** (5 / 3))
/** Work done BY the gas (joules) from 2 L to V. */
export const workBy = (p: Path, V: number) => 101.3 * (p === 'isochoric' ? 0 : p === 'isobaric' ? 4 * (V - 2) : p === 'isothermal' ? 8 * Math.log(V / 2) : 1.5 * (8 - pressure('adiabatic', V) * V))

/** Final temperature when two things swap heat and nothing is lost. */
export const mix = (m1: number, c1: number, T1: number, m2: number, c2: number, T2: number) => (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2)
export const SOLIDS = [{ id: 'gold', c: 0.13 }, { id: 'copper', c: 0.39 }, { id: 'aluminum', c: 0.9 }]
export const WATER_C = 4.18

/** One gram of water at 1 atm, starting as ice at −20 °C: J needed for each stretch. */
export const STRETCHES = [
  { name: 'ice gets warmer', J: 42, T0: -20, T1: 0 }, { name: 'ice melts', J: 334, T0: 0, T1: 0 }, { name: 'water gets warmer', J: 418, T0: 0, T1: 100 },
  { name: 'water boils', J: 2260, T0: 100, T1: 100 }, { name: 'steam gets hotter', J: 80, T0: 100, T1: 140 },
]
export const TOTAL = STRETCHES.reduce((s, x) => s + x.J, 0)
export function heated(q: number) {
  let left = q
  for (const s of STRETCHES) { if (left <= s.J) return { T: s.T0 + ((s.T1 - s.T0) * left) / s.J, name: s.name }; left -= s.J }
  return { T: 140, name: 'steam gets hotter' }
}

/** A schematic phase diagram on a 0 to 100 grid: triple point at (35, 25), critical point at (85, 80). */
export const melt = (y: number, water: boolean) => 35 + ((y - 25) / 75) * (water ? -8 : 12)
export const vapor = (x: number) => (x < 35 ? 25 * (x / 35) ** 2 : 25 + 55 * ((x - 35) / 50) ** 1.4)
export const phase = (x: number, y: number, water: boolean) => (x > 85 && y > 80 ? 'supercritical' : x > 85 || y < vapor(x) ? 'gas' : y >= 25 && x > melt(y, water) ? 'liquid' : 'solid')

/** Bond energies in kJ/mol for hydrogen + chlorine and methane + oxygen: [broken, formed]. */
export const BONDS = { hcl: [436 + 242, 2 * 431], methane: [4 * 413 + 2 * 498, 2 * 799 + 4 * 463] }
/** Chance (%) that all n gas particles are in the left half. */
export const allLeft = (n: number) => 100 * 0.5 ** n
/** The passage. 100 g of water, 4.2 J/(g·°C). Practice data. */
export const SALTS = [{ id: 'X', mol: 0.1, end: 19 }, { id: 'Y', mol: 0.05, end: 30 }, { id: 'Z', mol: 0.1, end: 25 }]
export const molar = (mol: number, end: number) => (-100 * 4.2 * (end - 25)) / mol / 1000
