import type { ScoreLog } from '@/data/types'

export const SECTIONS = [
  { key: 'chem_phys', short: 'Chem/Phys', label: 'Chemical and Physical Foundations' },
  { key: 'cars', short: 'CARS', label: 'Critical Analysis and Reasoning Skills' },
  { key: 'bio_biochem', short: 'Bio/Biochem', label: 'Biological and Biochemical Foundations' },
  { key: 'psych_soc', short: 'Psych/Soc', label: 'Psychological, Social and Biological Foundations' },
] as const
export type SectionKey = (typeof SECTIONS)[number]['key']

export interface ScoreSummary {
  count: number
  latest: ScoreLog | null
  best: ScoreLog | null
  /** Change from the score before the latest one. */
  change: number | null
  /** Average of the last 3 (or fewer) totals, rounded. */
  recentAverage: number | null
  /** Target minus recent average (positive = points still to gain). */
  gap: number | null
  /** Average per section over the last 3 scores that have it. */
  sections: { key: SectionKey; short: string; average: number | null; n: number }[]
  /** The section with the lowest recent average, when 2+ sections have one. */
  weakest: SectionKey | null
}

/** Sums the four sections when all are filled in, else null. */
export function sumSections(s: Partial<Record<SectionKey, number | null>>): number | null {
  const vals = SECTIONS.map((x) => s[x.key])
  return vals.every((v) => v != null) ? vals.reduce<number>((n, v) => n + (v as number), 0) : null
}

/** Plain arithmetic over the scores you typed in; nothing estimated. `logs` oldest first. */
export function summarize(logs: ScoreLog[], target: number | null): ScoreSummary {
  const latest = logs.at(-1) ?? null
  const prev = logs.at(-2) ?? null
  const best = logs.reduce<ScoreLog | null>((b, l) => (!b || l.total > b.total ? l : b), null)
  const recent = logs.slice(-3)
  const recentAverage = recent.length ? Math.round(recent.reduce((n, l) => n + l.total, 0) / recent.length) : null
  const sections = SECTIONS.map(({ key, short }) => {
    const vals = logs.map((l) => l[key]).filter((v): v is number => v != null).slice(-3)
    return { key, short, average: vals.length ? Math.round((vals.reduce((n, v) => n + v, 0) / vals.length) * 10) / 10 : null, n: vals.length }
  })
  const withAvg = sections.filter((s) => s.average != null)
  const weakest = withAvg.length >= 2 ? withAvg.reduce((a, b) => (b.average! < a.average! ? b : a)).key : null
  return {
    count: logs.length,
    latest,
    best,
    change: latest && prev ? latest.total - prev.total : null,
    recentAverage,
    gap: target != null && recentAverage != null ? target - recentAverage : null,
    sections,
    weakest,
  }
}
