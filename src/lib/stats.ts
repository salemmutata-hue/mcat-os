/**
 * Small, honest statistics helpers. Every figure keeps its sample size, and
 * comparisons only call a difference "clear" when the 95% intervals do not
 * overlap (a deliberately cautious rule).
 */

export interface Proportion {
  /** How many observations. */
  n: number
  /** How many of them were hits (e.g. right answers). */
  k: number
  /** k / n, or null when n = 0. */
  rate: number | null
  /** 95% Wilson interval; null when n = 0. */
  low: number | null
  high: number | null
}

/** A rate with its 95% Wilson score interval (behaves well for small samples and rates near 0 or 1). */
export function proportion(k: number, n: number): Proportion {
  if (n <= 0) return { n: 0, k: 0, rate: null, low: null, high: null }
  const z = 1.96
  const p = k / n
  const denom = 1 + (z * z) / n
  const centre = (p + (z * z) / (2 * n)) / denom
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom
  return { n, k, rate: p, low: Math.max(0, centre - half), high: Math.min(1, centre + half) }
}

/** Counts the hits in a list. */
export function proportionOf<T>(list: T[], hit: (x: T) => boolean): Proportion {
  return proportion(list.filter(hit).length, list.length)
}

export type Verdict = 'higher' | 'lower' | 'unclear' | 'too_few'

/**
 * Is `b` clearly higher or lower than `a`? Needs `min` observations on each side,
 * and the 95% intervals must not overlap; otherwise 'unclear'.
 */
export function compare(a: Proportion, b: Proportion, min = 10): Verdict {
  if (a.n < min || b.n < min || a.low == null || b.low == null) return 'too_few'
  if (b.low > a.high!) return 'higher'
  if (b.high! < a.low) return 'lower'
  return 'unclear'
}

export interface MeanStat {
  n: number
  mean: number | null
  /** Rough 95% interval (mean ± 1.96 standard errors); null below 2 values. */
  low: number | null
  high: number | null
}

export function meanOf(values: number[]): MeanStat {
  const n = values.length
  if (!n) return { n: 0, mean: null, low: null, high: null }
  const mean = values.reduce((s, v) => s + v, 0) / n
  if (n < 2) return { n, mean, low: null, high: null }
  const sd = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1))
  const half = (1.96 * sd) / Math.sqrt(n)
  return { n, mean, low: mean - half, high: mean + half }
}

/** "62%" or "—". */
export function pctOf(x: number | null): string {
  return x == null ? '—' : `${Math.round(x * 100)}%`
}

/** "62% (45–77%)": a rate with its interval, for tooltips and small print. */
export function rangeText(p: Proportion): string {
  if (p.rate == null) return 'no data'
  return `${pctOf(p.rate)} (likely ${pctOf(p.low)}–${pctOf(p.high)})`
}
