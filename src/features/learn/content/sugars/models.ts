/** Sugar data and small calculations used by the 5D.6 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** Side of the OH in a Fischer projection (CHO on top) for C2, C3, C4, C5 of an aldohexose. */
export type Side = 'L' | 'R'
export const flip = (s: Side): Side => (s === 'L' ? 'R' : 'L')
const D_NAMES: Record<string, string> = { RRR: 'allose', LRR: 'altrose', RLR: 'glucose', LLR: 'mannose', RRL: 'gulose', LRL: 'idose', RLL: 'galactose', LLL: 'talose' }
/** C5 decides D or L. An L sugar is the full mirror image of its D partner. */
export function hexose(c: Side[]): string {
  const d = c[3] === 'R'
  return `${d ? 'D' : 'L'}-${D_NAMES[(d ? c : c.map(flip)).slice(0, 3).join('')]}`
}
export const GLUCOSE: Side[] = ['R', 'L', 'R', 'R']
/** What two hexoses are to each other. */
export function relation(a: Side[], b: Side[]): string {
  const n = a.filter((x, i) => x !== b[i]).length
  return n === 0 ? 'the same sugar' : n === 4 ? 'enantiomers' : n === 1 ? 'epimers' : 'diastereomers'
}
export const stereoisomers = (centers: number) => 2 ** centers

/** Mutarotation of D-glucose in water: specific rotations from standard tables. */
export const ALPHA_ROT = 112
export const BETA_ROT = 18.7
export const ALPHA_EQ = 0.364
/** Share of α after `min` minutes when `start` was α. The rate is an example value. */
export const alphaShare = (start: number, min: number, k = 0.025) => ALPHA_EQ + (start - ALPHA_EQ) * Math.exp(-k * min)
export const rotation = (alpha: number) => ALPHA_ROT * alpha + BETA_ROT * (1 - alpha)

export interface Di { id: string; name: string; units: [string, string]; bond: string; beta: boolean; reducing: boolean; enzyme: string; from: string }
export const DISACCHARIDES: Di[] = [
  { id: 'maltose', name: 'Maltose', units: ['glucose', 'glucose'], bond: 'α-1,4', beta: false, reducing: true, enzyme: 'maltase', from: 'beer malt, and starch while you chew' },
  { id: 'lactose', name: 'Lactose', units: ['galactose', 'glucose'], bond: 'β-1,4', beta: true, reducing: true, enzyme: 'lactase', from: 'milk' },
  { id: 'sucrose', name: 'Sucrose', units: ['glucose', 'fructose'], bond: 'α-1,β-2', beta: false, reducing: false, enzyme: 'sucrase', from: 'table sugar' },
  { id: 'trehalose', name: 'Trehalose', units: ['glucose', 'glucose'], bond: 'α-1,α-1', beta: false, reducing: false, enzyme: 'trehalase', from: 'mushrooms and insect blood' },
  { id: 'cellobiose', name: 'Cellobiose', units: ['glucose', 'glucose'], bond: 'β-1,4', beta: true, reducing: true, enzyme: 'hardly anything in humans', from: 'broken-down cellulose' },
]
