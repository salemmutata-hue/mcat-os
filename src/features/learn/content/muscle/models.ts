import type { SortCard } from '../../SortLab'
/** Muscle system for the 3B.8 lessons. Tested in src/__tests__/learn.test.tsx. */
export const TYPES = [
  { id: 'skeletal', facts: ['long, many nuclei at the edge', 'striped', 'voluntary (somatic nerves)', 'no gap junctions: each fiber alone'], where: 'On bones, tongue, diaphragm, outer sphincters.' },
  { id: 'cardiac', facts: ['branched, 1 or 2 nuclei', 'striped', 'involuntary, makes its own beat', 'intercalated discs with gap junctions'], where: 'Only in the heart.' },
  { id: 'smooth', facts: ['spindle-shaped, 1 nucleus', 'not striped: no sarcomeres', 'involuntary (autonomic nerves, hormones, stretch)', 'often gap junctions; slow, never tired'], where: 'In vessels, gut, bladder, uterus, airways.' },
] as const
export const JOBS: SortCard[] = [
  { say: 'Biceps bends the arm', pick: 'Movement', why: 'Muscles only PULL. Triceps pulls it back.' },
  { say: 'You sit upright and don’t notice', pick: 'Posture', why: 'Slow fibers in the back, for hours.' },
  { say: 'Calves squeeze veins while you walk', pick: 'Helps the blood along', why: 'Valves make sure it only goes up. Standing still for long can make you faint.' },
  { say: 'You shiver at the bus stop', pick: 'Heat', why: 'Contraction without movement: most of the ATP’s energy becomes heat.' },
  { say: 'Goose bumps: tiny smooth muscles raise hairs', pick: 'Movement', why: 'Small, but movement. More in 3B.11.' },
]
/** Force from twitches at a given rate (Hz): each twitch a bump of about 0.1 s; sums until it is smooth. */
const twitch = (t: number) => (t <= 0 ? 0 : (t / 0.04) * Math.exp(1 - t / 0.04))
export const force = (t: number, hz: number) => { let s = 0; for (let k = 0; k / hz <= t; k++) s += twitch(t - k / hz); return s * 24 }
export const FIBERS = [
  { id: 'I (slow)', speed: 25, power: 30, stamina: 100, mito: 100, line: 'Red: full of myoglobin and mitochondria. Posture, marathon.' },
  { id: 'IIa (fast, tough)', speed: 75, power: 65, stamina: 60, mito: 70, line: 'In between: fast, and still uses oxygen well. 800 meters.' },
  { id: 'IIx (fastest)', speed: 100, power: 100, stamina: 15, mito: 20, line: 'Pale: few mitochondria, much glycogen, glycolysis. Sprint, jump. Many books say IIb.' },
] as const
/** Share of the ATP (%) by seconds of all-out effort. Typical shape. */
export const fuel = (t: number) => { const cp = 92 * Math.exp(-t / 14) + 0, ox = 95 * (1 - Math.exp(-t / 95)), g = Math.max(0, 100 - cp - ox); return { cp, g, ox } }
/** Oxygen: need and uptake (relative) during 8 min of running, then rest. */
export const need = (m: number) => (m >= 2 && m < 10 ? 80 : 12)
export const uptake = (m: number) => (m < 2 ? 12 : m < 10 ? 12 + 68 * (1 - Math.exp(-(m - 2) / 1.2)) : 12 + 68 * Math.exp(-(m - 10) / 2.4))
/** Passage: made-up data. Force in % after stimulating the nerve or the muscle directly. */
export const BATH = [{ id: 'none', nerve: 100, muscle: 100, both: 100 }, { id: 'A', nerve: 5, muscle: 99, both: 72 }, { id: 'B', nerve: 4, muscle: 98, both: 5 }] as const
