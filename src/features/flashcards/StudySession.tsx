import { ArrowLeft, PartyPopper, RotateCcw, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Badge, Button, Card, CardBody } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard, FlashcardSchedule } from '@/data/types'
import { cn } from '@/lib/cn'
import { dueQueue, previewIntervals, rate, RATINGS, scheduleOf, type CardRating } from './schedule'

const STATE_LABEL = ['New', 'Learning', 'Review', 'Relearning'] as const
const STATE_TONE = ['accent', 'primary', 'neutral', 'danger'] as const

interface Done {
  card: Flashcard
  before: FlashcardSchedule
  reviewId: string
  rating: CardRating
}

/**
 * Studies the due cards of a deck (or all decks): tap the card to flip it,
 * then rate how well you knew it. Keys: Space flips, 1–4 rate, Z undoes.
 */
export function StudySession({ cards: initial, newLeft, title, onExit }: { cards: Flashcard[]; newLeft: number; title: string; onExit(): void }) {
  const { repo, invalidate } = useData()
  const [cards, setCards] = useState(initial)
  const [newSeen, setNewSeen] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<Done[]>([])
  const [now, setNow] = useState(() => new Date())
  const shownAt = useRef(0)

  const due = useMemo(() => dueQueue(cards, now, newLeft - newSeen), [cards, now, newLeft, newSeen])
  const card = due.queue[0] ?? null
  const intervals = useMemo(() => (card ? previewIntervals(card, now) : null), [card, now])

  useEffect(() => {
    shownAt.current = Date.now()
  }, [card?.id])

  // A learning card may come back in a few minutes: check again every 15 s while waiting.
  useEffect(() => {
    if (card) return
    const t = window.setInterval(() => setNow(new Date()), 15_000)
    return () => window.clearInterval(t)
  }, [card])

  const answer = useCallback(
    async (rating: CardRating) => {
      if (!card || busy) return
      setBusy(true)
      setError(null)
      const at = new Date()
      const before = scheduleOf(card)
      const { schedule, log } = rate(before, rating, at, Date.now() - shownAt.current)
      try {
        const { card: saved, review } = await repo.reviewFlashcard(card.id, schedule, log)
        setCards((cs) => cs.map((c) => (c.id === card.id ? saved : c)))
        if (before.state === 0) setNewSeen((n) => n + 1)
        setHistory((h) => [...h, { card: saved, before, reviewId: review.id, rating }])
        setFlipped(false)
        setNow(new Date())
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not save the review.')
      } finally {
        setBusy(false)
      }
    },
    [card, busy, repo],
  )

  const undo = useCallback(async () => {
    const last = history.at(-1)
    if (!last || busy) return
    setBusy(true)
    setError(null)
    try {
      const restored = await repo.undoFlashcardReview(last.card.id, last.reviewId, last.before)
      setCards((cs) => cs.map((c) => (c.id === restored.id ? restored : c)))
      if (last.before.state === 0) setNewSeen((n) => Math.max(0, n - 1))
      setHistory((h) => h.slice(0, -1))
      setFlipped(true)
      setNow(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not undo.')
    } finally {
      setBusy(false)
    }
  }, [history, busy, repo])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === ' ' || e.key === 'Enter') {
        if (!card) return
        e.preventDefault()
        if (!flipped) setFlipped(true)
        else void answer(3)
      } else if (flipped && /^[1-4]$/.test(e.key)) void answer(Number(e.key) as CardRating)
      else if (e.key === 'z' || e.key === 'Z') void undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, flipped, answer, undo])

  function exit() {
    invalidate()
    onExit()
  }

  const counts = history.reduce((acc, h) => ({ ...acc, [h.rating]: (acc[h.rating] ?? 0) + 1 }), {} as Record<number, number>)

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={exit}>
          <ArrowLeft className="size-4" /> Decks
        </Button>
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{title}</p>
        <Button variant="ghost" size="sm" onClick={() => void undo()} disabled={!history.length || busy} title="Undo the last rating (Z)">
          <Undo2 className="size-4" /> Undo
        </Button>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs" aria-label="Cards left">
        <span className="rounded-full bg-accent-soft px-2.5 py-1 font-semibold text-accent tabular-nums">{due.fresh} new</span>
        <span className="rounded-full bg-danger-soft px-2.5 py-1 font-semibold text-danger tabular-nums">{due.learning} learning</span>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 font-semibold text-primary tabular-nums">{due.review} to review</span>
        <span className="ml-auto text-muted tabular-nums">{history.length} done this session</span>
      </div>
      {error && <Alert tone="error" className="mb-3">{error}</Alert>}

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? 'Card back, tap to see the front' : 'Card front, tap to see the answer'}
            className="block w-full text-left [perspective:1400px] focus:outline-none"
          >
            <div className={cn('grid transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none', flipped && '[transform:rotateY(180deg)]')}>
              <Face side="front" card={card}>
                <p className="whitespace-pre-wrap text-lg leading-relaxed text-ink">{card.front}</p>
                <p className="mt-6 text-center text-xs text-muted">Tap the card or press Space to see the answer</p>
              </Face>
              <Face side="back" card={card}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">{card.front}</p>
                <hr className="my-4 border-line" />
                <p className="whitespace-pre-wrap text-lg leading-relaxed text-ink">{card.back}</p>
              </Face>
            </div>
          </button>
          <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="How well did you know it?">
            {RATINGS.map((r) => (
              <button
                key={r.rating}
                type="button"
                disabled={!flipped || busy}
                onClick={() => void answer(r.rating)}
                className={cn('flex flex-col items-center rounded-xl border px-2 py-2.5 text-sm font-semibold transition disabled:opacity-40', r.tone, flipped && 'hover:-translate-y-0.5 hover:shadow-sm')}
              >
                {r.label}
                <span className="mt-0.5 text-xs font-normal opacity-80 tabular-nums">{intervals?.[r.rating]}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-center text-xs text-muted">Keys: Space flips · 1 Again · 2 Hard · 3 Good · 4 Easy · Z undo</p>
        </>
      ) : (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
            <PartyPopper className="size-10 text-accent" />
            <p className="font-serif text-2xl font-semibold text-ink">{history.length ? 'All done for now!' : 'Nothing due right now'}</p>
            {history.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {RATINGS.map((r) => <span key={r.rating} className={cn('rounded-full border px-2.5 py-1 text-xs font-semibold', r.tone)}>{r.label}: {counts[r.rating] ?? 0}</span>)}
              </div>
            )}
            <p className="max-w-sm text-sm text-muted">
              Cards you're still learning come back in a few minutes, and this page shows them when they're due. Reviews return on the day the scheduler picked.
            </p>
            <Button onClick={exit}><RotateCcw className="size-4" /> Back to decks</Button>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

function Face({ side, card, children }: { side: 'front' | 'back'; card: Flashcard; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'min-h-64 rounded-2xl border-2 bg-surface p-6 shadow-sm [backface-visibility:hidden] [grid-area:1/1] sm:p-8',
        side === 'front' ? 'border-tint-1/30' : 'border-primary/40 [transform:rotateY(180deg)]',
      )}
    >
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <Badge tone={STATE_TONE[card.state]}>{STATE_LABEL[card.state]}</Badge>
        <span className="text-xs text-muted">{card.deck}</span>
        {card.category_code && <span className="text-xs text-muted">· {card.category_code}</span>}
        <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-muted">{side === 'front' ? 'Question' : 'Answer'}</span>
      </div>
      {children}
    </div>
  )
}
