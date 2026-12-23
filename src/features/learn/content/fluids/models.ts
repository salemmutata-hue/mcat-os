/** Fluids for the 4B.1 lessons. g is rounded to 10. Tested in src/__tests__/learn.test.tsx. */
export const g = 10
export const P0 = 1e5
export const gauge = (depth: number, rho = 1000) => rho * g * depth
/** Pascal: same pressure on both pistons. */
export const lift = (force: number, small: number, big: number) => (force * big) / small
/** Share of the volume under the surface. */
export const under = (object: number, fluid: number) => Math.min(1, object / fluid)
/** Forces in newtons on an object of the given volume in litres. */
export const weight = (object: number, litres = 1) => (object / 1000) * litres * g
export const buoyancy = (object: number, fluid: number, litres = 1) => (fluid / 1000) * litres * g * under(object, fluid)
/** Continuity for round pipes. */
export const speedIn = (v1: number, d1: number, d2: number) => v1 * (d1 / d2) ** 2
/** Poiseuille, compared with a standard pipe: radius, length, viscosity as multiples. */
export const flowTimes = (r: number, length = 1, viscosity = 1) => r ** 4 / (length * viscosity)
export const reynolds = (rho: number, v: number, d: number, eta: number) => (rho * v * d) / eta
export const regime = (re: number) => (re < 2000 ? 'smooth layers' : re < 4000 ? 'in between' : 'turbulent')
/** Bernoulli at one height: pressure in the narrow part. */
export const venturi = (p1: number, v1: number, v2: number, rho = 1000) => p1 + 0.5 * rho * (v1 ** 2 - v2 ** 2)
export const jet = (h: number) => Math.sqrt(2 * g * h)
/** Extra height in a pitot tube, metres. */
export const pitot = (v: number) => v ** 2 / (2 * g)
export const FLUIDS = [
  { id: 'water', name: 'Water', rho: 1000, tint: 1 },
  { id: 'oil', name: 'Oil', rho: 900, tint: 6 },
  { id: 'dead', name: 'Dead Sea', rho: 1240, tint: 5 },
  { id: 'mercury', name: 'Mercury', rho: 13600, tint: 12 },
]
/** The passage: pipe 4 cm wide, 2 cm at the throat, water at 1 m/s. Measured values are practice data. */
export const METER = { d1: 4, d2: 2, v1: 1, wide: 120000, throat: 112300, after: 118900 }
