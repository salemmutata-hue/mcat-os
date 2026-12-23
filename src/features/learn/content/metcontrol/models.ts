/** Control of metabolism for the 1D.4 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Speed of PFK-1 in % of its best. All inputs 0 to 100. A simple model: brakes and pushes add up. */
export function pfk(f: { atp: number; amp: number; f26: number; citrate: number }) {
  const push = 1.4 * f.amp + 1.8 * f.f26 - 1.1 * f.atp - 0.7 * f.citrate
  return 100 / (1 + Math.exp(-(push - 10) / 28))
}
/** The opposite enzyme gets the opposite orders. */
export const fbpase = (f: { amp: number; f26: number; citrate: number }) => 100 / (1 + Math.exp((1.4 * f.amp + 1.8 * f.f26 - 0.7 * f.citrate - 69) / 28))
/** Three pipes in a row, each with a width: the flow through all. */
export const flow = (w: number[]) => 100 / w.reduce((s, x) => s + 1 / x, 0)
/** How much the flow rises (%) when one pipe is made twice as wide. */
export const doubling = (w: number[], i: number) => 100 * (flow(w.map((x, k) => (k === i ? 2 * x : x))) / flow(w) - 1)
/** Molecules after each stage of the hormone cascade, from one hormone. Round numbers for the picture. */
export const CASCADE = [{ id: 'hormone', n: 1 }, { id: 'cAMP', n: 100 }, { id: 'protein kinase A', n: 100 }, { id: 'phosphorylase kinase', n: 1000 }, { id: 'glycogen phosphorylase', n: 10000 }, { id: 'glucose 1-P', n: 1000000 }]
/** ATP net in glycolysis from a unit cut out of glycogen by phosphate, or from free glucose. */
export const fromStore = (byPhosphate: boolean) => (byPhosphate ? 3 : 2)
/** The passage: liver cells, % of the highest value. Practice data. */
export const LIVER = [{ id: 'nothing added', phos: 30, syn: 40, f26: 45 }, { id: 'glucagon', phos: 92, syn: 8, f26: 6 }, { id: 'insulin', phos: 7, syn: 88, f26: 90 }, { id: 'glucagon + kinase A blocker', phos: 31, syn: 41, f26: 44 }]
