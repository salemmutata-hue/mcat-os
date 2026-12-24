import { Rich } from '@/features/learn/Rich'
import { cn } from '@/lib/cn'
import { stopTint } from './format'
import type { Problem } from './types'

/**
 * The problem as a route: what you have, then a stop after every step. Stops
 * you haven't reached show a question mark; arrows show the move only once made.
 */
export function RouteStrip({ problem, reached }: { problem: Problem; reached: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2" aria-label="Route through the problem">
      {[problem.have, ...problem.steps.map((s) => s.gives)].map((stop, i) => {
        const on = i <= reached
        const T = stopTint(i)
        return (
          <li key={i} className="flex max-w-full items-center gap-1.5">
            {i > 0 && (
              <span className={cn('flex shrink-0 flex-col items-center text-[11px] font-semibold leading-tight', on ? 'text-ink' : 'text-muted')}>
                {on && <span className="max-w-28 text-center">{problem.steps[i - 1].op}</span>}
                <span aria-hidden className="text-base leading-none">→</span>
              </span>
            )}
            <span className={cn('rounded-2xl border-2 px-3 py-2 text-sm font-semibold', on ? cn(T.soft, 'learn-in border-transparent text-ink') : 'border-dashed border-line text-muted', i === reached + 1 && 'learn-pulse')}>
              {on ? <Rich text={stop} /> : <span aria-label="Not reached yet">?</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
