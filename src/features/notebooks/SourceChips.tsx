import type { Citation } from '@/data/types'
import { cn } from '@/lib/cn'
import { useFilled } from './general'

/** Small "p. 12" buttons for an item's [n] sources; tapping one opens the page. */
export function SourceChips({ sources, citations, onCite, className }: { sources: number[]; citations: Citation[]; onCite: (c: Citation) => void; className?: string }) {
  const byN = new Map(citations.map((c) => [c.n, c]))
  const list = sources.map((n) => byN.get(n)).filter((c): c is Citation => Boolean(c))
  const filled = useFilled()
  if (!list.length && filled) {
    return (
      <span className={cn('inline-flex', className)}>
        <span className="rounded-full border border-dashed border-tint-2 bg-tint-2-soft px-1.5 text-[11px] leading-5 text-tint-2" title="General MCAT knowledge, not from your pages">🌐 General knowledge</span>
      </span>
    )
  }
  if (!list.length) return null
  return (
    <span className={cn('inline-flex flex-wrap gap-1', className)}>
      {list.map((c) => (
        <button
          key={c.n}
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onCite(c)
          }}
          className="rounded-full bg-surface px-1.5 text-[11px] leading-5 text-muted ring-1 ring-line hover:text-primary"
          aria-label={`Source ${c.n}, page ${c.page}`}
        >
          p. {c.page}
        </button>
      ))}
    </span>
  )
}
