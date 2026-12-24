import { Check, X } from 'lucide-react'
import { useState } from 'react'
import { CONFIDENCE_LEVELS, type Confidence } from '@/data/catalog'
import { MathText } from '@/features/notebooks/MathText'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import type { Question } from './types'

const OPTION_TINTS = [1, 2, 5, 4]
export const SURE: { id: Confidence; label: string }[] = [
  { id: 'certain', label: '💪 Sure' },
  { id: 'between_two', label: '🤔 Between two' },
  { id: 'guessed', label: '🎲 Guessing' },
]

/** A question's options in a shuffled order, so a retry can't lean on position. */
export function shuffledOrder(n: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

/**
 * One question. With `askSure` you pick, say how sure you are, and then see
 * the answer; without it the answer shows as soon as you pick. Every option
 * explains itself afterwards.
 */
export function QuestionCard({ question, askSure = false, onDone }: { question: Question; askSure?: boolean; onDone: (picked: number, confidence: Confidence | null) => void }) {
  const [order] = useState(() => shuffledOrder(question.options.length))
  const [picked, setPicked] = useState<number | null>(null)
  const [settled, setSettled] = useState(false)

  function pick(i: number) {
    if (settled) return
    setPicked(i)
    if (!askSure) {
      setSettled(true)
      onDone(i, null)
    }
  }
  const right = picked === question.answer

  return (
    <div className="space-y-4">
      <p className="text-lg font-semibold text-ink">
        <MathText text={question.prompt} />
      </p>
      {question.visual?.()}
      <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label="Answer choices">
        {order.map((i, at) => {
          const good = i === question.answer
          const T = tint(OPTION_TINTS[at % 4])
          return (
            <button
              key={i}
              type="button"
              disabled={settled}
              aria-pressed={picked === i}
              onClick={() => pick(i)}
              className={cn(
                'flex min-h-14 flex-col justify-center rounded-2xl border-2 px-3 py-2.5 text-left transition',
                !settled && cn(T.soft, picked === i ? 'border-ink' : 'border-transparent hover:-translate-y-0.5 hover:shadow-md'),
                settled && good && 'border-tint-5 bg-tint-5-soft',
                settled && !good && i === picked && 'border-danger/60 bg-danger-soft',
                settled && !good && i !== picked && 'border-line bg-surface',
              )}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-ink">
                <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white dark:text-bg', settled ? (good ? 'bg-tint-5' : i === picked ? 'bg-danger' : 'bg-tint-12') : T.bg)}>
                  {settled && good ? <Check className="size-3.5" /> : settled && i === picked ? <X className="size-3.5" /> : 'ABCD'[at]}
                </span>
                <span>
                  <MathText text={question.options[i]} />
                </span>
              </span>
              {settled && (
                <span className="mt-1.5 pl-8 text-xs text-muted">
                  <MathText text={question.why[i]} />
                </span>
              )}
            </button>
          )
        })}
      </div>
      {askSure && picked !== null && !settled && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface-2 p-3" role="group" aria-label="How sure are you?">
          <span className="text-sm font-medium text-ink">How sure are you?</span>
          {SURE.map((s) => (
            <button
              key={s.id}
              type="button"
              title={CONFIDENCE_LEVELS.find((c) => c.id === s.id)?.name}
              onClick={() => {
                setSettled(true)
                onDone(picked, s.id)
              }}
              className="min-h-10 rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink hover:bg-primary-soft"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className={cn('text-sm font-semibold', settled ? (right ? 'text-tint-5' : 'text-danger') : 'sr-only')}>
        {settled ? (right ? '✅ Yes!' : '❌ Not this one. Each choice above says why.') : ''}
      </p>
    </div>
  )
}
