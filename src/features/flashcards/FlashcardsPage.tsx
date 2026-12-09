import { ChevronDown, ChevronRight, Download, Layers, Pause, Play, Plus, Search, Sparkles, Trash2, Upload, XCircle } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner, Stat, Textarea } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { DEFAULT_DECK } from '@/data/repository'
import type { Flashcard, Topic } from '@/data/types'
import { matchesFilter, reviewItems } from '@/features/review/review'
import { cn } from '@/lib/cn'
import { parseAnkiText, toAnkiText, type AnkiParse } from './anki'
import { cardFromQuestion, questionsWithoutCards } from './fromMistakes'
import { dueQueue, newLeftToday, startOfDay } from './schedule'
import { StudySession } from './StudySession'
import { AiCards } from './AiCards'

const TINTS = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3', 'bg-tint-4', 'bg-tint-5', 'bg-tint-6']
const ALL = '__all__'

interface Studying {
  title: string
  cards: Flashcard[]
}

/** Spaced-repetition flashcards: decks, adding cards, Anki import/export and cards from missed questions. */
export function FlashcardsPage() {
  const [params] = useSearchParams()
  const topicParam = params.get('topic')
  const q = useRepoQuery('flashcards', async (r) => {
    const today = startOfDay(new Date()).toISOString()
    const [cards, reviews, topics, answered] = await Promise.all([r.listFlashcards(), r.listFlashcardReviews(today), r.listTopics(), r.listAnsweredPracticeQuestions().catch(() => [])])
    const missed = reviewItems(answered).filter((i) => matchesFilter(i, 'missed')).map((i) => i.latest)
    return { cards, reviews, topics, missed }
  })
  const [studying, setStudying] = useState<Studying | null>(null)

  if (q.loading && !q.data) return <Spinner label="Loading your flashcards" />
  if (q.error && !q.data) return <><PageHeader title="Flashcards" /><Alert tone="error">{q.error.message}</Alert></>
  const { cards, reviews, topics, missed } = q.data!
  const newLeft = newLeftToday(reviews)
  const topic = topicParam ? topics.find((t) => t.id === topicParam) ?? null : null

  if (studying) return <StudySession cards={studying.cards} newLeft={newLeft} title={studying.title} onExit={() => setStudying(null)} />

  const all = dueQueue(cards, undefined, newLeft)
  const dueNow = all.learning + all.review

  return (
    <>
      <PageHeader title="Flashcards" description="Spaced repetition with FSRS, the scheduler Anki uses. Rate each card and it comes back right before you'd forget it." />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Due now" value={cards.length ? dueNow : null} sub="Reviews and learning" emptyHint="No cards yet" />
        <Stat label="New today" value={cards.length ? all.fresh : null} sub={`Up to ${newLeft} more new today`} emptyHint="No cards yet" />
        <Stat label="Reviewed today" value={reviews.length || null} emptyHint="None yet today" />
        <Stat label="Cards" value={cards.length || null} sub={`${cards.filter((c) => c.suspended).length} paused`} emptyHint="Add or import some" />
      </div>
      {q.error && <Alert tone="error" className="mb-4">{q.error.message}</Alert>}

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Decks cards={cards} newLeft={newLeft} topic={topic} onStudy={setStudying} />
          <Browse cards={cards} topics={topics} />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <AiCards cards={cards} topic={topic} />
          <AddCard cards={cards} topics={topics} topic={topic} />
          <FromMistakes cards={cards} missed={missed} />
          <AnkiCard cards={cards} />
        </div>
      </div>
    </>
  )
}

function deckNames(cards: Flashcard[]): string[] {
  return [...new Set(cards.map((c) => c.deck))].sort((a, b) => a.localeCompare(b))
}

function Decks({ cards, newLeft, topic, onStudy }: { cards: Flashcard[]; newLeft: number; topic: Topic | null; onStudy(s: Studying): void }) {
  const decks = deckNames(cards)
  const all = dueQueue(cards, undefined, newLeft)
  const topicCards = topic ? cards.filter((c) => c.topic_id === topic.id) : []
  return (
    <Card>
      <CardHeader title="Decks" icon={<Layers className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        {cards.length === 0 ? (
          <EmptyState icon={<Layers className="size-6" />} title="No flashcards yet">
            Have AI write cards from a chapter you've read, type your own, turn missed questions into cards, or import an Anki text file.
          </EmptyState>
        ) : (
          <>
            <div className="flex flex-col gap-3 rounded-xl bg-primary-soft p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl font-semibold text-ink">{all.queue.length ? `${all.queue.length} card${all.queue.length === 1 ? '' : 's'} to study` : 'All caught up'}</p>
                <p className="text-xs text-muted">{all.fresh} new · {all.learning} learning · {all.review} to review, across every deck</p>
              </div>
              <Button onClick={() => onStudy({ title: 'All decks', cards })} disabled={!all.queue.length}>
                <Play className="size-4" /> Study now
              </Button>
            </div>
            {topic && (
              <div className="flex items-center gap-3 rounded-xl border border-line p-3">
                <p className="min-w-0 flex-1 text-sm text-ink">Topic: <span className="font-semibold">{topic.name}</span> <span className="text-xs text-muted">· {topicCards.length} card{topicCards.length === 1 ? '' : 's'}</span></p>
                <Button size="sm" variant="secondary" onClick={() => onStudy({ title: topic.name, cards: topicCards })} disabled={!dueQueue(topicCards, undefined, newLeft).queue.length}>Study topic</Button>
              </div>
            )}
            <ul className="divide-y divide-line rounded-xl border border-line">
              {decks.map((d, i) => {
                const inDeck = cards.filter((c) => c.deck === d)
                const due = dueQueue(inDeck, undefined, newLeft)
                return (
                  <li key={d} className="flex items-center gap-3 px-3 py-2.5">
                    <span className={cn('size-3 shrink-0 rounded-full', TINTS[i % TINTS.length])} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{d}</span>
                      <span className="text-xs text-muted tabular-nums">
                        <span className="text-accent">{due.fresh} new</span> · <span className="text-danger">{due.learning} learning</span> · <span className="text-primary">{due.review} due</span> · {inDeck.length} total
                      </span>
                    </span>
                    <Button size="sm" variant="secondary" onClick={() => onStudy({ title: d, cards: inDeck })} disabled={!due.queue.length}>
                      Study
                    </Button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </CardBody>
    </Card>
  )
}

function AddCard({ cards, topics, topic }: { cards: Flashcard[]; topics: Topic[]; topic: Topic | null }) {
  const { repo, invalidate } = useData()
  const [deck, setDeck] = useState(() => topic?.name.slice(0, 120) ?? cards.filter((c) => c.source === 'manual').at(-1)?.deck ?? DEFAULT_DECK)
  const [topicId, setTopicId] = useState(topic?.id ?? '')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(0)
  const frontRef = useRef<HTMLTextAreaElement>(null)

  async function add() {
    setBusy(true)
    setError(null)
    try {
      const t = topics.find((x) => x.id === topicId)
      await repo.createFlashcards([{ deck, front, back, topic_id: t?.id ?? null, category_code: t?.category_codes[0] ?? null, subject: null }])
      setFront('')
      setBack('')
      setAdded((n) => n + 1)
      invalidate()
      frontRef.current?.focus()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the card.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title="Add a card" icon={<Plus className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            void add()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              void add()
            }
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Deck">
              {(id) => (
                <>
                  <Input id={id} list="flashcard-decks" value={deck} maxLength={120} onChange={(e) => setDeck(e.target.value)} />
                  <datalist id="flashcard-decks">{deckNames(cards).map((d) => <option key={d} value={d} />)}</datalist>
                </>
              )}
            </Field>
            <Field label="Topic (optional)">
              {(id) => (
                <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                  <option value="">None</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </Select>
              )}
            </Field>
          </div>
          <Field label="Front (question)">{(id) => <Textarea id={id} ref={frontRef} value={front} maxLength={5000} onChange={(e) => setFront(e.target.value)} placeholder="e.g. What does a competitive inhibitor do to Km and Vmax?" />}</Field>
          <Field label="Back (answer)" hint={added ? `${added} card${added === 1 ? '' : 's'} added. Ctrl/⌘ + Enter adds the next one.` : 'Ctrl/⌘ + Enter adds the card.'}>
            {(id) => <Textarea id={id} value={back} maxLength={10000} onChange={(e) => setBack(e.target.value)} placeholder="e.g. Km goes up, Vmax stays the same." />}
          </Field>
          {error && <Alert tone="error">{error}</Alert>}
          <Button type="submit" loading={busy} disabled={busy || !front.trim() || !back.trim() || !deck.trim()}>
            <Plus className="size-4" /> Add card
          </Button>
        </form>
      </CardBody>
    </Card>
  )
}

function FromMistakes({ cards, missed }: { cards: Flashcard[]; missed: Parameters<typeof questionsWithoutCards>[0] }) {
  const { repo, invalidate } = useData()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [made, setMade] = useState<number | null>(null)
  const todo = questionsWithoutCards(missed, cards)

  async function make() {
    setBusy(true)
    setError(null)
    try {
      const saved = await repo.createFlashcards(todo.map(cardFromQuestion))
      setMade(saved.length)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not make the cards.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title="Cards from missed questions" icon={<XCircle className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">
          {missed.length === 0
            ? 'Questions you get wrong in practice sets and timed tests can become cards. None missed yet.'
            : todo.length
              ? `${todo.length} missed question${todo.length === 1 ? '' : 's'} without a card. Each card shows the question and choices, and the answer with its explanation on the back. They go in the "Missed questions" deck.`
              : 'Every missed question already has a card.'}
        </p>
        {made != null && <Alert tone="success">Made {made} card{made === 1 ? '' : 's'}.</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void make()} loading={busy} disabled={busy || !todo.length}>
            <Sparkles className="size-4" /> Make {todo.length || ''} card{todo.length === 1 ? '' : 's'}
          </Button>
          <Link to="/exam-review" className="inline-flex h-10 items-center text-sm text-primary hover:underline">Open Exam Review</Link>
        </div>
      </CardBody>
    </Card>
  )
}

function AnkiCard({ cards }: { cards: Flashcard[] }) {
  const { repo, invalidate } = useData()
  const [preview, setPreview] = useState<(AnkiParse & { name: string }) | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function pick(file: File | undefined) {
    setError(null)
    setDone(null)
    setPreview(null)
    if (!file) return
    if (/\.(apkg|colpkg)$/i.test(file.name)) {
      setError('That is an Anki package (.apkg). In Anki choose File → Export → "Notes in Plain Text" and import that .txt file here.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      setError('That file is over 20 MB. Export one deck at a time.')
      return
    }
    const parsed = parseAnkiText(await file.text(), file.name.replace(/\.[^.]+$/, '').slice(0, 120) || 'Imported from Anki')
    if (!parsed.cards.length) setError('No cards found. The file needs a front and a back on each line, separated by a tab, semicolon or comma.')
    else setPreview({ ...parsed, name: file.name })
  }

  async function importCards() {
    if (!preview) return
    setBusy(true)
    setError(null)
    try {
      const saved = await repo.createFlashcards(preview.cards)
      setDone(`Imported ${saved.length} card${saved.length === 1 ? '' : 's'} from ${preview.name}.`)
      setPreview(null)
      if (fileRef.current) fileRef.current.value = ''
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not import the cards.')
    } finally {
      setBusy(false)
    }
  }

  function exportCards() {
    const blob = new Blob([toAnkiText(cards)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mcat-os-flashcards-${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const decks = preview ? [...new Set(preview.cards.map((c) => c.deck))] : []
  return (
    <Card>
      <CardHeader title="Anki" icon={<Upload className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">
          Import a deck exported from Anki as <span className="font-medium text-ink">Notes in Plain Text</span> (.txt), or any spreadsheet saved as CSV with the front and back in the first two columns. Imported cards start as new; plain-text exports don't carry Anki's review history.
        </p>
        <input ref={fileRef} type="file" accept=".txt,.tsv,.csv,.apkg" aria-label="Anki file" onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border file:border-line file:bg-surface file:px-3 file:py-1.5 file:text-sm file:text-ink" />
        {preview && (
          <div className="space-y-2 rounded-lg border border-line p-3 text-sm">
            <p className="text-ink">
              {preview.cards.length} card{preview.cards.length === 1 ? '' : 's'} in {decks.length === 1 ? `"${decks[0]}"` : `${decks.length} decks`}
              {preview.skipped > 0 && <span className="text-muted"> · {preview.skipped} line{preview.skipped === 1 ? '' : 's'} skipped (no back, or too long)</span>}
            </p>
            <div className="rounded-md bg-surface-2 p-2 text-xs">
              <p className="line-clamp-2 text-ink">{preview.cards[0].front}</p>
              <p className="mt-1 line-clamp-2 text-muted">{preview.cards[0].back}</p>
            </div>
            <Button onClick={() => void importCards()} loading={busy} disabled={busy}>Import {preview.cards.length} cards</Button>
          </div>
        )}
        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        <Button variant="secondary" onClick={exportCards} disabled={!cards.length}>
          <Download className="size-4" /> Export for Anki
        </Button>
      </CardBody>
    </Card>
  )
}

function Browse({ cards, topics }: { cards: Flashcard[]; topics: Topic[] }) {
  const [deck, setDeck] = useState(ALL)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [limit, setLimit] = useState(50)
  const shown = useMemo(() => {
    const s = search.trim().toLowerCase()
    return cards.filter((c) => (deck === ALL || c.deck === deck) && (!s || c.front.toLowerCase().includes(s) || c.back.toLowerCase().includes(s))).reverse()
  }, [cards, deck, search])
  if (!cards.length) return null
  return (
    <Card>
      <CardHeader title="Browse cards" icon={<Search className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input aria-label="Search cards" placeholder="Search front and back" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select aria-label="Deck" className="sm:w-56" value={deck} onChange={(e) => setDeck(e.target.value)}>
            <option value={ALL}>All decks</option>
            {deckNames(cards).map((d) => <option key={d} value={d}>{d}</option>)}
          </Select>
        </div>
        {shown.length === 0 ? (
          <p className="py-3 text-sm text-muted">No cards match.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {shown.slice(0, limit).map((c) => (
              <CardRow key={c.id} card={c} topics={topics} decks={deckNames(cards)} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} />
            ))}
          </ul>
        )}
        {shown.length > limit && <Button variant="ghost" size="sm" onClick={() => setLimit((l) => l + 100)}>Show more ({shown.length - limit} left)</Button>}
      </CardBody>
    </Card>
  )
}

function dueLabel(c: Flashcard): string {
  if (c.suspended) return 'Paused'
  if (c.state === 0) return 'New'
  const d = new Date(c.due)
  if (d.getTime() <= Date.now()) return 'Due now'
  return `Due ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
}

function CardRow({ card, topics, decks, open, onToggle }: { card: Flashcard; topics: Topic[]; decks: string[]; open: boolean; onToggle(): void }) {
  const { repo, invalidate } = useData()
  const [front, setFront] = useState(card.front)
  const [back, setBack] = useState(card.back)
  const [deck, setDeck] = useState(card.deck)
  const [topicId, setTopicId] = useState(card.topic_id ?? '')
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(fn: () => Promise<unknown>) {
    setBusy(true)
    setError(null)
    try {
      await fn()
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  const changed = front !== card.front || back !== card.back || deck !== card.deck || topicId !== (card.topic_id ?? '')
  return (
    <li>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-surface-2">
        {open ? <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted" /> : <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted" />}
        <span className="min-w-0 flex-1">
          <span className={cn('line-clamp-1 text-sm text-ink', card.suspended && 'opacity-60')}>{card.front}</span>
          <span className="block text-xs text-muted">
            {card.deck} · {dueLabel(card)}
            {card.lapses > 0 && ` · forgot ${card.lapses}×`}
            {card.source === 'mistake' && ' · from a missed question'}
            {card.source === 'anki' && ' · from Anki'}
          </span>
        </span>
        {card.category_code && <Badge className="hidden sm:inline-flex" tone="primary">{card.category_code}</Badge>}
      </button>
      {open && (
        <div className="space-y-3 border-t border-line px-3 py-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Deck">{(id) => <Input id={id} list="flashcard-decks-edit" value={deck} maxLength={120} onChange={(e) => setDeck(e.target.value)} />}</Field>
            <Field label="Topic">
              {(id) => (
                <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                  <option value="">None</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </Select>
              )}
            </Field>
          </div>
          <datalist id="flashcard-decks-edit">{decks.map((d) => <option key={d} value={d} />)}</datalist>
          <Field label="Front">{(id) => <Textarea id={id} value={front} maxLength={5000} onChange={(e) => setFront(e.target.value)} />}</Field>
          <Field label="Back">{(id) => <Textarea id={id} value={back} maxLength={10000} onChange={(e) => setBack(e.target.value)} />}</Field>
          {card.category_code && <p className="text-xs text-muted">AAMC {card.category_code} · {categoryTitle(card.category_code)}</p>}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!changed || busy} loading={busy} onClick={() => void run(() => repo.updateFlashcard(card.id, { front, back, deck, topic_id: topicId || null }))}>Save</Button>
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => repo.updateFlashcard(card.id, { suspended: !card.suspended }))}>
              {card.suspended ? <><Play className="size-4" /> Resume</> : <><Pause className="size-4" /> Pause</>}
            </Button>
            {confirm ? (
              <>
                <Button size="sm" variant="danger" disabled={busy} onClick={() => void run(() => repo.deleteFlashcards([card.id]))}>Delete card and its history</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep</Button>
              </>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}><Trash2 className="size-4" /> Delete</Button>
            )}
          </div>
        </div>
      )}
    </li>
  )
}
