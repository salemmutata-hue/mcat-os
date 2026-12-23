/** Stoichiometry used by the 4E.5 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

export const AVOGADRO = 6.022e23
export const MASS: Record<string, number> = { H: 1.008, C: 12.011, N: 14.007, O: 15.999, Na: 22.99, Mg: 24.305, S: 32.06, Cl: 35.45, K: 39.098, Ca: 40.078, Mn: 54.938, Fe: 55.845, Cu: 63.546 }

export type Atoms = Record<string, number>
/** Reads a formula such as Ca(OH)2 or C6H12O6. */
export function atomsOf(formula: string): Atoms {
  const stack: Atoms[] = [{}]
  const add = (into: Atoms, from: Atoms, times: number) => { for (const [k, v] of Object.entries(from)) into[k] = (into[k] ?? 0) + v * times }
  for (const [, el, n, open, close, m] of formula.matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
    if (el) add(stack[stack.length - 1], { [el]: 1 }, Number(n || 1))
    else if (open) stack.push({})
    else if (close) { const inner = stack.pop()!; add(stack[stack.length - 1], inner, Number(m || 1)) }
  }
  return stack[0]
}
export const molarMass = (formula: string) => Object.entries(atomsOf(formula)).reduce((s, [el, n]) => s + MASS[el] * n, 0)
export const percentMass = (formula: string) => Object.entries(atomsOf(formula)).map(([el, n]) => ({ el, n, percent: (100 * MASS[el] * n) / molarMass(formula) }))

/** Smallest whole-number ratio from masses (or percentages) of each element. */
export function empirical(masses: Atoms): Atoms {
  const moles = Object.entries(masses).map(([el, g]) => [el, g / MASS[el]] as const)
  const least = Math.min(...moles.map(([, m]) => m))
  for (let k = 1; k <= 6; k++) {
    const r = moles.map(([el, m]) => [el, (m / least) * k] as const)
    if (r.every(([, v]) => Math.abs(v - Math.round(v)) < 0.07 * k ** 0.5)) return Object.fromEntries(r.map(([el, v]) => [el, Math.round(v)]))
  }
  return Object.fromEntries(moles.map(([el, m]) => [el, Math.round(m / least)]))
}

export interface Reaction {
  id: string
  name: string
  left: string[]
  right: string[]
  answer: number[]
}
export const REACTIONS: Reaction[] = [
  { id: 'water', name: 'Making water', left: ['H2', 'O2'], right: ['H2O'], answer: [2, 1, 2] },
  { id: 'methane', name: 'Burning methane', left: ['CH4', 'O2'], right: ['CO2', 'H2O'], answer: [1, 2, 1, 2] },
  { id: 'ammonia', name: 'Making ammonia', left: ['N2', 'H2'], right: ['NH3'], answer: [1, 3, 2] },
  { id: 'rust', name: 'Rusting', left: ['Fe', 'O2'], right: ['Fe2O3'], answer: [4, 3, 2] },
  { id: 'sugar', name: 'Burning glucose', left: ['C6H12O6', 'O2'], right: ['CO2', 'H2O'], answer: [1, 6, 6, 6] },
]
export function sideTotals(formulas: string[], coefficients: number[]): Atoms {
  const out: Atoms = {}
  formulas.forEach((f, i) => { for (const [el, n] of Object.entries(atomsOf(f))) out[el] = (out[el] ?? 0) + n * coefficients[i] })
  return out
}
export function isBalanced(r: Reaction, c: number[]): boolean {
  const a = sideTotals(r.left, c)
  const b = sideTotals(r.right, c.slice(r.left.length))
  return Object.keys(a).every((el) => a[el] === b[el])
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const isSimplest = (c: number[]) => c.reduce(gcd) === 1

/** N₂ + 3 H₂ → 2 NH₃, in moles. */
export function ammonia(n2: number, h2: number) {
  const runs = Math.min(n2, h2 / 3)
  return { made: runs * 2, leftN2: n2 - runs, leftH2: h2 - runs * 3, limiting: n2 < h2 / 3 ? 'N₂' : n2 > h2 / 3 ? 'H₂' : null }
}
export const percentYield = (actual: number, theoretical: number) => (100 * actual) / theoretical

export const SUBSTANCES = [
  { id: 'ethanol', name: 'Ethanol', density: 0.79, tint: 5 }, { id: 'ice', name: 'Ice', density: 0.92, tint: 10 }, { id: 'blood', name: 'Whole blood', density: 1.06, tint: 7 }, { id: 'aluminum', name: 'Aluminum', density: 2.7, tint: 12 }, { id: 'gold', name: 'Gold', density: 19.3, tint: 6 },
]

export const PREFIXES = [
  { id: 'k', name: 'kilo', power: 3, like: 'a liter of water has a mass of 1 kilogram' }, { id: 'base', name: 'no prefix', power: 0, like: 'a paper clip is about 1 gram' }, { id: 'd', name: 'deci', power: -1, like: 'blood sugar is given per deciliter' }, { id: 'c', name: 'centi', power: -2, like: 'a fingernail is about 1 centimeter wide' }, { id: 'm', name: 'milli', power: -3, like: 'a teaspoon holds about 5 milliliters' }, { id: 'u', name: 'micro', power: -6, like: 'a red blood cell is about 8 micrometers wide' }, { id: 'n', name: 'nano', power: -9, like: 'the DNA helix is about 2 nanometers wide' }, { id: 'p', name: 'pico', power: -12, like: 'atoms have radii of about 100 picometers' },
]

/** Compounds with the oxidation number of each element; the total must equal the charge. */
export const OXIDATION: { id: string; formula: string; show: string; charge: number; numbers: Record<string, number>; note: string }[] = [
  { id: 'water', formula: 'H2O', show: 'H₂O', charge: 0, numbers: { H: 1, O: -2 }, note: 'The standard case: H is +1 and O is −2.' },
  { id: 'peroxide', formula: 'H2O2', show: 'H₂O₂', charge: 0, numbers: { H: 1, O: -1 }, note: 'A peroxide: two oxygens share a bond, so each is only −1.' },
  { id: 'hydride', formula: 'NaH', show: 'NaH', charge: 0, numbers: { Na: 1, H: -1 }, note: 'With a metal, hydrogen takes the electron and is −1.' },
  { id: 'sulfate', formula: 'SO4', show: 'SO₄²⁻', charge: -2, numbers: { S: 6, O: -2 }, note: 'Four oxygens make −8. The total must be −2, so sulfur is +6.' },
  { id: 'permanganate', formula: 'MnO4', show: 'MnO₄⁻', charge: -1, numbers: { Mn: 7, O: -2 }, note: 'Manganese at +7 is starved of electrons, so permanganate is a strong oxidizing agent.' },
  { id: 'ammonium', formula: 'NH4', show: 'NH₄⁺', charge: 1, numbers: { N: -3, H: 1 }, note: 'Four hydrogens make +4. The total must be +1, so nitrogen is −3.' },
  { id: 'oxygen', formula: 'O2', show: 'O₂', charge: 0, numbers: { O: 0 }, note: 'A pure element is always 0.' },
]
