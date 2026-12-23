/** The genetic code for the 1B.4 lessons. Tested in src/__tests__/learn.test.tsx. */
export const ORDER = ['U', 'C', 'A', 'G']
const TABLE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
export const AA: Record<string, string> = { A: 'Ala', R: 'Arg', N: 'Asn', D: 'Asp', C: 'Cys', Q: 'Gln', E: 'Glu', G: 'Gly', H: 'His', I: 'Ile', L: 'Leu', K: 'Lys', M: 'Met', F: 'Phe', P: 'Pro', S: 'Ser', T: 'Thr', W: 'Trp', Y: 'Tyr', V: 'Val', '*': 'Stop' }
export const codon = (c: string) => TABLE[ORDER.indexOf(c[0]) * 16 + ORDER.indexOf(c[1]) * 4 + ORDER.indexOf(c[2])]
/** Codons that mean the same as c. */
export const synonyms = (c: string) => ORDER.flatMap((a) => ORDER.flatMap((b) => ORDER.map((d) => a + b + d))).filter((x) => codon(x) === codon(c))
const PAIR: Record<string, string> = { A: 'U', U: 'A', G: 'C', C: 'G' }
/** The anticodon that fits exactly, written 5' to 3'. */
export const anticodon = (c: string) => [...c].reverse().map((b) => PAIR[b]).join('')

/** Reads an mRNA from its first letter; stops at a stop codon. */
export function translate(m: string) {
  const out: string[] = []
  for (let i = 0; i + 3 <= m.length; i += 3) {
    const a = codon(m.slice(i, i + 3))
    out.push(a)
    if (a === '*') break
  }
  return out
}
export type Kind = 'none' | 'silent' | 'missense' | 'start lost' | 'stop lost' | 'nonsense' | 'frameshift' | 'in frame'
/** What kind of change is this? */
export function classify(old: string, now: string): Kind {
  if (old === now) return 'none'
  if (old.length !== now.length) return Math.abs(old.length - now.length) % 3 === 0 ? 'in frame' : 'frameshift'
  const a = translate(old), b = translate(now)
  if (a.join('') === b.join('')) return 'silent'
  if (!now.startsWith('AUG')) return 'start lost'
  if (b[b.length - 1] !== '*') return 'stop lost'
  return b.length < a.length ? 'nonsense' : 'missense'
}

/** The passage: synthetic RNA in a cell extract (classic experiments of Nirenberg, Khorana and colleagues). */
export const SYNTH = [
  { rna: 'UUUUUU…', made: 'chains of Phe' },
  { rna: 'AAAAAA…', made: 'chains of Lys' },
  { rna: 'UCUCUC…', made: 'chains of Ser and Leu in turn' },
  { rna: 'UUCUUC…', made: 'chains of only Phe, chains of only Ser, and chains of only Leu' },
]
