import { useState } from 'react'
import type { Citation, MindNode } from '@/data/types'
import { cn } from '@/lib/cn'
import { branchIndex, initialCollapsed, layoutMindMap, LINE_H, NODE_W, nodeHeight } from './mindMapLayout'
import { SourceChips } from './SourceChips'
import { tint } from './tints'

/**
 * A colourful, interactive mind map: each main branch has its own colour; tap a
 * node to see what it means (and open or close its branch); tap a page to read it.
 */
export function MindMap({ nodes, citations, onCite }: { nodes: MindNode[]; citations: Citation[]; onCite: (c: Citation) => void }) {
  const [collapsed, setCollapsed] = useState(() => initialCollapsed(nodes))
  const [selected, setSelected] = useState<number | null>(null)
  const { placed, width, height } = layoutMindMap(nodes, collapsed)
  const byId = new Map(placed.map((p) => [p.node.id, p]))
  const byN = new Map(citations.map((c) => [c.n, c]))
  const branch = branchIndex(nodes)
  const color = (id: number) => {
    const b = branch.get(id)
    return b === undefined || b < 0 ? null : (b % 6) + 1
  }
  const sel = nodes.find((n) => n.id === selected)
  const selKids = sel ? nodes.filter((n) => n.parent === sel.id && n.id !== sel.id) : []
  const pad = 16
  const toggle = (id: number) => setCollapsed((s) => {
    const next = new Set(s)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    return next
  })

  const selColor = sel ? color(sel.id) : null
  const st = selColor ? tint(selColor - 1) : null
  return (
    <div className="space-y-3">
    <div className="overflow-auto rounded-lg border border-line bg-surface-2">
      <svg width={width + pad * 2 + 24} height={height + pad * 2} role="tree" aria-label="Mind map">
        <g transform={`translate(${pad} ${pad})`}>
          {placed.map((p) => {
            const parent = byId.get(p.node.parent)
            if (!parent || parent.collapsed) return null
            const x1 = parent.x + NODE_W + 12
            const x2 = p.x
            const mid = (x1 + x2) / 2
            const c = color(p.node.id)
            return <path key={`e${p.node.id}`} d={`M${x1} ${parent.y} C${mid} ${parent.y} ${mid} ${p.y} ${x2} ${p.y}`} fill="none" stroke={c ? `var(--app-tint-${c})` : 'var(--app-line)'} strokeOpacity={0.7} strokeWidth={p.depth === 1 ? 2.5 : 1.5} />
          })}
          {placed.map((p) => {
            const pages = p.node.sources.length > 0
            const h = nodeHeight(p.lines.length, pages)
            const cite = p.node.sources.map((n) => byN.get(n)).find(Boolean)
            const root = p.depth === 0
            const c = color(p.node.id)
            const isSel = selected === p.node.id
            void cite
            return (
              <g key={p.node.id} role="treeitem" aria-expanded={p.hasChildren ? !p.collapsed : undefined} aria-selected={isSel} aria-label={p.node.label}>
                <g
                  onClick={() => {
                    setSelected(p.node.id)
                    if (p.hasChildren && p.collapsed) toggle(p.node.id)
                  }}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  aria-label={`About ${p.node.label}`}
                >
                  <rect
                    x={p.x}
                    y={p.y - h / 2}
                    width={NODE_W}
                    height={h}
                    rx={12}
                    fill={root ? 'var(--app-primary)' : c ? `var(--app-tint-${c}-soft)` : 'var(--app-primary-soft)'}
                    stroke={root ? 'var(--app-primary)' : c ? `var(--app-tint-${c})` : 'var(--app-primary)'}
                    strokeWidth={isSel ? 3 : p.depth === 1 ? 2 : 1.25}
                  />
                  <text x={p.x + 12} y={p.y - ((p.lines.length - 1) * LINE_H) / 2 + 4 - (pages ? 5 : 0)} fontSize={13} fill={root ? 'var(--app-primary-ink)' : 'var(--app-ink)'} fontWeight={root || p.depth === 1 ? 600 : 400}>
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
                    <circle cx={p.x + NODE_W + 12} cy={p.y} r={10} fill="var(--app-surface)" stroke={c ? `var(--app-tint-${c})` : 'var(--app-primary)'} strokeWidth={1.5} />
                    <text x={p.x + NODE_W + 12} y={p.y + 4} fontSize={12} textAnchor="middle" fill={c ? `var(--app-tint-${c})` : 'var(--app-primary)'}>{p.collapsed ? '+' : '−'}</text>
                  </g>
                )}
              </g>
            )
          })}
        </g>
      </svg>
    </div>
    {sel ? (
      <section aria-label={`About ${sel.label}`} className={cn('rounded-xl border-l-4 p-3', st ? cn(st.soft, st.border) : 'border-primary bg-primary-soft')}>
        <p className={cn('font-semibold', st ? st.ink : 'text-primary')}>{sel.label}</p>
        {sel.note ? <p className="mt-1 text-sm text-ink">{sel.note}</p> : <p className="mt-1 text-sm text-muted">Tap a page below to read what your book says.</p>}
        <SourceChips className="mt-1.5" sources={sel.sources} citations={citations} onCite={onCite} />
        {selKids.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {selKids.map((k) => (
              <button key={k.id} onClick={() => setSelected(k.id)} className="rounded-full bg-surface px-2 py-0.5 text-xs text-ink ring-1 ring-line hover:ring-primary">
                {k.label}
              </button>
            ))}
          </div>
        )}
      </section>
    ) : (
      <p className="text-xs text-muted">Tap any box to see what it means and open its branch.</p>
    )}
    </div>
  )
}
