import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { pctOf, type Proportion } from '@/lib/stats'

/**
 * One rate as a bar, with its likely range (95% interval) drawn as a thin
 * whisker and the count beside it. Below `min` observations it says so instead
 * of drawing a bar, so small samples never look like findings.
 */
export function RateBar({ label, p, min = 10, bar = 'bg-primary', soft = 'bg-surface-2', extra }: {
  label: ReactNode
  p: Proportion
  min?: number
  /** Tailwind background class for the filled part, e.g. 'bg-tint-1'. */
  bar?: string
  soft?: string
  extra?: ReactNode
}) {
  const shown = p.n >= min && p.rate != null
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className="tabular-nums text-ink">
          {shown ? <>{pctOf(p.rate)} <span className="text-xs text-muted">({p.k}/{p.n})</span></> : <span className="text-xs text-muted">{p.n ? `${p.n} so far, needs ${min}` : 'No answers yet'}</span>}
        </span>
      </div>
      <div
        className={cn('relative mt-1 h-3 rounded-full', soft)}
        role="img"
        aria-label={shown ? `${pctOf(p.rate)}, likely between ${pctOf(p.low)} and ${pctOf(p.high)}, from ${p.n} answers` : `Not enough answers yet (${p.n} of ${min})`}
      >
        {shown && (
          <>
            <div className={cn('h-3 rounded-full', bar)} style={{ width: `${Math.max(2, p.rate! * 100)}%` }} />
            <div className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-ink/60" style={{ left: `${p.low! * 100}%`, width: `${Math.max(0.5, (p.high! - p.low!) * 100)}%` }} title={`Likely ${pctOf(p.low)}–${pctOf(p.high)}`} />
          </>
        )}
      </div>
      {extra && <div className="mt-1 text-xs text-muted">{extra}</div>}
    </div>
  )
}
