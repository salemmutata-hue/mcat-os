import type { SortCard } from '../../SortLab'
/** Mechanisms of development for the 2C.5 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Morphogen: falls off with distance (µm) from the source. The cell reads the amount and picks a fate. */
export const LAMBDA = 36
export const amount = (x: number, source: number) => source * Math.exp(-x / LAMBDA)
export const fate = (c: number) => (c >= 0.25 ? 'A' : c >= 0.0625 ? 'B' : 'C')
/** Distance up to which a fate reaches. */
export const reach = (threshold: number, source: number) => Math.max(0, LAMBDA * Math.log(source / threshold))
/** Telomere length (thousand base pairs) after n divisions. */
export const telomere = (n: number, telomerase: boolean) => (telomerase ? 10 : Math.max(5, 10 - 0.1 * n))
export const senescent = (n: number, telomerase: boolean) => telomere(n, telomerase) <= 5
export const POTENCY = [
  { id: 'totipotent', who: 'zygote and the first few cells', can: ['placenta', 'nerve', 'blood', 'gut'], line: 'Everything, placenta included.' },
  { id: 'pluripotent', who: 'inner cell mass, induced stem cells', can: ['nerve', 'blood', 'gut'], line: 'Every cell of the body, but not the placenta.' },
  { id: 'multipotent', who: 'blood stem cells in the bone marrow', can: ['blood'], line: 'One family: red cells, white cells, platelets.' },
  { id: 'unipotent', who: 'spermatogonia', can: ['sperm'], line: 'One type only, but endlessly.' },
] as const
export const TALK: SortCard[] = [
  { say: 'Insulin travels from the pancreas to the muscle.', pick: 'Endocrine', why: 'Through the blood, far.' },
  { say: 'A cell releases a factor that reaches its neighbors.', pick: 'Paracrine', why: 'A short way.' },
  { say: 'A cancer cell makes a growth factor for itself.', pick: 'Autocrine', why: 'Sender = receiver.' },
  { say: 'Notch on one cell touches Delta on the next.', pick: 'Juxtacrine', why: 'Only by touching.' },
]
export const CARDS: SortCard[] = [
  { say: 'A cell from the future skin is moved early into the future brain. It becomes brain.', pick: 'Specified', why: 'It could still change its mind.' },
  { say: 'A cell from the leg bud is moved into the arm bud. It still makes leg.', pick: 'Determined', why: 'Committed, though it doesn’t look special yet.' },
  { say: 'The cell is full of hemoglobin and has thrown out its nucleus.', pick: 'Differentiated', why: 'It looks and works like a red blood cell.' },
  { say: 'Under the microscope it looks like its neighbors, but in every new place it becomes muscle.', pick: 'Determined', why: 'The decision comes before the look.' },
]
export const GENES = [
  { id: 'nerve cell', on: ['neurofilament', 'housekeeping'] }, { id: 'red cell precursor', on: ['globin', 'housekeeping'] }, { id: 'pancreas cell', on: ['insulin', 'housekeeping'] },
] as const
export const REGROW = [
  { id: 'planarian', icon: '🪱', pct: 100, line: 'A flatworm grows whole again from a tiny piece. It’s full of stem cells.' },
  { id: 'salamander', icon: '🦎', pct: 90, line: 'A new leg with bone, muscle and nerves, from a blastema of cells that became young again.' },
  { id: 'liver', icon: '🫀', pct: 70, line: 'After losing two thirds, a human liver grows back to its old SIZE within weeks. The old shape doesn’t return.' },
  { id: 'kidney', icon: '🫘', pct: 25, line: 'Tubule cells can be replaced. New nephrons aren’t made after birth.' },
  { id: 'skin', icon: '🩹', pct: 30, line: 'Shallow: like new. Deep: a scar. A scar is repair, not regeneration.' },
  { id: 'heart', icon: '❤️', pct: 3, line: 'Hardly at all. After a heart attack, scar tissue remains.' },
] as const
/** Passage: made-up measurements with a morphogen bead. Reach of fates A and B in µm. */
export const BEADS = [{ id: '1 (normal)', src: 1, a: 50, b: 100 }, { id: '2', src: 2, a: 75, b: 125 }, { id: '3', src: 4, a: 100, b: 150 }, { id: '4 (receptor removed)', src: 4, a: 0, b: 0 }] as const
