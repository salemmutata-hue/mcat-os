import { Check, Eye, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import type { Citation, QuizItem } from '@/data/types'
import { cn } from '@/lib/cn'
import { SourceChips } from './SourceChips'
import { tint } from './tints'
import { MathText } from './MathText'

type Mark = 'right' | 'wrong'

/** Self-test cards: think first, tap to see the answer and why, then mark yourself. */
export function Quiz({ items, citations, onCite, title = 'Check yourself' }: { items: QuizItem[]; citations: Citation[]; onCite: (c: Citation) => void; title?: string }) {
  const [shown, setShown] = useState<Set<number>>(new Set())
  const [marks, setMarks] = useState<Map<number, Mark>>(new Map())
  const right = [...marks.values()].filter((m) => m === 'right').length
  if (!items.length) return null
  return (
    <section aria-label={title} className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-base font-semibold text-ink">🎯 {title}</h3>
        {marks.size > 0 && (
          <span className="flex items-center gap-2 text-xs text-muted">
            <span role="status">{right} of {marks.size} right</span>
            <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => { setShown(new Set()); setMarks(new Map()) }}>
              <RotateCcw className="size-3" aria-hidden /> Start over
            </button>
          </span>
        )}
      </div>
      <ol className="space-y-2">
        {items.map((q, i) => {
          const t = tint(i)
          const open = shown.has(i)
          const mark = marks.get(i)
          return (
            <li key={i} className={cn('rounded-xl border-l-4 bg-surface-2 p-3', t.border)}>
              <p className="flex gap-2 text-sm font-medium text-ink">
                <span className={cn('grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold', t.soft, t.ink)}>{i + 1}</span>
                <span><MathText text={q.question} /></span>
              </p>
              {!open ? (
                <button
                  className={cn('mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium', t.soft, t.ink)}
                  onClick={() => setShown((s) => new Set(s).add(i))}
                >
                  <Eye className="size-3.5" aria-hidden /> Show answer
                </button>
              ) : (
                <div className="mt-2 space-y-1.5 pl-8">
                  <p className="text-sm text-ink"><span className="font-semibold">Answer: </span><MathText text={q.answer} /></p>
                  {q.explanation && <p className="text-sm text-muted"><MathText text={q.explanation} /></p>}
                  <SourceChips sources={q.sources} citations={citations} onCite={onCite} />
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <span className="text-muted">Did you get it?</span>
                    <button
                      aria-pressed={mark === 'right'}
                      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 ring-1 ring-line', mark === 'right' ? 'bg-primary text-primary-ink' : 'text-ink')}
                      onClick={() => setMarks((m) => new Map(m).set(i, 'right'))}
                    >
                      <Check className="size-3" aria-hidden /> Yes
                    </button>
                    <button
                      aria-pressed={mark === 'wrong'}
                      className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 ring-1 ring-line', mark === 'wrong' ? 'bg-danger text-primary-ink' : 'text-ink')}
                      onClick={() => setMarks((m) => new Map(m).set(i, 'wrong'))}
                    >
                      <X className="size-3" aria-hidden /> Not yet
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
