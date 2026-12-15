/**
 * Physics models used by the lab. Pure functions, unit-tested in
 * src/__tests__/labPhysics.test.tsx. SI units unless a name says otherwise.
 */

export const G = 9.8

// ---------- Circuits ----------

export const series = (...r: number[]) => r.reduce((a, b) => a + b, 0)
export const parallel = (...r: number[]) => 1 / r.reduce((a, b) => a + 1 / b, 0)

export type Network = 'series' | 'parallel' | 'combo'

export interface CircuitResult {
  req: number
  /** Current from the battery (A). */
  i: number
  /** Per-resistor voltage, current and power. */
  parts: { v: number; i: number; p: number }[]
}

/** Battery V with R1, R2, R3: all in series, all in parallel, or R1 + (R2 ∥ R3). */
export function solveCircuit(net: Network, V: number, r: [number, number, number]): CircuitResult {
  const [r1, r2, r3] = r
  if (net === 'series') {
    const req = series(r1, r2, r3)
    const i = V / req
    return { req, i, parts: r.map((x) => ({ v: i * x, i, p: i * i * x })) }
  }
  if (net === 'parallel') {
    const req = parallel(r1, r2, r3)
    return { req, i: V / req, parts: r.map((x) => ({ v: V, i: V / x, p: (V * V) / x })) }
  }
  const rp = parallel(r2, r3)
  const req = r1 + rp
  const i = V / req
  const vp = i * rp
  return { req, i, parts: [{ v: i * r1, i, p: i * i * r1 }, { v: vp, i: vp / r2, p: (vp * vp) / r2 }, { v: vp, i: vp / r3, p: (vp * vp) / r3 }] }
}

/** RC charging: V_C(t) = V(1 − e^(−t/RC)). */
export const rcCharge = (V: number, R: number, C: number, t: number) => V * (1 - Math.exp(-t / (R * C)))

// ---------- Fluids ----------

/** Continuity: v2 = v1·(r1/r2)². */
export const continuity = (v1: number, r1: number, r2: number) => v1 * (r1 / r2) ** 2

/** Bernoulli: P2 = P1 + ½ρ(v1² − v2²) + ρg(h1 − h2). */
export const bernoulliP2 = (P1: number, rho: number, v1: number, v2: number, h1 = 0, h2 = 0) => P1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * G * (h1 - h2)

/** Poiseuille: Q = πr⁴ΔP / (8ηL). */
export const poiseuille = (r: number, dP: number, eta: number, L: number) => (Math.PI * r ** 4 * dP) / (8 * eta * L)

// ---------- Pressure and buoyancy ----------

export const P_ATM = 101325

/** Absolute pressure at depth h: P = P0 + ρgh. */
export const pressureAt = (h: number, rho: number, P0 = P_ATM) => P0 + rho * G * h

/** Fraction of a floating object below the surface (1 = sinks or just submerged). */
export const submergedFraction = (rhoObj: number, rhoFluid: number) => Math.min(1, rhoObj / rhoFluid)

/** Buoyant force on a volume V fully submerged: F = ρ_fluid·V·g. */
export const buoyant = (rhoFluid: number, Vsub: number) => rhoFluid * Vsub * G

/** Apparent weight of a fully submerged object (N). */
export const apparentWeight = (rhoObj: number, rhoFluid: number, V: number) => (rhoObj - rhoFluid) * V * G

// ---------- Optics ----------

/** Snell's law: refraction angle (degrees), or null for total internal reflection. */
export function snell(n1: number, n2: number, thetaDeg: number): number | null {
  const s = (n1 / n2) * Math.sin((thetaDeg * Math.PI) / 180)
  if (Math.abs(s) > 1) return null
  return (Math.asin(s) * 180) / Math.PI
}

/** Critical angle (degrees), only when n1 > n2. */
export const criticalAngle = (n1: number, n2: number) => (n1 > n2 ? (Math.asin(n2 / n1) * 180) / Math.PI : null)

export const MEDIA = [
  { id: 'air', label: 'Air', n: 1.0 },
  { id: 'water', label: 'Water', n: 1.33 },
  { id: 'glass', label: 'Crown glass', n: 1.52 },
  { id: 'diamond', label: 'Diamond', n: 2.42 },
] as const

/** Thin lens / mirror: 1/f = 1/do + 1/di. Returns di (Infinity at the focal point). */
export const imageDistance = (f: number, dObj: number) => (dObj === f ? Infinity : 1 / (1 / f - 1 / dObj))
export const magnification = (dObj: number, dImg: number) => -dImg / dObj

export type Optic = 'converging' | 'diverging' | 'concave' | 'convex'
/** Sign of f for each optic: converging lens and concave mirror have f > 0. */
export const focalSign = (o: Optic) => (o === 'converging' || o === 'concave' ? 1 : -1)

/** Describes the image (real/virtual, upright/inverted, size). */
export function describeImage(dImg: number, m: number): { real: boolean; upright: boolean; size: 'larger' | 'smaller' | 'same' } {
  return { real: Number.isFinite(dImg) && dImg > 0, upright: m > 0, size: Math.abs(Math.abs(m) - 1) < 0.01 ? 'same' : Math.abs(m) > 1 ? 'larger' : 'smaller' }
}

/** Lens power in diopters (f in metres). */
export const diopters = (fMetres: number) => 1 / fMetres

// ---------- Waves and sound ----------

export const V_SOUND = 343

/** Doppler: f' = f (v + v_obs)/(v − v_src); positive speeds mean moving toward each other. */
export const doppler = (f: number, vSrc: number, vObs = 0, v = V_SOUND) => (f * (v + vObs)) / (v - vSrc)

/** Sound level β = 10·log10(I/I0), I0 = 1e-12 W/m². */
export const decibels = (I: number) => 10 * Math.log10(I / 1e-12)
export const intensityFromDb = (db: number) => 1e-12 * 10 ** (db / 10)

export type Pipe = 'open' | 'closed' | 'string'
/** Frequency of harmonic number k (k = 1, 2, 3… for open/string; 1, 3, 5… allowed for closed). */
export function harmonic(pipe: Pipe, L: number, k: number, v = V_SOUND): number {
  return pipe === 'closed' ? ((2 * k - 1) * v) / (4 * L) : (k * v) / (2 * L)
}

// ---------- Kinematics ----------

export interface Projectile {
  range: number
  hMax: number
  tFlight: number
}

/** Launched from ground level at speed v (m/s) and angle (degrees), no air resistance. */
export function projectile(v: number, angleDeg: number, g = G): Projectile {
  const a = (angleDeg * Math.PI) / 180
  const vx = v * Math.cos(a)
  const vy = v * Math.sin(a)
  const t = (2 * vy) / g
  return { range: vx * t, hMax: (vy * vy) / (2 * g), tFlight: t }
}

export const trajectoryY = (x: number, v: number, angleDeg: number, g = G) => {
  const a = (angleDeg * Math.PI) / 180
  const vx = v * Math.cos(a)
  if (vx <= 0) return 0
  const t = x / vx
  return v * Math.sin(a) * t - 0.5 * g * t * t
}

// ---------- Work and energy on an incline ----------

export interface Slide {
  /** Distance along the ramp before reaching the bottom (m). */
  L: number
  /** Acceleration along the ramp (m/s²); ≤ 0 means it doesn't slide. */
  a: number
  /** Speed at the bottom (m/s). */
  vBottom: number
  /** Energy lost to friction over the ramp (J). */
  heat: number
}

/** Block of mass m released from rest at height h on a ramp at angle θ with kinetic friction μ. */
export function slide(m: number, h: number, thetaDeg: number, mu: number): Slide {
  const th = (thetaDeg * Math.PI) / 180
  const L = h / Math.sin(th)
  const a = G * (Math.sin(th) - mu * Math.cos(th))
  const heat = mu * m * G * Math.cos(th) * L
  const ke = m * G * h - heat
  return { L, a, vBottom: a > 0 ? Math.sqrt((2 * ke) / m) : 0, heat }
}
