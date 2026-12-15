import type { Sketch as SketchData } from './cases'

const W = 132
const H = 76
const P = 8

/** A tiny unlabelled graph for "which shape would the results take?" choices. Heights are 0–1. */
export function Sketch({ data, label }: { data: SketchData; label: string }) {
  const line = (ys: number[]) =>
    ys.map((v, i) => `${P + (ys.length === 1 ? 0 : (i / (ys.length - 1)) * (W - 2 * P))},${H - P - Math.max(0, Math.min(1, v)) * (H - 2 * P)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-20 w-full max-w-40" role="img" aria-label={label}>
      <line x1={P} y1={H - P} x2={W - P} y2={H - P} className="stroke-line" strokeWidth={1.5} />
      <line x1={P} y1={P} x2={P} y2={H - P} className="stroke-line" strokeWidth={1.5} />
      <polyline points={line(data.a)} fill="none" className="stroke-tint-1" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      {data.b && <polyline points={line(data.b)} fill="none" className="stroke-tint-4" strokeWidth={3} strokeDasharray="6 4" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

/** Legend under the sketches: solid vs dashed and what the axes mean. */
export function SketchLegend({ a, b, x, y }: { a: string; b?: string; x: string; y: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      <span className="inline-flex items-center gap-1.5">
        <svg width="22" height="6" aria-hidden><line x1="0" x2="22" y1="3" y2="3" className="stroke-tint-1" strokeWidth={3} /></svg>{a}
      </span>
      {b && (
        <span className="inline-flex items-center gap-1.5">
          <svg width="22" height="6" aria-hidden><line x1="0" x2="22" y1="3" y2="3" className="stroke-tint-4" strokeWidth={3} strokeDasharray="6 4" /></svg>{b}
        </span>
      )}
      <span>x: {x} · y: {y}</span>
    </div>
  )
}
