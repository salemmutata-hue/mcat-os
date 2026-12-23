/** Mutations and digests used by the 1A.1 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */
import { byCode, type Residue } from '../aminoacids/models'

/** Kyte and Doolittle hydropathy: positive is greasy, negative likes water. */
export const HYDROPATHY: Record<string, number> = { I: 4.5, V: 4.2, L: 3.8, F: 2.8, C: 2.5, M: 1.9, A: 1.8, G: -0.4, T: -0.7, S: -0.8, W: -0.9, Y: -1.3, P: -1.6, H: -3.2, E: -3.5, Q: -3.5, D: -3.5, N: -3.5, K: -3.9, R: -4.5 }

/** Side chain charge near pH 7. Histidine is mostly neutral there. */
export const charge7 = (r: Residue) => (r.family === 'acidic' ? -1 : r.code === 'K' || r.code === 'R' ? 1 : 0)

export type Verdict = 'same' | 'mild' | 'charge' | 'greasy' | 'both' | 'special'
/** A rule of thumb for how much a swap of one amino acid disturbs a protein. */
export function swap(from: string, to: string): Verdict {
  if (from === to) return 'same'
  if ([from, to].some((c) => 'PGC'.includes(c))) return 'special'
  const flips = Math.abs(HYDROPATHY[from] - HYDROPATHY[to]) > 3
  if (charge7(byCode(from)) !== charge7(byCode(to))) return flips ? 'both' : 'charge'
  return flips ? 'greasy' : 'mild'
}

export type Cutter = 'trypsin' | 'chymotrypsin' | 'cnbr'
export const CUTTERS: Record<Cutter, { name: string; rule: string; at: RegExp }> = {
  trypsin: { name: 'Trypsin', rule: 'after Lys and Arg', at: /(?<=[KR])(?!P)/ },
  chymotrypsin: { name: 'Chymotrypsin', rule: 'after Phe, Trp and Tyr', at: /(?<=[FWY])(?!P)/ },
  cnbr: { name: 'Cyanogen bromide', rule: 'after Met', at: /(?<=M)/ },
}
export const digest = (seq: string, c: Cutter) => seq.split(CUTTERS[c].at)
export const PUZZLE = 'AGKFLRWMSEYDKV'
/** The unknown peptide of the passage. */
export const FROG = 'GFKCAYRE'
