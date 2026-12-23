/** Bacterial growth helpers for the 2B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const cells = (start: number, minutes: number, gen: number, lag = 0) => start * 2 ** (Math.max(0, minutes - lag) / gen)
export const PHASES = ['lag', 'log', 'stationary', 'death'] as const
/** Number of cells after t hours in a closed flask, start 1000, ceiling 1e9. */
export function flask(t: number, lag: number, gen: number, cap = 1e9) {
  const full = lag + gen * Math.log2(cap / 1000), dying = full + 6
  if (t <= lag) return { n: 1000, phase: PHASES[0] }
  if (t < full) return { n: 1000 * 2 ** ((t - lag) / gen), phase: PHASES[1] }
  if (t < dying) return { n: cap, phase: PHASES[2] }
  return { n: cap * 10 ** (-(t - dying) / 5), phase: PHASES[3] }
}
export const OXYGEN = [
  { id: 'obligate aerobe', at: (y: number) => (y < 0.18 ? 1 : 0), text: 'Needs O₂. Only right at the top.' },
  { id: 'facultative', at: (y: number) => (y < 0.18 ? 1 : 0.4), text: 'Prefers O₂ (more ATP), can do without. Everywhere, densest on top.' },
  { id: 'aerotolerant', at: () => 0.6, text: 'O₂ doesn’t matter to it. It never uses it. Spread evenly.' },
  { id: 'obligate anaerobe', at: (y: number) => (y > 0.72 ? 1 : 0), text: 'O₂ is poison: it lacks enzymes against reactive oxygen. Only at the bottom.' },
] as const
export type Swimmer = 'normal' | 'blind' | 'stuck'
/** A run-and-tumble path toward food at the right edge. Runs last longer when things get better, if the cell can sense it. */
export function swim(kind: Swimmer, steps: number) {
  let seed = 11, x = 60, y = 100, a = 2.2
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const path: [number, number][] = [[x, y]]
  if (kind === 'stuck') return path
  for (let i = 0; i < steps; i++) {
    const good = Math.cos(a) > 0, stop = kind === 'normal' ? (good ? 0.12 : 0.7) : 0.4
    x += Math.cos(a) * 11; y += Math.sin(a) * 11
    x = Math.max(16, Math.min(490, x)); y = Math.max(16, Math.min(184, y))
    path.push([x, y])
    if (rnd() < stop) a = rnd() * 2 * Math.PI
  }
  return path
}
/** Survivors after some days of an antibiotic: ordinary cells die fast, a few tough ones slowly. */
export function survivors(days: number) {
  const easy = 1e8 * 10 ** (-1.5 * days), tough = 1e3 * 10 ** (-0.4 * days)
  const e = easy < 1 ? 0 : easy, t = tough < 1 ? 0 : tough
  return { easy: e, tough: t, share: e + t ? (100 * t) / (e + t) : 0 }
}
/** Passage: count over time, practice data. */
export const COUNTS = [{ min: 0, a: '1.0 × 10⁴', b: '1.0 × 10⁴' }, { min: 30, a: '1.0 × 10⁴', b: '2.0 × 10⁴' }, { min: 60, a: '2.0 × 10⁴', b: '4.0 × 10⁴' }, { min: 90, a: '4.0 × 10⁴', b: '8.0 × 10⁴' }, { min: 120, a: '8.0 × 10⁴', b: '8.0 × 10⁴' }] as const
