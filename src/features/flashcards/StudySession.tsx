import { ArrowLeft, Pause, PartyPopper, RotateCcw, Trash2, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Badge, Button, Card, CardBody } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard, FlashcardSchedule } from '@/data/types'
import { cn } from '@/lib/cn'
import type { Addons } from './addons'
import { Confetti, StudyCat } from './AddonVisuals'
import { CardHelp } from './CardHelp'
import { CardText } from './CardText'
import { dueQueue, previewIntervals, rate, RATINGS, scheduleOf, type CardRating } from './schedule'

const STATE_LABEL = ['New', 'Learning', 'Review', 'Relearning'] as const
const STATE_TONE = ['accent', 'primary', 'neutral', 'danger'] as const

interface Done {
  card: Flashcard
  before: Flashcard
  /** Resolves to the saved review's id. */
  saving: Promise<string>
  rating: CardRating
}

/**
 * Studies the given cards (already limited to today's new-card allowance):
 * tap the card to flip it, then rate how well you knew it. The next card
 * shows at once while the rating saves in the background.
 * Keys: Space flips, 1–4 rate, Z undoes.
 */
export function StudySession({ cards: initial, title, onExit, contextOf, addons }: { cards: Flashcard[]; title: string; onExit(): void; contextOf?: (c: Flashcard) => string | null; addons: Addons }) {
  const { repo, invalidate } = useData()
  const [cards, setCards] = useState(initial)
  const [flipped, setFlipped] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [history, setHistory] = useState<Done[]>([])
  const [now, setNow] = useState(() => new Date())
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const shownAt = useRef(0)

  const due = useMemo(() => dueQueue(cards, now, Number.MAX_SAFE_INTEGER), [cards, now])
  const card = due.queue[0] ?? null
  const intervals = useMemo(() => (card ? previewIntervals(card, now) : null), [card, now])
  const context = card ? (card.context ?? contextOf?.(card) ?? null) : null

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
    (rating: CardRating) => {
      if (!card) return
      setError(null)
      setConfirmDelete(false)
      const at = new Date()
      const before = card
      const { schedule, log } = rate(scheduleOf(card), rating, at, Date.now() - shownAt.current)
      const local: Flashcard = { ...card, ...schedule }
      setCards((cs) => cs.map((c) => (c.id === card.id ? local : c)))
      setFlipped(false)
      setNow(at)
      const saving = repo.reviewFlashcard(card.id, schedule, log).then(({ review }) => review.id)
      saving.catch((e: unknown) => {
        // Put the card back as it was so nothing is lost, and say what happened.
        setCards((cs) => cs.map((c) => (c.id === before.id ? before : c)))
        setHistory((h) => h.filter((x) => x.saving !== saving))
        setError(`Your last rating was not saved, so that card is back in the queue. ${e instanceof Error ? e.message : ''}`.trim())
      })
      setHistory((h) => [...h, { card: local, before, saving, rating }])
    },
    [card, repo],
  )

  const undo = useCallback(async () => {
    const last = history.at(-1)
    if (!last || busy) return
    setBusy(true)
    setError(null)
    try {
      const reviewId = await last.saving
      const restored = await repo.undoFlashcardReview(last.card.id, reviewId, scheduleOf(last.before) as FlashcardSchedule)
      setCards((cs) => cs.map((c) => (c.id === restored.id ? restored : c)))
      setHistory((h) => h.slice(0, -1))
      setFlipped(true)
      setNow(new Date())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not undo.')
    } finally {
      setBusy(false)
    }
  }, [history, busy, repo])

  async function pauseOrDelete(kind: 'pause' | 'delete') {
    if (!card) return
    setBusy(true)
    setError(null)
    try {
      if (kind === 'pause') await repo.updateFlashcard(card.id, { suspended: true })
      else await repo.deleteFlashcards([card.id])
      setCards((cs) => cs.filter((c) => c.id !== card.id))
      setFlipped(false)
      setConfirmDelete(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === ' ' || e.key === 'Enter') {
        if (!card) return
        e.preventDefault()
        if (!flipped) setFlipped(true)
        else answer(3)
      } else if (flipped && /^[1-4]$/.test(e.key)) answer(Number(e.key) as CardRating)
      else if (e.key === 'z' || e.key === 'Z') void undo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [card, flipped, answer, undo])

  async function exit() {
    // Let ratings still saving finish before the deck list reloads.
    await Promise.allSettled(history.map((h) => h.saving))
    invalidate()
    onExit()
  }

  const counts = history.reduce((acc, h) => ({ ...acc, [h.rating]: (acc[h.rating] ?? 0) + 1 }), {} as Record<number, number>)
  let inARow = 0
  for (let i = history.length - 1; i >= 0 && history[i].rating > 1; i--) inARow++

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => void exit()}>
          <ArrowLeft className="size-4" /> Decks
        </Button>
        <p className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{title}</p>
        <Button variant="ghost" size="sm" onClick={() => void undo()} disabled={!history.length || busy} title="Undo the last rating (Z)">
          <Undo2 className="size-4" /> Undo
        </Button>
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-3 text-xs" aria-label="Cards left">
        <span className="rounded-full bg-tint-1-soft px-2.5 py-1 font-semibold text-tint-1 tabular-nums">{due.fresh} new</span>
        <span className="rounded-full bg-danger-soft px-2.5 py-1 font-semibold text-danger tabular-nums">{due.learning} learning</span>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 font-semibold text-primary tabular-nums">{due.review} to review</span>
        <span className="ml-auto text-muted tabular-nums">{history.length} done this session</span>
      </div>
      {error && <Alert tone="error" className="mb-3">{error}</Alert>}

      {card ? (
        <>
          {context && <Passage key={`p-${card.id}`} text={context} />}
          {/* Keyed by card so a new card starts on its front without animating past its answer. */}
          <div
            key={card.id}
            role="group"
            onClick={(e) => {
              // Taps on a sound player or a link inside the card don't flip it.
              if ((e.target as HTMLElement).closest('audio, a')) return
              setFlipped((f) => !f)
            }}
            aria-label={flipped ? 'Card back' : 'Card front'}
            className="block w-full cursor-pointer text-left [perspective:1400px]"
          >
            <div className={cn('grid transition-transform duration-300 [transform-style:preserve-3d] motion-reduce:transition-none', flipped && '[transform:rotateY(180deg)]')}>
              <Face side="front" card={card}>
                <CardText text={card.front} className="text-lg leading-relaxed text-ink" />
                <p className="mt-6 text-center text-xs text-muted">Tap the card or press Space to see the answer</p>
              </Face>
              <Face side="back" card={card}>
                <CardText text={card.front} className="text-sm leading-relaxed text-muted" />
                <hr className="my-4 border-line" />
                <CardText text={card.back} className="text-lg leading-relaxed text-ink" />
                {card.extra && (
                  <div className="mt-4 rounded-xl bg-tint-2-soft p-3">
                    <p className="mb-1 text-xs font-semibold text-tint-2">Extra</p>
                    <CardText text={card.extra} className="text-sm text-ink" />
                  </div>
                )}
              </Face>
            </div>
          </div>
          {!flipped ? (
            <Button className="mt-4 h-12 w-full" onClick={() => setFlipped(true)}>Show answer</Button>
          ) : (
          <div className="mt-4 grid grid-cols-4 gap-2" role="group" aria-label="How well did you know it?">
            {RATINGS.map((r) => (
              <button
                key={r.rating}
                type="button"
                disabled={!flipped}
                onClick={() => answer(r.rating)}
                className={cn('flex flex-col items-center rounded-xl border px-2 py-2.5 text-sm font-semibold transition disabled:opacity-40', r.tone, flipped && 'hover:-translate-y-0.5 hover:shadow-sm')}
              >
                {r.label}
                <span className="mt-0.5 text-xs font-normal opacity-80 tabular-nums">{intervals?.[r.rating]}</span>
              </button>
            ))}
          </div>
          )}
          {flipped && (
            <details key={`help-${card.id}`} className="mt-3 rounded-xl border border-line p-3" open={card.lapses >= 2 || undefined}>
              <summary className="cursor-pointer text-sm font-medium text-ink">Still fuzzy? Ask AI to explain it or make a mnemonic</summary>
              <div className="mt-2"><CardHelp card={card} onSaved={(u) => setCards((cs) => cs.map((c) => (c.id === u.id ? { ...c, extra: u.extra } : c)))} /></div>
            </details>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted">
            <span>Keys: Space flips · 1 Again · 2 Hard · 3 Good · 4 Easy · Z undo</span>
            <button type="button" className="inline-flex items-center gap-1 hover:text-ink" onClick={() => void pauseOrDelete('pause')} disabled={busy}><Pause className="size-3" /> Pause card</button>
            {confirmDelete ? (
              <span className="inline-flex items-center gap-2">
                <button type="button" className="font-semibold text-danger hover:underline" onClick={() => void pauseOrDelete('delete')} disabled={busy}>Delete card and its history</button>
                <button type="button" className="hover:text-ink" onClick={() => setConfirmDelete(false)}>Keep</button>
              </span>
            ) : (
              <button type="button" className="inline-flex items-center gap-1 hover:text-danger" onClick={() => setConfirmDelete(true)}><Trash2 className="size-3" /> Delete card</button>
            )}
          </div>
          {addons.buddy && <StudyCat key={history.length} rating={history.at(-1)?.rating ?? null} streak={inARow} />}
        </>
      ) : (
        <Card>
          {addons.confetti && history.length > 0 && <Confetti />}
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
            <Button onClick={() => void exit()}><RotateCcw className="size-4" /> Back to decks</Button>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

function Passage({ text }: { text: string }) {
  return (
    <details open className="mb-3 rounded-xl border border-line bg-surface-2 p-3 text-sm">
      <summary className="cursor-pointer text-xs font-semibold text-muted">Passage this question came with</summary>
      <p className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed text-ink">{text}</p>
    </details>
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
        <span className="text-xs text-muted">{card.deck.split('::').join(' › ')}</span>
        {card.category_code && <span className="text-xs text-muted">· {card.category_code}</span>}
        <span className="ml-auto text-xs font-semibold uppercase tracking-wide text-muted">{side === 'front' ? 'Question' : 'Answer'}</span>
      </div>
      {children}
    </div>
  )
}
