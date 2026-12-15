/**
 * Biochemistry models used by the lab. Pure functions, unit-tested in
 * src/__tests__/lab.test.ts. Each one is a standard textbook equation; the
 * assumptions are listed on the module that uses it.
 */

// ---------- Enzyme kinetics ----------

/** Michaelis–Menten: v = Vmax·[S] / (Km + [S]). */
export const mmRate = (s: number, vmax: number, km: number) => (s <= 0 ? 0 : (vmax * s) / (km + s))

/** [S] that gives rate v (inverse of Michaelis–Menten). Infinite when v ≥ Vmax. */
export const substrateFor = (v: number, vmax: number, km: number) => (v >= vmax ? Infinity : (km * v) / (vmax - v))

export type InhibitionKind = 'none' | 'competitive' | 'uncompetitive' | 'noncompetitive' | 'mixed'

export interface Inhibitor {
  kind: InhibitionKind
  /** Inhibitor concentration (same units as the Ki values). */
  i: number
  /** Dissociation constant from free enzyme (E + I ⇌ EI). */
  ki: number
  /** Dissociation constant from the ES complex (ES + I ⇌ ESI). Used by mixed inhibition. */
  kiPrime?: number
}

/** α (scales Km) and α′ (scales [S] term) for the general reversible inhibition model. */
export function alphas(inh: Inhibitor): { a: number; a2: number } {
  const free = 1 + inh.i / inh.ki
  const es = 1 + inh.i / (inh.kiPrime ?? inh.ki)
  switch (inh.kind) {
    case 'competitive':
      return { a: free, a2: 1 }
    case 'uncompetitive':
      return { a: 1, a2: es }
    case 'noncompetitive':
      return { a: free, a2: free }
    case 'mixed':
      return { a: free, a2: es }
    default:
      return { a: 1, a2: 1 }
  }
}

/** Apparent constants with the inhibitor present: Vmax,app = Vmax/α′, Km,app = α·Km/α′. */
export function apparent(vmax: number, km: number, inh: Inhibitor): { vmax: number; km: number } {
  const { a, a2 } = alphas(inh)
  return { vmax: vmax / a2, km: (a * km) / a2 }
}

/** v = Vmax·[S] / (α·Km + α′·[S]). */
export function inhibitedRate(s: number, vmax: number, km: number, inh: Inhibitor): number {
  const { a, a2 } = alphas(inh)
  return s <= 0 ? 0 : (vmax * s) / (a * km + a2 * s)
}

/** Lineweaver–Burk line 1/v = (Km/Vmax)(1/[S]) + 1/Vmax: slope, y-intercept and x-intercept. */
export function lineweaver(vmax: number, km: number): { slope: number; yInt: number; xInt: number } {
  return { slope: km / vmax, yInt: 1 / vmax, xInt: -1 / km }
}

// ---------- Amino acid charge ----------

export interface AminoAcid {
  code: string
  name: string
  /** α-carboxyl pKa. */
  pk1: number
  /** α-amino pKa. */
  pk2: number
  /** Side-chain pKa, if ionizable. */
  pkR?: number
  /** Whether the side chain is an acid (loses H⁺ to become −) or a base (+ when protonated). */
  r?: 'acid' | 'base'
}

/** Free amino acid pKa values at 25 °C, from Lehninger Principles of Biochemistry (Table 3-1). */
export const AMINO_ACIDS: AminoAcid[] = [
  { code: 'Gly', name: 'Glycine', pk1: 2.34, pk2: 9.6 },
  { code: 'Ala', name: 'Alanine', pk1: 2.34, pk2: 9.69 },
  { code: 'Val', name: 'Valine', pk1: 2.32, pk2: 9.62 },
  { code: 'Leu', name: 'Leucine', pk1: 2.36, pk2: 9.6 },
  { code: 'Ile', name: 'Isoleucine', pk1: 2.36, pk2: 9.68 },
  { code: 'Pro', name: 'Proline', pk1: 1.99, pk2: 10.96 },
  { code: 'Phe', name: 'Phenylalanine', pk1: 1.83, pk2: 9.13 },
  { code: 'Trp', name: 'Tryptophan', pk1: 2.38, pk2: 9.39 },
  { code: 'Met', name: 'Methionine', pk1: 2.28, pk2: 9.21 },
  { code: 'Ser', name: 'Serine', pk1: 2.21, pk2: 9.15 },
  { code: 'Thr', name: 'Threonine', pk1: 2.11, pk2: 9.62 },
  { code: 'Asn', name: 'Asparagine', pk1: 2.02, pk2: 8.8 },
  { code: 'Gln', name: 'Glutamine', pk1: 2.17, pk2: 9.13 },
  { code: 'Cys', name: 'Cysteine', pk1: 1.96, pk2: 10.28, pkR: 8.18, r: 'acid' },
  { code: 'Tyr', name: 'Tyrosine', pk1: 2.2, pk2: 9.11, pkR: 10.07, r: 'acid' },
  { code: 'Asp', name: 'Aspartate', pk1: 1.88, pk2: 9.6, pkR: 3.65, r: 'acid' },
  { code: 'Glu', name: 'Glutamate', pk1: 2.19, pk2: 9.67, pkR: 4.25, r: 'acid' },
  { code: 'His', name: 'Histidine', pk1: 1.82, pk2: 9.17, pkR: 6.0, r: 'base' },
  { code: 'Lys', name: 'Lysine', pk1: 2.18, pk2: 8.95, pkR: 10.53, r: 'base' },
  { code: 'Arg', name: 'Arginine', pk1: 2.17, pk2: 9.04, pkR: 12.48, r: 'base' },
]

export const aminoByCode = (code: string) => AMINO_ACIDS.find((a) => a.code === code) ?? AMINO_ACIDS[0]

/** Fraction of an acid group still protonated at this pH (Henderson–Hasselbalch). */
export const protonated = (pH: number, pKa: number) => 1 / (1 + 10 ** (pH - pKa))

/** Average net charge of the free amino acid at this pH. */
export function netCharge(aa: AminoAcid, pH: number): number {
  let q = -(1 - protonated(pH, aa.pk1)) + protonated(pH, aa.pk2)
  if (aa.pkR !== undefined) q += aa.r === 'base' ? protonated(pH, aa.pkR) : -(1 - protonated(pH, aa.pkR))
  return q
}

/** Isoelectric point: the pH where the net charge is zero (found by bisection). */
export function isoelectric(aa: AminoAcid): number {
  let lo = 0
  let hi = 14
  for (let k = 0; k < 60; k++) {
    const mid = (lo + hi) / 2
    if (netCharge(aa, mid) > 0) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

/** Textbook shortcut: average the two pKa values around the neutral form. */
export function pIShortcut(aa: AminoAcid): number {
  if (aa.pkR === undefined) return (aa.pk1 + aa.pk2) / 2
  if (aa.r === 'acid' && (aa.code === 'Asp' || aa.code === 'Glu')) return (aa.pk1 + aa.pkR) / 2
  if (aa.r === 'base') return (aa.pk2 + aa.pkR) / 2
  // Cys and Tyr: side chain pKa sits above the α-carboxyl, the neutral form lies between pK1 and the lower of pK2/pKR.
  return (aa.pk1 + Math.min(aa.pk2, aa.pkR)) / 2
}

// ---------- Hemoglobin ----------

/** Normal adult hemoglobin P50 (mmHg) at pH 7.4, 37 °C, PCO2 40 mmHg (Severinghaus 1979). */
export const P50_NORMAL = 26.8
/** Hill coefficient for adult hemoglobin. */
export const HILL_HB = 2.7
/** Bohr coefficient Δlog P50 / ΔpH for whole blood. */
export const BOHR = -0.48
/** Temperature coefficient Δlog P50 / Δ°C. */
export const TEMP_COEF = 0.024
/** Myoglobin P50 (mmHg), n = 1. */
export const P50_MYOGLOBIN = 2.8
/** Fetal hemoglobin (HbF) P50 (mmHg) at standard conditions. */
export const P50_FETAL = 19

/** Hill equation: fractional saturation = pO2ⁿ / (P50ⁿ + pO2ⁿ). */
export const hill = (po2: number, p50: number, n: number) => (po2 <= 0 ? 0 : po2 ** n / (p50 ** n + po2 ** n))

/** pO2 that gives this saturation (inverse Hill). */
export const po2For = (sat: number, p50: number, n: number) => p50 * (sat / (1 - sat)) ** (1 / n)

/** Plasma pH from PCO2 with bicarbonate fixed at 24 mM: pH = 6.1 + log([HCO3⁻] / (0.03·PCO2)). */
export const pHFromPco2 = (pco2: number, hco3 = 24) => 6.1 + Math.log10(hco3 / (0.03 * pco2))

export type Bpg = 'low' | 'normal' | 'high'
/**
 * 2,3-BPG shift, as a rough multiplier on P50. Teaching approximation, not a
 * fitted curve: high BPG (altitude, chronic anemia) raises P50 by a few mmHg,
 * stored blood that has lost BPG lowers it.
 */
export const BPG_FACTOR: Record<Bpg, number> = { low: 0.8, normal: 1, high: 1.15 }

/** P50 after the Bohr, temperature and 2,3-BPG adjustments. */
export function adjustedP50(pH: number, tempC: number, bpg: Bpg = 'normal', base = P50_NORMAL): number {
  return base * 10 ** (BOHR * (pH - 7.4) + TEMP_COEF * (tempC - 37)) * BPG_FACTOR[bpg]
}

// ---------- Protein folding (two-state) ----------

/** Gas constant in kJ/(mol·K). */
export const R_KJ = 0.008314

/**
 * ΔG of unfolding (kJ/mol) for a two-state protein, with ΔCp taken as zero:
 * ΔG(T) = ΔH·(1 − T/Tm) − m·[denaturant].
 */
export const unfoldingDG = (tempK: number, dH: number, tmK: number, m = 0, den = 0) => dH * (1 - tempK / tmK) - m * den

/** Fraction folded = 1 / (1 + K), K = exp(−ΔG/RT). */
export const fractionFolded = (dG: number, tempK: number) => 1 / (1 + Math.exp(-dG / (R_KJ * tempK)))

/** Denaturant concentration at the midpoint (half unfolded) at this temperature. */
export const midpointDenaturant = (tempK: number, dH: number, tmK: number, m: number) => (m > 0 ? unfoldingDG(tempK, dH, tmK) / m : Infinity)
