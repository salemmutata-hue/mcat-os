/** Testcross, gene maps, Hardy-Weinberg and chi-square for the 1C.4 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Chance (%) that a heterozygote stays undiscovered after n testcross offspring. */
export const missed = (n: number) => 100 * 0.5 ** n
/** Gametes (%) of AB/ab at a small distance of cM: [AB, ab, Ab, aB]. Never more than 50% recombinants. */
export const gameteShares = (cM: number) => { const r = Math.min(cM, 50); return [(100 - r) / 2, (100 - r) / 2, r / 2, r / 2] }
/** Recombination frequency (%) from the counts of the parental and the recombinant classes. */
export const recombination = (parental: number[], recombinant: number[]) => { const s = (l: number[]) => l.reduce((a, b) => a + b, 0); return (100 * s(recombinant)) / (s(parental) + s(recombinant)) }
/** The gene in the middle: the one NOT in the pair that is farthest apart. */
export const middle = (d: Record<string, number>) => { const far = Object.entries(d).sort((a, b) => b[1] - a[1])[0][0]; return ['A', 'B', 'C'].find((g) => !far.includes(g))! }
/** Hardy-Weinberg shares (%) from the frequency q of the recessive allele. */
export const hardy = (q: number) => ({ AA: 100 * (1 - q) ** 2, Aa: 200 * (1 - q) * q, aa: 100 * q * q })
export const chiSquare = (obs: number[], exp: number[]) => obs.reduce((s, o, i) => s + (o - exp[i]) ** 2 / exp[i], 0)
/** Critical values at p = 0.05 for 1, 2 and 3 degrees of freedom. */
export const CRITICAL = [3.84, 5.99, 7.81]

export const ORDERS: { d: Record<string, number>; }[] = [
  { d: { AB: 4, BC: 9, AC: 12.7 } }, { d: { AB: 14, BC: 5, AC: 9.4 } }, { d: { AB: 7, BC: 18, AC: 11.6 } },
]
/** The passage: 1,000 flies from a testcross. Practice data. */
export const FLIES = [
  { id: 'gray body, long wings', n: 441 }, { id: 'black body, short wings', n: 459 },
  { id: 'gray body, short wings', n: 52 }, { id: 'black body, long wings', n: 48 },
]
