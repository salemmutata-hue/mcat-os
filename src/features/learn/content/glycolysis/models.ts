/** Glycolysis and its neighbors for the 1D.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** One glucose. atp and nadh: change per glucose. Free energies in kJ/mol (textbook values for red blood cells). */
export const TEN = [
  { n: 1, out: 'glucose 6-P', enzyme: 'hexokinase', atp: -1, nadh: 0, std: -16.7, real: -33.5, note: 'The phosphate traps glucose in the cell.' }, { n: 2, out: 'fructose 6-P', enzyme: 'isomerase', atp: 0, nadh: 0, std: 1.7, real: -2.5, note: 'Aldose becomes ketose.' },
  { n: 3, out: 'fructose 1,6-bisP', enzyme: 'PFK-1', atp: -1, nadh: 0, std: -14.2, real: -22.2, note: 'The main valve. From here there’s no turning back.' }, { n: 4, out: 'DHAP + GAP', enzyme: 'aldolase', atp: 0, nadh: 0, std: 23.8, real: -1.3, note: 'Cuts six carbons into three and three.' },
  { n: 5, out: '2 GAP', enzyme: 'triose P isomerase', atp: 0, nadh: 0, std: 7.5, real: 2.5, note: 'From here on, everything happens TWICE.' }, { n: 6, out: '2 × 1,3-BPG', enzyme: 'GAP dehydrogenase', atp: 0, nadh: 2, std: 6.3, real: -1.7, note: 'NAD⁺ takes electrons. The new phosphate isn’t from ATP.' },
  { n: 7, out: '2 × 3-PG', enzyme: 'phosphoglycerate kinase', atp: 2, nadh: 0, std: -18.8, real: 1.3, note: 'First ATP back. You’re even now.' }, { n: 8, out: '2 × 2-PG', enzyme: 'mutase', atp: 0, nadh: 0, std: 4.6, real: 0.8, note: 'The phosphate moves from C3 to C2.' },
  { n: 9, out: '2 × PEP', enzyme: 'enolase', atp: 0, nadh: 0, std: 1.7, real: -3.3, note: 'Water leaves. Fluoride blocks this step.' }, { n: 10, out: '2 pyruvate', enzyme: 'pyruvate kinase', atp: 2, nadh: 0, std: -31.4, real: -16.7, note: 'PEP hands over its phosphate. This is profit.' },
] as const
export const ledger = (upTo: number) => TEN.slice(0, upTo).reduce((s, x) => ({ atp: s.atp + x.atp, nadh: s.nadh + x.nadh }), { atp: 0, nadh: 0 })
/** One-way steps: clearly downhill in the cell. */
export const valves = () => TEN.filter((x) => x.real < -10).map((x) => x.n)
/** Which pyruvate carbon (1 carboxyl, 2 keto, 3 methyl) a glucose carbon becomes. */
export const pyruvateCarbon = (c: number) => (c <= 3 ? 4 - c : c - 3)
/** Pyruvate C1 leaves as CO₂ at pyruvate dehydrogenase. */
export const lostAtPdh = (c: number) => pyruvateCarbon(c) === 1
/** High-energy phosphates: made by the muscle, paid by the liver, per turn of the Cori cycle. */
export const CORI = { muscle: 2, liver: -6 }
/** The passage: rat liver slices given one fuel. Glucose made, µmol/h. Practice data. */
export const FUELS = [{ id: 'none', g: 2 }, { id: 'lactate', g: 41 }, { id: 'alanine', g: 33 }, { id: 'glycerol', g: 29 }, { id: 'palmitate', g: 2 }, { id: 'lactate + biotin blocker', g: 3 }, { id: 'glycerol + biotin blocker', g: 28 }]
