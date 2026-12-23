/** Amino acids and peptides used by the 5D.2 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

export type Family = 'nonpolar' | 'aromatic' | 'polar' | 'acidic' | 'basic'
export const FAMILIES: Record<Family, { name: string; tint: number; likes: string }> = {
  nonpolar: { name: 'Nonpolar', tint: 6, likes: 'hides from water' },
  aromatic: { name: 'Aromatic ring', tint: 2, likes: 'mostly hides from water' },
  polar: { name: 'Polar, no charge', tint: 5, likes: 'likes water' },
  acidic: { name: 'Acidic (−)', tint: 7, likes: 'loves water' },
  basic: { name: 'Basic (+)', tint: 1, likes: 'loves water' },
}
export interface Residue { code: string; short: string; name: string; family: Family; side: string; tip: string }
const r = (code: string, short: string, name: string, family: Family, side: string, tip: string): Residue => ({ code, short, name, family, side, tip })
export const RESIDUES: Residue[] = [
  r('G', 'Gly', 'glycine', 'nonpolar', '–H', 'The smallest. Not chiral. Fits into tight turns.'),
  r('A', 'Ala', 'alanine', 'nonpolar', '–CH₃', 'Small and plain. Common in helices.'),
  r('V', 'Val', 'valine', 'nonpolar', '–CH(CH₃)₂', 'Branched like a V.'),
  r('L', 'Leu', 'leucine', 'nonpolar', '–CH₂CH(CH₃)₂', 'Branched one step farther out than valine.'),
  r('I', 'Ile', 'isoleucine', 'nonpolar', '–CH(CH₃)CH₂CH₃', 'An isomer of leucine with a second chiral center.'),
  r('M', 'Met', 'methionine', 'nonpolar', '–CH₂CH₂SCH₃', 'Has sulfur, but no S–H. The start signal of translation.'),
  r('P', 'Pro', 'proline', 'nonpolar', 'ring back to N', 'Its side chain bites its own nitrogen. Breaks helices.'),
  r('F', 'Phe', 'phenylalanine', 'aromatic', '–CH₂–C₆H₅', 'Alanine with a benzene ring. Very nonpolar.'),
  r('Y', 'Tyr', 'tyrosine', 'aromatic', '–CH₂–C₆H₄–OH', 'Phenylalanine with OH. Its OH can carry a phosphate.'),
  r('W', 'Trp', 'tryptophan', 'aromatic', '–CH₂–indole', 'The largest, with two rings. Absorbs light at 280 nm the most.'),
  r('S', 'Ser', 'serine', 'polar', '–CH₂OH', 'Can carry a phosphate. The attacker in many enzymes.'),
  r('T', 'Thr', 'threonine', 'polar', '–CH(OH)CH₃', 'Like serine with a methyl. A second chiral center.'),
  r('N', 'Asn', 'asparagine', 'polar', '–CH₂CONH₂', 'The amide of aspartate. Sugars are attached here.'),
  r('Q', 'Gln', 'glutamine', 'polar', '–CH₂CH₂CONH₂', 'The amide of glutamate. Carries nitrogen in blood.'),
  r('C', 'Cys', 'cysteine', 'polar', '–CH₂SH', 'Two of them can form a disulfide bridge. The only R among the L forms.'),
  r('D', 'Asp', 'aspartate', 'acidic', '–CH₂COO⁻', 'Negative at body pH.'),
  r('E', 'Glu', 'glutamate', 'acidic', '–CH₂CH₂COO⁻', 'Aspartate plus one CH₂. Also a nerve signal.'),
  r('K', 'Lys', 'lysine', 'basic', '–(CH₂)₄NH₃⁺', 'A long arm with a plus at the end.'),
  r('R', 'Arg', 'arginine', 'basic', '–(CH₂)₃–guanidinium⁺', 'Always positive in the body. Its charge is spread over three nitrogens.'),
  r('H', 'His', 'histidine', 'basic', '–CH₂–imidazole', 'pKa about 6: less than 10% charged at pH 7.4. Good at passing H⁺ around.'),
]
export const byCode = (c: string) => RESIDUES.find((x) => x.code === c)!

/** Textbook side-chain values, plus typical values for the two ends of a chain. */
export const SIDE_PKA: Record<string, number> = { D: 3.7, E: 4.3, H: 6.0, C: 8.0, Y: 10.0, K: 10.5, R: 12.5 }
export const N_END = 8.3
export const C_END = 3.5
const plus = (pH: number, pKa: number) => 1 / (1 + 10 ** (pH - pKa))

/** Average net charge of a peptide. Cysteines in a disulfide have no S–H and don't count. */
export function peptideCharge(seq: string, pH: number, bridged = false): number {
  let q = plus(pH, N_END) - (1 - plus(pH, C_END))
  for (const a of seq) {
    const k = SIDE_PKA[a]
    if (k === undefined || (a === 'C' && bridged)) continue
    q += 'HKR'.includes(a) ? plus(pH, k) : -(1 - plus(pH, k))
  }
  return q
}
export function peptidePI(seq: string, bridged = false): number {
  let lo = 0
  let hi = 14
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (peptideCharge(seq, m, bridged) > 0) lo = m; else hi = m }
  return (lo + hi) / 2
}
export const average = (a: number, b: number) => (a + b) / 2

/** Trypsin cuts after K and R, but not in front of P. */
export const trypsin = (seq: string) => seq.split(/(?<=[KR])(?!P)/)
/** Pieces that come apart, counting pieces joined by a disulfide as one. */
export function pieces(seq: string, cut: boolean, reduced: boolean): number {
  const p = cut ? trypsin(seq) : [seq]
  const linked = p.filter((x) => x.includes('C')).length
  return reduced || linked < 2 ? p.length : p.length - linked + 1
}
export const TOXIN = 'GCKAEFRCDL'
