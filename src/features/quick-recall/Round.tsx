import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { worldOf } from '@/features/learn/worlds'
import { cn } from '@/lib/cn'
import type { Fact } from './facts'
import { Content } from './themes/Drawings'
import { isDrawn } from './themes/drawn'
import { clock, requeue, type RecallQuestion } from './recall'

/** How long a right answer stays green before the next card. */
const FLASH_MS = 600

interface Props {
  questions: RecallQuestion[]
  /** Called for the first try at each fact only, not for the second chance after a miss. */
  onAnswer: (fact: Fact, right: boolean) => void
  onDone: () => void
  onQuit: () => void
  /** Left out when there is nothing more to play. */
  onAgain?: () => void
  onMissed: (facts: Fact[]) => void
  quitLabel?: string
  againLabel?: string
}

/** Both sides of a card, for after a miss. */
function Line({ fact }: { fact: Fact }) {
  if (!isDrawn(fact.front) && !isDrawn(fact.back)) return <span><strong>{fact.front}</strong> → {fact.back}</span>
  return (
    <span className="inline-flex max-w-full flex-wrap items-center gap-2 align-middle">
      <strong className="max-w-full"><Content text={fact.front} /></strong> → <span className="max-w-full"><Content text={fact.back} /></span>
    </span>
  )
}

/** What the wrong pick would have been right for, so that you see the difference. Text cards only. */
function cardOf(q: RecallQuestion, pick: string): string | null {
  const flipped = q.answer !== q.fact.back
  const other = q.fact.set.facts.find((f) => (flipped ? f.front : f.back) === pick)
  if (!other || isDrawn(other.front) || isDrawn(other.back)) return null
  return flipped ? other.back : other.front
}

export function Round({ questions, onAnswer, onDone, onQuit, onAgain, onMissed, quitLabel = 'Pick subtopics', againLabel = 'Another round' }: Props) {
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
  const mixUp = missed && q ? cardOf(q, pick) : null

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

  // Drawn choices can be taller than a phone, so each card starts at its top.
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (at > 0 && top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView?.({ block: 'start' })
  }, [at])

  const nextButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (missed) nextButton.current?.focus()
  }, [missed])

  if (done) {
    const misses = questions.map((x) => x.fact).filter((f) => first[f.id] === false)
    return (
      <Card>
        <CardHeader title={`${right} of ${questions.length} right on the first try`} description={`${clock(seconds)} · ${misses.length ? 'The ones you missed are due again tomorrow.' : 'Every single one. 🎉'}`} />
        <CardBody className="space-y-4 pt-0">
          {misses.length > 0 && (
            <ul className="space-y-2">
              {misses.map((f) => (
                <li key={f.id} className="rounded-xl bg-danger-soft p-3 text-sm text-ink">
                  <span className="mr-2 text-xs font-bold text-muted">{f.code}</span>
                  <Line fact={f} />
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {onAgain && <Button onClick={onAgain}><RotateCcw className="size-4" /> {againLabel}</Button>}
            {misses.length > 0 && <Button variant="secondary" onClick={() => onMissed(misses)}>🎯 Only the ones I missed</Button>}
            <Button variant="ghost" onClick={onQuit}>{quitLabel}</Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  const entry = entryByCode(q.fact.code)
  const T = tint(worldOf(entry?.concept ?? 1).tint)
  const short = q.choices.every((c) => c.length <= 12 && !isDrawn(c))
  return (
    <div ref={top} className="scroll-mt-20 space-y-4">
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
        <div data-testid="prompt" className={cn('max-w-full', 'font-serif font-semibold text-balance text-ink', q.prompt.length <= 14 ? 'text-5xl sm:text-6xl' : q.prompt.length <= 34 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl')}><Content text={q.prompt} big /></div>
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
              <Content text={c} />
              {isRight && <Check className="absolute top-1.5 right-1.5 size-4 text-tint-5" aria-label="Right answer" />}
              {isWrong && <X className="absolute top-1.5 right-1.5 size-4 text-danger" aria-label="Your pick" />}
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="min-h-16">
        {missed && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-danger-soft p-3">
            <div className="min-w-0 flex-1 text-sm text-ink"><Line fact={q.fact} />{isDrawn(q.fact.front) || isDrawn(q.fact.back) ? ' ' : '. '}It comes back in a moment.
              {mixUp && <span className="mt-1 block text-muted">You picked {pick}. That fits: {mixUp}.</span>}
            </div>
            <Button ref={nextButton} onClick={next}>Next <ArrowRight className="size-4" /></Button>
          </div>
        )}
        {correct && <p className="sr-only">Right</p>}
      </div>
    </div>
  )
}
