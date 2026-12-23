/** Magnetism: model functions for the 4C.3 lessons. Pure functions in SI units, tested in src/__tests__/learn.test.tsx. */
export const U = 1.66e-27
export const E_CHARGE = 1.6e-19

export type Vec = [number, number, number]
/** Directions on the screen: x right, y up, z out of the screen toward you. */
export const DIRS = { right: [1, 0, 0], left: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0], out: [0, 0, 1], in: [0, 0, -1] } as const satisfies Record<string, Vec>
export type Dir = keyof typeof DIRS
/** Direction of the magnetic force q v × B, or null when there is none. */
export function forceDir(v: Dir, B: Dir, sign: 1 | -1): Dir | null {
  const [a, b, c] = DIRS[v]
  const [x, y, z] = DIRS[B]
  const f = [b * z - c * y, c * x - a * z, a * y - b * x].map((n) => n * sign)
  return (Object.keys(DIRS) as Dir[]).find((d) => DIRS[d].every((n, i) => n === f[i] + 0)) ?? null
}
/** Size of the force on a charge (N). */
export const magForce = (q: number, v: number, B: number, deg: number) => Math.abs(q) * v * B * Math.sin((deg * Math.PI) / 180)
/** Radius (m) of the circle for a mass in u and a charge in units of e. */
export const radius = (u: number, z: number, v: number, B: number) => (u * U * v) / (Math.abs(z) * E_CHARGE * B)
/** Field (T) at a distance r (m) from a long straight wire. */
export const wireField = (I: number, r: number) => (2e-7 * I) / r
/** Force (N) on a piece of wire. */
export const wireForce = (I: number, L: number, B: number, deg = 90) => I * L * B * Math.sin((deg * Math.PI) / 180)

export const PARTICLES = [
  { id: 'proton', name: 'Proton', u: 1, z: 1 },
  { id: 'alpha', name: 'α (He²⁺)', u: 4, z: 2 },
  { id: 'hydride', name: 'H⁻ ion', u: 1, z: -1 },
  { id: 'electron', name: 'Electron', u: 1 / 1836, z: -1 },
] as const

/** The passage: selector with E = 20,000 V/m and B = 0.2 T, then a magnet with 0.5 T. */
export const SPEC = { E: 2e4, B1: 0.2, B2: 0.5 }
export const IONS = [
  { id: 'P', u: 20, z: 1 },
  { id: 'Q', u: 40, z: 1 },
  { id: 'R', u: 40, z: 2 },
  { id: 'S', u: 35, z: -1 },
]
export const specRadius = (u: number, z: number) => radius(u, z, SPEC.E / SPEC.B1, SPEC.B2)
