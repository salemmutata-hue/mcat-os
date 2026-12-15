/**
 * A qualitative model of textbook metabolic regulation (hormones + allosteric
 * effectors on the key regulated enzymes). Each enzyme's activity is the sum
 * of the signs of the signals acting on it, so it can say "up", "down" or
 * "mixed" and list the reasons. It does not model amounts or rates.
 */

export type Signal = 'insulin' | 'glucagon' | 'highATP' | 'highAMP' | 'citrate' | 'acetylCoA' | 'g6p' | 'f26bp' | 'f26bpLow' | 'malonylCoA' | 'malonylLow' | 'nadh'

export const SIGNALS: { id: Signal; label: string; hint: string }[] = [
  { id: 'insulin', label: 'Insulin ↑', hint: 'Fed state (liver)' },
  { id: 'glucagon', label: 'Glucagon ↑', hint: 'Fasting (liver)' },
  { id: 'highATP', label: 'ATP high', hint: 'Energy charge high' },
  { id: 'highAMP', label: 'AMP high', hint: 'Energy charge low' },
  { id: 'citrate', label: 'Citrate high', hint: 'TCA backed up' },
  { id: 'acetylCoA', label: 'Acetyl-CoA high', hint: 'e.g. lots of β-oxidation' },
  { id: 'nadh', label: 'NADH high', hint: 'Reduced state' },
  { id: 'g6p', label: 'Glucose-6-P high', hint: 'Plenty of glucose in the cell' },
]

/** Signals that set other signals (the hormone switch on PFK-2/FBPase-2, and ACC making malonyl-CoA). */
export function derivedSignals(on: Set<Signal>): Set<Signal> {
  const out = new Set(on)
  const ins = on.has('insulin')
  const glu = on.has('glucagon')
  // Insulin dephosphorylates the bifunctional enzyme → PFK-2 active → F2,6BP rises. Glucagon does the opposite.
  if (ins && !glu) out.add('f26bp')
  if (glu && !ins) out.add('f26bpLow')
  // Insulin + citrate activate ACC, which makes malonyl-CoA (unless glucagon/AMP shut ACC off).
  if ((ins || on.has('citrate')) && !glu && !on.has('highAMP')) out.add('malonylCoA')
  // Glucagon or AMP (via AMPK) switch ACC off, so malonyl-CoA falls and CPT-1 is freed.
  else if (glu || on.has('highAMP')) out.add('malonylLow')
  return out
}

export type EnzymeId = 'pfk1' | 'fbpase1' | 'pk' | 'pdh' | 'pc' | 'gp' | 'gs' | 'acc' | 'cpt1' | 'hmgr' | 'idh'

export interface Enzyme {
  id: EnzymeId
  name: string
  pathway: string
  /** +1 activates, −1 inhibits. */
  effects: Partial<Record<Signal, 1 | -1>>
}

export const ENZYMES: Enzyme[] = [
  { id: 'pfk1', name: 'PFK-1', pathway: 'Glycolysis (committed step)', effects: { highAMP: 1, f26bp: 1, f26bpLow: -1, highATP: -1, citrate: -1 } },
  { id: 'fbpase1', name: 'Fructose-1,6-bisphosphatase', pathway: 'Gluconeogenesis', effects: { highAMP: -1, f26bp: -1, f26bpLow: 1 } },
  { id: 'pk', name: 'Pyruvate kinase (liver)', pathway: 'Glycolysis (last step)', effects: { insulin: 1, glucagon: -1, highATP: -1 } },
  { id: 'pdh', name: 'Pyruvate dehydrogenase', pathway: 'Pyruvate → acetyl-CoA', effects: { insulin: 1, acetylCoA: -1, nadh: -1, highATP: -1 } },
  { id: 'pc', name: 'Pyruvate carboxylase', pathway: 'Gluconeogenesis (pyruvate → OAA)', effects: { acetylCoA: 1 } },
  { id: 'idh', name: 'Isocitrate dehydrogenase', pathway: 'Citric acid cycle', effects: { highATP: -1, nadh: -1, highAMP: 1 } },
  { id: 'gp', name: 'Glycogen phosphorylase', pathway: 'Glycogen breakdown', effects: { glucagon: 1, highAMP: 1, insulin: -1, highATP: -1, g6p: -1 } },
  { id: 'gs', name: 'Glycogen synthase', pathway: 'Glycogen synthesis', effects: { insulin: 1, g6p: 1, glucagon: -1 } },
  { id: 'acc', name: 'Acetyl-CoA carboxylase', pathway: 'Fatty acid synthesis', effects: { insulin: 1, citrate: 1, glucagon: -1, highAMP: -1 } },
  { id: 'cpt1', name: 'Carnitine acyltransferase I (CPT-1)', pathway: 'Fatty acid entry for β-oxidation', effects: { malonylCoA: -1, malonylLow: 1 } },
  { id: 'hmgr', name: 'HMG-CoA reductase', pathway: 'Cholesterol synthesis', effects: { insulin: 1, glucagon: -1, highAMP: -1 } },
]

export const enzymeById = (id: EnzymeId) => ENZYMES.find((e) => e.id === id)!

const SIGNAL_NAME: Record<Signal, string> = {
  insulin: 'insulin',
  glucagon: 'glucagon',
  highATP: 'high ATP',
  highAMP: 'high AMP',
  citrate: 'citrate',
  acetylCoA: 'acetyl-CoA',
  g6p: 'glucose-6-phosphate',
  f26bp: 'fructose-2,6-bisphosphate (made when insulin switches PFK-2 on)',
  f26bpLow: 'low fructose-2,6-bisphosphate (glucagon switches FBPase-2 on)',
  malonylCoA: 'malonyl-CoA (made by active acetyl-CoA carboxylase)',
  malonylLow: 'low malonyl-CoA (acetyl-CoA carboxylase switched off)',
  nadh: 'NADH',
}

export type Direction = 'up' | 'down' | 'mixed' | 'baseline'

export interface EnzymeState {
  enzyme: Enzyme
  score: number
  direction: Direction
  activators: string[]
  inhibitors: string[]
}

export function enzymeState(enzyme: Enzyme, on: Set<Signal>): EnzymeState {
  const all = derivedSignals(on)
  const activators: string[] = []
  const inhibitors: string[] = []
  for (const s of all) {
    const e = enzyme.effects[s]
    if (e === 1) activators.push(SIGNAL_NAME[s])
    if (e === -1) inhibitors.push(SIGNAL_NAME[s])
  }
  const score = activators.length - inhibitors.length
  const direction: Direction = !activators.length && !inhibitors.length ? 'baseline' : score > 0 ? 'up' : score < 0 ? 'down' : 'mixed'
  return { enzyme, score, direction, activators, inhibitors }
}

export const DIRECTION_LABEL: Record<Direction, string> = {
  up: 'More active',
  down: 'Less active',
  mixed: 'Pulled both ways',
  baseline: 'No listed signal acts on it',
}

/** Preset whole-body states. */
export const PRESETS: { id: string; label: string; signals: Signal[] }[] = [
  { id: 'fed', label: '🍝 Just ate', signals: ['insulin', 'g6p', 'citrate', 'highATP'] },
  { id: 'fast', label: '🌙 Overnight fast', signals: ['glucagon', 'acetylCoA', 'nadh'] },
  { id: 'sprint', label: '🏃 Sprinting muscle', signals: ['highAMP'] },
  { id: 'rest', label: '🛋️ Resting, well fed', signals: ['highATP', 'citrate', 'nadh'] },
]
