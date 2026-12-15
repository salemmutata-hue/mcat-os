/**
 * Psychology and sociology models used by the lab: learning rules, memory
 * decay, statistics and published study results. Pure functions, unit-tested
 * in src/__tests__/labPsych.test.tsx.
 */

// ---------- Classical conditioning (Rescorla–Wagner) ----------

export type Trial = 'pair' | 'alone' | 'pairAB' | 'rest'

export interface Associations {
  /** Associative strength of CS A (e.g. a tone) and CS B (e.g. a light), 0–1. */
  a: number
  b: number
}

/**
 * Rescorla–Wagner: ΔV = αβ(λ − ΣV) for every CS present on a trial.
 * `rest` models spontaneous recovery as a partial return toward the
 * strongest strength reached (a descriptive rule, not part of Rescorla–Wagner).
 */
export function rwStep(v: Associations, trial: Trial, alpha: number, peakA: number, beta = 1): Associations {
  if (trial === 'rest') return { ...v, a: v.a + 0.4 * Math.max(peakA - v.a, 0) }
  const lambda = trial === 'alone' ? 0 : 1
  if (trial === 'pairAB') {
    const delta = alpha * beta * (lambda - (v.a + v.b))
    return { a: v.a + delta, b: v.b + delta }
  }
  return { ...v, a: v.a + alpha * beta * (lambda - v.a) }
}

/** Strength after n acquisition trials from zero: 1 − (1 − αβ)ⁿ. */
export const afterTrials = (alpha: number, n: number, beta = 1) => 1 - (1 - alpha * beta) ** n

// ---------- Operant conditioning ----------

export type Schedule = 'FR' | 'VR' | 'FI' | 'VI'

export const SCHEDULES: Record<Schedule, { label: string; pattern: string; extinction: string }> = {
  FR: { label: 'Fixed ratio', pattern: 'High rate, short pause after each reward', extinction: 'Moderate' },
  VR: { label: 'Variable ratio', pattern: 'Highest, steady rate, no pauses (slot machines)', extinction: 'Most resistant' },
  FI: { label: 'Fixed interval', pattern: '"Scallop": slow after a reward, speeds up near the time', extinction: 'Least resistant' },
  VI: { label: 'Variable interval', pattern: 'Slow, steady rate (checking email)', extinction: 'Resistant' },
}

/**
 * Schematic cumulative record (responses over time), using the classic
 * patterns from Ferster & Skinner (1957). Returns the curve and reward times.
 */
export function cumulativeRecord(schedule: Schedule, n: number, seconds = 600, rng: () => number = mulberry(7)): { points: [number, number][]; rewards: [number, number][] } {
  const dt = 0.5
  let count = 0
  let sinceReward = 0
  let respSince = 0
  let pause = 0
  let target = schedule === 'VR' ? 1 + Math.floor(rng() * 2 * n) : schedule === 'VI' ? rng() * 2 * n : n
  const points: [number, number][] = [[0, 0]]
  const rewards: [number, number][] = []
  for (let t = dt; t <= seconds + 1e-9; t += dt) {
    sinceReward += dt
    let rate = 0
    if (pause > 0) pause -= dt
    else if (schedule === 'FR') rate = 1.5
    else if (schedule === 'VR') rate = 2
    else if (schedule === 'FI') rate = 1.5 * Math.min(sinceReward / n, 1.2) ** 2
    else rate = 0.8
    const before = Math.floor(count)
    count += rate * dt
    respSince += Math.floor(count) - before
    const due = schedule === 'FR' || schedule === 'VR' ? respSince >= target : sinceReward >= target && Math.floor(count) > before
    if (due) {
      rewards.push([t, count])
      sinceReward = 0
      respSince = 0
      if (schedule === 'FR') pause = 0.5 * n
      target = schedule === 'VR' ? 1 + Math.floor(rng() * 2 * n) : schedule === 'VI' ? rng() * 2 * n : n
    }
    points.push([t, count])
  }
  return { points, rewards }
}

/** Small seeded random source. */
export function mulberry(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export type Consequence = 'add' | 'remove'
export type Valence = 'pleasant' | 'aversive'

/** The 2 × 2 operant grid. */
export function operantKind(c: Consequence, v: Valence): { name: string; effect: 'increases' | 'decreases' } {
  if (c === 'add' && v === 'pleasant') return { name: 'Positive reinforcement', effect: 'increases' }
  if (c === 'remove' && v === 'aversive') return { name: 'Negative reinforcement', effect: 'increases' }
  if (c === 'add' && v === 'aversive') return { name: 'Positive punishment', effect: 'decreases' }
  return { name: 'Negative punishment', effect: 'decreases' }
}

// ---------- Memory ----------

/** Ebbinghaus-style exponential forgetting: R = e^(−t/S). */
export const retention = (t: number, S: number) => Math.exp(-t / S)

/** How much a review multiplies stability: more when more had been forgotten (1 + g·(1 − R)). */
export const reviewGain = (R: number, g = 3) => 1 + g * (1 - R)

/**
 * Retention over time with reviews at the given days. Each review resets
 * recall to 100% and multiplies stability by reviewGain(recall just before it),
 * so a review after some forgetting strengthens memory more (spacing effect).
 */
export function reviewCurve(days: number, reviews: number[], S0 = 1, step = 0.1): [number, number][] {
  const sorted = [...reviews].filter((d) => d > 0 && d <= days).sort((a, b) => a - b)
  const out: [number, number][] = []
  let S = S0
  let last = 0
  let k = 0
  for (let t = 0; t <= days + 1e-9; t += step) {
    while (k < sorted.length && t >= sorted[k] - 1e-9) {
      S *= reviewGain(retention(sorted[k] - last, S))
      last = sorted[k]
      k++
    }
    out.push([Number(t.toFixed(4)), retention(t - last, S)])
  }
  return out
}

/** Stability on a given day after the reviews before it. */
export function stabilityAt(day: number, reviews: number[], S0 = 1): number {
  let S = S0
  let last = 0
  for (const d of [...reviews].sort((a, b) => a - b)) {
    if (d > day) break
    S *= reviewGain(retention(d - last, S))
    last = d
  }
  return S
}

// ---------- Statistics ----------

/** Standard normal CDF (Abramowitz & Stegun 7.1.26, |error| < 1.5e-7). */
export function phi(z: number): number {
  const s = z < 0 ? -1 : 1
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return 0.5 * (1 + s * y)
}

/** Two-sample, two-sided power (normal approximation) for effect size d with n per group. */
export function power(d: number, n: number, alpha = 0.05): number {
  const z = alpha === 0.05 ? 1.959964 : alpha === 0.01 ? 2.575829 : 1.644854
  const ncp = d * Math.sqrt(n / 2)
  return phi(ncp - z) + phi(-ncp - z)
}

/** Smallest n per group reaching the target power. */
export function nForPower(d: number, target = 0.8, alpha = 0.05): number {
  let n = 2
  while (power(d, n, alpha) < target && n < 100000) n++
  return n
}

/** Bayes: chance a positive test is a true positive. */
export function ppv(prevalence: number, sensitivity: number, specificity: number): number {
  const tp = prevalence * sensitivity
  const fp = (1 - prevalence) * (1 - specificity)
  return tp + fp > 0 ? tp / (tp + fp) : 0
}

/** Natural frequencies out of N people. */
export function frequencies(N: number, prevalence: number, sensitivity: number, specificity: number) {
  const sick = N * prevalence
  const well = N - sick
  return { sick, well, tp: sick * sensitivity, fn: sick * (1 - sensitivity), fp: well * (1 - specificity), tn: well * specificity }
}

// ---------- Published social-psychology results ----------

/** Asch (1955), Scientific American 193(5): errors on critical trials by number of unanimous confederates. */
export const ASCH_GROUP: [number, number][] = [
  [1, 3.6],
  [2, 13.6],
  [3, 31.8],
  [4, 35.1],
  [8, 32.0],
  [16, 31.2],
]
/** Asch (1955): with one partner who gave the right answer, errors fell to about 5.5%. */
export const ASCH_ALLY = 5.5

/** Darley & Latané (1968): percent who helped before the end of the seizure, by perceived group size. */
export const DARLEY_LATANE: [number, number][] = [
  [2, 85],
  [3, 62],
  [6, 31],
]

/** Milgram (1963 and 1974 variations): percent who went to the full 450 V. */
export const MILGRAM: { id: string; label: string; pct: number }[] = [
  { id: 'base', label: 'Original study (1963)', pct: 65 },
  { id: 'proximity', label: 'Learner in the same room', pct: 40 },
  { id: 'touch', label: 'Had to press the learner’s hand to the plate', pct: 30 },
  { id: 'phone', label: 'Experimenter gave orders by phone', pct: 20.5 },
  { id: 'peers', label: 'Two peers refused first', pct: 10 },
]

/** Interpolates a published curve (flat beyond its ends). */
export function interpolate(curve: [number, number][], x: number): number {
  if (x <= curve[0][0]) return curve[0][1]
  for (let i = 1; i < curve.length; i++) {
    const [x1, y1] = curve[i]
    const [x0, y0] = curve[i - 1]
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
  }
  return curve[curve.length - 1][1]
}
