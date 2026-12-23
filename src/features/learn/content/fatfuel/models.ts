/** Fats and proteins as fuel for the 1D.6 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Burning one free fatty acid with n carbons and 0 or 1 double bond (cis, from an odd carbon). 2.5 per NADH, 1.5 per FADH₂, 10 per acetyl-CoA. */
export function burn(n: number, doubleBond = false) {
  const odd = n % 2 === 1
  const rounds = odd ? (n - 3) / 2 : n / 2 - 1
  const acetyl = odd ? rounds : n / 2
  return { rounds, acetyl, propionyl: odd ? 1 : 0, atp: rounds * 4 + acetyl * 10 + (odd ? 4 : 0) - (doubleBond ? 1.5 : 0) - 2 }
}
/** Building an even, saturated fatty acid with n carbons from acetyl-CoA. */
export const build = (n: number) => ({ acetyl: n / 2, atp: n / 2 - 1, nadph: n - 2 })
/** Share of the brain's energy from ketone bodies after d days without food (rough curve toward two thirds). */
export const brainKetones = (d: number) => (2 / 3) * (1 - Math.exp(-d / 6))
/** Malonyl-CoA is the switch: insulin (0 to 100) raises it, and it closes the carnitine gate. In %. */
export function fatSwitch(insulin: number) {
  const malonyl = 100 / (1 + Math.exp(-(insulin - 50) / 12))
  return { malonyl, building: malonyl, burning: 100 - malonyl }
}
export const FATS = [
  { id: 'stearic', code: '18:0', melts: 70, kinks: 0, note: 'Saturated: straight, packs tightly. Solid, like butter or cocoa butter.' },
  { id: 'oleic', code: '18:1', melts: 13, kinks: 1, note: 'One cis double bond: one kink. Liquid, like olive oil. An omega-9.' },
  { id: 'linoleic', code: '18:2', melts: -5, kinks: 2, note: 'Two kinks. You must eat it: humans can’t make it. An omega-6.' },
  { id: 'linolenic', code: '18:3', melts: -11, kinks: 3, note: 'Three kinks. Also essential. An omega-3, in flax and walnuts.' },
] as const
export const BOATS = [
  { id: 'chylomicron', from: 'gut', to: 'muscle, fat tissue', load: 'fat from food', note: 'Goes into the LYMPH first, then into the blood.' },
  { id: 'VLDL', from: 'liver', to: 'muscle, fat tissue', load: 'fat made by the liver', note: 'Once unloaded, it becomes IDL and then LDL.' },
  { id: 'LDL', from: 'liver (as VLDL)', to: 'all tissues', load: 'cholesterol', note: 'Too much gets stuck in artery walls. Statins block HMG-CoA reductase: the liver then takes more LDL out of the blood.' },
  { id: 'HDL', from: 'tissues', to: 'liver', load: 'cholesterol, on the way back', note: 'The cleanup boat.' },
  { id: 'albumin', from: 'fat tissue', to: 'muscle, heart, liver', load: 'free fatty acids', note: 'For fat from STORAGE. Not a lipoprotein, just a protein that carries.' },
] as const
/** The passage: isolated muscle mitochondria. O₂ use, practice data. */
export const MITO = [{ id: 'palmitate', o2: 6 }, { id: 'palmitate + carnitine', o2: 48 }, { id: 'octanoate (8 C)', o2: 44 }, { id: 'palmitate + carnitine + malonyl-CoA', o2: 9 }, { id: 'palmitoylcarnitine', o2: 50 }, { id: 'palmitoylcarnitine + malonyl-CoA', o2: 49 }]
