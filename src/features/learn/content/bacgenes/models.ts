/** Bacterial genetics helpers for the 2B.4 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Route = 'transformation' | 'conjugation' | 'transduction'
export type Barrier = 'none' | 'DNase' | 'filter' | 'antibody'
/** Does the gene still arrive? DNase cuts naked DNA. The filter stops whole cells but lets DNA and phages through. The antibody blocks phages. */
export const arrives = (r: Route, b: Barrier) => b === 'none' || (r === 'transformation' ? b !== 'DNase' : r === 'conjugation' ? b !== 'filter' : b !== 'antibody')
export const WHY: Record<Route, string> = { transformation: 'Naked DNA swims in from outside.', conjugation: 'Two cells touch through a pilus.', transduction: 'A phage carries the gene in its head.' }
/** Transformants per microgram of DNA. */
export const efficiency = (colonies: number, ug: number, totalUl: number, platedUl: number) => (colonies / ug) * (totalUl / platedUl)
/** An Hfr donor feeds its chromosome through the bridge. Minutes at which each gene arrives (invented). */
export const GENES = [{ id: 'leu', at: 5 }, { id: 'pro', at: 12 }, { id: 'lac', at: 20 }, { id: 'trp', at: 34 }] as const
export const arrived = (minutes: number) => GENES.filter((g) => g.at <= minutes).map((g) => g.id)
/** Passage: interrupted mating, practice data. Percent of recipients with the gene. */
export const MATING = [{ min: 5, a: 0, b: 0, c: 0 }, { min: 10, a: 40, b: 0, c: 0 }, { min: 20, a: 80, b: 30, c: 0 }, { min: 30, a: 85, b: 60, c: 0 }, { min: 40, a: 85, b: 65, c: 15 }] as const
