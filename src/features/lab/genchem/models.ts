/**
 * General chemistry models used by the lab. Pure functions, unit-tested in
 * src/__tests__/labGenchem.test.ts. Aqueous work is at 25 °C (Kw = 1.0e-14)
 * with activities taken as concentrations.
 */

export const KW = 1e-14
/** Gas constant in J/(mol·K). */
export const R = 8.314
/** Gas constant in L·atm/(mol·K). */
export const R_ATM = 0.08206
/** Faraday constant (C/mol). */
export const F = 96485

/** Finds x in [lo, hi] where f changes sign (f increasing or decreasing), by bisection. */
export function bisect(f: (x: number) => number, lo: number, hi: number, iters = 200): number {
  let flo = f(lo)
  for (let k = 0; k < iters; k++) {
    const mid = (lo + hi) / 2
    const fm = f(mid)
    if (fm === 0) return mid
    if (Math.sign(fm) === Math.sign(flo)) {
      lo = mid
      flo = fm
    } else hi = mid
  }
  return (lo + hi) / 2
}

// ---------- Acids, bases, buffers, titrations (charge balance) ----------

/**
 * A solution holding a monoprotic weak acid system (total acid+conjugate base
 * cA, Ka), a weak base system (total cB, Kb) and spectator ions: `na` is the
 * net strong-base cation minus strong-acid anion (Na⁺ − Cl⁻). Solves the
 * charge balance [H⁺] + [Na⁺] + [BH⁺] = [OH⁻] + [A⁻] + [Cl⁻] for pH.
 */
export interface Mix {
  cA?: number
  Ka?: number
  cB?: number
  Kb?: number
  /** Net strong cation − strong anion (M). */
  na?: number
}

export function solvePH(m: Mix): number {
  const { cA = 0, Ka = 1, cB = 0, Kb = 1, na = 0 } = m
  const Kab = KW / Kb
  const balance = (pH: number) => {
    const h = 10 ** -pH
    const oh = KW / h
    const aMinus = cA * (Ka / (Ka + h))
    const bhPlus = cB * (h / (h + Kab))
    return h + na + bhPlus - oh - aMinus
  }
  // balance falls as pH rises
  return bisect(balance, -2, 16)
}

/** pH of a weak (or strong, Ka ≫ 1) acid at concentration c. */
export const acidPH = (c: number, Ka: number) => solvePH({ cA: c, Ka })
/** pH of a weak base at concentration c. */
export const basePH = (c: number, Kb: number) => solvePH({ cB: c, Kb })

/** Percent of a weak acid ionized at its own pH. */
export function percentIonized(c: number, Ka: number): number {
  const h = 10 ** -acidPH(c, Ka)
  return (Ka / (Ka + h)) * 100
}

/** Textbook shortcut [H⁺] ≈ √(Ka·C) (valid when ionization is under ~5%). */
export const shortcutPH = (c: number, Ka: number) => -Math.log10(Math.sqrt(Ka * c))

export type Analyte = 'strongAcid' | 'weakAcid' | 'weakBase'

export interface Titration {
  analyte: Analyte
  /** Analyte concentration (M). */
  ca: number
  /** Analyte volume (mL). */
  va: number
  /** Titrant concentration (M): NaOH for acids, HCl for the base. */
  ct: number
  /** pKa of the weak acid, or pKb of the weak base. */
  pK: number
}

/** pH after adding v mL of titrant. */
export function titrationPH(t: Titration, v: number): number {
  const total = (t.va + v) / 1000
  const analyte = (t.ca * t.va) / 1000 / total
  const titrant = (t.ct * v) / 1000 / total
  if (t.analyte === 'weakBase') return solvePH({ cB: analyte, Kb: 10 ** -t.pK, na: -titrant })
  const Ka = t.analyte === 'strongAcid' ? 1e8 : 10 ** -t.pK
  return solvePH({ cA: analyte, Ka, na: titrant })
}

/** Titrant volume (mL) at the equivalence point. */
export const equivalenceVolume = (t: Titration) => (t.ca * t.va) / t.ct

/** Henderson–Hasselbalch: pH = pKa + log([A⁻]/[HA]). */
export const hh = (pKa: number, base: number, acid: number) => pKa + Math.log10(base / acid)

/** Buffer: pH after adding strong acid (negative) or strong base (positive), in mol per litre of buffer. */
export function bufferPH(pKa: number, acid: number, base: number, added: number): number {
  return solvePH({ cA: acid + base, Ka: 10 ** -pKa, na: base + added })
}

// ---------- Equilibrium: A + B ⇌ C ----------

/** Equilibrium concentrations for A + B ⇌ C with Kc, from starting amounts. */
export function equilibriumABC(K: number, a0: number, b0: number, c0: number): { a: number; b: number; c: number; x: number } {
  // x = amount of C formed (can be negative = C breaks down)
  const lo = -c0
  const hi = Math.min(a0, b0)
  const f = (x: number) => K * (a0 - x) * (b0 - x) - (c0 + x)
  const x = lo === hi ? 0 : bisect(f, lo, hi)
  return { a: a0 - x, b: b0 - x, c: c0 + x, x }
}

/** Reaction quotient Q = [C]/([A][B]). */
export const quotientABC = (a: number, b: number, c: number) => (a * b > 0 ? c / (a * b) : Infinity)

/** Time course for A + B ⇌ C with rate = kf[A][B] − kr[C] (Euler steps). */
export function timeCourseABC(kf: number, kr: number, a0: number, b0: number, c0: number, tEnd: number, steps = 400) {
  const out: { t: number; a: number; b: number; c: number }[] = []
  let a = a0
  let b = b0
  let c = c0
  const dt = tEnd / steps
  // Sub-steps keep the explicit Euler step stable for stiff settings.
  const sub = 20
  for (let i = 0; i <= steps; i++) {
    out.push({ t: i * dt, a, b, c })
    for (let s = 0; s < sub; s++) {
      const r = kf * a * b - kr * c
      const d = Math.max(Math.min(r * (dt / sub), Math.min(a, b)), -c)
      a -= d
      b -= d
      c += d
    }
  }
  return out
}

// ---------- Le Chatelier: N2O4(g) ⇌ 2 NO2(g) ----------

/** Kp (atm) for N2O4 ⇌ 2 NO2 at 298 K, and the standard enthalpy (kJ/mol). */
export const KP_298 = 0.148
export const DH_N2O4 = 57.2

/** Van 't Hoff: K at temperature T from K at T0 (constant ΔH). */
export const vantHoff = (K0: number, dHkJ: number, T0: number, T: number) => K0 * Math.exp((-dHkJ * 1000) / R * (1 / T - 1 / T0))

export interface GasState {
  /** Moles of N2O4. */
  n2o4: number
  /** Moles of NO2. */
  no2: number
  /** Moles of inert gas (argon). */
  inert: number
  /** Volume (L). */
  V: number
  /** Temperature (K). */
  T: number
}

/** Partial pressures (atm) from moles, V and T. */
export function pressures(s: GasState): { n2o4: number; no2: number; inert: number; total: number } {
  const k = (R_ATM * s.T) / s.V
  const p = { n2o4: s.n2o4 * k, no2: s.no2 * k, inert: s.inert * k }
  return { ...p, total: p.n2o4 + p.no2 + p.inert }
}

/** Moves the mixture to equilibrium at its V and T: N2O4 → 2 NO2 by ξ mol. */
export function equilibrate(s: GasState): GasState {
  const K = vantHoff(KP_298, DH_N2O4, 298, s.T)
  const k = (R_ATM * s.T) / s.V
  const f = (xi: number) => K * (s.n2o4 - xi) * k - ((s.no2 + 2 * xi) * k) ** 2
  const xi = bisect(f, -s.no2 / 2, s.n2o4)
  return { ...s, n2o4: s.n2o4 - xi, no2: s.no2 + 2 * xi }
}

export const qp = (s: GasState) => {
  const p = pressures(s)
  return p.n2o4 > 0 ? p.no2 ** 2 / p.n2o4 : Infinity
}

// ---------- Gas laws ----------

/** Ideal gas pressure (atm). */
export const idealP = (n: number, T: number, V: number) => (n * R_ATM * T) / V

/** van der Waals pressure (atm): P = nRT/(V − nb) − a n²/V². */
export const vdwP = (n: number, T: number, V: number, a: number, b: number) => (n * R_ATM * T) / (V - n * b) - (a * n * n) / (V * V)

/** van der Waals constants (a in L²·atm/mol², b in L/mol). */
export const VDW = {
  CO2: { a: 3.59, b: 0.0427 },
  He: { a: 0.0341, b: 0.0237 },
  H2O: { a: 5.46, b: 0.0305 },
} as const

/** Root-mean-square speed (m/s): √(3RT/M), M in kg/mol. */
export const vrms = (T: number, Mkg: number) => Math.sqrt((3 * R * T) / Mkg)

// ---------- Thermodynamics ----------

/** ΔG (kJ/mol) = ΔH − TΔS, with ΔH in kJ/mol and ΔS in J/(mol·K). */
export const gibbs = (dH: number, dS: number, T: number) => dH - (T * dS) / 1000

/** Temperature (K) where ΔG = 0. */
export const crossover = (dH: number, dS: number) => (dS === 0 ? Infinity : (dH * 1000) / dS)

/** K from ΔG° (kJ/mol): K = exp(−ΔG°/RT). */
export const kFromG = (dG: number, T: number) => Math.exp((-dG * 1000) / (R * T))

export type Quadrant = 'always' | 'never' | 'lowT' | 'highT'
export function quadrant(dH: number, dS: number): Quadrant {
  if (dH < 0 && dS > 0) return 'always'
  if (dH > 0 && dS < 0) return 'never'
  if (dH < 0) return 'lowT'
  return 'highT'
}

// ---------- Electrochemistry ----------

export interface HalfCell {
  id: string
  /** Oxidized form, e.g. "Cu²⁺". */
  ion: string
  /** Reduced form, e.g. "Cu". */
  metal: string
  /** Electrons in the half-reaction. */
  n: number
  /** Standard reduction potential (V vs SHE, 25 °C). */
  e0: number
}

/** Standard reduction potentials, 25 °C (CRC Handbook of Chemistry and Physics). */
export const HALF_CELLS: HalfCell[] = [
  { id: 'Mg', ion: 'Mg²⁺', metal: 'Mg', n: 2, e0: -2.37 },
  { id: 'Al', ion: 'Al³⁺', metal: 'Al', n: 3, e0: -1.66 },
  { id: 'Zn', ion: 'Zn²⁺', metal: 'Zn', n: 2, e0: -0.76 },
  { id: 'Fe', ion: 'Fe²⁺', metal: 'Fe', n: 2, e0: -0.44 },
  { id: 'Ni', ion: 'Ni²⁺', metal: 'Ni', n: 2, e0: -0.25 },
  { id: 'Pb', ion: 'Pb²⁺', metal: 'Pb', n: 2, e0: -0.13 },
  { id: 'H', ion: 'H⁺', metal: 'H₂', n: 1, e0: 0 },
  { id: 'Cu', ion: 'Cu²⁺', metal: 'Cu', n: 2, e0: 0.34 },
  { id: 'Ag', ion: 'Ag⁺', metal: 'Ag', n: 1, e0: 0.8 },
  { id: 'Au', ion: 'Au³⁺', metal: 'Au', n: 3, e0: 1.5 },
]

export const halfCell = (id: string) => HALF_CELLS.find((h) => h.id === id) ?? HALF_CELLS[0]

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const lcm = (a: number, b: number) => (a * b) / gcd(a, b)

export interface Cell {
  anode: HalfCell
  cathode: HalfCell
  /** Electrons transferred in the balanced reaction. */
  n: number
  e0: number
}

/** Cell with the given anode (oxidation) and cathode (reduction). */
export function cell(anodeId: string, cathodeId: string): Cell {
  const anode = halfCell(anodeId)
  const cathode = halfCell(cathodeId)
  return { anode, cathode, n: lcm(anode.n, cathode.n), e0: cathode.e0 - anode.e0 }
}

/** Q for the balanced reaction: [anode ion]^(n/n_a) / [cathode ion]^(n/n_c) (solids and gases at 1). */
export const cellQ = (c: Cell, anodeIon: number, cathodeIon: number) => anodeIon ** (c.n / c.anode.n) / cathodeIon ** (c.n / c.cathode.n)

/** Nernst: E = E° − (RT/nF) ln Q. */
export const nernst = (e0: number, n: number, Q: number, T = 298.15) => e0 - ((R * T) / (n * F)) * Math.log(Q)

/** ΔG (kJ/mol) = −nFE. */
export const cellG = (n: number, E: number) => (-n * F * E) / 1000

/** K = exp(nFE°/RT). */
export const cellK = (n: number, e0: number, T = 298.15) => Math.exp((n * F * e0) / (R * T))
