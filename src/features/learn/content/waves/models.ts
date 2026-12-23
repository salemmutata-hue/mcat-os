/** Periodic motion: model functions for the 4A.6 lessons. g = 10 m/s². Tested in src/__tests__/learn.test.tsx. */
export const g = 10
/** Period (s) of a pendulum with small swings. */
export const pendulum = (L: number, grav = g) => 2 * Math.PI * Math.sqrt(L / grav)
/** Period (s) of a mass on a spring. */
export const springPeriod = (m: number, k: number) => 2 * Math.PI * Math.sqrt(m / k)
export const wavelength = (v: number, f: number) => v / f
/** Amplitude of the sum of two waves of equal frequency that are `deg` out of step. */
export const together = (a: number, b: number, deg: number) => Math.sqrt(Math.max(0, a * a + b * b + 2 * a * b * Math.cos((deg * Math.PI) / 180)))

/** The passage: artificial legs swinging freely. */
export const LEGS = [
  { L: 0.4, m: 2 },
  { L: 0.9, m: 2 },
  { L: 0.9, m: 4 },
  { L: 1.6, m: 4 },
]
