/** Meiosis, sex linkage, mutation and drift for the 1C.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Human chromosome and chromatid counts per cell. */
export const COUNTS = [
  { id: 'g1', label: 'before S phase', chrom: 46, tids: 46, ploidy: 'diploid', line: 'Every chromosome is a single thread.' },
  { id: 's', label: 'after S phase', chrom: 46, tids: 92, ploidy: 'diploid', line: 'Copied! But count centromeres: still 46 chromosomes, now with two sister chromatids each.' },
  { id: 'm1', label: 'after meiosis I', chrom: 23, tids: 46, ploidy: 'haploid', line: 'The homologues have been separated. The cells are haploid NOW, but still doubled.' },
  { id: 'm2', label: 'after meiosis II', chrom: 23, tids: 23, ploidy: 'haploid', line: 'The sisters have been separated. The gametes are done.' },
]
/** Copies of one chromosome in the four gametes when a separation fails. */
export const gametes = (error: 'none' | 'I' | 'II') => (error === 'I' ? [2, 2, 0, 0] : error === 'II' ? [2, 0, 1, 1] : [1, 1, 1, 1])
/** Ways to line up n pairs, so different gametes without any crossing over. */
export const combos = (pairs: number) => 2 ** pairs
/** The two recombinant strands for markers A B C after 0, 1 (between A and B) or 2 crossovers (one on each side of B). */
export const strands = (n: number) => (n === 0 ? ['ABC', 'abc'] : n === 1 ? ['Abc', 'aBC'] : ['AbC', 'aBc'])

export type XM = 'XX' | 'Xx' | 'xx'
export type XF = 'XY' | 'xY'
/** X-linked recessive, x is the changed allele. Order: two daughters, two sons. */
export const xKids = (m: XM, f: XF) => [...'fm'].flatMap((s) => [...m].map((x) => (s === 'f' ? { sex: 'f', g: [x, f[0]].sort().join('') } : { sex: 'm', g: `${x}Y` })))
export const xState = (g: string) => (g === 'xx' || g === 'xY' ? 'affected' : g === 'Xx' ? 'carrier' : 'unaffected')

export const CHANGES: Record<string, { label: string; top: string; bottom?: string; line: string }> = {
  none: { label: 'normal', top: 'ABCDEF', line: 'Six genes in order.' },
  del: { label: 'deletion', top: 'ABDEF', line: 'A piece is missing. Here gene C is gone.' },
  dup: { label: 'duplication', top: 'ABCCDEF', line: 'A piece is there twice. The spare copy may later take on a new task.' },
  inv: { label: 'inversion', top: 'ABEDCF', line: 'A piece is turned around. Nothing is lost, unless a break goes right through a gene.' },
  trans: { label: 'translocation', top: 'ABCZ', bottom: 'XYDEF', line: 'Two DIFFERENT chromosomes swap pieces. (Crossing over is between homologues, so it’s something else.)' },
}
/** Repeatable random numbers from 0 to 1. */
const random = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 }
/** Genetic drift: frequency of an allele from 50%, generation by generation, by pure chance in a population of n. */
export function drift(n: number, seed: number, generations = 50): [number, number][] {
  const r = random(seed * 7919 + n)
  const out: [number, number][] = [[0, 50]]
  let p = 0.5
  for (let g = 1; g <= generations; g++) {
    let k = 0
    for (let i = 0; i < 2 * n; i++) if (r() < p) k++
    p = k / (2 * n)
    out.push([g, p * 100])
  }
  return out
}
/** The passage: colonies that regained the ability to live without histidine. Practice data. */
export const AMES = [
  { id: 'Water', plain: 21, liver: 23 }, { id: 'Substance A', plain: 24, liver: 316 },
  { id: 'Substance B', plain: 402, liver: 58 }, { id: 'Substance C', plain: 19, liver: 22 },
]
