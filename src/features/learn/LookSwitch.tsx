import { cn } from '@/lib/cn'
import type { useLearnRecord } from './useLearnRecord'

/** Look-around mode: open any lesson or question without anything being recorded. */
export function LookSwitch({ learn }: { learn: Pick<ReturnType<typeof useLearnRecord>, 'rec' | 'look'> }) {
  const on = !!learn.rec.look
  return (
    <div className={cn('flex items-center gap-3 rounded-2xl border p-3', on ? 'border-current bg-tint-2-soft text-tint-2' : 'border-line bg-surface')}>
      <button type="button" role="switch" aria-checked={on} aria-label="Just looking around" onClick={() => void learn.look(!on)} className={cn('relative h-8 w-14 shrink-0 rounded-full transition-colors', on ? 'bg-tint-2' : 'bg-line')}>
        <span className={cn('absolute left-1 top-1 size-6 rounded-full bg-surface shadow transition-transform', on && 'translate-x-6')} />
      </button>
      <p className="min-w-0 flex-1 text-sm text-ink">
        <span aria-hidden>👀</span> <strong>{on ? 'Just looking around.' : 'Just looking around?'}</strong>{' '}
        <span className="text-muted">{on ? 'Nothing counts: no progress, no Content Map ticks, no Brain Model.' : 'Turn this on and nothing you open or answer in Learn counts.'}</span>
      </p>
    </div>
  )
}
