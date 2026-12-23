/** Energy: model functions for the 4A.5 lessons. g = 10 m/s². Tested in src/__tests__/learn.test.tsx. */
export const g = 10
export const kinetic = (m: number, v: number) => (m * v * v) / 2
/** Height (m) of a free fall that ends with speed v. */
export const fallHeight = (v: number) => (v * v) / (2 * g)
/** Energy (J) in a spring of stiffness k (N/m) moved x meters from rest. */
export const spring = (k: number, x: number) => (k * x * x) / 2
export const power = (m: number, h: number, t: number) => (m * g * h) / t

// Coaster: height (m) of the track over its length (m).
const TRACK: [number, number][] = [[0, 20], [25, 0], [50, 14], [75, 4], [100, 0]]
export const LENGTH = 100
export function track(x: number) {
  const i = Math.min(TRACK.length - 2, Math.max(0, TRACK.findIndex(([a]) => a > x) - 1))
  if (x >= LENGTH) return TRACK[TRACK.length - 1][1]
  const [[a, ha], [b, hb]] = [TRACK[i], TRACK[i + 1]]
  if (i === 0) return ha * (1 - Math.sin((Math.PI * x) / (2 * b)))
  return ha + ((hb - ha) * (1 - Math.cos((Math.PI * (x - a)) / (b - a)))) / 2
}
/** Car on the track, all energies as meters of height (energy ÷ mg). `loss` = height lost per 10 m of track. */
export function coaster(x: number, loss: number) {
  let reach = LENGTH
  for (let s = 0.5; s <= LENGTH; s += 0.5) if (20 - (loss * s) / 10 < track(s) - 1e-9) { reach = s - 0.5; break }
  const at = Math.min(x, reach)
  const heat = (loss * at) / 10
  const pe = track(at)
  const ke = Math.max(0, 20 - heat - pe)
  return { at, pe, heat, ke, v: Math.sqrt(2 * g * ke), stopped: x > reach }
}

/** The passage: a heel tendon as a spring of 180 kN/m. Stretch in cm. */
export const K_TENDON = 180_000
export const TENDON = [1, 1.5, 2].map((cm) => ({ cm, force: (K_TENDON * cm) / 100 / 1000, energy: spring(K_TENDON, cm / 100) }))
