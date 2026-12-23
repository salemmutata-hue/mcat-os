/** Electron transport and ATP synthase for the 1D.7 lessons. Tested in src/__tests__/learn.test.tsx. */
export const FARADAY = 96.485
/** Stations with their standard reduction potential (V, pH 7) and H⁺ pumped per 2 electrons. */
export const STATIONS = [
  { id: 'NADH', e: -0.32, pump: 0 }, { id: 'complex I', e: -0.3, pump: 4 }, { id: 'coenzyme Q', e: 0.05, pump: 0 }, { id: 'complex III', e: 0.08, pump: 4 },
  { id: 'cytochrome c', e: 0.22, pump: 0 }, { id: 'complex IV', e: 0.29, pump: 2 }, { id: 'O₂', e: 0.82, pump: 0 },
] as const
/** ΔG°′ in kJ/mol for two electrons falling between two potentials. */
export const fall = (from: number, to: number, n = 2) => -n * FARADAY * (to - from)
/** H⁺ pumped per pair of electrons, by entrance. */
export const pumped = (entry: 'NADH' | 'FADH₂') => STATIONS.reduce((s, x) => s + (entry === 'FADH₂' && x.id === 'complex I' ? 0 : x.pump), 0)
/** About 4 H⁺ per ATP: 3 through the synthase, 1 for bringing in phosphate and swapping ADP for ATP. */
export const atpPer = (entry: 'NADH' | 'FADH₂') => pumped(entry) / 4
export type Poison = 'none' | 'rotenone' | 'antimycin' | 'cyanide' | 'oligomycin' | 'uncoupler' | 'noadp'
/** Mitochondria with one fuel. All in % of the normal running state. */
export function mito(p: Poison, fuel: 'NADH' | 'succinate' = 'NADH') {
  if (p === 'none') return { o2: 100, gradient: 75, atp: 100 }
  if (p === 'uncoupler') return { o2: 160, gradient: 15, atp: 5 }
  if (p === 'oligomycin' || p === 'noadp') return { o2: 12, gradient: 100, atp: 0 }
  if (p === 'rotenone' && fuel === 'succinate') return { o2: 100, gradient: 75, atp: 100 }
  return { o2: 0, gradient: 5, atp: 0 }
}
/** ATP from one glucose. The shuttle decides what NADH from the cytosol is worth. */
export function bill(shuttle: 'glycerol' | 'malate') {
  const rows = [
    { id: 'glycolysis: ATP', atp: 2 }, { id: 'glycolysis: 2 NADH', atp: 2 * (shuttle === 'glycerol' ? 1.5 : 2.5) }, { id: '2 pyruvate → acetyl-CoA: 2 NADH', atp: 5 },
    { id: 'cycle: 2 GTP', atp: 2 }, { id: 'cycle: 6 NADH', atp: 15 }, { id: 'cycle: 2 FADH₂', atp: 3 },
  ]
  return { rows, total: rows.reduce((s, x) => s + x.atp, 0) }
}
/** Proton motive force in mV: charge difference plus 61.5 mV per pH unit at 37 °C. */
export const motive = (mV: number, dpH: number) => mV + 61.5 * dpH
/** The passage: mitochondria with a new substance Z. O₂ use, practice data. */
export const ZTAB = [{ id: 'none', pyr: 80, suc: 62 }, { id: 'Z', pyr: 6, suc: 60 }, { id: 'oligomycin', pyr: 11, suc: 9 }, { id: 'oligomycin + DNP', pyr: 118, suc: 93 }, { id: 'Z + DNP', pyr: 7, suc: 95 }]
