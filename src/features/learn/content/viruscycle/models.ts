/** Viral life cycle helpers for the 2B.6 lessons. Tested in src/__tests__/learn.test.tsx. */
/** A lysogenic phage: every division copies the prophage. After the switch, each infected cell bursts. */
export function lysogen(divisions: number, uv: boolean, burst = 100) {
  const cells = 2 ** divisions
  return { cells: uv ? 0 : cells, phages: uv ? cells * burst : 0 }
}
export const DRUGS = [
  { id: 'none', stops: 6, say: 'All steps run. The cell makes new viruses.' },
  { id: 'entry inhibitor', stops: 1, say: 'It docks but can’t get in.' },
  { id: 'reverse transcriptase inhibitor', stops: 2, say: 'The RNA is in the cell, but no DNA is made from it.' },
  { id: 'integrase inhibitor', stops: 3, say: 'Viral DNA is there, but doesn’t get into the chromosome.' },
  { id: 'protease inhibitor', stops: 5, say: 'New particles bud, but their proteins aren’t cut to size: not infectious.' },
] as const
export const STAGES = ['docks', 'gets in', 'RNA → DNA', 'integrates', 'makes RNA and proteins', 'matures'] as const
/** Which stages still run: all with an index below the one that is stopped. */
export const runs = (stops: number, stage: number) => stage < stops
/** Misfolded copies after some months, if each converts more healthy ones and there are `total` in all. */
export const prions = (months: number, total = 60) => Math.min(total, Math.round(1.35 ** months))
export const SUSPECTS = [
  { id: 'bacterium', protein: true, acid: 'DNA', coat: 'cell wall', own: true, stop: 'antibiotics' },
  { id: 'virus', protein: true, acid: 'DNA or RNA', coat: 'capsid', own: false, stop: 'antiviral drugs, vaccines' },
  { id: 'viroid', protein: false, acid: 'RNA, a small ring', coat: 'none', own: false, stop: 'mostly affects plants' },
  { id: 'prion', protein: true, acid: 'none', coat: 'none', own: false, stop: 'no cure so far; boiling isn’t enough' },
] as const
/** Passage: a retrovirus and three compounds, practice data. */
export const ASSAY = [{ id: 'none', dna: 100, inDna: 100, made: 100, inf: 100 }, { id: 'W', dna: 3, inDna: 2, made: 2, inf: 2 }, { id: 'X', dna: 110, inDna: 4, made: 5, inf: 4 }, { id: 'Y', dna: 98, inDna: 101, made: 95, inf: 1 }] as const
