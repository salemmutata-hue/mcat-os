/** Pyruvate dehydrogenase and the citric acid cycle for the 1D.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export interface Turn { enzyme: string; to: string; carbons: number; gives: '' | 'NADH' | 'FADH₂' | 'GTP'; co2: boolean; say: string }
/** The eight steps, starting from oxaloacetate + acetyl-CoA. */
export const CYCLE: Turn[] = [
  { enzyme: 'citrate synthase', to: 'citrate', carbons: 6, gives: '', co2: false, say: '2 + 4 = 6 carbons' },
  { enzyme: 'aconitase', to: 'isocitrate', carbons: 6, gives: '', co2: false, say: 'the OH moves over' },
  { enzyme: 'isocitrate dehydrogenase', to: 'α-ketoglutarate', carbons: 5, gives: 'NADH', co2: true, say: 'first CO₂. The slowest step' },
  { enzyme: 'α-ketoglutarate dehydrogenase', to: 'succinyl-CoA', carbons: 4, gives: 'NADH', co2: true, say: 'second CO₂' },
  { enzyme: 'succinyl-CoA synthetase', to: 'succinate', carbons: 4, gives: 'GTP', co2: false, say: 'the only direct “coin”' },
  { enzyme: 'succinate dehydrogenase', to: 'fumarate', carbons: 4, gives: 'FADH₂', co2: false, say: 'sits in the inner membrane' },
  { enzyme: 'fumarase', to: 'malate', carbons: 4, gives: '', co2: false, say: 'water is added' },
  { enzyme: 'malate dehydrogenase', to: 'oxaloacetate', carbons: 4, gives: 'NADH', co2: false, say: 'back at the start' },
]
export const tally = (steps: number) => { const s = CYCLE.slice(0, steps); return { nadh: s.filter((x) => x.gives === 'NADH').length, fadh2: s.filter((x) => x.gives === 'FADH₂').length, gtp: s.filter((x) => x.gives === 'GTP').length, co2: s.filter((x) => x.co2).length } }
export const PER = { nadh: 2.5, fadh2: 1.5, gtp: 1 }
/** ATP from the start fuel to CO₂, in the mitochondrion. Entry step for succinate and others is counted to oxaloacetate only. */
export const worth = (t: { nadh: number; fadh2: number; gtp: number }) => t.nadh * PER.nadh + t.fadh2 * PER.fadh2 + t.gtp * PER.gtp
export const START = { pyruvate: { nadh: 4, fadh2: 1, gtp: 1, co2: 3 }, acetyl: { nadh: 3, fadh2: 1, gtp: 1, co2: 2 }, glucose: { nadh: 8, fadh2: 2, gtp: 2, co2: 6 } }
/** Share of a labeled acetyl carbon still in the cycle after n full turns. */
export function kept(carbon: 'carbonyl' | 'methyl', turns: number) {
  if (carbon === 'carbonyl') return turns < 2 ? 1 : 0
  return turns < 3 ? 1 : 0.5 ** (turns - 2)
}
/** What each signal does to the pyruvate dehydrogenase complex. */
export const GATE: Record<string, { open: boolean; why: string }> = {
  atp: { open: false, why: 'ATP, NADH and acetyl-CoA switch on the KINASE. It puts a phosphate on: off. No need to burn more sugar.' },
  fat: { open: false, why: 'Burning fat makes much acetyl-CoA and NADH. The kinase puts a phosphate on: off. Sugar is saved for the brain.' },
  ca: { open: true, why: 'Ca²⁺ means the muscle is contracting. It switches on the PHOSPHATASE. The phosphate goes: on.' },
  insulin: { open: true, why: 'In liver and fat tissue, insulin switches on the PHOSPHATASE: on. Sugar becomes acetyl-CoA, and that becomes fat.' },
  adp: { open: true, why: 'ADP and pyruvate brake the KINASE. Without a phosphate it stays on.' },
}
export const BLOCKS: Record<string, { at: number; up: string; down: string; why: string }> = {
  malonate: { at: 5, up: 'succinate', down: 'fumarate', why: 'Malonate looks like succinate but is one CH₂ short, so no H₂ can be taken off. Competitive: more succinate helps.' },
  thiamine: { at: 3, up: 'α-ketoglutarate', down: 'succinyl-CoA', why: 'No thiamine (vitamin B₁): α-ketoglutarate dehydrogenase AND pyruvate dehydrogenase stop. Pyruvate piles up too, and with it lactate. Brain and heart suffer first.' },
  oxygen: { at: 2, up: 'isocitrate and citrate', down: 'α-ketoglutarate', why: 'No O₂: nobody empties NADH. Without NAD⁺ all the dehydrogenases stop, though none of them uses O₂ itself.' },
}
/** The passage: minced muscle in the style of the 1930s. Practice data. */
export const MINCE = [{ id: 'nothing', o2: 20, suc: 0 }, { id: '1 µmol fumarate', o2: 58, suc: 0 }, { id: 'malonate', o2: 4, suc: 2 }, { id: 'malonate + 1 µmol fumarate', o2: 6, suc: 3 }, { id: 'malonate + 10 µmol fumarate', o2: 28, suc: 12 }]
