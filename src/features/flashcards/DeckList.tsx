import { CalendarClock, ChevronDown, ChevronRight, FolderPlus, Layers, Pause, Play, Settings2, Trash2 } from 'lucide-react'
import { LookPicker } from '@/components/personal/LookPicker'
import { COLOR_CLASS, useLook } from '@/lib/personalize'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import { DECK_SEPARATOR } from '@/data/repository'
import type { Flashcard, FlashcardReview } from '@/data/types'
import { cn } from '@/lib/cn'
import { toDateKey } from '@/lib/dates'
import { dueReviews, targetSummary, type DeckNode } from './decks'

export interface StudyRequest {
  title: string
  cards: Flashcard[]
}

/** Anki-style deck list: New, Learn and Due per deck, nested decks, and each deck's options. */
export function DeckList({ tree, studyCards, reviews, onStudy, onImport }: { tree: DeckNode[]; studyCards: Flashcard[]; reviews: FlashcardReview[]; onStudy(r: StudyRequest): void; onImport(): void }) {
  const [creating, setCreating] = useState(false)
  const total = tree.reduce((s, n) => ({ fresh: s.fresh + n.counts.fresh, learn: s.learn + n.counts.learn, due: s.due + n.counts.due }), { fresh: 0, learn: 0, due: 0 })
  const toStudy = total.fresh + total.learn + total.due

  return (
    <Card>
      <CardHeader title="Decks" icon={<Layers className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        {tree.length === 0 ? (
          <EmptyState icon={<Layers className="size-6" />} title="No decks yet">
            Create a deck, import from Anki, have AI write cards from a chapter you've read, or turn missed questions into cards.
          </EmptyState>
        ) : (
          <>
            <div className="flex flex-col gap-3 rounded-xl bg-primary-soft p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-serif text-xl font-semibold text-ink">{toStudy ? `${toStudy} card${toStudy === 1 ? '' : 's'} to study today` : 'All caught up'}</p>
                <p className="text-xs text-muted">{total.fresh} new · {total.learn} learning · {total.due} due, across every deck</p>
              </div>
              <Button onClick={() => onStudy({ title: 'All decks', cards: studyCards })} disabled={!toStudy}>
                <Play className="size-4" /> Study all
              </Button>
            </div>
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="grid grid-cols-[1fr_2.25rem_2.5rem_2.25rem_1.75rem] items-center gap-1 border-b border-line bg-surface-2 px-3 py-2 text-xs font-semibold text-muted sm:grid-cols-[1fr_4rem_4rem_4rem_2.5rem]">
                <span>Deck</span>
                <span className="text-right">New</span>
                <span className="text-right">Learn</span>
                <span className="text-right">Due</span>
                <span />
              </div>
              <ul>
                {tree.map((n) => <DeckRow key={n.name} node={n} studyCards={studyCards} reviews={reviews} onStudy={onStudy} />)}
              </ul>
            </div>
          </>
        )}
        {creating ? <CreateDeck onDone={() => setCreating(false)} /> : (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => setCreating(true)}><FolderPlus className="size-4" /> Create deck</Button>
            <Button variant="secondary" size="sm" onClick={onImport}>Import file</Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

const num = (n: number, tone: string) => <span className={cn('text-right tabular-nums', n ? tone : 'text-muted/50')}>{n}</span>

function DeckRow({ node, studyCards, reviews, onStudy }: { node: DeckNode; studyCards: Flashcard[]; reviews: FlashcardReview[]; onStudy(r: StudyRequest): void }) {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(false)
  const { fresh, learn, due } = node.counts
  const goal = targetSummary(node, reviews)
  const paused = node.cards.filter((c) => c.suspended).length
  const allPaused = node.cards.length > 0 && paused === node.cards.length
  const look = useLook('deck', node.name)
  const study = () => onStudy({ title: node.name.split(DECK_SEPARATOR).join(' › '), cards: studyCards.filter((c) => c.deck === node.name || c.deck.startsWith(node.name + DECK_SEPARATOR)) })
  return (
    <li className={cn('border-b border-line last:border-b-0', look.color && `border-l-4 ${COLOR_CLASS[look.color].border}`)}>
      <div className={cn('grid grid-cols-[1fr_2.25rem_2.5rem_2.25rem_1.75rem] items-center gap-1 px-2 py-2 text-sm hover:bg-surface-2 sm:px-3 sm:grid-cols-[1fr_4rem_4rem_4rem_2.5rem]', settings && 'bg-surface-2')}>
        <span className="flex min-w-0 items-center gap-1" style={{ paddingLeft: `${node.depth * 0.75}rem` }}>
          {node.children.length ? (
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} decks in ${node.label}`} className="shrink-0 rounded p-0.5 text-muted hover:text-ink">
              {open ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
          ) : <span className="w-5 shrink-0" />}
          <button type="button" onClick={study} disabled={!(fresh + learn + due)} className="line-clamp-2 min-w-0 break-words text-left font-medium text-ink enabled:hover:text-primary enabled:hover:underline disabled:cursor-default" title={`Study ${node.name}`}>
            <span className={cn(allPaused && 'opacity-60')}>{look.icon && <span className="mr-1" aria-hidden>{look.icon}</span>}{node.label}</span>
          </button>
          {allPaused ? (
            <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">Suspended</span>
          ) : paused > 0 ? (
            <span className="shrink-0 text-[11px] text-muted">{paused} suspended</span>
          ) : null}
          <LookPicker kind="deck" id={node.name} label={node.label} className="shrink-0" />
          {goal && <CalendarClock className="size-3.5 shrink-0 text-accent" aria-label={goal} />}
        </span>
        {num(fresh, 'text-tint-1 font-semibold')}
        {num(learn, 'text-danger font-semibold')}
        {num(due, 'text-primary font-semibold')}
        <button type="button" onClick={() => setSettings(!settings)} aria-expanded={settings} aria-label={`Options for ${node.label}`} className="ml-auto rounded-md p-1 text-muted hover:bg-surface hover:text-ink">
          <Settings2 className="size-4" />
        </button>
      </div>
      {goal && !settings && <p className="-mt-1 pb-2 text-xs text-accent" style={{ paddingLeft: `${node.depth + 2.25}rem` }}>{goal}</p>}
      {settings && <DeckOptions node={node} onClose={() => setSettings(false)} />}
      {open && node.children.length > 0 && (
        <ul className="border-t border-line">
          {node.children.map((c) => <DeckRow key={c.name} node={c} studyCards={studyCards} reviews={reviews} onStudy={onStudy} />)}
        </ul>
      )}
    </li>
  )
}

const POSTPONE_DAYS = [1, 2, 3, 7]

function DeckOptions({ node, onClose }: { node: DeckNode; onClose(): void }) {
  const { repo, invalidate } = useData()
  const [name, setName] = useState(node.name)
  const [target, setTarget] = useState(node.options?.target_date ?? '')
  const [perDay, setPerDay] = useState(node.options?.new_per_day?.toString() ?? '')
  const [days, setDays] = useState(1)
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const dueNow = dueReviews(node.cards)
  const paused = node.cards.filter((c) => c.suspended).length
  const active = node.cards.length - paused
  const nested = node.children.length ? ' (and its nested decks)' : ''
  const [today] = useState(() => toDateKey(new Date()))

  async function run(fn: () => Promise<string | null>) {
    setBusy(true)
    setError(null)
    setDone(null)
    try {
      setDone(await fn())
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4 border-t border-line bg-surface-2/60 px-4 py-4 text-sm">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <Field label="Deck name" hint='Use "::" to nest, e.g. MCAT::Biochem.'>{(id) => <Input id={id} value={name} maxLength={300} onChange={(e) => setName(e.target.value)} />}</Field>
        <Button size="sm" variant="secondary" disabled={busy || !name.trim() || name.trim() === node.name} onClick={() => void run(async () => { const n = await repo.renameFlashcardDeck(node.name, name); return `Renamed. ${n} card${n === 1 ? '' : 's'} moved.` })}>Rename</Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="Finish new cards by" hint="New cards a day are spread to fit.">{(id) => <Input id={id} type="date" min={today} value={target} onChange={(e) => setTarget(e.target.value)} />}</Field>
        <Field label="New cards a day" hint="Without a date. Default 20.">{(id) => <Input id={id} type="number" min={0} max={9999} value={perDay} disabled={!!target} placeholder="20" onChange={(e) => setPerDay(e.target.value)} />}</Field>
        <Button
          size="sm"
          variant="secondary"
          disabled={busy}
          onClick={() => void run(async () => {
            await repo.saveFlashcardDeck(node.name, { target_date: target || null, new_per_day: perDay === '' ? null : Number(perDay) })
            return 'Saved.'
          })}
        >
          Save
        </Button>
      </div>
      {node.children.length > 0 && <p className="-mt-2 text-xs text-muted">The limit applies to cards directly in this deck; each nested deck has its own.</p>}

      <div className="flex flex-wrap items-end gap-2">
        <Field label={`Postpone ${dueNow.length} due review${dueNow.length === 1 ? '' : 's'}`}>
          {(id) => (
            <Select id={id} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              {POSTPONE_DAYS.map((d) => <option key={d} value={d}>by {d} day{d === 1 ? '' : 's'}</option>)}
            </Select>
          )}
        </Field>
        <Button size="sm" variant="secondary" disabled={busy || !dueNow.length} onClick={() => void run(async () => { const n = await repo.postponeFlashcards(dueNow.map((c) => c.id), days); return `Postponed ${n} review${n === 1 ? '' : 's'} by ${days} day${days === 1 ? '' : 's'}.` })}>
          <CalendarClock className="size-4" /> Postpone
        </Button>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted">
          Suspended cards are kept with their progress but never come up for study until you unsuspend them, like Anki.
          {' '}{paused} of {node.cards.length} card{node.cards.length === 1 ? '' : 's'} in this deck{nested} {paused === 1 ? 'is' : 'are'} suspended.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" disabled={busy || !active} onClick={() => void run(async () => { const n = await repo.setDeckSuspended(node.name, true); return `Suspended ${n} card${n === 1 ? '' : 's'}.` })}>
            <Pause className="size-4" /> Suspend deck
          </Button>
          <Button size="sm" variant="secondary" disabled={busy || !paused} onClick={() => void run(async () => { const n = await repo.setDeckSuspended(node.name, false); return `Unsuspended ${n} card${n === 1 ? '' : 's'}.` })}>
            <Play className="size-4" /> Unsuspend deck
          </Button>
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {done && <Alert tone="success">{done}</Alert>}

      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        {confirm ? (
          <>
            <Button size="sm" variant="danger" disabled={busy} onClick={() => void run(async () => { const n = await repo.deleteFlashcardDeck(node.name); onClose(); return `Deleted ${n} card${n === 1 ? '' : 's'}.` })}>
              Delete {node.cards.length} card{node.cards.length === 1 ? '' : 's'}{node.children.length ? ' and nested decks' : ''} for good
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Keep the deck</Button>
          </>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}><Trash2 className="size-4" /> Delete deck</Button>
        )}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}

function CreateDeck({ onDone }: { onDone(): void }) {
  const { repo, invalidate } = useData()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function create() {
    setBusy(true)
    setError(null)
    try {
      await repo.saveFlashcardDeck(name, {})
      invalidate()
      onDone()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not create the deck.')
      setBusy(false)
    }
  }
  return (
    <form className="space-y-2 rounded-xl border border-line p-3" onSubmit={(e) => { e.preventDefault(); void create() }}>
      <Field label="New deck name" hint='Use "::" to nest, e.g. MCAT::Biochem.'>{(id) => <Input id={id} autoFocus value={name} maxLength={300} onChange={(e) => setName(e.target.value)} />}</Field>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" loading={busy} disabled={busy || !name.trim()}>Create</Button>
        <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  )
}
