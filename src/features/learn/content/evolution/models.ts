/** Selection, inbreeding and the molecular clock for the 1C.5 lessons. Tested in src/__tests__/learn.test.tsx. */
/** One generation of selection: new frequency of allele A from p and the fitness of AA, Aa and aa. */
export const next = (p: number, w: [number, number, number]) => {
  const q = 1 - p, mean = p * p * w[0] + 2 * p * q * w[1] + q * q * w[2]
  return (p * p * w[0] + p * q * w[1]) / mean
}
export function track(p0: number, w: [number, number, number], generations: number): [number, number][] {
  const out: [number, number][] = [[0, p0 * 100]]
  for (let g = 1, p = p0; g <= generations; g++) { p = next(p, w); out.push([g, p * 100]) }
  return out
}
/** Fitness of AA, AS and SS. A simple model: malaria costs AA people, sickle cell disease costs SS people. */
export const sickle = (malaria: number): [number, number, number] => [1 - malaria, 1, 0.2]
/** Where the sickle allele settles (%) when AA loses s and SS loses 0.8. */
export const balance = (malaria: number) => (100 * malaria) / (malaria + 0.8)

/** Selection on body size, 0 to 100. Start: a bell curve around 50. */
const bell = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s))
export const SHAPES = {
  start: (x: number) => 70 * bell(x, 50, 14),
  stabilizing: (x: number) => 95 * bell(x, 50, 8),
  directional: (x: number) => 72 * bell(x, 68, 13),
  disruptive: (x: number) => 68 * (bell(x, 26, 9) + bell(x, 74, 9)),
}
/** Heterozygosity (% of the start) after g generations of self-fertilization. */
export const selfing = (g: number) => 100 * 0.5 ** g
/** Differences between two species if each line gathers `rate` changes per million years. */
export const clock = (millions: number, rate = 1) => 2 * rate * millions
/** The passage. Practice data. */
export const FOXES = [
  { id: 'Mainland', het: 0.62, pups: 71 }, { id: 'Island, before', het: 0.08, pups: 44 }, { id: 'Island, 10 years later', het: 0.35, pups: 66 },
]
