/** DNA replication for the 1B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Hypothesis = 'semi' | 'cons' | 'disp'
/** Meselson-Stahl: share of heavy N in each band after n rounds in light medium. */
export function bands(h: Hypothesis, n: number): { heavy: number; share: number }[] {
  if (n === 0) return [{ heavy: 1, share: 1 }]
  const old = 1 / 2 ** (n - 1)
  if (h === 'disp') return [{ heavy: 1 / 2 ** n, share: 1 }]
  if (h === 'cons') return [{ heavy: 1, share: old / 2 }, { heavy: 0, share: 1 - old / 2 }]
  return [{ heavy: 0.5, share: old }, { heavy: 0, share: 1 - old }].filter((b) => b.share > 0)
}

/** Hours to copy a chromosome: two forks leave each evenly spaced origin. Length in base pairs, speed in nt/s. */
export const hours = (length: number, origins: number, speed: number) => length / (2 * origins * speed) / 3600

/** Telomere length after n divisions (in thousand base pairs); no telomerase: 0.1 lost each time. */
export const telomere = (n: number, telomerase: boolean) => (telomerase ? 10 : Math.max(0, 10 - 0.1 * n))
export const LIMIT = 5

export const CREW = [
  { id: 'helicase', name: 'Helicase', tint: 4, job: 'Unwinds the helix, spending ATP.', off: 'Nothing opens. The copy doesn’t even start.' },
  { id: 'ssb', name: 'SSB', tint: 6, job: 'Keeps single strands apart.', off: 'The strands snap back together, or fold up.' },
  { id: 'topo', name: 'Topoisomerase', tint: 12, job: 'Cuts and mends ahead of the fork to let the twist out.', off: 'The DNA ahead is wound ever tighter until the fork jams. (So work some antibiotics and cancer drugs.)' },
  { id: 'primase', name: 'Primase', tint: 7, job: 'Lays down a short RNA primer with a free 3′-OH.', off: 'No start. DNA polymerase can only lengthen.' },
  { id: 'pol3', name: 'Polymerase III', tint: 1, job: 'Builds the new strand 5′ to 3′, and checks its work.', off: 'Primers lie there, and nothing grows.' },
  { id: 'pol1', name: 'Polymerase I', tint: 2, job: 'Removes the RNA primers and fills with DNA.', off: 'Bits of RNA stay in the new strand.' },
  { id: 'ligase', name: 'Ligase', tint: 5, job: 'Joins the last gap in the backbone.', off: 'The lagging strand stays in pieces.' },
]

/** The passage: share of the label found in short pieces (percent). */
export const PULSE = [
  { id: 'Normal cells', s5: 50, s60: 5 },
  { id: 'Mutant M', s5: 50, s60: 46 },
]
