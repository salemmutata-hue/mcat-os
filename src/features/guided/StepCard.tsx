import type { ReactNode } from 'react'
import { Rich } from '@/features/learn/Rich'
import { cn } from '@/lib/cn'
import { stopTint } from './format'
import type { Step } from './types'

/** One step: worked out, or with `children` in place of the work while it is still a blank. */
export function StepCard({ step, index, children }: { step: Step; index: number; children?: ReactNode }) {
  const T = stopTint(index + 1)
  return (
    <li className={cn('learn-in flex gap-3 rounded-3xl p-4', children ? 'border-2 border-dashed border-line bg-surface' : T.soft)}>
      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white dark:text-bg', T.bg)} aria-hidden>{index + 1}</span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <h3 className="font-semibold text-ink"><span className="sr-only">Step {index + 1}: </span>{step.title}</h3>
        {children ?? (
          <>
            <div className="text-ink"><Rich text={step.work} /></div>
            <p className="text-sm text-muted"><strong className="text-ink">Why?</strong> <Rich text={step.why} /></p>
          </>
        )}
      </div>
    </li>
  )
}
