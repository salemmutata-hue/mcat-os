/** Translational motion: model functions for the 4A.1 lessons. g = 10 m/s², as in the lessons. Tested in src/__tests__/learn.test.tsx. */
export const g = 10
export const rad = (deg: number) => (deg * Math.PI) / 180
export const parts = (size: number, deg: number): [number, number] => [size * Math.cos(rad(deg)), size * Math.sin(rad(deg))]
/** Sum of two vectors given by size and angle: [size, angle in degrees]. */
export function add(a: [number, number], b: [number, number]): [number, number] {
  const [p, q] = [parts(...a), parts(...b)]
  const [x, y] = [p[0] + q[0], p[1] + q[1]]
  return [Math.hypot(x, y), (Math.atan2(y, x) * 180) / Math.PI]
}
export const place = (v0: number, a: number, t: number) => v0 * t + (a * t * t) / 2
/** Braking distance (m) from speed v (m/s) at a deceleration a. */
export const brake = (v: number, a: number) => (v * v) / (2 * a)
/** Flight over level ground: time, height, range. */
export const flight = (v: number, deg: number) => {
  const [vx, vy] = parts(v, deg)
  return { t: (2 * vy) / g, h: (vy * vy) / (2 * g), x: (vx * 2 * vy) / g }
}
/** The passage: a steel ball falls from rest on planet X. */
export const PLANET = [
  { t: 1, d: 2 },
  { t: 2, d: 8 },
  { t: 3, d: 18 },
  { t: 4, d: 32 },
]
