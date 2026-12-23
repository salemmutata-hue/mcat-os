import type { SortCard } from '../../SortLab'
/** Cell cycle and mitosis for the 2C.1 lessons. Tested in src/__tests__/learn.test.tsx. */
/** A typical fast-dividing human cell: 24 hours. */
export const PHASES = [
  { id: 'G1', from: 0, to: 11, line: 'The cell grows, makes proteins and organelles.' },
  { id: 'S', from: 11, to: 19, line: 'S for synthesis: the DNA is copied. The centrosome, too.' },
  { id: 'G2', from: 19, to: 23, line: 'Checks the copy, repairs, builds the tools for dividing.' },
  { id: 'M', from: 23, to: 24, line: 'Mitosis splits the nucleus, cytokinesis the cell.' },
] as const
export const phaseAt = (h: number) => PHASES.find((p) => h < p.to) ?? PHASES[3]
/** DNA per cell, a sperm being 1. Doubles during S. */
export const dna = (h: number) => (h <= 11 ? 2 : h >= 19 ? 4 : 2 + ((h - 11) / 8) * 2)
export const chromatids = (h: number) => (h <= 11 ? 46 : h >= 19 ? 92 : Math.round(46 + ((h - 11) / 8) * 46))
/** Cyclin levels over the cycle (percent). The kinase stays level; the cyclin rises and is broken down. */
const bump = (h: number, peak: number, up: number, down: number) => 100 * (h < peak ? Math.max(0, 1 - (peak - h) / up) : Math.max(0, 1 - (h - peak) / down))
export const CYCLINS = [{ id: 'g1s', label: 'G1/S cyclin', tint: 5, at: (h: number) => bump(h, 11, 6, 3) }, { id: 's', label: 'S cyclin', tint: 4, at: (h: number) => bump(h, 16, 5, 7) }, { id: 'm', label: 'M cyclin', tint: 7, at: (h: number) => bump(h, 23, 8, 1) }]
export const PARTS = [
  { id: 'centrosome', line: 'The organizing center at each pole, with two centrioles inside. This is where microtubules start.' },
  { id: 'aster', line: 'Short microtubules in a star around the centrosome. They anchor the pole to the cell’s membrane.' },
  { id: 'spindle', line: 'The whole cage of microtubules between the poles.' },
  { id: 'kinetochore', line: 'A protein grip on the centromere, one per sister. The microtubules hook on here.' },
  { id: 'centromere', line: 'The waist in the DNA where the sisters are joined. Count these to count chromosomes.' },
  { id: 'chromatid', line: 'One of the two identical copies. As soon as they part, each is a chromosome of its own.' },
] as const
export const DRUGS = [
  { id: 'none', label: 'no drug', line: 'Everything works: two cells with 46 chromosomes each.' },
  { id: 'colchicine', label: 'colchicine', line: 'Tubulin can’t assemble, so there’s no spindle. The cell is stuck before anaphase. That’s how people photograph chromosomes.' },
  { id: 'taxol', label: 'paclitaxel', line: 'Microtubules can’t shorten anymore. The spindle is frozen. A cancer drug.' },
  { id: 'cytochalasin', label: 'cytochalasin', line: 'Actin can’t form the ring. The nucleus divides, the cell doesn’t: one cell with two nuclei.' },
] as const
export const GUARD: SortCard[] = [
  { say: 'G1. DNA intact, enough nutrients, a growth factor has arrived.', pick: 'Let through', why: 'Everything is ready for S.' },
  { say: 'G1. The DNA has a double-strand break.', pick: 'Stop: G1/S', why: 'p53 rises and halts the cell until it’s repaired.' },
  { say: 'G2. A piece of DNA hasn’t been copied yet.', pick: 'Stop: G2/M', why: 'No division with an incomplete copy.' },
  { say: 'Metaphase. One chromosome hangs on only one pole.', pick: 'Stop: in M', why: 'The spindle checkpoint: anaphase waits for the last one.' },
  { say: 'G2. Copied without errors, the cell is large enough.', pick: 'Let through', why: 'On to mitosis.' },
]
/** Cells in a dish after some days, each dividing once a day. Healthy ones stop when the bottom is full (64). */
export const dish = (days: number, cancer: boolean) => (cancer ? 2 ** days : Math.min(64, 2 ** days))
/** Time in a phase = share of cells there × length of the cycle. */
export const hours = (share: number, cycle: number) => share * cycle
/** Passage: made-up counts of cells by DNA content after a day with a drug (percent). */
export const FLOW = [{ id: 'no drug', g1: 50, s: 30, g2m: 20 }, { id: 'drug X', g1: 88, s: 8, g2m: 4 }, { id: 'drug Y', g1: 12, s: 13, g2m: 75 }, { id: 'drug X, cells without p53', g1: 51, s: 30, g2m: 19 }] as const
