/** Chromosome packing for the 1B.7 lessons. Tested in src/__tests__/learn.test.tsx. */
/** DNA per bead: 147 base pairs on the core plus linker, about 200 in all. */
export const REPEAT = 200
export const CORE = 147
export const nucleosomes = (basePairs: number) => Math.floor(basePairs / REPEAT)
export const coreHistones = (basePairs: number) => nucleosomes(basePairs) * 8
/** Length in metres at 0.34 nm per base pair. */
export const metres = (basePairs: number) => basePairs * 0.34e-9

export const LEVELS = [
  { id: '0', name: 'Helix', width: '2 nm', say: 'The bare double helix. Your 46 chromosomes together: about 2 meters.' },
  { id: '1', name: 'Beads', width: '10 nm', say: 'DNA runs around 8 histones, almost twice. That is a nucleosome. The string between is the linker.' },
  { id: '2', name: 'Fiber', width: '30 nm', say: 'H1 sits at the linker and pulls the beads together. Clear in the test tube; how often it exists in living cells is debated.' },
  { id: '3', name: 'Loops', width: '300 nm', say: 'The fiber hangs in large loops, held by proteins such as cohesin and condensin.' },
  { id: '4', name: 'Chromosome', width: '1,400 nm', say: 'Densest shortly before the cell divides: metaphase. Two sister chromatids, held at the centromere.' },
]

/** Supercoiling of a closed ring: each turn too few or too many becomes one crossing (all writhe). */
export const crossings = (turns: number) => Math.abs(turns)
export const coil = (turns: number) => (turns === 0 ? 'relaxed' : turns < 0 ? 'negative: underwound' : 'positive: overwound')

/** The human genome, rounded shares in percent. */
export const GENOME = [
  { id: 'code', name: 'Codes for protein', share: 2, kind: 'mostly single copy', tint: 7, say: 'Only about 2%. Most genes exist once per set of chromosomes: single copy DNA.' },
  { id: 'single', name: 'Other single copy', share: 43, kind: 'single copy', tint: 1, say: 'Introns, switches such as enhancers, and stretches whose task, if any, we don’t know.' },
  { id: 'jump', name: 'Scattered repeats', share: 45, kind: 'moderately repetitive', tint: 5, say: 'Remains of “jumping genes” such as Alu and LINE, hundreds of thousands of copies all over the genome.' },
  { id: 'tandem', name: 'In a row', share: 10, kind: 'often highly repetitive', tint: 6, say: 'Repeats side by side and large doubled pieces. Short ones repeated very often make up centromeres and telomeres.' },
]
