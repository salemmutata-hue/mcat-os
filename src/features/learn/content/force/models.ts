/** Forces: model functions for the 4A.2 lessons. g = 10 m/s², as in the lessons. Tested in src/__tests__/learn.test.tsx. */
export const g = 10
const rad = (deg: number) => (deg * Math.PI) / 180
/** Friction (N) on a body at rest that is pushed with `push`, and whether it slides. */
export const friction = (push: number, normal: number, muS: number, muK: number) => (push <= muS * normal ? { f: push, slides: false } : { f: muK * normal, slides: true })
/** A body of mass m placed at rest on a ramp. */
export function ramp(m: number, deg: number, muS: number, muK: number) {
  const along = m * g * Math.sin(rad(deg))
  const normal = m * g * Math.cos(rad(deg))
  const { f, slides } = friction(along, normal, muS, muK)
  return { along, normal, f, slides, a: slides ? (along - f) / m : 0 }
}
/** Fall from rest with drag that grows with v²: speed at time t. */
export const fall = (vEnd: number, t: number) => vEnd * Math.tanh((g * t) / vEnd)
export const center = (bodies: { m: number; x: number }[]) => bodies.reduce((s, b) => s + b.m * b.x, 0) / bodies.reduce((s, b) => s + b.m, 0)

/** The passage: force (N) to start and to keep up sliding of cartilage on a glass plate. */
export const JOINT = [
  { id: 'Joint fluid', N: 20, start: 0.4, keep: 0.2 },
  { id: 'Joint fluid', N: 40, start: 0.8, keep: 0.4 },
  { id: 'Salt water', N: 20, start: 2, keep: 1.2 },
  { id: 'Joint fluid + enzyme', N: 20, start: 1.8, keep: 1.1 },
]
