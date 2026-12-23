/** Binding with a competitor and the sliding filaments, used by the 1A.3 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

/** Fraction of sites filled with ligand when a competitor (level C, Kd KC) fights for the same site. */
export const shared = (L: number, KL: number, C: number, KC: number) => L / (L + KL * (1 + C / KC))

/** Sarcomere geometry in micrometers: textbook lengths for vertebrate muscle. */
export const THICK = 1.6
export const THIN = 1
export function sarcomere(length: number) {
  return { a: THICK, i: length - THICK, h: Math.min(THICK, Math.max(0, length - 2 * THIN)) }
}
