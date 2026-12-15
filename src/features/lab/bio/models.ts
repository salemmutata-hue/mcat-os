/**
 * Physiology models used by the lab. Pure functions, unit-tested in
 * src/__tests__/labBio.test.tsx. Textbook equations and typical adult values.
 */

// ---------- Membrane transport ----------

/** Simple diffusion (Fick): J = P · A · ΔC. Linear, never saturates. */
export const fick = (P: number, A: number, dC: number) => P * A * dC

/** Carrier-mediated (facilitated) transport saturates like an enzyme: J = Jmax · C / (Kt + C). */
export const carrier = (Jmax: number, Kt: number, C: number) => (C <= 0 ? 0 : (Jmax * C) / (Kt + C))

/** RT/F · ln(10) in mV at body temperature (37 °C). */
export const NERNST_37 = (8.314 * 310.15 * Math.LN10 * 1000) / 96485

/** Nernst equilibrium potential (mV) at 37 °C. */
export const nernstIon = (z: number, out: number, inn: number) => (NERNST_37 / z) * Math.log10(out / inn)

export interface Ions {
  kOut: number
  kIn: number
  naOut: number
  naIn: number
  clOut: number
  clIn: number
}

/** Typical mammalian neuron (mM). */
export const ION_DEFAULTS: Ions = { kOut: 5, kIn: 140, naOut: 145, naIn: 15, clOut: 110, clIn: 10 }

/** Goldman–Hodgkin–Katz resting potential (mV) with relative permeabilities. */
export function ghk(c: Ions, pK = 1, pNa = 0.04, pCl = 0.45): number {
  return NERNST_37 * Math.log10((pK * c.kOut + pNa * c.naOut + pCl * c.clIn) / (pK * c.kIn + pNa * c.naIn + pCl * c.clOut))
}

// ---------- Osmosis ----------

export interface Solute {
  id: string
  label: string
  /** van 't Hoff factor (ideal dissociation). */
  i: number
  /** Crosses the membrane freely, so it does not change cell volume at equilibrium. */
  permeant: boolean
}

export const SOLUTES: Solute[] = [
  { id: 'nacl', label: 'NaCl', i: 2, permeant: false },
  { id: 'glucose', label: 'Glucose', i: 1, permeant: false },
  { id: 'cacl2', label: 'CaCl₂', i: 3, permeant: false },
  { id: 'urea', label: 'Urea', i: 1, permeant: true },
]

/** Plasma osmolarity (mOsm/L). */
export const PLASMA_OSM = 290
/** Fraction of red-cell volume that is not water (does not shrink or swell). Approximate. */
export const NON_OSMOTIC = 0.4

export const osmolarity = (s: Solute, mM: number) => s.i * mM
/** Effective (tonicity-producing) osmolarity: permeant solutes don't count. */
export const effectiveOsm = (s: Solute, mM: number) => (s.permeant ? 0 : s.i * mM)

/** Osmotic pressure π = iMRT (atm), M in mol/L, T in K. */
export const osmoticPressure = (osmPerL: number, T = 310.15) => osmPerL * 0.082057 * T

/** Boyle–van 't Hoff: relative cell volume after equilibrating with an outside effective osmolarity. */
export function cellVolume(outsideEffectiveOsm: number, inside = PLASMA_OSM, b = NON_OSMOTIC): number {
  if (outsideEffectiveOsm <= 0) return Infinity
  return b + (1 - b) * (inside / outsideEffectiveOsm)
}

export const tonicity = (eff: number): 'hypotonic' | 'isotonic' | 'hypertonic' => (Math.abs(eff - PLASMA_OSM) <= 10 ? 'isotonic' : eff < PLASMA_OSM ? 'hypotonic' : 'hypertonic')
/** Red cells begin to burst below roughly 150 mOsm/L effective (≈0.45% NaCl). Approximate. */
export const LYSIS_OSM = 150

// ---------- Cardiovascular ----------

/** Arterial compliance used to turn stroke volume into pulse pressure (mL/mmHg). Approximate. */
export const COMPLIANCE = 1.5

export interface Heart {
  hr: number
  edv: number
  esv: number
  /** Total peripheral resistance in mmHg·min/L. */
  tpr: number
}

export interface HeartOut {
  sv: number
  ef: number
  /** Cardiac output, L/min. */
  co: number
  map: number
  pp: number
  sbp: number
  dbp: number
}

export function heart(h: Heart): HeartOut {
  const sv = Math.max(h.edv - h.esv, 0)
  const co = (h.hr * sv) / 1000
  const map = co * h.tpr
  const pp = sv / COMPLIANCE
  return { sv, ef: h.edv > 0 ? sv / h.edv : 0, co, map, pp, sbp: map + (2 * pp) / 3, dbp: map - pp / 3 }
}

/** MAP estimate from cuff pressures. */
export const mapFromCuff = (sbp: number, dbp: number) => dbp + (sbp - dbp) / 3

/** Poiseuille: resistance scales as 1/r⁴. Relative resistance for a radius factor. */
export const relResistance = (radiusFactor: number) => 1 / radiusFactor ** 4

// ---------- Endocrine feedback ----------

export type Axis = 'hpa' | 'hpt'
export const AXES: Record<Axis, { hyp: string; pit: string; gland: string; glandName: string }> = {
  hpa: { hyp: 'CRH', pit: 'ACTH', gland: 'Cortisol', glandName: 'adrenal cortex' },
  hpt: { hyp: 'TRH', pit: 'TSH', gland: 'T₃/T₄', glandName: 'thyroid' },
}

export type Lesion = 'none' | 'glandFailure' | 'glandTumor' | 'pitFailure' | 'pitTumor' | 'hypFailure' | 'exogenous'

export const LESIONS: { id: Lesion; label: string }[] = [
  { id: 'none', label: 'Healthy' },
  { id: 'glandFailure', label: 'Primary: gland fails' },
  { id: 'glandTumor', label: 'Primary: gland tumour secretes' },
  { id: 'pitFailure', label: 'Secondary: pituitary fails' },
  { id: 'pitTumor', label: 'Secondary: pituitary tumour secretes' },
  { id: 'hypFailure', label: 'Tertiary: hypothalamus fails' },
  { id: 'exogenous', label: 'Taking the hormone as a drug' },
]

export interface AxisLevels {
  hyp: number
  pit: number
  /** Hormone made by the gland itself. */
  gland: number
  /** Gland hormone plus any taken as a drug (what the body feels). */
  total: number
}

/**
 * Three-level negative-feedback loop in arbitrary units (healthy = 1, 1, 1).
 * Each level is stimulated by the one above and inhibited by the total end hormone.
 */
export function axisSteadyState(lesion: Lesion, dose = 2): AxisLevels {
  const hypGain = lesion === 'hypFailure' ? 0.4 : 2
  const pitGain = lesion === 'pitFailure' ? 0.4 : 2
  const glandGain = lesion === 'glandFailure' ? 0.2 : 1
  const exo = lesion === 'exogenous' ? dose : 0
  let hyp = 1
  let pit = 1
  let gland = 1
  for (let k = 0; k < 400; k++) {
    const total = gland + exo
    const inhib = 1 + total
    const nh = hypGain / inhib
    const np = lesion === 'pitTumor' ? 3 : (pitGain * nh) / inhib
    const ng = lesion === 'glandTumor' ? 3 : glandGain * np
    hyp = 0.5 * hyp + 0.5 * nh
    pit = 0.5 * pit + 0.5 * np
    gland = 0.5 * gland + 0.5 * ng
  }
  return { hyp, pit, gland, total: gland + exo }
}

/** ↑, ↓ or normal compared with the healthy level of 1. */
export const arrow = (v: number) => (v > 1.1 ? '↑' : v < 0.9 ? '↓' : 'normal')

// ---------- Respiratory ----------

export interface Breathing {
  rr: number
  /** Tidal volume, mL. */
  vt: number
  /** Dead space, mL. */
  vd: number
  fio2: number
  /** Barometric pressure, mmHg. */
  patm: number
  /** CO₂ production, mL/min. */
  vco2: number
  hco3: number
}

export const BREATHING_DEFAULTS: Breathing = { rr: 12, vt: 500, vd: 150, fio2: 0.21, patm: 760, vco2: 200, hco3: 24 }

export interface BreathingOut {
  /** Minute ventilation, L/min. */
  ve: number
  /** Alveolar ventilation, L/min. */
  va: number
  paco2: number
  pao2: number
  ph: number
}

/** Alveolar ventilation equation, alveolar gas equation and Henderson–Hasselbalch (R = 0.8, PH₂O = 47). */
export function breathe(b: Breathing): BreathingOut {
  const ve = (b.rr * b.vt) / 1000
  const va = (b.rr * Math.max(b.vt - b.vd, 0)) / 1000
  const paco2 = va > 0 ? (0.863 * b.vco2) / va : Infinity
  const pao2 = b.fio2 * (b.patm - 47) - paco2 / 0.8
  const ph = 6.1 + Math.log10(b.hco3 / (0.03 * paco2))
  return { ve, va, paco2, pao2, ph }
}

/** Barometric pressure (mmHg) at altitude h (m), isothermal approximation. */
export const pressureAtAltitude = (h: number) => 760 * Math.exp(-h / 8434)

// ---------- Kidney ----------

export interface Glomerulus {
  /** Mean arterial pressure, mmHg. */
  pa: number
  /** Afferent and efferent arteriole resistance, × normal. */
  ra: number
  re: number
  /** Bowman's space hydrostatic pressure, mmHg. */
  pbs: number
  /** Glomerular capillary oncotic pressure, mmHg. */
  pi: number
  /** Filtration coefficient, mL/min/mmHg. */
  kf: number
}

export const KIDNEY_DEFAULTS: Glomerulus = { pa: 100, ra: 1, re: 1, pbs: 15, pi: 30, kf: 12.5 }

/** Renal venous pressure, mmHg, and the normal arteriole resistance (mmHg per mL/min) that gives RPF 650 and PGC 55. */
const PV = 10
const R0 = 45 / 650

export interface KidneyOut {
  /** Renal plasma flow, mL/min. */
  rpf: number
  pgc: number
  nfp: number
  gfr: number
  ff: number
}

export function kidney(g: Glomerulus): KidneyOut {
  const rpf = (g.pa - PV) / (R0 * (g.ra + g.re))
  const pgc = g.pa - rpf * R0 * g.ra
  const nfp = pgc - g.pbs - g.pi
  const gfr = Math.max(g.kf * nfp, 0)
  return { rpf, pgc, nfp, gfr, ff: rpf > 0 ? gfr / rpf : 0 }
}

/** Clearance C = U·V / P. */
export const clearance = (u: number, v: number, p: number) => (u * v) / p
