import type { MindNode } from '@/data/types'

export interface PlacedNode {
  node: MindNode
  x: number
  y: number
  depth: number
  lines: string[]
  hasChildren: boolean
  collapsed: boolean
}

export const COL_W = 230
export const NODE_W = 190
export const LINE_H = 16
export const ROW_GAP = 14

/** Splits a label into lines of at most `max` characters (at most 3 lines). */
export function wrapLabel(label: string, max = 24): string[] {
  const words = label.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const w of words) {
    if (cur && (cur + ' ' + w).length > max) {
      lines.push(cur)
      cur = w
    } else cur = cur ? `${cur} ${w}` : w
  }
  if (cur) lines.push(cur)
  if (lines.length > 3) return [...lines.slice(0, 2), `${lines.slice(2).join(' ').slice(0, max - 1)}…`]
  return lines.length ? lines : ['']
}

/** Room for the label lines, plus a small page line when the node cites pages. */
export const nodeHeight = (lines: number, pages = false) => lines * LINE_H + 14 + (pages ? 11 : 0)

/**
 * Lays a mind map out left to right: the root on the left, each level one
 * column further right, children stacked and centred on their parent.
 * Collapsed nodes hide their children.
 */
/** `tagged` marks boxes that get a second, small line (a page count, or a general-knowledge tag). */
export function layoutMindMap(nodes: MindNode[], collapsed: Set<number>, tagged: (n: MindNode) => boolean = (n) => n.sources.length > 0): { placed: PlacedNode[]; width: number; height: number } {
  const root = nodes[0]
  if (!root) return { placed: [], width: 0, height: 0 }
  const kids = new Map<number, MindNode[]>()
  for (const n of nodes.slice(1)) kids.set(n.parent, [...(kids.get(n.parent) ?? []), n])
  const placed: PlacedNode[] = []
  let cursor = 0
  const place = (n: MindNode, depth: number): number => {
    const lines = wrapLabel(n.label)
    const h = nodeHeight(lines.length, tagged(n))
    const children = kids.get(n.id) ?? []
    const isCollapsed = collapsed.has(n.id)
    let y: number
    if (children.length === 0 || isCollapsed) {
      y = cursor + h / 2
      cursor += h + ROW_GAP
    } else {
      const ys = children.map((c) => place(c, depth + 1))
      y = (ys[0] + ys[ys.length - 1]) / 2
    }
    placed.push({ node: n, x: depth * COL_W, y, depth, lines, hasChildren: children.length > 0, collapsed: isCollapsed })
    return y
  }
  place(root, 0)
  const width = Math.max(...placed.map((p) => p.x)) + NODE_W
  return { placed, width, height: Math.max(cursor - ROW_GAP, 0) }
}

/** Nodes deeper than `depth` start collapsed, so big maps open readable. */
export function initialCollapsed(nodes: MindNode[], depth = 2): Set<number> {
  const level = new Map<number, number>()
  const out = new Set<number>()
  const root = nodes[0]
  if (!root) return out
  level.set(root.id, 0)
  for (const n of nodes.slice(1)) level.set(n.id, (level.get(n.parent) ?? 0) + 1)
  for (const n of nodes) if ((level.get(n.id) ?? 0) >= depth && nodes.some((c) => c.parent === n.id && c.id !== n.id)) out.add(n.id)
  return out
}

/** For each node, the index of the main branch (child of the root) it sits under; -1 for the root. */
export function branchIndex(nodes: MindNode[]): Map<number, number> {
  const out = new Map<number, number>()
  const root = nodes[0]
  if (!root) return out
  out.set(root.id, -1)
  const firsts = nodes.filter((n) => n.parent === root.id && n.id !== root.id)
  const walk = (id: number, b: number) => {
    out.set(id, b)
    for (const n of nodes) if (n.parent === id && !out.has(n.id)) walk(n.id, b)
  }
  firsts.forEach((n, i) => walk(n.id, i))
  return out
}
