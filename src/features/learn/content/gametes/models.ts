import type { SortCard } from '../../SortLab'
/** Egg and sperm for the 2C.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Human counts. dna: a sperm is 1. */
export const COUNTS = [
  { id: 'spermatogonium', chrom: 46, tids: 46, dna: 2, ploidy: '2n', line: 'The stem cell line. It divides by mitosis, so the supply never runs out.' },
  { id: 'primary', chrom: 46, tids: 92, dna: 4, ploidy: '2n', line: 'Copied its DNA and enters meiosis I. The largest cell in the row.' },
  { id: 'secondary', chrom: 23, tids: 46, dna: 2, ploidy: 'n', line: 'After meiosis I. Haploid, but each chromosome still has two sisters.' },
  { id: 'spermatid', chrom: 23, tids: 23, dna: 1, ploidy: 'n', line: 'After meiosis II. Still round. Now it only needs remodeling.' },
  { id: 'sperm', chrom: 23, tids: 23, dna: 1, ploidy: 'n', line: 'Same DNA as the spermatid, new shape: head, midpiece, tail.' },
] as const
export const EGG = [
  { age: 'before birth', cell: 'primary oocyte', stop: 'stops in prophase I', chrom: 46, polar: 0, line: 'All the eggs of a lifetime are already laid out, before the girl is even born.' },
  { age: 'childhood', cell: 'primary oocyte', stop: 'still in prophase I', chrom: 46, polar: 0, line: 'Nothing happens. For years.' },
  { age: 'from puberty on, once a month', cell: 'secondary oocyte', stop: 'stops in metaphase II', chrom: 23, polar: 1, line: 'Shortly before ovulation, meiosis I is finished: one large cell and a tiny polar body.' },
  { age: 'a sperm enters', cell: 'ovum, then zygote', stop: 'finishes meiosis II', chrom: 23, polar: 2, line: 'Only now is meiosis II finished. Another polar body. Without a sperm, never.' },
] as const
export const PARTS = [
  { id: 'acrosome', line: 'A cap from the Golgi, full of enzymes. They open the way through the egg’s coat.' },
  { id: 'nucleus', line: '23 chromosomes, packed tightly.' },
  { id: 'midpiece', line: 'Mitochondria, wound in a spiral. They make ATP for the tail.' },
  { id: 'tail', line: 'One flagellum: 9 + 2 microtubules with dynein.' },
] as const
export const WHO: SortCard[] = [
  { say: 'Four of equal size come from one starting cell.', pick: 'Sperm', why: 'Equal division: 4 of 4 are used.' },
  { say: 'One large one and small polar bodies.', pick: 'Egg', why: 'Unequal division: one gets everything.' },
  { say: 'Production never pauses from puberty on.', pick: 'Sperm', why: 'Millions a day.' },
  { say: 'Brings nearly all mitochondria of the child.', pick: 'Egg', why: 'Those of the sperm are destroyed.' },
  { say: 'Decides whether X or Y comes in.', pick: 'Sperm', why: 'An egg always has an X.' },
  { say: 'Brings half of the nuclear DNA.', pick: 'Both', why: '23 each.' },
  { say: 'Can wait in prophase I for decades.', pick: 'Egg', why: 'From before birth until ovulation.' },
]
/** The first week. */
export const WEEK = [
  { day: 0, what: 'fertilization', where: 'ampulla of the fallopian tube', cells: '1' },
  { day: 1, what: 'first cleavage', where: 'fallopian tube', cells: '2' },
  { day: 2, what: 'on the way', where: 'fallopian tube', cells: '4 to 8' },
  { day: 3, what: 'morula', where: 'end of the tube', cells: 'about 16' },
  { day: 4, what: 'the hollow forms', where: 'arrives in the uterus', cells: 'about 32 to 64' },
  { day: 5, what: 'blastocyst', where: 'uterus, still free', cells: 'about 100' },
  { day: 6, what: 'hatches from its coat', where: 'at the lining', cells: 'over 100' },
  { day: 7, what: 'implants', where: 'in the endometrium', cells: 'over 100' },
] as const
/** Birth, positive feedback: each stretch makes more oxytocin, which makes more stretch. */
export const labor = (rounds: number) => Array.from({ length: rounds + 1 }, (_, i) => Math.min(100, Math.round(5 * 1.5 ** i)))
/** Passage: made-up shares of testis cells by DNA content (%). */
export const TESTIS = [{ id: 'healthy man', c1: 68, c2: 22, c4: 10 }, { id: 'boy, 6 years', c1: 0, c2: 95, c4: 5 }, { id: 'patient K', c1: 0, c2: 58, c4: 42 }, { id: 'patient L', c1: 67, c2: 23, c4: 10 }] as const
