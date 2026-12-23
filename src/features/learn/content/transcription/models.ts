/** Transcription and RNA processing for the 1B.5 lessons. Tested in src/__tests__/learn.test.tsx. */
/** mRNA (5' to 3') from the template strand written 5' to 3'. */
const PAIR: Record<string, string> = { A: 'U', T: 'A', G: 'C', C: 'G' }
export const transcribe = (template53: string) => [...template53].reverse().map((b) => PAIR[b]).join('')
export const codingToRna = (coding: string) => coding.replaceAll('T', 'U')

export const RNAS = [
  { id: 'm', name: 'mRNA', tint: 4, job: 'Carries the recipe to the ribosome.', share: 'Few and short-lived (about 5% of the RNA).', pol: 'Pol II' },
  { id: 't', name: 'tRNA', tint: 5, job: 'Brings the right amino acid and reads the codon with its anticodon.', share: 'Small, about 76 letters, folded like a cloverleaf.', pol: 'Pol III' },
  { id: 'r', name: 'rRNA', tint: 1, job: 'Builds the ribosome and makes the peptide bond itself.', share: 'The most common by far, about 80%. Made in the nucleolus.', pol: 'Pol I (5S: Pol III)' },
  { id: 'sn', name: 'snRNA', tint: 2, job: 'With proteins it makes snRNPs, the parts of the spliceosome.', share: 'Stays in the nucleus.', pol: 'mostly Pol II' },
  { id: 'mi', name: 'miRNA', tint: 7, job: 'Pairs with mRNA and silences it.', share: 'Tiny, about 22 letters.', pol: 'mostly Pol II' },
]

export const EXONS = [
  { id: 1, len: 300 }, { id: 2, len: 210 }, { id: 3, len: 150 }, { id: 4, len: 390 },
]
/** Length of the mRNA with the middle exons chosen; the reading frame survives multiples of 3. */
export const spliced = (keep: number[]) => EXONS.filter((e) => keep.includes(e.id)).reduce((s, e) => s + e.len, 0)
export const variants = (optional: number) => 2 ** optional

/** The passage: gene map in letters. */
export const GENE = [['exon 1', 300], ['intron 1', 900], ['exon 2', 400], ['intron 2', 450], ['exon 3', 500]] as const
export const PRE = GENE.reduce((s, [, n]) => s + n, 0)
export const MATURE = GENE.filter(([n]) => n.startsWith('exon')).reduce((s, [, n]) => s + n, 0)
export const BANDS = [{ id: 'Healthy person', band: 1200 }, { id: 'Patient', band: 1650 }]
