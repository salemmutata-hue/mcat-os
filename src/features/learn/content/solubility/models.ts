/** Solubility: model functions for the 5A.3 lessons. Tested in src/__tests__/learn.test.tsx. */
import { bisect } from '@/features/lab/genchem/models'

/** Concentration of `g` grams of a solute (molar mass M) in `mL` of dilute solution; density taken as 1 g/mL. */
export function units(g: number, M: number, mL: number) {
  const mol = g / M
  const water = mL - g
  return { molarity: mol / (mL / 1000), molality: mol / (water / 1000), percent: (g / mL) * 100, ppm: (g / mL) * 1e6, fraction: mol / (mol + water / 18) }
}

/** Salts MaXb with Ksp at 25 °C (rounded reference values; sources differ a little). */
export const SALTS = [
  { id: 'AgCl', a: 1, b: 1, Ksp: 1.8e-10, cat: 'Ag⁺', an: 'Cl⁻' },
  { id: 'PbCl₂', a: 1, b: 2, Ksp: 1.7e-5, cat: 'Pb²⁺', an: 'Cl⁻' },
  { id: 'BaSO₄', a: 1, b: 1, Ksp: 1.1e-10, cat: 'Ba²⁺', an: 'SO₄²⁻' },
  { id: 'CaF₂', a: 1, b: 2, Ksp: 3.9e-11, cat: 'Ca²⁺', an: 'F⁻' },
  { id: 'Mg(OH)₂', a: 1, b: 2, Ksp: 5.6e-12, cat: 'Mg²⁺', an: 'OH⁻' },
]
export const salt = (id: string) => SALTS.find((s) => s.id === id)!

/** Molar solubility when the anion is already there at `common` M. */
export function solubility(id: string, common = 0) {
  const s = salt(id)
  return bisect((x) => (s.a * x) ** s.a * (s.b * x + common) ** s.b - s.Ksp, 0, 10)
}

/** Solubility at a held pH, for salts whose anion is a base. Ka of the anion's acid; OH⁻ is set by the pH. */
export function atPH(id: string, pH: number) {
  const h = 10 ** -pH
  const cap = 1
  if (id === 'Mg(OH)₂') return Math.min(cap, salt(id).Ksp / (1e-14 / h) ** 2)
  if (id === 'CaF₂') return Math.min(cap, ((salt(id).Ksp * (1 + h / 6.8e-4) ** 2) / 4) ** (1 / 3))
  return solubility(id)
}

/** AgCl in ammonia of total concentration c: AgCl + 2 NH₃ ⇌ Ag(NH₃)₂⁺ + Cl⁻, Kf 1.7e7. */
export const KF = 1.7e7
export function inAmmonia(c: number) {
  const { Ksp } = salt('AgCl')
  return bisect((s) => { const free = Math.max(0, c - 2 * s); const ag = Ksp / s; return s - ag - ag * KF * free * free }, 1e-9, 2)
}

/** Separation: 0.010 M each of Ag⁺ and Pb²⁺; what is still dissolved at a chloride concentration. */
export const left = (id: 'AgCl' | 'PbCl₂', cl: number) => { const s = salt(id); return Math.min(0.01, s.Ksp / cl ** s.b) }

/** The passage: solubility in mM, from Ksp; side reactions ignored. */
export const POWDERS = [
  { id: 'X', water: '0.013', acid: '0.013', salt: 'under 0.001', ammonia: '50' },
  { id: 'Y', water: '0.21', acid: '0.39', salt: '0.21', ammonia: '0.21' },
  { id: 'Z', water: '0.11', acid: 'over 1,000', salt: '0.11', ammonia: 'under 0.001' },
]
