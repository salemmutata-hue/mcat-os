/** Light rays, mirrors, lenses and the eye for the 4D.4 lessons. Tested in src/__tests__/learn.test.tsx. */
const rad = Math.PI / 180
/** Angle after the boundary in degrees, or null when all light is reflected inside. */
export function refract(n1: number, n2: number, deg: number) {
  const s = (n1 * Math.sin(deg * rad)) / n2
  return s > 1 ? null : Math.asin(s) / rad
}
export const critical = (n1: number, n2: number) => (n2 < n1 ? Math.asin(n2 / n1) / rad : null)
/** One lens or mirror. f > 0 converges, f < 0 diverges. i is null when the rays leave parallel. */
export function image(f: number, o: number) {
  if (Math.abs(o - f) < 1e-9) return null
  const i = 1 / (1 / f - 1 / o), m = -i / o
  return { i, m, real: i > 0 }
}
/** Strength in diopters from a focal length in metres. */
export const strength = (f: number) => 1 / f
/** Two lenses d apart: where the second one makes the image, and how big. */
export function twoLenses(f1: number, f2: number, o: number, d: number) {
  const a = image(f1, o)
  if (!a) return null
  const b = image(f2, d - a.i)
  return b && { i: b.i, m: a.m * b.m }
}
export const TANKS = [{ id: 'air', n: 1 }, { id: 'water', n: 1.33 }, { id: 'glass', n: 1.5 }, { id: 'diamond', n: 2.42 }] as const
/** Eyes: how many diopters too strong (+) or too weak (−). Retina at 1 (drawing units). */
export const EYES = [{ id: 'normal', extra: 0 }, { id: 'nearsighted', extra: 3 }, { id: 'farsighted', extra: -3 }] as const
/** Where far-away light meets, as a share of the way to the retina, stretched for the drawing. */
export const focus = (extra: number, glasses: number) => 1 - (extra + glasses) * 0.06
/** Glasses for a far point (nearsighted), or to read at 25 cm with a given near point (farsighted). In diopters. */
export const forFar = (farPoint: number) => -1 / farPoint
export const forNear = (nearPoint: number, read = 0.25) => 1 / read - 1 / nearPoint
/** The passage: three people at an eye test. Practice data. */
export const PEOPLE = [{ id: 'A', near: '0.10 m', far: '0.50 m' }, { id: 'B', near: '1.0 m', far: 'no limit' }, { id: 'C', near: '0.25 m', far: 'no limit' }]
