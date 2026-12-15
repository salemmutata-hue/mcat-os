import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { cn } from '@/lib/cn'
import { fmt } from './types'
import { tint } from './tints'

export interface Series {
  id: string
  label: string
  points: [number, number][]
  tint: number
  dashed?: boolean
  faded?: boolean
}

export interface Marker {
  x: number
  y: number
  tint: number
  label?: string
}

export interface Guide {
  at: number
  label?: string
  tint?: number
}

interface ChartProps {
  x: [number, number]
  y: [number, number]
  xLabel: string
  yLabel: string
  series: Series[]
  markers?: Marker[]
  vLines?: Guide[]
  hLines?: Guide[]
  /** Called while you press or drag on the plot (finger, mouse or Pencil), with data coordinates. */
  onDrag?: (x: number, y: number) => void
  /** Accessible summary of what the chart shows. */
  title: string
  className?: string
}

const PAD = { l: 52, r: 16, t: 14, b: 42 }

/** Round tick steps (1, 2, 5 × 10ⁿ). */
export function ticks([a, b]: [number, number], count = 5): number[] {
  // A reversed axis (e.g. IR wavenumbers 4000 → 500) gets the same ticks.
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const span = hi - lo
  if (!(span > 0)) return [lo]
  const raw = span / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const out: number[] = []
  for (let v = Math.ceil(lo / step) * step; v <= hi + step * 1e-9; v += step) out.push(Number(v.toPrecision(12)))
  return out
}

/** A plain SVG line chart that scales to its box and works with touch and Pencil. */
export function Chart({ x, y, xLabel, yLabel, series, markers = [], vLines = [], hLines = [], onDrag, title, className }: ChartProps) {
  const ref = useRef<SVGSVGElement>(null)
  const box = useRef<HTMLElement>(null)
  // Draw in real pixels (so labels stay readable on a phone), 560 wide by default.
  const [W, setW] = useState(560)
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => setW(Math.max(300, Math.min(720, Math.round(e.contentRect.width)))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const H = W < 480 ? Math.round(W * 0.78) : 320
  const clip = `lab-clip-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const sx = (v: number) => PAD.l + ((v - x[0]) / (x[1] - x[0])) * (W - PAD.l - PAD.r)
  const sy = (v: number) => H - PAD.b - ((v - y[0]) / (y[1] - y[0])) * (H - PAD.t - PAD.b)
  const clampY = (v: number) => Math.min(Math.max(v, y[0] - (y[1] - y[0]) * 0.05), y[1] + (y[1] - y[0]) * 0.05)

  function toData(e: PointerEvent<SVGSVGElement>) {
    const svg = ref.current
    if (!svg || !onDrag) return
    const box = svg.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W
    const py = ((e.clientY - box.top) / box.height) * H
    const dx = x[0] + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (x[1] - x[0])
    const dy = y[0] + ((H - PAD.b - py) / (H - PAD.t - PAD.b)) * (y[1] - y[0])
    onDrag(Math.min(Math.max(dx, Math.min(x[0], x[1])), Math.max(x[0], x[1])), Math.min(Math.max(dy, y[0]), y[1]))
  }

  /** A non-finite value breaks the line, so curves with an asymptote don't get a false vertical join. */
  const path = (pts: [number, number][]) => {
    let d = ''
    let gap = true
    for (const [a, b] of pts) {
      if (!Number.isFinite(b)) {
        gap = true
        continue
      }
      d += `${gap ? 'M' : 'L'}${sx(a).toFixed(1)},${sy(clampY(b)).toFixed(1)}`
      gap = false
    }
    return d
  }

  return (
    <figure ref={box} className={cn('w-full', className)}>
      <svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={title}
        className={cn('w-full select-none', onDrag && 'cursor-crosshair touch-none')}
        onPointerDown={(e) => {
          if (!onDrag) return
          e.currentTarget.setPointerCapture?.(e.pointerId)
          toData(e)
        }}
        onPointerMove={(e) => e.buttons > 0 && toData(e)}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={PAD.l} y={PAD.t - 2} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b + 4} />
          </clipPath>
        </defs>
        {ticks(x).map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={PAD.t} y2={H - PAD.b} className="stroke-line" strokeWidth={t === 0 ? 1.5 : 0.6} />
            <text x={sx(t)} y={H - PAD.b + 16} textAnchor="middle" className="fill-muted text-[11px]">
              {fmt(t)}
            </text>
          </g>
        ))}
        {ticks(y).map((t) => (
          <g key={`y${t}`}>
            <line x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} className="stroke-line" strokeWidth={t === 0 ? 1.5 : 0.6} />
            <text x={PAD.l - 6} y={sy(t) + 4} textAnchor="end" className="fill-muted text-[11px]">
              {fmt(t)}
            </text>
          </g>
        ))}
        <text x={(PAD.l + W - PAD.r) / 2} y={H - 6} textAnchor="middle" className="fill-ink text-[12px] font-medium">
          {xLabel}
        </text>
        <text x={14} y={(PAD.t + H - PAD.b) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(PAD.t + H - PAD.b) / 2})`} className="fill-ink text-[12px] font-medium">
          {yLabel}
        </text>
        <g clipPath={`url(#${clip})`}>
          {vLines.map((g, i) => (
            <g key={`v${i}`}>
              <line x1={sx(g.at)} x2={sx(g.at)} y1={PAD.t} y2={H - PAD.b} className={tint(g.tint ?? 12).stroke} strokeDasharray="4 4" strokeWidth={1.2} />
              {g.label && (
                <text x={sx(g.at) + 4} y={PAD.t + 12 + i * 14} className={cn('text-[11px] font-semibold', tint(g.tint ?? 12).fill)}>
                  {g.label}
                </text>
              )}
            </g>
          ))}
          {hLines.map((g, i) => (
            <g key={`h${i}`}>
              <line x1={PAD.l} x2={W - PAD.r} y1={sy(g.at)} y2={sy(g.at)} className={tint(g.tint ?? 12).stroke} strokeDasharray="4 4" strokeWidth={1.2} />
              {g.label && (
                <text x={W - PAD.r - 4} y={sy(g.at) - 4} textAnchor="end" className={cn('text-[11px] font-semibold', tint(g.tint ?? 12).fill)}>
                  {g.label}
                </text>
              )}
            </g>
          ))}
          {series.map((s) => (
            <path
              key={s.id}
              d={path(s.points)}
              fill="none"
              className={tint(s.tint).stroke}
              strokeWidth={s.faded ? 2 : 3}
              strokeOpacity={s.faded ? 0.45 : 1}
              strokeDasharray={s.dashed ? '7 5' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {markers.map((m, i) => (
            <g key={`m${i}`}>
              <circle cx={sx(m.x)} cy={sy(clampY(m.y))} r={7} className={cn(tint(m.tint).fill, 'stroke-surface')} strokeWidth={2.5} />
              {m.label && (
                <text
                  x={sx(m.x) > W - PAD.r - 80 ? sx(m.x) - 10 : sx(m.x) + 10}
                  y={sy(clampY(m.y)) - 8}
                  textAnchor={sx(m.x) > W - PAD.r - 80 ? 'end' : 'start'}
                  className={cn('text-[11px] font-semibold', tint(m.tint).fill)}
                >
                  {m.label}
                </text>
              )}
            </g>
          ))}
        </g>
      </svg>
      {series.length > 1 && (
        <figcaption className="mt-1 flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-muted">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              <span className={cn('inline-block h-1 w-5 rounded-full', tint(s.tint).bg, s.faded && 'opacity-50')} />
              {s.label}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}

/** Samples f on [lo, hi]. */
export function sample(f: (x: number) => number, lo: number, hi: number, n = 120): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const v = lo + ((hi - lo) * i) / n
    return [v, f(v)] as [number, number]
  })
}
