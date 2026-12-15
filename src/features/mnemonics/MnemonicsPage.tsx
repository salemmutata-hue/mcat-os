import { FileUp, BookmarkPlus, Check, ChevronDown, Eye, EyeOff, Layers, Lightbulb, Pencil, Plus, Search, Shuffle, Trash2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, EmptyState, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { CARS_SKILLS, CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { Mnemonic, Topic } from '@/data/types'
import { confetti } from '@/features/fun/confetti'
import { cn } from '@/lib/cn'
import { LIBRARY, libraryByKey, SECTION_INFO, type MnemonicSection } from './library'
import { MnemonicEditor, type EditorStart } from './MnemonicEditor'
import { MnemonicImport } from './MnemonicImport'
import { MnemonicTiles } from './MnemonicTiles'
import { filterViews, flashcardFor, libraryCopy, libraryViews, myViews, NO_FILTER, recallRound, type MnemonicFilter, type MnemonicView } from './mnemonics'

const ROUND = 8
const SECTIONS = Object.keys(SECTION_INFO) as MnemonicSection[]

/** /mnemonics — common MCAT mnemonics plus your own, linked to AAMC areas, topics and flashcards. */
export function MnemonicsPage() {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('mnemonics', async (r) => {
    const [mine, topics] = await Promise.all([r.listMnemonics(), r.listTopics()])
    return { mine, topics }
  })
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<'library' | 'mine'>(params.get('tab') === 'mine' ? 'mine' : 'library')
  const [filter, setFilter] = useState<MnemonicFilter>({
    ...NO_FILTER,
    code: params.get('code') ?? '',
    section: SECTIONS.includes(params.get('section') as MnemonicSection) ? (params.get('section') as MnemonicSection) : 'all',
  })
  const [editing, setEditing] = useState<{ existing: Mnemonic | null; start?: EditorStart } | null>(
    params.get('new') ? { existing: null, start: { topicId: params.get('topic'), codes: params.get('code') ? [params.get('code') as string] : [] } } : null,
  )
  const [round, setRound] = useState<MnemonicView[] | null>(null)
  const [importing, setImporting] = useState(params.get('upload') === '1')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const mine = useMemo(() => q.data?.mine ?? [], [q.data])
  const topics = useMemo(() => q.data?.topics ?? [], [q.data])
  const library = useMemo(() => libraryViews(mine), [mine])
  const own = useMemo(() => myViews(mine), [mine])
  const shown = filterViews(tab === 'library' ? library : own, filter)

  if (q.loading && !q.data) return <Spinner label="Loading mnemonics" />

  async function run<T>(id: string, fn: () => Promise<T>, done?: string) {
    setBusy(id)
    setError(null)
    setNotice(null)
    try {
      const out = await fn()
      if (done) setNotice(done)
      invalidate()
      return out
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return undefined
    } finally {
      setBusy(null)
    }
  }

  /** Your saved row for a view, saving the built-in one first if needed. */
  async function ensureSaved(v: MnemonicView): Promise<Mnemonic> {
    if (v.saved) return v.saved
    const lib = libraryByKey(v.libraryKey)
    if (!lib) throw new Error('That mnemonic is no longer in the library.')
    return repo.createMnemonic(libraryCopy(lib))
  }

  const save = (v: MnemonicView) => run(v.id, () => ensureSaved(v), `Saved “${v.phrase}” to My mnemonics.`)

  const makeCard = (v: MnemonicView) =>
    run(
      v.id,
      async () => {
        const saved = await ensureSaved(v)
        const [card] = await repo.createFlashcards([flashcardFor({ ...v, saved })])
        await repo.updateMnemonic(saved.id, { flashcard_id: card.id })
      },
      'Flashcard added to your “Mnemonics” deck.',
    )

  const setStatus = (v: MnemonicView, status: 'learning' | 'known') =>
    run(v.id, async () => {
      const saved = await ensureSaved(v)
      await repo.updateMnemonic(saved.id, { status })
    })

  const remove = (v: MnemonicView) => {
    if (!v.saved) return
    void run(v.id, () => repo.deleteMnemonic(v.saved!.id), v.libraryKey ? 'Removed your copy. The built-in one stays in the library.' : 'Mnemonic deleted.')
  }

  function edit(v: MnemonicView) {
    if (v.saved) setEditing({ existing: v.saved })
    else setEditing({ existing: null, start: { title: v.title, phrase: v.phrase, parts: v.parts, notes: v.notes, codes: v.codes } })
    window.scrollTo?.({ top: 0, behavior: 'smooth' })
  }

  function closeEditor() {
    setEditing(null)
    if (params.get('new')) {
      params.delete('new')
      params.delete('topic')
      setParams(params, { replace: true })
    }
  }

  const known = mine.filter((m) => m.status === 'known').length

  return (
    <div className="space-y-5">
      <PageHeader
        title="Mnemonics"
        description="Common MCAT memory aids and your own. Tap a piece to reveal it, quiz yourself, and link each one to AAMC areas, topics and flashcards."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setRound(recallRound(shown.length ? shown : tab === 'library' ? library : own, ROUND))} disabled={!(shown.length || (tab === 'library' ? library : own).length)}>
              <Shuffle className="size-4" /> Recall game
            </Button>
            <Button variant="secondary" onClick={() => setImporting(true)}><FileUp className="size-4" /> Upload</Button>
            <Button onClick={() => setEditing({ existing: null })}><Plus className="size-4" /> New mnemonic</Button>
          </div>
        }
      />

      {q.error && <Alert tone="error">{q.error.message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      {editing && (
        <Card>
          <CardBody className="space-y-3 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-ink">{editing.existing ? 'Edit mnemonic' : editing.start?.phrase ? 'Make your own version' : 'New mnemonic'}</h2>
              <Button size="sm" variant="ghost" onClick={closeEditor} aria-label="Close"><X className="size-4" /></Button>
            </div>
            <MnemonicEditor
              key={editing.existing?.id ?? 'new'}
              existing={editing.existing}
              start={editing.start}
              topics={topics}
              onCancel={closeEditor}
              onSaved={(m) => {
                closeEditor()
                setTab('mine')
                setNotice(`Saved “${m.phrase}”.`)
                invalidate()
              }}
            />
          </CardBody>
        </Card>
      )}

      {importing && (
        <MnemonicImport
          topics={topics}
          existing={mine}
          onClose={() => setImporting(false)}
          onSaved={(n) => {
            setImporting(false)
            setTab('mine')
            setNotice(`Saved ${n} mnemonic${n === 1 ? '' : 's'} from your file.`)
            invalidate()
          }}
        />
      )}

      {round && <RecallGame round={round} onClose={() => setRound(null)} onRate={(v, ok) => setStatus(v, ok ? 'known' : 'learning')} />}

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-line bg-surface p-0.5" role="tablist">
          {(['library', 'mine'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn('rounded-md px-3 py-1.5 text-sm font-medium', tab === t ? 'bg-primary text-primary-ink' : 'text-muted hover:text-ink')}
            >
              {t === 'library' ? `Library (${LIBRARY.length})` : `My mnemonics (${mine.length})`}
            </button>
          ))}
        </div>
        {mine.length > 0 && <span className="text-xs text-muted">{known} of {mine.length} saved marked “I know it”</span>}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <Input value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} placeholder="Search mnemonics, e.g. pituitary, Krebs, Piaget" aria-label="Search mnemonics" className="pl-9" />
        </div>
        <Select value={filter.code} onChange={(e) => setFilter({ ...filter, code: e.target.value })} aria-label="AAMC area" className="sm:w-56">
          <option value="">All AAMC areas</option>
          {[...CONTENT_CATEGORIES.map((c) => c.code), ...CARS_SKILLS.map((s) => s.code)].map((c) => (
            <option key={c} value={c}>{c} · {categoryTitle(c)}</option>
          ))}
        </Select>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Section">
        <SectionChip active={filter.section === 'all'} onClick={() => setFilter({ ...filter, section: 'all' })}>✨ All</SectionChip>
        {SECTIONS.map((s) => (
          <SectionChip key={s} active={filter.section === s} tint={SECTION_INFO[s].tint} onClick={() => setFilter({ ...filter, section: s })}>
            {SECTION_INFO[s].emoji} {SECTION_INFO[s].label}
          </SectionChip>
        ))}
      </div>

      {shown.length === 0 ? (
        tab === 'mine' && mine.length === 0 ? (
          <EmptyState icon={<Lightbulb className="size-5" />} title="No mnemonics of your own yet" action={<Button onClick={() => setEditing({ existing: null })}><Plus className="size-4" /> Write one</Button>}>
            Save one from the library to personalise it, write your own, upload a PDF of ones you found, or let the AI suggest one from a list.
          </EmptyState>
        ) : (
          <EmptyState compact icon={<Search className="size-4" />} title="Nothing matches">
            Try another search or section.
          </EmptyState>
        )
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {shown.map((v) => (
            <li key={v.id}>
              <MnemonicCard
                view={v}
                topics={topics}
                busy={busy === v.id}
                onSave={() => void save(v)}
                onEdit={() => edit(v)}
                onCard={() => void makeCard(v)}
                onStatus={(s) => void setStatus(v, s)}
                onDelete={() => remove(v)}
                onCode={(c) => setFilter({ ...filter, code: c })}
              />
            </li>
          ))}
        </ul>
      )}

      <p className="text-xs text-muted">
        Built-in mnemonics are widely shared memory aids, written out with what each piece stands for; ones marked “MCAT OS” are simple cues made for this app. AAMC areas follow the official content outline.
      </p>
    </div>
  )
}

function SectionChip({ active, tint, onClick, children }: { active: boolean; tint?: string; onClick(): void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn('rounded-full border px-3 py-1 text-sm font-medium transition-colors', active ? cn('border-transparent', tint ?? 'bg-primary-soft text-primary', 'ring-2 ring-current/30') : 'border-line bg-surface text-muted hover:text-ink')}
    >
      {children}
    </button>
  )
}

const ORIGIN_LABEL: Record<MnemonicView['origin'], string> = { common: 'Widely used', 'mcat-os': 'MCAT OS', mine: 'Yours', ai: 'AI-suggested' }

export function MnemonicCard({
  view: v,
  topics,
  busy,
  onSave,
  onEdit,
  onCard,
  onStatus,
  onDelete,
  onCode,
  compact,
}: {
  view: MnemonicView
  topics: Topic[]
  busy?: boolean
  onSave?(): void
  onEdit?(): void
  onCard?(): void
  onStatus?(s: 'learning' | 'known'): void
  onDelete?(): void
  onCode?(code: string): void
  compact?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [all, setAll] = useState(false)
  const info = SECTION_INFO[v.section]
  const topic = v.saved?.topic_id ? topics.find((t) => t.id === v.saved?.topic_id) : undefined
  const known = v.saved?.status === 'known'

  return (
    <Card className={cn('h-full overflow-hidden', known && 'border-primary/40')}>
      <div className={cn('h-1.5', info.tile)} aria-hidden />
      <CardBody className="space-y-3 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className={cn('rounded-full px-2 py-0.5 font-semibold', info.tint)}>{info.emoji} {info.label}</span>
              <span className="text-muted">{ORIGIN_LABEL[v.origin]}</span>
              {v.saved && <Badge tone={known ? 'primary' : 'neutral'}>{known ? '✓ I know it' : 'Learning'}</Badge>}
            </p>
            <h3 className="mt-1.5 text-sm font-semibold text-ink">{v.title}</h3>
          </div>
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2.5 text-left">
          <span className="font-serif text-lg leading-snug font-semibold break-words text-ink">{v.phrase}</span>
          <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <div className="space-y-2">
            <MnemonicTiles key={String(all)} parts={v.parts} phrase={v.phrase} revealAll={all} />
            {v.parts.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => setAll((a) => !a)}>
                {all ? <><EyeOff className="size-4" /> Hide all</> : <><Eye className="size-4" /> Show all</>}
              </Button>
            )}
            {v.notes && <p className="rounded-lg border border-line bg-surface px-3 py-2 text-xs whitespace-pre-wrap text-muted">{v.notes}</p>}
          </div>
        )}

        {(v.codes.length > 0 || topic || v.saved?.flashcard_id) && (
          <div className="flex flex-wrap gap-1.5 text-xs">
            {v.codes.map((c) => (
              <button key={c} type="button" onClick={() => onCode?.(c)} title={categoryTitle(c)} className="rounded-full bg-primary-soft px-2 py-0.5 font-semibold text-primary">{c}</button>
            ))}
            {topic && <Link to={`/subjects/${topic.id}`} className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-accent">📌 {topic.name}</Link>}
            {v.saved?.flashcard_id && <Link to="/flashcards" className="rounded-full bg-tint-6-soft px-2 py-0.5 font-medium text-tint-6">🃏 On a flashcard</Link>}
          </div>
        )}

        {!compact && (
          <div className="flex flex-wrap gap-1.5">
            {!v.saved && onSave && <Button size="sm" variant="secondary" onClick={onSave} disabled={busy}><BookmarkPlus className="size-4" /> Save to mine</Button>}
            {onEdit && <Button size="sm" variant="secondary" onClick={onEdit} disabled={busy}><Pencil className="size-4" /> {v.saved ? 'Edit & link' : 'Make my version'}</Button>}
            {!v.saved?.flashcard_id && onCard && <Button size="sm" variant="secondary" onClick={onCard} disabled={busy || !v.parts.length}><Layers className="size-4" /> Flashcard</Button>}
            {onStatus && (known
              ? <Button size="sm" variant="ghost" onClick={() => onStatus('learning')} disabled={busy}>Still learning</Button>
              : <Button size="sm" variant="ghost" onClick={() => onStatus('known')} disabled={busy}><Check className="size-4" /> I know it</Button>)}
            {v.saved && onDelete && <Button size="sm" variant="ghost" onClick={onDelete} disabled={busy} aria-label={`Delete ${v.phrase}`}><Trash2 className="size-4" /></Button>}
          </div>
        )}
      </CardBody>
    </Card>
  )
}

/** Recall game: see the title and phrase, recall each piece, reveal, then say whether you knew it. */
function RecallGame({ round, onClose, onRate }: { round: MnemonicView[]; onClose(): void; onRate(v: MnemonicView, knew: boolean): Promise<unknown> }) {
  const [i, setI] = useState(0)
  const [revealed, setRevealed] = useState(0)
  const [all, setAll] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  if (!round.length) {
    return (
      <Card><CardBody className="pt-4"><EmptyState compact title="Nothing to quiz yet">Mnemonics need their pieces written out to be quizzed.</EmptyState><Button size="sm" variant="ghost" onClick={onClose}>Close</Button></CardBody></Card>
    )
  }

  const v = round[i]
  const info = SECTION_INFO[v.section]

  function answer(knew: boolean) {
    void onRate(v, knew)
    const nextScore = score + (knew ? 1 : 0)
    setScore(nextScore)
    if (i === round.length - 1) {
      setDone(true)
      if (nextScore === round.length) confetti()
    } else {
      setI(i + 1)
      setRevealed(0)
      setAll(false)
    }
  }

  return (
    <Card className="border-tint-2/40">
      <CardBody className="space-y-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink">🎯 Recall game {done ? '' : `· ${i + 1} of ${round.length}`}</p>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close the game"><X className="size-4" /></Button>
        </div>
        {done ? (
          <div className="space-y-2 text-center">
            <p className="text-3xl font-bold text-ink">{score} / {round.length}</p>
            <p className="text-sm text-muted">{score === round.length ? 'Every one recalled. 🎉' : 'The ones you missed stay on “Learning” and come first next round.'}</p>
            <Button size="sm" onClick={onClose}>Done</Button>
          </div>
        ) : (
          <>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
              <div className="h-full bg-tint-2 transition-all" style={{ width: `${(i / round.length) * 100}%` }} />
            </div>
            <p className="text-xs"><span className={cn('rounded-full px-2 py-0.5 font-semibold', info.tint)}>{info.emoji} {info.label}</span></p>
            <p className="text-sm font-medium text-muted">{v.title}</p>
            <p className="font-serif text-2xl font-semibold text-ink">{v.phrase}</p>
            <p className="text-xs text-muted">Say what each piece stands for, then tap to check.</p>
            <MnemonicTiles key={`${v.id}-${String(all)}`} parts={v.parts} phrase={v.phrase} revealAll={all} onReveal={setRevealed} />
            <div className="flex flex-wrap gap-2">
              {!all && <Button size="sm" variant="ghost" onClick={() => setAll(true)}><Eye className="size-4" /> Show all</Button>}
              {(all || revealed > 0) && (
                <>
                  <Button size="sm" onClick={() => answer(true)}><Check className="size-4" /> I knew it</Button>
                  <Button size="sm" variant="secondary" onClick={() => answer(false)}>Missed some</Button>
                </>
              )}
            </div>
            <p className="text-[11px] text-muted">Your answer saves the mnemonic to My mnemonics as “I know it” or “Learning”.</p>
          </>
        )}
      </CardBody>
    </Card>
  )
}
