/** Folding, quaternary structure and gels used by the 5D.3 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** Total surface of oil when 8 equal drops merge into `drops` equal ones, compared with the start. Volume stays the same. */
export const relativeSurface = (drops: number) => Math.cbrt(drops / 8)

/** ΔG = ΔH − TΔS, with ΔH in kJ/mol and ΔS in kJ/(mol·K). */
export const gibbs = (dH: number, dS: number, tempK: number) => dH - tempK * dS

export interface Chain { name: string; kDa: number; copies: number }
export interface Complex { id: string; name: string; chains: Chain[]; /** Names of chains tied together by disulfide bonds, as one unit; `times` such units exist. */ bridged?: { chains: string[]; times: number }; fact: string }
export const COMPLEXES: Complex[] = [
  { id: 'hb', name: 'Hemoglobin', chains: [{ name: 'α', kDa: 15, copies: 2 }, { name: 'β', kDa: 16, copies: 2 }], fact: 'Two α and two β chains, held together without any disulfide bond.' },
  { id: 'igg', name: 'Antibody (IgG)', chains: [{ name: 'heavy', kDa: 50, copies: 2 }, { name: 'light', kDa: 25, copies: 2 }], bridged: { chains: ['heavy', 'heavy', 'light', 'light'], times: 1 }, fact: 'Two heavy and two light chains, all tied together by disulfide bonds.' },
  { id: 'mystery', name: 'Enzyme X (made up)', chains: [{ name: 'A', kDa: 60, copies: 2 }, { name: 'B', kDa: 40, copies: 2 }], bridged: { chains: ['A', 'A'], times: 1 }, fact: 'Two A chains tied by a disulfide bond, plus two loose B chains.' },
]
export type Gel = 'native' | 'sds' | 'reduced'
/** Masses (kDa) of the separate pieces, largest first, one entry for each different size. */
export function bands(c: Complex, gel: Gel): number[] {
  const mass = (n: string) => c.chains.find((x) => x.name === n)!.kDa
  if (gel === 'native') return [c.chains.reduce((s, x) => s + x.kDa * x.copies, 0)]
  const out: number[] = []
  if (gel === 'reduced' || !c.bridged) c.chains.forEach((x) => out.push(x.kDa))
  else {
    const b = c.bridged
    out.push(b.chains.reduce((s, n) => s + mass(n), 0))
    c.chains.forEach((x) => { if (x.copies > b.chains.filter((n) => n === x.name).length * b.times) out.push(x.kDa) })
  }
  return [...new Set(out)].sort((a, b) => b - a)
}
