import { useState } from 'react'
import type { Citation, MindNode } from '@/data/types'
import { initialCollapsed, layoutMindMap, LINE_H, NODE_W, nodeHeight } from './mindMapLayout'

/** An interactive mind map: tap the round buttons to open or close branches, tap a node to see its page. */
export function MindMap({ nodes, citations, onCite }: { nodes: MindNode[]; citations: Citation[]; onCite: (c: Citation) => void }) {
  const [collapsed, setCollapsed] = useState(() => initialCollapsed(nodes))
  const { placed, width, height } = layoutMindMap(nodes, collapsed)
  const byId = new Map(placed.map((p) => [p.node.id, p]))
  const byN = new Map(citations.map((c) => [c.n, c]))
  const pad = 16
  const toggle = (id: number) => setCollapsed((s) => {
    const next = new Set(s)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  return (
    <div className="overflow-auto rounded-lg border border-line bg-surface-2">
      <svg width={width + pad * 2 + 24} height={height + pad * 2} role="tree" aria-label="Mind map">
        <g transform={`translate(${pad} ${pad})`}>
          {placed.map((p) => {
            const parent = byId.get(p.node.parent)
            if (!parent || parent.collapsed) return null
            const x1 = parent.x + NODE_W + 12
            const x2 = p.x
            const mid = (x1 + x2) / 2
            return <path key={`e${p.node.id}`} d={`M${x1} ${parent.y} C${mid} ${parent.y} ${mid} ${p.y} ${x2} ${p.y}`} fill="none" stroke="var(--app-line)" strokeWidth={1.5} />
          })}
          {placed.map((p) => {
            const pages = p.node.sources.length > 0
            const h = nodeHeight(p.lines.length, pages)
            const cite = p.node.sources.map((n) => byN.get(n)).find(Boolean)
            const root = p.depth === 0
            return (
              <g key={p.node.id} role="treeitem" aria-expanded={p.hasChildren ? !p.collapsed : undefined} aria-label={p.node.label}>
                <g
                  onClick={() => cite && onCite(cite)}
                  style={{ cursor: cite ? 'pointer' : 'default' }}
                >
                  <rect x={p.x} y={p.y - h / 2} width={NODE_W} height={h} rx={10} fill={root ? 'var(--app-primary)' : 'var(--app-primary-soft)'} stroke="var(--app-primary)" strokeOpacity={root ? 1 : 0.35} />
                  <text x={p.x + 12} y={p.y - ((p.lines.length - 1) * LINE_H) / 2 + 4 - (pages ? 5 : 0)} fontSize={13} fill={root ? 'var(--app-primary-ink)' : 'var(--app-ink)'} fontWeight={root ? 600 : 400}>
                    {p.lines.map((l, i) => (
                      <tspan key={i} x={p.x + 12} dy={i === 0 ? 0 : LINE_H}>{l}</tspan>
                    ))}
                  </text>
                  {p.node.sources.length > 0 && (
                    <text x={p.x + 12} y={p.y + h / 2 - 6} fontSize={10} fill={root ? 'var(--app-primary-ink)' : 'var(--app-muted)'}>
                      {p.node.sources.length === 1 ? `p. ${byN.get(p.node.sources[0])?.page ?? '?'}` : `${p.node.sources.length} pages`}
                    </text>
                  )}
                </g>
                {p.hasChildren && (
                  <g onClick={() => toggle(p.node.id)} style={{ cursor: 'pointer' }} role="button" aria-label={`${p.collapsed ? 'Open' : 'Close'} ${p.node.label}`}>
                    <circle cx={p.x + NODE_W + 12} cy={p.y} r={10} fill="var(--app-surface)" stroke="var(--app-primary)" />
                    <text x={p.x + NODE_W + 12} y={p.y + 4} fontSize={12} textAnchor="middle" fill="var(--app-primary)">{p.collapsed ? '›' : '‹'}</text>
                  </g>
                )}
              </g>
            )
          })}
        </g>
      </svg>
    </div>
  )
}
