import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { shuffledOrder } from './QuestionCard'
import type { BubbleRound } from './types'

const HEARTS = 3

/** Pop every bubble that fits. A wrong pop costs a heart; no hearts left restarts the round. */
export function BubblePop({ rounds, onDone }: { rounds: BubbleRound[]; onDone: () => void }) {
  const [round, setRound] = useState(0)
  const [popped, setPopped] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [deal, setDeal] = useState(0)
  const r = rounds[round]
  const bubbles = useMemo(() => {
    const all = [...r.hits, ...r.misses]
    return shuffledOrder(all.length).map((i) => all[i])
    // A new deal of the same round is reshuffled.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r, deal])
  const cleared = r.hits.every((h) => popped.includes(h))
  const lost = wrong.length >= HEARTS
  const last = round === rounds.length - 1

  useEffect(() => {
    if (cleared && last) onDone()
    // Tell the lesson once, when the last round is cleared.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared, last])

  function start(n: number) {
    setRound(n)
    setPopped([])
    setWrong([])
    setDeal((d) => d + 1)
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-tint-2-soft px-4 py-3">
        <p className="font-semibold text-ink">
          🫧 Pop every: <span className="text-tint-2">{r.target}</span>
        </p>
        <p className="text-sm text-muted">
          <span role="img" aria-label={`${HEARTS - wrong.length} hearts left`}>
            {'❤️'.repeat(Math.max(0, HEARTS - wrong.length))}
            {'🤍'.repeat(Math.min(HEARTS, wrong.length))}
          </span>{' '}
          Round {round + 1} of {rounds.length} · {popped.length}/{r.hits.length}
        </p>
      </div>
      <div className="flex min-h-56 flex-wrap items-center justify-center gap-3 rounded-3xl bg-surface-2 p-4">
        {bubbles.map((b, i) => {
          const gone = popped.includes(b)
          const bad = wrong.includes(b)
          const T = tint([1, 2, 3, 5, 10, 4][i % 6])
          return (
            <button
              key={`${deal}-${b}`}
              type="button"
              disabled={gone || bad || lost || cleared}
              onClick={() => (r.hits.includes(b) ? setPopped((p) => [...p, b]) : setWrong((w) => [...w, b]))}
              className={cn('learn-drift flex size-[5.25rem] items-center justify-center rounded-full border-2 border-surface p-2 text-center text-xs font-bold shadow-md sm:size-24 sm:text-sm', bad ? 'bg-danger-soft text-danger line-through' : cn(T.soft, T.text), gone && 'learn-pop pointer-events-none')}
              style={{ animationDelay: gone ? '0s' : `${(i % 5) * -0.8}s` }}
            >
              {b}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {cleared && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-tint-5-soft p-4">
            <p className="min-w-0 flex-1 text-sm text-ink">
              <strong>All popped!</strong> {r.lesson}
            </p>
            {!last && <Button onClick={() => start(round + 1)}>Next round</Button>}
          </div>
        )}
        {lost && !cleared && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-danger-soft p-4">
            <p className="min-w-0 flex-1 text-sm text-ink">
              <strong>Out of hearts.</strong> The ones to pop were {r.hits.join(', ')}. {r.lesson}
            </p>
            <Button onClick={() => start(round)}>Try this round again</Button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Tap a card on the left, then its partner on the right. */
export function MatchPairs({ intro, pairs, onDone }: { intro: string; pairs: [string, string][]; onDone: () => void }) {
  const [right] = useState(() => shuffledOrder(pairs.length))
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState<number[]>([])
  const [miss, setMiss] = useState<number | null>(null)

  function tapRight(i: number) {
    if (sel === null) return
    if (i === sel) {
      const next = [...done, i]
      setDone(next)
      setSel(null)
      setMiss(null)
      if (next.length === pairs.length) onDone()
    } else setMiss(i)
  }
  const cell = 'min-h-12 w-full rounded-xl border-2 px-3 py-2 text-left text-sm font-medium transition'
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{intro}</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {pairs.map(([a], i) => {
            const T = tint(i + 1)
            return (
              <button key={a} type="button" disabled={done.includes(i)} aria-pressed={sel === i} onClick={() => { setSel(i); setMiss(null) }} className={cn(cell, T.soft, sel === i ? 'border-ink' : 'border-transparent', done.includes(i) && 'opacity-60')}>
                {done.includes(i) && '✓ '}
                {a}
              </button>
            )
          })}
        </div>
        <div className="space-y-2">
          {right.map((i) => {
            const ok = done.includes(i)
            return (
              <button key={pairs[i][1]} type="button" disabled={ok || sel === null} onClick={() => tapRight(i)} className={cn(cell, ok ? cn(tint(i + 1).soft, 'border-transparent opacity-60') : miss === i ? 'animate-[wiggle_0.3s] border-danger/60 bg-danger-soft text-ink' : 'border-line bg-surface text-ink')}>
                {pairs[i][1]}
              </button>
            )
          })}
        </div>
      </div>
      <p aria-live="polite" className="text-sm font-medium text-ink">
        {done.length === pairs.length ? '🎉 All matched!' : miss !== null ? 'Not that one. Try another.' : sel === null ? 'Tap a card on the left first.' : 'Now tap its partner on the right.'}
      </p>
    </div>
  )
}
