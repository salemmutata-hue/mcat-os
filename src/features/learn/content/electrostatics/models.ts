/** Electrostatics: model functions for the 4C.1 lessons. Pure functions in SI units, tested in src/__tests__/learn.test.tsx. */
export const K = 9e9
export const E_CHARGE = 1.6e-19
export const MASS = { electron: 9.11e-31, proton: 1.67e-27 } as const

/** Size of the force between two charges (N). */
export const coulomb = (q1: number, q2: number, r: number) => (K * Math.abs(q1 * q2)) / r ** 2
/** Size of the field of a point charge (N/C). */
export const pointField = (q: number, r: number) => (K * Math.abs(q)) / r ** 2
/** Potential of a point charge (V), with its sign. */
export const pointPotential = (q: number, r: number) => (K * q) / r
/** Speed (m/s) after falling through a voltage from rest; good for speeds far below that of light. */
export const speedAfter = (volts: number, who: keyof typeof MASS) => Math.sqrt((2 * E_CHARGE * volts) / MASS[who])

/** Two charges (nC) on a line, 10 cm apart: field (kN/C, plus = to the right) and potential (V) at x cm from the left one. */
export function onLine(q1: number, q2: number, xCm: number) {
  const a = xCm / 100
  const b = (10 - xCm) / 100
  return { E: ((K * q1 * 1e-9) / a ** 2 - (K * q2 * 1e-9) / b ** 2) / 1000, V: (K * q1 * 1e-9) / a + (K * q2 * 1e-9) / b }
}

/** Flat map of charges in drawing units. Only directions and ratios matter. */
export interface Dot { q: number; x: number; y: number }
export function fieldAt(dots: Dot[], x: number, y: number) {
  let ex = 0
  let ey = 0
  for (const d of dots) {
    const r3 = Math.hypot(x - d.x, y - d.y) ** 3 || 1
    ex += (d.q * (x - d.x)) / r3
    ey += (d.q * (y - d.y)) / r3
  }
  return { ex, ey, size: Math.hypot(ex, ey) }
}
/** Field lines: 10 per unit of charge, followed in small steps until they leave the picture or reach a charge. */
export function fieldLines(dots: Dot[], w: number, h: number): [number, number][][] {
  const plus = dots.filter((d) => d.q > 0)
  const from = plus.length ? plus : dots
  const sign = plus.length ? 1 : -1
  return from.flatMap((d) => Array.from({ length: 10 * Math.abs(d.q) }, (_, i) => {
    const a = ((i + 0.5) * 2 * Math.PI) / (10 * Math.abs(d.q))
    const line: [number, number][] = [[d.x + 18 * Math.cos(a), d.y + 18 * Math.sin(a)]]
    for (let k = 0; k < 400; k++) {
      const [x, y] = line[line.length - 1]
      const f = fieldAt(dots, x, y)
      if (!f.size) break
      const nx = x + (sign * 4 * f.ex) / f.size
      const ny = y + (sign * 4 * f.ey) / f.size
      line.push([nx, ny])
      if (nx < 0 || ny < 0 || nx > w || ny > h || dots.some((o) => o !== d && Math.hypot(nx - o.x, ny - o.y) < 17)) break
    }
    return sign > 0 ? line : line.reverse()
  }))
}

/** The passage: a charged droplet between two plates. Sideways shift in mm when it leaves the plates. */
export const DROP = { mass: 4e-10, gap: 0.02, length: 0.05, speed: 10 }
export const shift = (pC: number, volts: number, speed = DROP.speed, gap = DROP.gap) => {
  const a = (Math.abs(pC) * 1e-12 * (volts / gap)) / DROP.mass
  return 0.5 * a * (DROP.length / speed) ** 2 * 1000
}
export const DROPS = [
  { id: 'A', q: -0.4, volts: 4000, to: 'plus plate' },
  { id: 'B', q: -0.2, volts: 4000, to: 'plus plate' },
  { id: 'C', q: 0, volts: 4000, to: 'none' },
  { id: 'D', q: 0.2, volts: 4000, to: 'minus plate' },
  { id: 'E', q: 0.4, volts: 2000, to: 'minus plate' },
]
