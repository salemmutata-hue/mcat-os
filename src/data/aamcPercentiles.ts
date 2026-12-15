/**
 * AAMC MCAT percentile ranks, copied from "Summary of MCAT Total and Section
 * Scores, Percentile Ranks in Effect May 1, 2026 – April 30, 2027" (AAMC PDF
 * uploaded by Salem on 2026-12-15). Each value is the percentage of scores
 * equal to or less than that score, from all MCAT results in the 2023, 2024 and
 * 2025 testing years (N = 305,494). `0` stands for the table's "<1".
 * AAMC updates the table every May 1: replace these values then.
 */

export const PERCENTILE_SOURCE = {
  title: 'AAMC MCAT total and section score percentile ranks',
  inEffect: 'May 1, 2026 – April 30, 2027',
  validUntil: '2027-04-30',
  basis: 'All MCAT results from the 2023, 2024 and 2025 testing years (N = 305,494)',
} as const

/** Total scores 472–528. */
const TOTAL = [
  0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 8, 9, 11, 12, 14, 16, 18, 20, // 472–490
  23, 25, 28, 31, 33, 36, 39, 42, 45, 48, 52, 55, 58, 61, 64, 67, 71, 74, 76, // 491–509
  79, 82, 84, 86, 89, 91, 92, 94, 95, 96, 97, 98, 99, 99, 99, 100, 100, 100, 100, // 510–528
]

/** Section scores 118–132. */
const SECTION = {
  chem_phys: [2, 4, 9, 16, 25, 35, 46, 56, 67, 77, 85, 91, 96, 99, 100],
  cars: [1, 3, 8, 15, 25, 37, 50, 62, 74, 84, 90, 95, 98, 99, 100],
  bio_biochem: [1, 4, 8, 15, 23, 32, 43, 53, 64, 75, 84, 90, 96, 98, 100],
  psych_soc: [1, 3, 6, 10, 17, 25, 34, 44, 54, 65, 76, 85, 92, 97, 100],
} as const

export type PercentileSection = keyof typeof SECTION

/** Percentile rank of a whole-number total (472–528), or null outside the scale. */
export function totalPercentile(score: number | null | undefined): number | null {
  if (score == null || !Number.isInteger(score) || score < 472 || score > 528) return null
  return TOTAL[score - 472]
}

/** Percentile rank of a whole-number section score (118–132), or null outside the scale. */
export function sectionPercentile(section: PercentileSection, score: number | null | undefined): number | null {
  if (score == null || !Number.isInteger(score) || score < 118 || score > 132) return null
  return SECTION[section][score - 118]
}

/** "74th", "<1st", "100th". */
export function percentileLabel(p: number | null): string | null {
  if (p == null) return null
  if (p === 0) return '<1st'
  const tens = p % 100
  const suf = tens >= 11 && tens <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[p % 10] ?? 'th'
  return `${p}${suf}`
}
