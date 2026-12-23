/** Translation for the 1B.6 lessons. Tested in src/__tests__/learn.test.tsx. */
/** High-energy bonds: 2 for charging the tRNA (ATP to AMP), 2 GTP on the ribosome, per amino acid. */
export const cost = (aminoAcids: number) => 4 * aminoAcids

/** The ribosome as a little machine. sites hold the number of the amino acid (tRNA), chain = where the chain hangs. */
export type State = { say: string; E?: number; P?: number; A?: number | 'RF'; chain: number; gtp: number; shift: number }
export const CYCLE: State[] = [
  { say: 'Start: the first tRNA (Met) sits in the P site. The A site is empty.', P: 1, chain: 1, gtp: 1, shift: 0 },
  { say: 'The next tRNA enters at A. EF-Tu brings it, GTP is spent.', P: 1, A: 2, chain: 1, gtp: 2, shift: 0 },
  { say: 'Peptide bond! The chain jumps onto the tRNA in the A site. The rRNA does it.', P: 1, A: 2, chain: 2, gtp: 2, shift: 0 },
  { say: 'The ribosome moves on by one codon (EF-G, GTP). Everyone moves one place to the left.', E: 1, P: 2, chain: 2, gtp: 3, shift: 1 },
  { say: 'The empty tRNA leaves at E, the third comes in at A.', P: 2, A: 3, chain: 2, gtp: 4, shift: 1 },
  { say: 'Bond again: three amino acids.', P: 2, A: 3, chain: 3, gtp: 4, shift: 1 },
  { say: 'Move on. In the A site there is now UAA: stop.', E: 2, P: 3, chain: 3, gtp: 5, shift: 2 },
  { say: 'No tRNA fits. A release factor comes, water cuts the chain off.', P: 3, A: 'RF', chain: 0, gtp: 6, shift: 2 },
]
export const CODONS = ['AUG', 'GCU', 'UUC', 'UAA']
export const ACIDS = ['Met', 'Ala', 'Phe']

export const DRUGS = [
  { id: 'tetra', name: 'Tetracycline', blocks: 'blocks the A site: no new tRNA gets in (30S)', tint: 6 },
  { id: 'chlor', name: 'Chloramphenicol', blocks: 'blocks the peptide bond (50S)', tint: 7 },
  { id: 'macro', name: 'Erythromycin', blocks: 'plugs the exit tunnel, the chain gets stuck (50S)', tint: 2 },
  { id: 'strep', name: 'Streptomycin', blocks: 'makes the small subunit misread and disturbs the start (30S)', tint: 5 },
]

export const PTM = [
  { id: 'phos', name: 'Phosphate', on: 'Ser, Thr, Tyr', effect: 'A quick switch, on or off. Kinases put it on, phosphatases take it off.', tint: 4 },
  { id: 'glyco', name: 'Sugar', on: 'Asn (N), Ser/Thr (O)', effect: 'In ER and Golgi. For the cell surface, secretion and recognition.', tint: 5 },
  { id: 'lipid', name: 'Lipid', on: 'Cys, Gly', effect: 'An anchor in the membrane.', tint: 6 },
  { id: 'ubi', name: 'Ubiquitin', on: 'Lys', effect: 'A chain of it means: to the proteasome, break it down.', tint: 7 },
  { id: 'cut', name: 'Cutting', on: 'peptide bonds', effect: 'Proinsulin becomes insulin, trypsinogen trypsin.', tint: 1 },
  { id: 'ss', name: 'Disulfide', on: 'Cys with Cys', effect: 'Holds proteins together that must survive outside. Formed in the ER.', tint: 2 },
]

/** The passage. Protein made, percent of the control. */
export const EXTRACT = [
  { id: 'Bacteria (70S)', none: 100, x: 4 },
  { id: 'Human cytoplasm (80S)', none: 100, x: 97 },
  { id: 'Human mitochondria', none: 100, x: 35 },
]
