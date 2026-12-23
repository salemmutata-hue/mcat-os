/** Titration: model functions for the 5A.4 lessons. Tested in src/__tests__/learn.test.tsx. */
import { bisect, titrationPH, type Titration } from '@/features/lab/genchem/models'

/** The three textbook cases: 25 mL of 0.10 M, titrated with 0.10 M. */
export const CASES: (Titration & { id: string; name: string; tint: number })[] = [
  { id: 'ss', name: 'Strong acid + NaOH', tint: 7, analyte: 'strongAcid', ca: 0.1, va: 25, ct: 0.1, pK: 0 },
  { id: 'ws', name: 'Weak acid + NaOH', tint: 5, analyte: 'weakAcid', ca: 0.1, va: 25, ct: 0.1, pK: 4.76 },
  { id: 'wb', name: 'Weak base + HCl', tint: 1, analyte: 'weakBase', ca: 0.1, va: 25, ct: 0.1, pK: 4.75 },
]
export const curve = (id: string, v: number) => titrationPH(CASES.find((c) => c.id === id)!, v)

export const INDICATORS = [
  { id: 'mo', name: 'Methyl orange', lo: 3.1, hi: 4.4, a: 'red', b: 'yellow', ta: 7, tb: 6 },
  { id: 'btb', name: 'Bromothymol blue', lo: 6, hi: 7.6, a: 'yellow', b: 'blue', ta: 6, tb: 1 },
  { id: 'pp', name: 'Phenolphthalein', lo: 8.2, hi: 10, a: 'colorless', b: 'pink', ta: 12, tb: 3 },
]

/** Titrant volume (mL) at which a case reaches a pH. */
export const volumeAt = (id: string, pH: number) => {
  const down = id === 'wb'
  return bisect((v) => (curve(id, v) - pH) * (down ? -1 : 1), 0, 50)
}

/** Polyprotic acids: 25 mL of 0.10 M with 0.10 M NaOH, charge balance over all steps. `z` is the charge of the fully protonated form. */
export const POLY = [
  { id: 'h3po4', name: 'Phosphoric acid', pKa: [2.15, 7.2, 12.35], z: 0, tint: 7 },
  { id: 'h2co3', name: 'Carbonic acid', pKa: [6.35, 10.33], z: 0, tint: 5 },
  { id: 'gly', name: 'Glycine (from low pH)', pKa: [2.34, 9.6], z: 1, tint: 1 },
]
export function polyPH(id: string, v: number) {
  const { pKa, z } = POLY.find((p) => p.id === id)!
  const c = (0.1 * 25) / (25 + v)
  const na = (0.1 * v) / (25 + v)
  const cl = z * c
  return bisect((pH) => {
    const h = 10 ** -pH
    let term = 1
    let sum = 1
    let lost = 0
    pKa.forEach((k, i) => { term *= 10 ** -k / h; sum += term; lost += (i + 1) * term })
    return h + na + (z - lost / sum) * c - 1e-14 / h - cl
  }, 0, 14)
}

/** Fe²⁺ titrated with Ce⁴⁺: voltage against the standard hydrogen electrode. 25 mL of 0.10 M each way. */
export const E_FE = 0.77
export const E_CE = 1.61
export function redoxE(v: number) {
  const x = Math.min(49.99, Math.max(0.05, v))
  if (Math.abs(x - 25) < 0.005) return (E_FE + E_CE) / 2
  return x < 25 ? E_FE + 0.0592 * Math.log10(x / (25 - x)) : E_CE + 0.0592 * Math.log10((x - 25) / 25)
}

/** The passage: 0.244 g of a solid monoprotic acid in 25 mL, titrated with 0.100 M NaOH; equivalence at 20.0 mL. */
export const UNKNOWN: Titration = { analyte: 'weakAcid', ca: 0.08, va: 25, ct: 0.1, pK: 4.2 }
export const unknownPH = (v: number) => titrationPH(UNKNOWN, v)
