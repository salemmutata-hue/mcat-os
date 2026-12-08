import type { ReactNode } from 'react'

/** A single metric. Pass `value={null}` when there is no data; it renders an em dash plus `emptyHint`. */
export function Stat({ label, value, sub, emptyHint }: { label: ReactNode; value: ReactNode | null; sub?: ReactNode; emptyHint?: ReactNode }) {
  const empty = value === null || value === undefined
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">{empty ? '—' : value}</p>
      {empty ? emptyHint && <p className="mt-1 text-xs text-muted">{emptyHint}</p> : sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  )
}
