/** DNA structure and melting for the 1B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Base = 'A' | 'C' | 'G' | 'T' | 'U'
export const BASES: { id: Base; name: string; ring: 'purine' | 'pyrimidine'; nucleoside: string; tint: number }[] = [
  { id: 'A', name: 'Adenine', ring: 'purine', nucleoside: 'adenosine', tint: 7 },
  { id: 'G', name: 'Guanine', ring: 'purine', nucleoside: 'guanosine', tint: 1 },
  { id: 'C', name: 'Cytosine', ring: 'pyrimidine', nucleoside: 'cytidine', tint: 6 },
  { id: 'T', name: 'Thymine', ring: 'pyrimidine', nucleoside: 'thymidine', tint: 5 },
  { id: 'U', name: 'Uracil', ring: 'pyrimidine', nucleoside: 'uridine', tint: 4 },
]
const PAIR: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
/** The other strand, written 5' to 3'. */
export const complement = (s: string) => [...s].reverse().map((b) => PAIR[b]).join('')

/** Chargaff: shares of all four bases in a duplex from the share of A (0 to 50). */
export const chargaff = (a: number) => ({ A: a, T: a, G: 50 - a, C: 50 - a })

/** Melting temperature in °C (common approximation): Na+ in mol/L, GC in percent, length in base pairs. */
export const tm = (gc: number, na = 0.1, length = 1000) => 81.5 + 16.6 * Math.log10(na) + 0.41 * gc - 675 / length
/** Share of melted DNA (0 to 1): steep, because melting is cooperative. */
export const melted = (t: number, mid: number) => 1 / (1 + Math.exp(-(t - mid) / 1.6))
/** Absorbance at 260 nm relative to the duplex: single strands absorb about 37% more. */
export const a260 = (t: number, mid: number) => 1 + 0.37 * melted(t, mid)

/** The passage: melting temperatures in the same buffer. */
export const MELT = [
  { id: 'Bacterium P', tm: 80, gc: '38%' },
  { id: 'Bacterium Q', tm: 90, gc: '?' },
  { id: 'P, one tenth of the salt', tm: 63, gc: '38%' },
]
