/** Work: model functions for the 4A.4 lessons. g = 10 m/s². Tested in src/__tests__/learn.test.tsx. */
export const work = (F: number, d: number, deg = 0) => F * d * Math.cos((deg * Math.PI) / 180)
/** Speed (m/s) after net work W on mass m that had speed v0; 0 if it stops earlier. */
export const speedAfter = (m: number, v0: number, W: number) => Math.sqrt(Math.max(0, v0 * v0 + (2 * W) / m))
/** Average force (N) that stops mass m from speed v within d meters. */
export const stopForce = (m: number, v: number, d: number) => (m * v * v) / 2 / d

/** The passage: a 75 kg dummy is stopped within d meters. */
export const CRASH = [
  { id: 'No belt, hits the dashboard', v: 15, d: 0.05 },
  { id: 'Stiff belt', v: 15, d: 0.5 },
  { id: 'Belt that gives, plus airbag', v: 15, d: 1 },
  { id: 'Belt that gives, plus airbag', v: 30, d: 1 },
]
