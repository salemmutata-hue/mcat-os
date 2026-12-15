import type { Graph } from './problems'

/** Small line graph for graph-reading problems: grid, axis labels and points, drawn with theme colours. */
export function MiniGraph({ graph }: { graph: Graph }) {
  const W = 320
  const H = 200
  const pad = { l: 44, r: 12, t: 12, b: 36 }
  const xs = graph.points.map((p) => p[0])
  const ys = graph.points.map((p) => p[1])
  const xMax = Math.max(...xs)
  const yMax = Math.max(...ys)
  const yStep = niceStep(yMax)
  const yTop = Math.ceil(yMax / yStep) * yStep || 1
  const x = (v: number) => pad.l + (v / (xMax || 1)) * (W - pad.l - pad.r)
  const y = (v: number) => H - pad.b - (v / yTop) * (H - pad.t - pad.b)
  const yTicks = Array.from({ length: Math.round(yTop / yStep) + 1 }, (_, i) => i * yStep)
  const xTicks = Array.from(new Set(xs.map((v) => Math.round(v)))).filter((v) => v >= 0)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md text-muted" role="img" aria-label={`Graph of ${graph.yLabel} against ${graph.xLabel}`}>
      {yTicks.map((t) => (
        <g key={`y${t}`}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.2} />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">{fmt(t)}</text>
        </g>
      ))}
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line x1={x(t)} x2={x(t)} y1={pad.t} y2={H - pad.b} stroke="currentColor" strokeOpacity={0.12} />
          <text x={x(t)} y={H - pad.b + 14} textAnchor="middle" fontSize="11" fill="currentColor">{t}</text>
        </g>
      ))}
      <line x1={pad.l} x2={pad.l} y1={pad.t} y2={H - pad.b} stroke="currentColor" />
      <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="currentColor" />
      <polyline className="text-primary" fill="none" stroke="currentColor" strokeWidth={2} points={graph.points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} />
      {graph.points.map(([a, b]) => <circle key={`${a}-${b}`} className="text-accent" cx={x(a)} cy={y(b)} r={4} fill="currentColor" />)}
      <text x={(pad.l + W - pad.r) / 2} y={H - 4} textAnchor="middle" fontSize="11" fill="currentColor">{graph.xLabel}</text>
      <text x={12} y={(pad.t + H - pad.b) / 2} textAnchor="middle" fontSize="11" fill="currentColor" transform={`rotate(-90 12 ${(pad.t + H - pad.b) / 2})`}>{graph.yLabel}</text>
    </svg>
  )
}

function niceStep(max: number): number {
  const raw = (max || 1) / 8
  const mag = 10 ** Math.floor(Math.log10(raw))
  const n = raw / mag
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag
}

const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))
