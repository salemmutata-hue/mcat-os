import type { Chart } from './generate'

const W = 360
const H = 220
const PAD = { l: 44, r: 12, t: 12, b: 40 }
const SERIES_CLASS = ['text-tint-1', 'text-tint-4']

/** A small line or bar chart in SVG, drawn with the theme's colours so it works in light and dark mode. */
export function DataChart({ chart }: { chart: Chart }) {
  const all = chart.series.flatMap((s) => s.points)
  const maxY = Math.max(...all.map((p) => p[1])) * 1.15
  const niceMax = Math.ceil(maxY / 20) * 20
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceMax * f))
  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b
  const y = (v: number) => PAD.t + plotH - (v / niceMax) * plotH
  const xsLine = chart.series[0].points.map((p) => p[0])
  const x = (i: number, n: number) => PAD.l + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW)

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-semibold text-ink">{chart.title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-md text-muted" role="img" aria-label={`${chart.title}: ${chart.yLabel} against ${chart.xLabel}`}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
            <text x={PAD.l - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="currentColor">{t}</text>
          </g>
        ))}
        {chart.type === 'line' ? (
          <>
            {xsLine.map((v, i) => <text key={i} x={x(i, xsLine.length)} y={H - PAD.b + 16} textAnchor="middle" fontSize={11} fill="currentColor">{v}</text>)}
            {chart.series.map((s, si) => (
              <g key={s.name} className={SERIES_CLASS[si % SERIES_CLASS.length]}>
                <polyline fill="none" stroke="currentColor" strokeWidth={2.5} strokeDasharray={si ? '6 4' : undefined} points={s.points.map((p, i) => `${x(i, s.points.length)},${y(p[1])}`).join(' ')} />
                {s.points.map((p, i) => <circle key={i} cx={x(i, s.points.length)} cy={y(p[1])} r={3.5} fill="currentColor" />)}
              </g>
            ))}
          </>
        ) : (
          (() => {
            const cats = chart.categories ?? []
            const band = plotW / cats.length
            return chart.series[0].points.map((p, i) => (
              <g key={i} className={SERIES_CLASS[0]}>
                <rect x={PAD.l + i * band + band * 0.2} width={band * 0.6} y={y(p[1])} height={PAD.t + plotH - y(p[1])} fill="currentColor" rx={3} />
                <text x={PAD.l + i * band + band / 2} y={H - PAD.b + 16} textAnchor="middle" fontSize={11} className="fill-muted">{cats[i]}</text>
              </g>
            ))
          })()
        )}
        <text x={PAD.l + plotW / 2} y={H - 4} textAnchor="middle" fontSize={11} fill="currentColor">{chart.xLabel}</text>
        <text x={12} y={PAD.t + plotH / 2} textAnchor="middle" fontSize={11} fill="currentColor" transform={`rotate(-90 12 ${PAD.t + plotH / 2})`}>{chart.yLabel}</text>
      </svg>
      {chart.series.length > 1 && (
        <div className="flex flex-wrap gap-4 text-xs text-muted">
          {chart.series.map((s, si) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <svg width="22" height="6" className={SERIES_CLASS[si % SERIES_CLASS.length]} aria-hidden><line x1="0" x2="22" y1="3" y2="3" stroke="currentColor" strokeWidth={2.5} strokeDasharray={si ? '6 4' : undefined} /></svg>
              {s.name}
            </span>
          ))}
        </div>
      )}
    </figure>
  )
}
