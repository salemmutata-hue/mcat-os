import { CONTENT_CATEGORIES, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Group } from '@/features/analytics/analysis'
import { MIN_ANSWERS } from '@/features/analytics/analysis'

/**
 * Which AAMC areas build on which. This is general MCAT teaching order
 * (what most prep books teach first), not an official AAMC list, and the app
 * says so where it is shown.
 */
export const PREREQS: Record<string, string[]> = {
  '1A': ['5B', '5D'],
  '1B': ['1A'],
  '1C': ['1B'],
  '1D': ['1A', '5E'],
  '2A': ['1A', '5B'],
  '2B': ['1B', '2A'],
  '2C': ['1C', '2A'],
  '3A': ['2A', '4C'],
  '3B': ['3A', '4B'],
  '4A': [],
  '4B': ['4A'],
  '4C': ['4E'],
  '4D': ['4A'],
  '4E': [],
  '5A': ['4E', '5B'],
  '5B': ['4E'],
  '5C': ['5B'],
  '5D': ['5B'],
  '5E': ['4A', '5A'],
  '6A': ['3A'],
  '6B': ['6A'],
  '6C': ['6B'],
  '7A': ['3A'],
  '7B': ['7A'],
  '7C': ['7B'],
  '8A': ['7A'],
  '8B': ['8A'],
  '8C': ['8B'],
  '9A': ['7B'],
  '9B': ['9A'],
  '10A': ['9A'],
}

export const prereqsOf = (code: string) => PREREQS[code] ?? []
export const leadsTo = (code: string) => Object.keys(PREREQS).filter((c) => PREREQS[c].includes(code))

export type AreaStatus = 'learned-strong' | 'weak' | 'strong' | 'learned' | 'started' | 'new'

export interface AreaInfo {
  code: string
  section: SectionId
  status: AreaStatus
  /** Answers in this area (null when none). */
  answers: { n: number; missed: number } | null
  topics: { learned: number; total: number }
}

export const WEAK = 0.4
export const STRONG = 0.25

/**
 * One area's state from your own records: answers (needs MIN_ANSWERS to
 * judge), and topics checked off as learned.
 */
export function areaInfo(code: string, groups: Group[], topics: { category_codes: string[]; learned_at?: string | null }[]): AreaInfo {
  const g = groups.find((x) => x.key === code)
  const ts = topics.filter((t) => t.category_codes.includes(code))
  const learnedN = ts.filter((t) => t.learned_at).length
  const learned = ts.length > 0 && learnedN === ts.length
  const judged = g && g.n >= MIN_ANSWERS ? g.missRate : null
  const status: AreaStatus =
    judged != null && judged >= WEAK ? 'weak'
    : judged != null && judged < STRONG ? (learned ? 'learned-strong' : 'strong')
    : learned ? 'learned'
    : learnedN > 0 || (g?.n ?? 0) > 0 ? 'started'
    : 'new'
  return { code, section: sectionOfCategory(code) as SectionId, status, answers: g ? { n: g.n, missed: g.missed } : null, topics: { learned: learnedN, total: ts.length } }
}

const SHAKY: AreaStatus[] = ['weak', 'new', 'started']

/** For a weak area: the prerequisites that are weak or not yet reviewed, so you shore them up first. */
export function shoreUp(code: string, info: Map<string, AreaInfo>): string[] {
  return prereqsOf(code).filter((p) => SHAKY.includes(info.get(p)?.status ?? 'new'))
}

/** Weak areas whose prerequisites are also shaky: the likely root causes, deepest first. */
export function rootCauses(info: Map<string, AreaInfo>): { area: string; first: string[] }[] {
  return [...info.values()]
    .filter((a) => a.status === 'weak')
    .map((a) => ({ area: a.code, first: shoreUp(a.code, info) }))
    .filter((r) => r.first.length)
}

export interface Placed {
  code: string
  col: number
  row: number
}

/** Columns by depth: an area sits right of its prerequisites in the same section. */
export function layoutSection(section: SectionId): { nodes: Placed[]; cols: number; rows: number } {
  const codes = CONTENT_CATEGORIES.map((c) => c.code).filter((c) => sectionOfCategory(c) === section)
  const inSection = new Set(codes)
  const depth = new Map<string, number>()
  const d = (c: string, seen: Set<string> = new Set()): number => {
    if (depth.has(c)) return depth.get(c)!
    if (seen.has(c)) return 0
    seen.add(c)
    const ps = prereqsOf(c).filter((p) => inSection.has(p))
    const v = ps.length ? Math.max(...ps.map((p) => d(p, seen) + 1)) : 0
    depth.set(c, v)
    return v
  }
  codes.forEach((c) => d(c))
  const byCol = new Map<number, string[]>()
  for (const c of codes) byCol.set(depth.get(c)!, [...(byCol.get(depth.get(c)!) ?? []), c])
  const nodes: Placed[] = []
  for (const [col, list] of byCol) list.forEach((code, row) => nodes.push({ code, col, row }))
  return { nodes, cols: Math.max(...byCol.keys()) + 1, rows: Math.max(...[...byCol.values()].map((l) => l.length)) }
}
