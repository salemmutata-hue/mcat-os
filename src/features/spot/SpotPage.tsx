import { ArrowRight, Check, Layers, RotateCcw, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { confetti } from '@/features/fun/confetti'
import { cardFromTerm, PSYCH_SOC_CODES, termRef, TERM_DECK } from '@/features/flashcards/psychSocTerms'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { areaStats, buildRound, missedItems, newItems, recordAnswer, spotItems, type SpotItem, type SpotMode, type SpotQuestion } from './spot'
import { Story } from './Story'
import { useSpotRecord } from './useSpotRecord'

const areaTint = (code: string) => tint(PSYCH_SOC_CODES.indexOf(code) + 1)

/** /spot — read an everyday story, spot the Psych/Soc concept. */
export function SpotPage() {
  const [params] = useSearchParams()
  const start = params.get('area')
  const { rec, loading, loadError, update } = useSpotRecord()
  const [codes, setCodes] = useState<string[]>(start && PSYCH_SOC_CODES.includes(start) ? [start] : [])
  const [round, setRound] = useState<SpotQuestion[] | null>(null)
  const scope = codes.length ? codes : undefined
  const stats = useMemo(() => areaStats(rec), [rec])
  const missed = missedItems(rec, scope).length
  const fresh = newItems(rec, scope).length
  const total = spotItems(scope).length

  if (loading) return <Spinner label="Loading Spot the Concept" />

  function toggle(code: string) {
    setCodes((c) => (c.includes(code) ? c.filter((x) => x !== code) : [...c, code]))
  }

  function play(mode: SpotMode) {
    setRound(buildRound({ codes: scope, mode, rec }))
  }

  return (
    <div>
      <PageHeader
        title="Spot the Concept"
        description="MCAT Psych/Soc questions are short stories about someone. Read an everyday story, spot the concept it shows, then see the giveaway line."
        actions={
          <Link to="/flashcards#psych-soc-terms" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
            <Layers className="h-4 w-4" /> Term cards
          </Link>
        }
      />
      {loadError && <Alert tone="error">{loadError}</Alert>}

      {round ? (
        <Round
          round={round}
          onAnswer={(item, right) => update((r) => recordAnswer(r, item, right))}
          onDone={() => update((r) => ({ ...r, rounds: r.rounds + 1 }))}
          onQuit={() => setRound(null)}
          onAgain={() => setRound(buildRound({ codes: scope, mode: 'mixed', rec }))}
        />
      ) : (
        <>
          <Card className="mb-5">
            <CardHeader icon={<Search className="h-4 w-4" />} title="Pick areas" description="Leave all off to mix every Psych/Soc area (6A–10A)." />
            <CardBody className="space-y-4 pt-0">
              <div className="grid gap-2 sm:grid-cols-2">
                {stats.map((s) => {
                  const on = codes.includes(s.code)
                  const t = areaTint(s.code)
                  return (
                    <button
                      key={s.code}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggle(s.code)}
                      className={cn('flex items-center gap-2 rounded-lg border p-2 text-left text-sm transition-colors', on ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}
                    >
                      <span className={cn('flex h-8 w-10 shrink-0 items-center justify-center rounded-md text-xs font-bold', t.soft, t.text)}>{s.code}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-ink">{categoryTitle(s.code)}</span>
                        <span className="block text-xs text-muted">
                          {s.seen}/{s.terms} stories tried
                          {s.answers > 0 && ` · ${s.right}/${s.answers} right`}
                          {s.missed > 0 && ` · ${s.missed} to redo`}
                        </span>
                      </span>
                      {on && <Check className="h-4 w-4 shrink-0 text-primary" />}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => play('mixed')} disabled={!total}>
                  Start a round <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="secondary" onClick={() => play('missed')} disabled={!missed}>
                  Redo my misses ({missed})
                </Button>
                <Button variant="secondary" onClick={() => play('new')} disabled={!fresh}>
                  Only new stories ({fresh})
                </Button>
              </div>
              <p className="text-xs text-muted">
                A round is up to 10 stories. The wrong choices come from the same area, because those are the ones that look alike. Stories are made-up examples written for MCAT OS, not from your books.
              </p>
            </CardBody>
          </Card>

          {codes.length === 1 && <StoryList code={codes[0]} />}
        </>
      )}
    </div>
  )
}

/** Every story in one area, to read before playing. */
function StoryList({ code }: { code: string }) {
  const items = spotItems([code])
  return (
    <Card>
      <CardHeader title={`Read the ${code} stories`} description="Tap a story to see which concept it shows." />
      <CardBody className="pt-0">
        <ul className="space-y-2">
          {items.map((it) => (
            <li key={it.term.id}>
              <details className="rounded-lg border border-line p-3">
                <summary className="cursor-pointer text-sm"><Story story={it.term.story} reveal={false} className="inline" /></summary>
                <div className="mt-2 border-t border-line pt-2 text-sm">
                  <Story story={it.term.story} reveal className="mb-2 text-xs text-muted" />
                  <span className="font-semibold text-ink">{it.term.term}</span> <span className="text-muted">· {it.term.definition}</span>
                </div>
              </details>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  )
}

function Round({
  round,
  onAnswer,
  onDone,
  onQuit,
  onAgain,
}: {
  round: SpotQuestion[]
  onAnswer: (item: SpotItem, right: boolean) => Promise<unknown>
  onDone: () => Promise<unknown>
  onQuit: () => void
  onAgain: () => void
}) {
  const [i, setI] = useState(0)
  const [picks, setPicks] = useState<(string | null)[]>(() => round.map(() => null))
  const [error, setError] = useState<string | null>(null)
  const done = i >= round.length
  const q = round[i]
  const picked = done ? null : picks[i]
  const score = round.filter((x, k) => picks[k] === x.item.term.id).length

  async function choose(choice: SpotItem) {
    if (picked) return
    const right = choice.term.id === q.item.term.id
    setPicks((p) => p.map((x, k) => (k === i ? choice.term.id : x)))
    try {
      await onAnswer(q.item, right)
    } catch (e) {
      setError(`Your answer could not be saved: ${e instanceof Error ? e.message : 'unknown error'}`)
    }
  }

  async function next() {
    const n = i + 1
    setI(n)
    if (n >= round.length) {
      if (score === round.length) confetti(90)
      try {
        await onDone()
      } catch (e) {
        setError(`Your round could not be saved: ${e instanceof Error ? e.message : 'unknown error'}`)
      }
    }
  }

  if (!round.length) {
    return (
      <Card>
        <CardBody className="space-y-3">
          <p className="text-sm text-muted">No stories match this choice.</p>
          <Button variant="secondary" onClick={onQuit}>Back</Button>
        </CardBody>
      </Card>
    )
  }

  if (done) return <Results round={round} picks={picks} score={score} error={error} onQuit={onQuit} onAgain={onAgain} />

  const t = areaTint(q.item.code)
  const chosen = q.choices.find((c) => c.term.id === picked)
  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span>
            Story {i + 1} of {round.length} · <span className={cn('rounded px-1.5 py-0.5 font-semibold', t.soft, t.text)}>{q.item.code}</span> {categoryTitle(q.item.code)}
          </span>
          <button type="button" onClick={onQuit} className="hover:text-ink">End round</button>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(i / round.length) * 100}%` }} />
        </div>
        <div className={cn('rounded-xl p-4', t.soft)}>
          <Story story={q.item.term.story} reveal={Boolean(picked)} className="text-base" />
        </div>
        <p className="text-sm font-medium text-ink">Which concept does this story show?</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.choices.map((c) => {
            const isRight = c.term.id === q.item.term.id
            const isPicked = c.term.id === picked
            return (
              <button
                key={c.term.id}
                type="button"
                disabled={Boolean(picked)}
                onClick={() => void choose(c)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border p-3 text-left text-sm font-medium transition-colors',
                  !picked && 'border-line text-ink hover:bg-surface-2',
                  picked && isRight && 'border-primary bg-primary-soft text-ink',
                  picked && isPicked && !isRight && 'border-danger bg-danger-soft text-ink',
                  picked && !isRight && !isPicked && 'border-line text-muted',
                )}
              >
                <span className="min-w-0 flex-1">{c.term.term}</span>
                {picked && isRight && <Check className="h-4 w-4 shrink-0 text-primary" aria-label="Right answer" />}
                {picked && isPicked && !isRight && <X className="h-4 w-4 shrink-0 text-danger" aria-label="Your pick" />}
              </button>
            )
          })}
        </div>
        {picked && chosen && (
          <div className="space-y-2 rounded-lg border border-line p-3 text-sm" role="status">
            <p className="font-semibold text-ink">{chosen.term.id === q.item.term.id ? '✅ Spotted it!' : '❌ Not quite.'}</p>
            <p>
              <span className="font-semibold text-ink">{q.item.term.term}</span> <span className="text-muted">· {q.item.term.definition}</span>
            </p>
            {chosen.term.id !== q.item.term.id && (
              <p>
                <span className="font-semibold text-ink">You picked {chosen.term.term}</span> <span className="text-muted">· {chosen.term.definition}</span>
              </p>
            )}
            <p className="text-xs text-muted">The highlighted words are the giveaway.</p>
          </div>
        )}
        {error && <Alert tone="error">{error}</Alert>}
        {picked && (
          <Button onClick={() => void next()}>
            {i + 1 < round.length ? 'Next story' : 'See results'} <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </CardBody>
    </Card>
  )
}

function Results({ round, picks, score, error, onQuit, onAgain }: { round: SpotQuestion[]; picks: (string | null)[]; score: number; error: string | null; onQuit: () => void; onAgain: () => void }) {
  const { repo, invalidate } = useData()
  const cardsQ = useRepoQuery('flashcards', (r) => r.listFlashcards())
  const misses = round.filter((x, k) => picks[k] !== x.item.term.id).map((x) => x.item)
  const have = new Set((cardsQ.data ?? []).map((c) => c.source_ref))
  const toAdd = misses.filter((m) => !have.has(termRef(m.code, m.term.id)))
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState<string | null>(null)
  const [addError, setAddError] = useState<string | null>(null)

  async function addCards() {
    setBusy(true)
    setAddError(null)
    try {
      const rows = await repo.createFlashcards(toAdd.map((m) => cardFromTerm(m.code, m.term)))
      setSaved(`Added ${rows.length} card${rows.length === 1 ? '' : 's'} under "${TERM_DECK}".`)
      invalidate()
    } catch (e) {
      setAddError(e instanceof Error ? e.message : 'Could not add the cards.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title={`You spotted ${score} of ${round.length}`} description={score === round.length ? 'Every one. 🎉' : 'Here are the ones to look at again.'} />
      <CardBody className="space-y-4 pt-0">
        {error && <Alert tone="error">{error}</Alert>}
        {misses.length > 0 && (
          <ul className="space-y-2">
            {misses.map((m) => (
              <li key={m.term.id} className="rounded-lg border border-line p-3 text-sm">
                <Story story={m.term.story} reveal className="mb-1 text-xs text-muted" />
                <span className="font-semibold text-ink">{m.term.term}</span> <span className="text-muted">· {m.term.definition}</span>
              </li>
            ))}
          </ul>
        )}
        {addError && <Alert tone="error">{addError}</Alert>}
        {saved && <Alert tone="success">{saved}</Alert>}
        <div className="flex flex-wrap gap-2">
          <Button onClick={onAgain}>
            <RotateCcw className="h-4 w-4" /> Another round
          </Button>
          {toAdd.length > 0 && !saved && (
            <Button variant="secondary" onClick={() => void addCards()} loading={busy}>
              <Layers className="h-4 w-4" /> Add {toAdd.length} missed term{toAdd.length === 1 ? '' : 's'} to flashcards
            </Button>
          )}
          <Button variant="ghost" onClick={onQuit}>Back to areas</Button>
        </div>
      </CardBody>
    </Card>
  )
}
