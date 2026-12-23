/** Sugars as fuel for the 1D.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Side of each OH in a Fischer projection from the top (R = right). keto: the C=O sits on C2. */
export const SUGARS = [
  { id: 'glucose', keto: false, oh: 'RLRR', from: 2, use: 'Blood sugar. Every cell can use it.' }, { id: 'galactose', keto: false, oh: 'RLLR', from: 2, use: 'Half of milk sugar. The liver turns it into glucose 1-phosphate, then glucose 6-phosphate.' },
  { id: 'mannose', keto: false, oh: 'LLRR', from: 2, use: 'Sits on many glycoproteins.' }, { id: 'fructose', keto: true, oh: 'LRR', from: 3, use: 'Fruit sugar. The liver brings it in below PFK-1, past the main valve.' }, { id: 'ribose', keto: false, oh: 'RRR', from: 2, use: 'Five carbons. For RNA, ATP, NAD⁺.' },
] as const
export type Sugar = (typeof SUGARS)[number]['id']
/** Carbons whose OH sits on the other side than in glucose (aldohexoses only). */
export function differs(id: Sugar): number[] {
  const g = SUGARS[0].oh, s = SUGARS.find((x) => x.id === id)!
  if (s.keto || s.oh.length !== g.length) return []
  return [...s.oh].flatMap((c, i) => (c !== g[i] ? [i + 2] : []))
}
export const relation = (id: Sugar) => (id === 'glucose' ? 'itself' : id === 'fructose' ? 'constitutional isomer' : id === 'ribose' ? 'another size' : `C${differs(id)[0]} epimer`)
/** D when the OH on the lowest chiral carbon is on the right. */
export const isD = (id: Sugar) => SUGARS.find((x) => x.id === id)!.oh.endsWith('R')
export const LINKS = [
  { id: 'maltose', bond: 'α-1,4', parts: 'glucose + glucose', human: true, enzyme: 'maltase' }, { id: 'lactose', bond: 'β-1,4', parts: 'galactose + glucose', human: true, enzyme: 'lactase' }, { id: 'sucrose', bond: 'α-1,2-β', parts: 'glucose + fructose', human: true, enzyme: 'sucrase' },
  { id: 'starch', bond: 'α-1,4 (branches α-1,6)', parts: 'glucose', human: true, enzyme: 'amylase' }, { id: 'glycogen', bond: 'α-1,4 (branches α-1,6)', parts: 'glucose', human: true, enzyme: 'phosphorylase in the cell' }, { id: 'cellulose', bond: 'β-1,4', parts: 'glucose', human: false, enzyme: 'none in humans' },
] as const
/** The passage: hydrogen in the breath (ppm) after a drink. Practice data. */
export const BREATH = [{ id: 'P', glucose: 4, lactose: 5 }, { id: 'Q', glucose: 5, lactose: 62 }, { id: 'R', glucose: 48, lactose: 71 }]
