import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { worldOf } from '@/features/learn/worlds'
import { cn } from '@/lib/cn'
import type { Fact } from './facts'
import { clock, requeue, type RecallQuestion } from './recall'

/** How long a right answer stays green before the next card. */
const FLASH_MS = 600

interface Props {
  questions: RecallQuestion[]
  /** Called for the first try at each fact only, not for the second chance after a miss. */
  onAnswer: (fact: Fact, right: boolean) => void
  onDone: () => void
  onQuit: () => void
  onAgain: () => void
  onMissed: (facts: Fact[]) => void
}

export function Round({ questions, onAnswer, onDone, onQuit, onAgain, onMissed }: Props) {
  const [queue, setQueue] = useState(questions)
  const [at, setAt] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [first, setFirst] = useState<Record<string, boolean>>({})
  const [streak, setStreak] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const done = at >= queue.length
  const q = queue[at]
  const right = Object.values(first).filter(Boolean).length
  const wrong = Object.values(first).length - right
  const correct = pick !== null && pick === q?.answer
  const missed = pick !== null && !correct

  useEffect(() => {
    if (done) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [done])

  function next() {
    setPick(null)
    setAt(at + 1)
    if (at + 1 >= queue.length) {
      onDone()
      if (wrong === 0) confetti(90)
    }
  }

  function choose(c: string) {
    if (done || pick !== null) return
    const ok = c === q.answer
    setPick(c)
    setStreak(ok ? streak + 1 : 0)
    if (!(q.fact.id in first)) {
      setFirst({ ...first, [q.fact.id]: ok })
      onAnswer(q.fact, ok)
    }
    if (!ok) setQueue(requeue(queue, at))
  }

  const act = useRef({ next, choose })
  useEffect(() => {
    act.current = { next, choose }
  })
  useEffect(() => {
    if (!correct) return
    const id = setTimeout(() => act.current.next(), FLASH_MS)
    return () => clearTimeout(id)
  }, [correct, at])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || done) return
      const c = q.choices[Number(e.key) - 1]
      if (c && pick === null) act.current.choose(c)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [done, q, pick])

  const nextButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (missed) nextButton.current?.focus()
  }, [missed])

  if (done) {
    const misses = questions.map((x) => x.fact).filter((f) => first[f.id] === false)
    return (
      <Card>
        <CardHeader title={`${right} of ${questions.length} right on the first try`} description={`${clock(seconds)} · ${misses.length ? 'These come up first next time.' : 'Every single one. 🎉'}`} />
        <CardBody className="space-y-4 pt-0">
          {misses.length > 0 && (
            <ul className="space-y-2">
              {misses.map((f) => (
                <li key={f.id} className="rounded-xl bg-danger-soft p-3 text-sm text-ink">
                  <span className="mr-2 text-xs font-bold text-muted">{f.code}</span>
                  <strong>{f.front}</strong> → {f.back}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={onAgain}><RotateCcw className="size-4" /> Another round</Button>
            {misses.length > 0 && <Button variant="secondary" onClick={() => onMissed(misses)}>🎯 Only the ones I missed</Button>}
            <Button variant="ghost" onClick={onQuit}>Pick subtopics</Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  const entry = entryByCode(q.fact.code)
  const T = tint(worldOf(entry?.concept ?? 1).tint)
  const short = q.choices.every((c) => c.length <= 12)
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 text-lg font-bold tabular-nums">
        <p className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-tint-5"><Check className="size-5" aria-label="Right" /> {right}</span>
          <span className="flex items-center gap-1 text-danger"><X className="size-5" aria-label="Wrong" /> {wrong}</span>
          {streak >= 3 && <span className="text-sm text-ink">🔥 {streak} in a row</span>}
        </p>
        <p className="flex items-center gap-3 text-ink">
          <span role="timer" aria-label="Time">{clock(seconds)}</span>
          <button type="button" onClick={onQuit} className="min-h-11 text-sm font-medium text-muted hover:text-ink">End</button>
        </p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <div className={cn('h-full rounded-full transition-all', T.bg)} style={{ width: `${(at / queue.length) * 100}%` }} />
      </div>

      <div key={at} className={cn('learn-in flex min-h-44 flex-col items-center justify-center gap-2 rounded-3xl border-2 border-line p-5 text-center sm:min-h-56', T.soft)}>
        <p className={cn('text-xs font-bold', T.text)}>{q.fact.code} · {q.fact.set.title}</p>
        <p data-testid="prompt" className={cn('font-serif font-semibold text-balance text-ink', q.prompt.length <= 14 ? 'text-5xl sm:text-6xl' : q.prompt.length <= 34 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl')}>{q.prompt}</p>
      </div>

      <div className={cn('grid gap-2 pr-5 sm:grid-cols-3 sm:gap-3 sm:pr-0', /* The pencil and music buttons float over the right edge on a phone. */ short ? 'grid-cols-3' : 'grid-cols-2')}>
        {q.choices.map((c) => {
          const isRight = pick !== null && c === q.answer
          const isWrong = c === pick && !isRight
          return (
            <button
              key={c}
              type="button"
              aria-disabled={pick !== null}
              onClick={() => choose(c)}
              className={cn(
                'relative min-h-20 rounded-2xl border-2 p-2 text-center text-sm font-semibold text-ink shadow-sm transition sm:min-h-24 sm:text-base',
                pick === null && 'border-line bg-surface hover:-translate-y-0.5 hover:shadow-md active:scale-95',
                isRight && 'border-tint-5 bg-tint-5-soft',
                isWrong && 'animate-[wiggle_0.3s] border-danger bg-danger-soft',
                pick !== null && !isRight && !isWrong && 'border-line bg-surface opacity-50',
              )}
            >
              {c}
              {isRight && <Check className="absolute top-1.5 right-1.5 size-4 text-tint-5" aria-label="Right answer" />}
              {isWrong && <X className="absolute top-1.5 right-1.5 size-4 text-danger" aria-label="Your pick" />}
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="min-h-16">
        {missed && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-danger-soft p-3">
            <p className="min-w-0 flex-1 text-sm text-ink"><strong>{q.fact.front}</strong> → {q.fact.back}. It comes back in a moment.</p>
            <Button ref={nextButton} onClick={next}>Next <ArrowRight className="size-4" /></Button>
          </div>
        )}
        {correct && <p className="sr-only">Right</p>}
      </div>
    </div>
  )
}
