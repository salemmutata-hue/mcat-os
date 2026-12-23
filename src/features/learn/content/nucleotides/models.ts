/** Nucleotides and DNA used by the 5D.1 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

export type Base = 'A' | 'G' | 'C' | 'T' | 'U'
export const BASES: Record<Base, { name: string; nucleoside: string; kind: 'purine' | 'pyrimidine'; tint: number }> = {
  A: { name: 'adenine', nucleoside: 'adenosine', kind: 'purine', tint: 5 },
  G: { name: 'guanine', nucleoside: 'guanosine', kind: 'purine', tint: 4 },
  C: { name: 'cytosine', nucleoside: 'cytidine', kind: 'pyrimidine', tint: 1 },
  T: { name: 'thymine', nucleoside: 'thymidine', kind: 'pyrimidine', tint: 7 },
  U: { name: 'uracil', nucleoside: 'uridine', kind: 'pyrimidine', tint: 3 },
}
const COUNT = ['', 'mono', 'di', 'tri']

/** Name and short form, for example dATP. T comes with deoxyribose and U with ribose. */
export function nameOf(base: Base, deoxy: boolean, phosphates: number): { name: string; short: string; kind: 'nucleoside' | 'nucleotide' } {
  const root = `${deoxy && base !== 'T' ? 'deoxy' : ''}${BASES[base].nucleoside}`
  const short = `${deoxy ? 'd' : ''}${base}`
  return phosphates === 0 ? { name: root, short, kind: 'nucleoside' } : { name: `${root} ${COUNT[phosphates]}phosphate`, short: `${short}${['', 'M', 'D', 'T'][phosphates]}P`, kind: 'nucleotide' }
}

const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' }
/** The partner strand read in the same direction on the page (so 3′ to 5′ under a 5′ to 3′ strand). */
export const partner = (s: string) => [...s].map((b) => PAIR[b]).join('')
/** The partner strand written 5′ to 3′, as it is always written. */
export const reverseComplement = (s: string) => [...partner(s)].reverse().join('')
export const hydrogenBonds = (s: string) => [...s].reduce((n, b) => n + (b === 'G' || b === 'C' ? 3 : 2), 0)
export const gcPercent = (s: string) => (100 * [...s].filter((b) => b === 'G' || b === 'C').length) / s.length

/** Chargaff: the other three from the share of A in double-stranded DNA. */
export const chargaff = (a: number) => ({ A: a, T: a, G: 50 - a, C: 50 - a })

/** A common estimate of the melting temperature (°C) for longer DNA: GC in percent, sodium in mol/L, length in base pairs. */
export const meltingPoint = (gc: number, sodium: number, length: number) => 81.5 + 16.6 * Math.log10(sodium) + 0.41 * gc - 675 / length
/** Relative absorbance at 260 nm: 1.0 when paired, about 1.37 when single. The steepness is only for drawing. */
export const absorbance = (t: number, tm: number) => 1 + 0.37 / (1 + Math.exp(-(t - tm) / 1.6))

/** What the base composition says about a genome. */
export function genomeType(c: Partial<Record<Base, number>>): string {
  const acid = c.T ? 'DNA' : 'RNA'
  const mate = c.T ?? c.U ?? 0
  const paired = Math.abs((c.A ?? 0) - mate) <= 1 && Math.abs((c.G ?? 0) - (c.C ?? 0)) <= 1
  return `${paired ? 'double' : 'single'}-stranded ${acid}`
}
export const VIRUSES: { id: string; c: Partial<Record<Base, number>>; rise: number; alkali: string }[] = [
  { id: 'Virus 1', c: { A: 30, T: 30, G: 20, C: 20 }, rise: 37, alkali: 'strands separate, chains stay whole' },
  { id: 'Virus 2', c: { A: 29, U: 17, G: 22, C: 32 }, rise: 8, alkali: 'broken into nucleotides' },
  { id: 'Virus 3', c: { A: 22, U: 22, G: 28, C: 28 }, rise: 35, alkali: 'broken into nucleotides' },
]

export const HELPERS = [
  { id: 'ATP', emoji: '⚡', name: 'ATP', job: 'the energy coin', text: 'Three phosphates in a row, all negative and pushing apart. Splitting off one by hydrolysis releases about 30.5 kJ/mol under standard conditions at pH 7. Cells pair this with work.' },
  { id: 'GTP', emoji: '🏗️', name: 'GTP', job: 'protein building and signals', text: 'Drives steps of protein synthesis and switches G proteins on. When it is split to GDP, the switch is off.' },
  { id: 'cAMP', emoji: '📣', name: 'cAMP', job: 'the messenger inside', text: 'Made from ATP when many hormones bind outside. Its phosphate is tied to both the 3′ and 5′ carbon, a small ring.' },
  { id: 'NAD', emoji: '🚕', name: 'NAD⁺ / NADH', job: 'electron taxi', text: 'Two nucleotides joined by their phosphates. The nicotinamide ring (from vitamin B3) picks up two electrons and one H⁺ (a hydride).' },
  { id: 'FAD', emoji: '🚌', name: 'FAD / FADH₂', job: 'electron bus', text: 'Carries two electrons and two H⁺ on a flavin (from vitamin B2). It usually stays bound to its enzyme.' },
  { id: 'CoA', emoji: '🧳', name: 'Coenzyme A', job: 'acyl carrier', text: 'Holds acetyl groups on a sulfur atom, as acetyl-CoA. It is built around an adenine nucleotide.' },
]
