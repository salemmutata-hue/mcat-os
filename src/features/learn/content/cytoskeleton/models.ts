/** Cytoskeleton: data and small models for the 2A.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const FILAMENTS = [
  { id: 'actin', name: 'Microfilament', nm: 7, tint: 7, stuff: 'Actin, two strands twisted together', job: 'Pulling and crawling. Microvilli, muscle, and the ring that pinches a dividing cell.' },
  { id: 'inter', name: 'Intermediate filament', nm: 10, tint: 4, stuff: 'Keratin, vimentin, desmin or lamins, like a rope', job: 'Holding. It takes tension, anchors the nucleus and the desmosomes.' },
  { id: 'tube', name: 'Microtubule', nm: 25, tint: 1, stuff: 'α- and β-tubulin, a hollow tube of 13 rows', job: 'Rails for transport. Spindle, cilia and flagella.' },
] as const

/** Motors on microtubules: direction (+1 toward the plus end at the edge) and a typical speed in µm/s. */
export const MOTORS = { kinesin: { dir: 1, speed: 1 }, dynein: { dir: -1, speed: 1 } } as const
/** Days for a cargo to travel `m` meters along an axon at `umPerS` µm/s. */
export const travelDays = (m: number, umPerS: number) => (m * 1e6) / umPerS / 86400

/** The passage: movement of colored cargo in squid axons, µm/s; plus means toward the ending. */
export const TRAFFIC = [
  { id: 'Control', out: 1.6, back: 1.4 },
  { id: 'Colchicine', out: 0, back: 0 },
  { id: 'Antibody A', out: 0, back: 1.4 },
  { id: 'Cytochalasin', out: 1.5, back: 1.3 },
]
