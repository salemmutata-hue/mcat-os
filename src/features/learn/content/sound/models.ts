/** Sound for the 4D.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const I0 = 1e-12
/** Decibels from intensity in W/m². */
export const decibels = (I: number) => 10 * Math.log10(I / I0)
export const fromDecibels = (dB: number) => I0 * 10 ** (dB / 10)
/** Intensity r metres from a small source that sends equally in all directions. */
export const spread = (P: number, r: number) => P / (4 * Math.PI * r * r)
/** Heard frequency. Speeds are positive when moving TOWARD the other one. */
export const doppler = (f: number, source: number, observer: number, v = 340) => (f * (v + observer)) / (v - source)
/** Reflected from something moving: shifted twice. */
export const echoShift = (f: number, u: number, v: number) => (f * (v + u)) / (v - u) - f
/** A whistle passing d metres to the side: pitch and loudness when it's x metres before (−) or past (+) you. */
export function passing(x: number, speed = 30, f = 500, d = 10, v = 340) {
  const r = Math.hypot(x, d)
  return { f: doppler(f, (-speed * x) / r, 0, v), loud: (d * d) / (r * r) }
}
export type Pipe = 'string' | 'open' | 'closed'
/** nth pattern that fits (n = 1, 2, 3...). A closed pipe has only odd harmonics. */
export function fits(kind: Pipe, n: number, L: number, v: number) {
  const k = kind === 'closed' ? 2 * n - 1 : n
  const lambda = (kind === 'closed' ? 4 : 2) * (L / k)
  return { harmonic: k, lambda, f: v / lambda }
}
/** Size of the swing at x (0 to 1 along the length), −1 to 1. Closed end on the left. */
export const shape = (kind: Pipe, n: number, x: number) => (kind === 'string' ? Math.sin(n * Math.PI * x) : kind === 'open' ? Math.cos(n * Math.PI * x) : Math.sin(((2 * n - 1) * Math.PI * x) / 2))
/** Depth in mm from an echo time in µs. 1.54 mm/µs in soft tissue. */
export const depth = (us: number, v = 1.54) => (us * v) / 2
/** Half angle of the shock cone in degrees, or null below the speed of sound. */
export const cone = (mach: number) => (mach <= 1 ? null : (Math.asin(1 / mach) * 180) / Math.PI)
export const SPEEDS = [{ id: 'air', v: 344, tint: 1 }, { id: 'water', v: 1480, tint: 5 }, { id: 'steel', v: 5960, tint: 12 }] as const
export const DB = [{ dB: 0, what: 'the faintest sound you can hear' }, { dB: 20, what: 'a whisper' }, { dB: 60, what: 'talking' }, { dB: 90, what: 'a lawn mower' }, { dB: 110, what: 'a rock concert' }]
/** The passage: echoes from a forearm. Practice data. */
export const ECHOES = [{ id: '1', what: 'skin and fat / muscle', us: 10 }, { id: '2', what: 'muscle / bone', us: 36 }]
