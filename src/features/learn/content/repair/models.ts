/** DNA repair for the 1B.3 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Errors per copied base with each layer of care (orders of magnitude). */
export const errorRate = (proof: boolean, mismatch: boolean) => 1e-4 * (proof ? 1e-3 : 1) * (mismatch ? 1e-3 : 1)
/** Letters copied when a human cell divides. */
export const LETTERS = 6e9
export const typos = (proof: boolean, mismatch: boolean) => errorRate(proof, mismatch) * LETTERS

export const DAMAGE = [
  { id: 'dimer', name: 'Two thymines welded together by UV', crew: 'ner', why: 'A bulky kink. A whole stretch is cut out.' },
  { id: 'deam', name: 'A cytosine that lost its amino group: now it is uracil', crew: 'ber', why: 'One small wrong base, no kink.' },
  { id: 'mis', name: 'A G opposite a T, right after copying', crew: 'mmr', why: 'Both letters are healthy, only the pair is wrong.' },
  { id: 'break', name: 'Both strands broken by X-rays', crew: 'dsb', why: 'Glue the ends, or copy from the sister.' },
  { id: 'tar', name: 'A big molecule from tobacco smoke stuck to guanine', crew: 'ner', why: 'Bulky: it bends the helix.' },
  { id: 'ox', name: 'A guanine with an extra oxygen', crew: 'ber', why: 'One small damaged base.' },
] as const
export const CREWS = [
  { id: 'mmr', name: 'Mismatch repair' },
  { id: 'ber', name: 'Base excision' },
  { id: 'ner', name: 'Nucleotide excision' },
  { id: 'dsb', name: 'Break repair' },
]

/** The passage: survivors in percent after UV light. */
export const UV = [
  { id: 'Normal', d: [100, 82, 60] },
  { id: 'Mutant A', d: [100, 9, 0.8] },
  { id: 'Mutant B', d: [100, 80, 58] },
]
