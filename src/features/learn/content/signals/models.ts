/** Biosignaling: model facts for the 3A.4 lessons. Tested in src/__tests__/learn.test.tsx. */

export const GATES = [
  { id: 'voltage', name: 'Voltage-gated', tint: 1, stim: 'the voltage jumps', where: 'Along the axon: Na⁺ and K⁺ channels of the spike. At the terminal: Ca²⁺ channels.' },
  { id: 'ligand', name: 'Ligand-gated', tint: 4, stim: 'a molecule binds', where: 'At synapses: the acetylcholine receptor of muscle, the GABA receptor.' },
  { id: 'touch', name: 'Mechanically gated', tint: 5, stim: 'something pulls', where: 'In the ear and in the skin: hearing and touch.' },
  { id: 'leak', name: 'Leak channel', tint: 2, stim: 'nothing, it is always open', where: 'K⁺ leaks through it at rest. It makes the resting potential.' },
]

export const G_PATHS = [
  { id: 's', name: 'Gs: gas', tint: 5, enzyme: 'adenylate cyclase ↑', messenger: 'cAMP ↑', kinase: 'protein kinase A ↑', eg: 'Epinephrine at the heart (β receptor), glucagon at the liver.' },
  { id: 'i', name: 'Gi: brake', tint: 7, enzyme: 'adenylate cyclase ↓', messenger: 'cAMP ↓', kinase: 'protein kinase A ↓', eg: 'Opioids at nerve cells, acetylcholine at the heart.' },
  { id: 'q', name: 'Gq: calcium', tint: 2, enzyme: 'phospholipase C ↑', messenger: 'IP₃ and DAG, Ca²⁺ ↑', kinase: 'protein kinase C ↑', eg: 'Norepinephrine at vessels (α₁ receptor), oxytocin at the uterus.' },
]

/** Example numbers for the avalanche: molecules at each stage, starting from `n` bound hormones. */
export const avalanche = (n: number) => [n, n * 10, n * 10, n * 10 * 100, (n * 10 * 100) / 2, ((n * 10 * 100) / 2) * 50]

/** The passage: cAMP in cultured cells, relative to untreated normal cells. */
export const CAMP = [
  { id: 'Nothing', normal: 1, mutant: 1 },
  { id: 'Hormone H', normal: 10, mutant: 1 },
  { id: 'Hormone H, then washed out for 10 min', normal: 1, mutant: 1 },
  { id: 'Hormone H and substance N, then washed out', normal: 10, mutant: 1 },
  { id: 'Substance F, no hormone', normal: 12, mutant: 12 },
]
