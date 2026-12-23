/** Lab methods for the 1B.10 lessons. Tested in src/__tests__/learn.test.tsx. */
const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
/** The other strand, written 5′ to 3′. */
export const reverseComplement = (dna: string) => [...dna].reverse().map((b) => PAIR[b]).join('')
export const isPalindrome = (dna: string) => dna === reverseComplement(dna)

/** Pieces after cutting a ring or a linear piece at the given places. Largest first. */
export function fragments(length: number, cuts: number[], ring: boolean): number[] {
  const c = [...new Set(cuts)].sort((a, b) => a - b)
  if (!c.length) return [length]
  const inner = c.slice(1).map((x, i) => x - c[i])
  const rest = length - c[c.length - 1] + c[0]
  return [...inner, ...(ring ? [rest] : [c[0], length - c[c.length - 1]])].sort((a, b) => b - a)
}
/** The plasmid of the lab and the passage: 6,000 base pairs. */
export const PLASMID = { length: 6000, sites: { E: [1000], H: [0, 2000] } }
export const digest = (enzymes: ('E' | 'H')[]) => fragments(PLASMID.length, enzymes.flatMap((e) => PLASMID.sites[e]), true)

/** Copies after n perfect PCR cycles. */
export const copies = (start: number, n: number) => start * 2 ** n
/** The cycle at which the threshold is crossed. */
export const ct = (start: number, threshold = 1e9) => Math.log2(threshold / start)
/** Amount left from a rise of Ct, after correcting with a steady gene. */
export const relative = (gene: [number, number], steady: [number, number]) => 2 ** -((gene[1] - gene[0]) - (steady[1] - steady[0]))

/** Gel: how far a piece runs, 0 to 1, larger = farther. Straight line against log size. */
export const run = (bp: number) => Math.min(1, Math.max(0, (Math.log10(12000) - Math.log10(bp)) / (Math.log10(12000) - 2)))

/** Sanger: the chain ends wherever a stopper of that base goes in. */
export const NEW = 'ATGCCTAGGA'
export const stops = (base: string, strand = NEW) => [...strand].map((b, i) => (b === base ? i + 1 : 0)).filter(Boolean)

/** Number of repeats at three places, one per parent. Practice data. */
export const PEOPLE = [
  { id: 'Trace', at: [[7, 11], [5, 9], [12, 12]] },
  { id: 'Ana', at: [[7, 9], [5, 9], [10, 12]] },
  { id: 'Ben', at: [[7, 11], [5, 9], [12, 12]] },
  { id: 'Chris', at: [[8, 11], [6, 9], [12, 14]] },
]

/** Passage 2: qPCR cycles and protein, control then treated. Practice data. */
export const KNOCK = { gene: [22, 25] as [number, number], steady: [18, 18] as [number, number], protein: [100, 15] }

export const POTENCY = [
  { id: 'toti', name: 'Totipotent', from: 'fertilized egg and its first few cells', can: 'Everything, including the placenta. A whole organism.', tint: 7 },
  { id: 'pluri', name: 'Pluripotent', from: 'inner cell mass of the blastocyst; also iPS cells', can: 'Every tissue of the body, but not the placenta.', tint: 4 },
  { id: 'multi', name: 'Multipotent', from: 'for example bone marrow in adults', can: 'A family of cells: one blood stem cell makes red cells, white cells and platelets.', tint: 5 },
  { id: 'none', name: 'Finished', from: 'a nerve cell, a muscle fiber', can: 'Only itself. But four genes can turn a skin cell back into a pluripotent cell (iPS).', tint: 1 },
]
