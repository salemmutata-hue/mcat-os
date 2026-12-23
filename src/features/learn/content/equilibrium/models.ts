/** Equilibrium: model functions for the 4A.3 lessons. g = 10 m/s². Tested in src/__tests__/learn.test.tsx. */
export const g = 10
const rad = (deg: number) => (deg * Math.PI) / 180
/** Tension (N) in each of two equal ropes that rise at `deg` above the horizontal and carry `W` newtons. */
export const rope = (W: number, deg: number) => W / (2 * Math.sin(rad(deg)))
/** Torque (N·m): distance r in m, force in N, angle between them in degrees. */
export const torque = (r: number, F: number, deg = 90) => r * F * Math.sin(rad(deg))
/** Biceps force (N) that holds a horizontal forearm: 45 N at 20 cm, a ball of `ball` N at 30 cm, muscle at `d` cm. */
export const biceps = (ball: number, d = 3) => (45 * 20 + ball * 30) / d

/** The passage: forelegs of two animals. Distances from the elbow in cm; the muscle pulls with 400 N in both. */
export const LEGS = [
  { id: 'Digger', muscle: 4, paw: 10 },
  { id: 'Runner', muscle: 2, paw: 20 },
]
export const pawForce = (muscle: number, paw: number, F = 400) => (F * muscle) / paw
