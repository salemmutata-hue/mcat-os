import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { shuffle } from './confusions'
import type { ConfusionPair, Side } from './library'

/** Practice challenge: put each scenario on the right side. */
export function SortGame({ pair, onFinish }: { pair: ConfusionPair; onFinish: (right: number, tried: number) => Promise<void> | void }) {
  const [deck, setDeck] = useState(() => shuffle(pair.examples))
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Side[]>([])
  const done = i >= deck.length
  const current = deck[i]
  const last = i > 0 ? { ex: deck[i - 1], picked: answers[i - 1] } : null
  const right = answers.filter((a, k) => a === deck[k].side).length

  function choose(side: Side) {
    const next = [...answers, side]
    setAnswers(next)
    setI(i + 1)
    if (next.length === deck.length) {
      const score = next.filter((a, k) => a === deck[k].side).length
      if (score === deck.length) confetti(90)
      void onFinish(score, deck.length)
    }
  }

  function again() {
    setDeck(shuffle(pair.examples))
    setI(0)
    setAnswers([])
  }

  const sideBtn = (side: Side) => {
    const s = pair[side]
    return (
      <button
        type="button"
        onClick={() => choose(side)}
        className={cn('min-h-14 flex-1 rounded-xl px-3 py-2 text-sm font-bold text-white dark:text-bg dark:text-bg shadow-sm transition hover:-translate-y-0.5 active:translate-y-0', tint(s.tint).bg)}
      >
        {side === 'a' ? '⬅ ' : ''}
        {s.name}
        {side === 'b' ? ' ➡' : ''}
      </button>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          {done ? 'Finished' : `Scenario ${i + 1} of ${deck.length}`} · {right} right
        </span>
        <div className="flex h-2 w-32 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          {deck.map((ex, k) => (
            <span key={k} className={cn('h-full flex-1', k < answers.length ? (answers[k] === ex.side ? 'bg-tint-2' : 'bg-danger') : '')} />
          ))}
        </div>
      </div>
      {last && (
        <div className={cn('rounded-lg p-2 text-sm', last.picked === last.ex.side ? 'bg-tint-2-soft' : 'bg-danger-soft')} aria-live="polite">
          <span className="font-semibold text-ink">{last.picked === last.ex.side ? '✅ Right.' : `❌ It's ${pair[last.ex.side].name}.`}</span> <span className="text-ink">{last.ex.why}</span>
        </div>
      )}
      {!done ? (
        <>
          <div className="rounded-2xl border-2 border-dashed border-line bg-surface p-4 text-center text-base font-medium text-ink">{current.text}</div>
          <div className="flex gap-2">
            {sideBtn('a')}
            {sideBtn('b')}
          </div>
        </>
      ) : (
        <div className="rounded-2xl bg-surface-2 p-4 text-center">
          <div className="text-2xl font-bold text-ink">
            {right} / {deck.length}
          </div>
          <p className="mt-1 text-sm text-muted">{right === deck.length ? 'Perfect sort! 🎉' : 'Read the explanations above and the traps, then try again.'}</p>
          <Button variant="secondary" className="mt-3" onClick={again}>
            <RotateCcw className="h-4 w-4" /> Sort again
          </Button>
        </div>
      )}
    </div>
  )
}
