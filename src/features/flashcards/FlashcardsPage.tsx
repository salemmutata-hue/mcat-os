import { ChevronDown, ChevronRight, Download, Pause, Play, Plus, Search, Sparkles, Trash2, Upload, XCircle } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner, Stat, Textarea } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { DEFAULT_DECK, inDeck } from '@/data/repository'
import type { Flashcard, FlashcardDeck, Topic } from '@/data/types'
import { matchesFilter, reviewItems } from '@/features/review/review'
import { DailyFactsCard, DailyFactsSession, useDailyFacts } from '@/features/quick-recall/DailyFacts'
import { cn } from '@/lib/cn'
import { addDays } from '@/lib/dates'
import { useAddons } from './addons'
import { parseAnkiText, toAnkiText, type AnkiParse } from './anki'
import { AddonsCard, RetentionTable, TodayAndHeatmap } from './CardStats'
import { DeckList, type StudyRequest } from './DeckList'
import { allDeckNames, countsOf, deckTree, studyable } from './decks'
import { cardFromQuestion, passageLookup, questionsWithoutCards } from './fromMistakes'
import { dueQueue, startOfDay } from './schedule'
import { reviewsPerDay, streak, todaySummary, trueRetention } from './stats'
import { StudySession } from './StudySession'
import { AiCards } from './AiCards'
import { AnkiSync } from './AnkiSync'
import { PhotoCards } from './PhotoCards'
import { ApkgImport } from './ApkgImport'
import { HardCards } from './HardCards'
import { PsychSocTerms } from './PsychSocTerms'
import { cardPreview } from './cardMedia'

const ALL = '__all__'

/** Spaced-repetition flashcards: Anki-style decks, adding cards, Anki import/export and cards from missed questions. */
export function FlashcardsPage() {
  const [params] = useSearchParams()
  const topicParam = params.get('topic')
  const q = useRepoQuery('flashcards', async (r) => {
    const yearAgo = addDays(startOfDay(new Date()), -364).toISOString()
    const [cards, reviews, decks, topics, answered] = await Promise.all([r.listFlashcards(), r.listFlashcardReviews(yearAgo), r.listFlashcardDecks(), r.listTopics(), r.listAnsweredPracticeQuestions().catch(() => [])])
    const missed = reviewItems(answered).filter((i) => matchesFilter(i, 'missed')).map((i) => i.latest)
    return { cards, reviews, decks, topics, missed, passages: passageLookup(answered) }
  })
  const [studying, setStudying] = useState<StudyRequest | null>(null)
  const [addons, setAddon] = useAddons()
  const daily = useDailyFacts()
  const [playing, setPlaying] = useState(false)
  const importRef = useRef<HTMLDivElement>(null)

  if (q.loading && !q.data) return <Spinner label="Loading your flashcards" />
  if (q.error && !q.data) return <><PageHeader title="Flashcards" /><Alert tone="error">{q.error.message}</Alert></>
  const { cards, reviews, decks, topics, missed, passages } = q.data!
  const topic = topicParam ? topics.find((t) => t.id === topicParam) ?? null : null
  const contextOf = (c: Flashcard) => (c.source_ref ? (passages.get(c.source_ref) ?? null) : null)

  if (studying) return <StudySession cards={studying.cards} title={studying.title} contextOf={contextOf} addons={addons} onExit={() => setStudying(null)} />

  if (playing) return <DailyFactsSession daily={daily} onExit={() => setPlaying(false)} />

  const studyCards = studyable(cards, decks, reviews)
  const tree = deckTree(cards, studyCards, decks)
  const all = countsOf(studyCards)
  const dueFacts = daily.mix.due.length
  const perDay = reviewsPerDay(reviews)
  const month = trueRetention(reviews)[3].total
  const topicCards = topic ? studyCards.filter((c) => c.topic_id === topic.id) : []

  return (
    <>
      <PageHeader title="Flashcards" description={<>Spaced repetition with FSRS, the scheduler Anki uses. Rate each card and it comes back right before you'd forget it. · <Link to="/training/reverse" className="text-primary hover:underline">🔁 Play your cards in reverse</Link></>} />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="To study today" value={cards.length || dueFacts ? all.fresh + all.learn + all.due + dueFacts : null} sub={`${all.fresh} new · ${all.learn} learning · ${all.due} due${dueFacts ? ` · ${dueFacts} facts` : ''}`} emptyHint="No cards yet" />
        <Stat label="Flashcard streak" value={reviews.length ? `${streak(perDay).days} day${streak(perDay).days === 1 ? '' : 's'}` : null} sub="Days in a row with reviews" emptyHint="No reviews yet" />
        <Stat label="Reviewed today" value={todaySummary(reviews).cards || null} emptyHint="None yet today" />
        <Stat label="True retention" value={month.total ? `${Math.round((month.passed / month.total) * 100)}%` : null} sub={month.total ? `${month.total} reviews, last 30 days` : undefined} emptyHint="No reviews yet" />
      </div>
      {q.error && <Alert tone="error" className="mb-4">{q.error.message}</Alert>}

      <div className="grid gap-4 lg:grid-cols-5 [&>*]:min-w-0">
        <div className="space-y-4 lg:col-span-3">
          {topic && (
            <div className="flex items-center gap-3 rounded-xl border border-line p-3">
              <p className="min-w-0 flex-1 text-sm text-ink">Topic: <span className="font-semibold">{topic.name}</span> <span className="text-xs text-muted">· {cards.filter((c) => c.topic_id === topic.id).length} cards</span></p>
              <Button size="sm" variant="secondary" onClick={() => setStudying({ title: topic.name, cards: topicCards })} disabled={!dueQueue(topicCards, undefined, Number.MAX_SAFE_INTEGER).queue.length}>Study topic</Button>
            </div>
          )}
          <DailyFactsCard daily={daily} onStart={() => setPlaying(true)} />
          <DeckList tree={tree} studyCards={studyCards} reviews={reviews} onStudy={setStudying} onImport={() => importRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
          <TodayAndHeatmap reviews={reviews} addons={addons} />
          <HardCards cards={cards} reviews={reviews} />
          {addons.retention && <RetentionTable reviews={reviews} />}
          <Browse cards={cards} decks={decks} topics={topics} />
        </div>
        <div className="space-y-4 lg:col-span-2">
          <AiCards cards={cards} topic={topic} />
          <PhotoCards />
          <AddCard cards={cards} decks={decks} topics={topics} topic={topic} />
          <PsychSocTerms cards={cards} />
          <FromMistakes cards={cards} missed={missed} />
          <div ref={importRef} className="scroll-mt-4"><AnkiCard cards={cards} /></div>
          <AnkiSync cards={cards} />
          <AddonsCard addons={addons} onChange={setAddon} />
        </div>
      </div>
    </>
  )
}

function AddCard({ cards, decks, topics, topic }: { cards: Flashcard[]; decks: FlashcardDeck[]; topics: Topic[]; topic: Topic | null }) {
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
                  <Input id={id} list="flashcard-decks" value={deck} maxLength={300} onChange={(e) => setDeck(e.target.value)} />
                  <datalist id="flashcard-decks">{allDeckNames(cards, decks).map((d) => <option key={d} value={d} />)}</datalist>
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
  const [pkg, setPkg] = useState<File | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function pick(file: File | undefined) {
    setError(null)
    setDone(null)
    setPreview(null)
    setPkg(null)
    if (!file) return
    if (/\.(apkg|colpkg)$/i.test(file.name)) {
      setPkg(file)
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
          Import an Anki package (<span className="font-medium text-ink">.apkg</span>, from Anki's File → Export, or a shared deck) with its pictures, sounds, scheduling and review history. Plain text (.txt) and CSV files with the front and back in the first two columns work too, but start as new cards.
        </p>
        <input ref={fileRef} type="file" accept=".apkg,.colpkg,.txt,.tsv,.csv" aria-label="Anki file" onChange={(e) => void pick(e.target.files?.[0])} className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border file:border-line file:bg-surface file:px-3 file:py-1.5 file:text-sm file:text-ink" />
        {pkg && <ApkgImport key={`${pkg.name}:${pkg.size}:${pkg.lastModified}`} file={pkg} cards={cards} onClose={() => { setPkg(null); if (fileRef.current) fileRef.current.value = '' }} />}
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

function Browse({ cards, decks, topics }: { cards: Flashcard[]; decks: FlashcardDeck[]; topics: Topic[] }) {
  const [deck, setDeck] = useState(ALL)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [limit, setLimit] = useState(50)
  const shown = useMemo(() => {
    const s = search.trim().toLowerCase()
    return cards.filter((c) => (deck === ALL || inDeck(c.deck, deck)) && (!s || c.front.toLowerCase().includes(s) || c.back.toLowerCase().includes(s))).reverse()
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
            {allDeckNames(cards, decks).map((d) => <option key={d} value={d}>{d.split('::').join(' › ')}</option>)}
          </Select>
        </div>
        {shown.length === 0 ? (
          <p className="py-3 text-sm text-muted">No cards match.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {shown.slice(0, limit).map((c) => (
              <CardRow key={c.id} card={c} topics={topics} decks={allDeckNames(cards, decks)} open={open === c.id} onToggle={() => setOpen(open === c.id ? null : c.id)} />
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
  const [extra, setExtra] = useState(card.extra ?? '')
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

  const changed = front !== card.front || back !== card.back || deck !== card.deck || topicId !== (card.topic_id ?? '') || extra !== (card.extra ?? '')
  return (
    <li>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-surface-2">
        {open ? <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted" /> : <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted" />}
        <span className="min-w-0 flex-1">
          <span className={cn('line-clamp-1 text-sm text-ink', card.suspended && 'opacity-60')}>{cardPreview(card.front)}</span>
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
            <Field label="Deck">{(id) => <Input id={id} list="flashcard-decks-edit" value={deck} maxLength={300} onChange={(e) => setDeck(e.target.value)} />}</Field>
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
          <Field label="Extra (optional)" hint="Shown at the bottom of the back, e.g. a mnemonic.">{(id) => <Textarea id={id} value={extra} maxLength={10000} onChange={(e) => setExtra(e.target.value)} />}</Field>
          {card.category_code && <p className="text-xs text-muted">AAMC {card.category_code} · {categoryTitle(card.category_code)}</p>}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={!changed || busy} loading={busy} onClick={() => void run(() => repo.updateFlashcard(card.id, { front, back, deck, topic_id: topicId || null, extra: extra.trim() || null }))}>Save</Button>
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
