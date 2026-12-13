import { ArrowLeftRight, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard } from '@/data/types'
import { AnkiConnect, ANKICONNECT_CODE, type AnkiNoteInfo } from '@/lib/ankiConnect'
import { cn } from '@/lib/cn'
import { linkedNoteId, LINK_TAG, loadBaseline, pairKey, planCounts, planSync, runSync, saveBaseline, type AnkiNoteInDeck, type Choice, type SyncPlan, type SyncResult } from './ankiSync'

const PICKS_KEY = 'mcat-os:anki-sync-decks'
type Picks = { push: string[]; pull: string[] }

function loadPicks(): Picks {
  try {
    const p = JSON.parse(localStorage.getItem(PICKS_KEY) ?? '{}') as Partial<Picks>
    return { push: Array.isArray(p.push) ? p.push : [], pull: Array.isArray(p.pull) ? p.pull : [] }
  } catch {
    return { push: [], pull: [] }
  }
}

const deckQuery = (name: string) => `"deck:${name.replace(/["\\*_]/g, (c) => `\\${c}`)}" -"deck:${name.replace(/["\\*_]/g, (c) => `\\${c}`)}::*"`

/** Two-way sync of card text with Anki on this computer, through the AnkiConnect add-on. */
export function AnkiSync({ cards, client }: { cards: Flashcard[]; client?: AnkiConnect }) {
  const { repo, invalidate } = useData()
  const [anki] = useState(() => client ?? new AnkiConnect())
  const [conn, setConn] = useState<{ decks: string[]; model: { name: string; front: string; back: string } } | null>(null)
  const [picks, setPicksState] = useState<Picks>(loadPicks)
  const [plan, setPlan] = useState<SyncPlan | null>(null)
  const [choices, setChoices] = useState<Record<string, Choice>>({})
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SyncResult | null>(null)

  const appDecks = [...new Set(cards.map((c) => c.deck.split('::')[0]))].sort()
  const setPicks = (p: Picks) => {
    setPicksState(p)
    localStorage.setItem(PICKS_KEY, JSON.stringify(p))
    setPlan(null)
  }
  const toggle = (list: string[], d: string) => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d])

  async function busy<T>(label: string, fn: () => Promise<T>): Promise<T | undefined> {
    setError(null)
    setStep(label)
    try {
      return await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return undefined
    } finally {
      setStep(null)
    }
  }

  async function connect() {
    await busy('Connecting to Anki (choose “Yes” if Anki asks)…', async () => {
      await anki.connect()
      const [decks, models] = await Promise.all([anki.deckNames(), anki.modelNames()])
      const name = models.find((m) => m === 'Basic') ?? models.find((m) => /basic/i.test(m) && !/reverse|type/i.test(m)) ?? models.find((m) => /basic/i.test(m))
      if (!name) throw new Error('No "Basic" note type in your Anki. Add one (Tools → Manage Note Types → Add → Basic), then connect again.')
      const fields = await anki.modelFieldNames(name)
      if (fields.length < 2) throw new Error(`The "${name}" note type needs a front and a back field.`)
      setConn({ decks: decks.sort(), model: { name, front: fields[0], back: fields[1] } })
      setResult(null)
    })
  }

  async function check() {
    if (!conn) return
    const r = await busy('Reading your Anki decks…', async () => {
      const pullAll = conn.decks.filter((d) => picks.pull.some((p) => d === p || d.startsWith(p + '::')))
      const notes = new Map<number, AnkiNoteInDeck>()
      for (const d of pullAll) {
        const ids = await anki.findNotes(deckQuery(d))
        for (const n of await anki.notesInfo(ids)) if (n?.noteId) notes.set(n.noteId, { ...n, deck: d })
      }
      // Linked notes outside the picked decks still need checking for edits.
      const linkedIds = new Set<number>(await anki.findNotes(`tag:${LINK_TAG}*`))
      for (const c of cards) {
        const id = linkedNoteId(c)
        if (id != null) linkedIds.add(id)
      }
      const missing = [...linkedIds].filter((id) => !notes.has(id))
      for (const n of (await anki.notesInfo(missing)) as (AnkiNoteInfo | Record<string, never>)[]) if ('noteId' in n && n.noteId) notes.set(n.noteId, { ...(n as AnkiNoteInfo), deck: '' })
      return planSync({ cards, notes: [...notes.values()], pushDecks: picks.push, pullDecks: picks.pull, model: conn.model, baseline: loadBaseline() })
    })
    if (r) {
      setPlan(r)
      setChoices({})
      setResult(null)
    }
  }

  async function sync() {
    if (!plan) return
    const baseline = loadBaseline()
    const r = await busy('Syncing…', () => runSync(plan, choices, anki, repo, baseline, setStep))
    saveBaseline(baseline)
    invalidate()
    if (r) {
      setResult(r)
      setPlan(null)
    }
  }

  const n = plan ? planCounts(plan) : null
  const nothing = n && !n.toAnki && !n.toApp && !n.updateApp && !n.updateAnki && !n.conflicts

  return (
    <Card>
      <CardHeader title="Sync with Anki" icon={<ArrowLeftRight className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">Keeps card text the same in MCAT OS and Anki on this computer, both ways. Nothing is deleted on either side, and review history stays in each app.</p>
        <details className="rounded-lg border border-line p-2 text-sm text-muted">
          <summary className="cursor-pointer text-ink">One-time setup on your computer</summary>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>In Anki: Tools → Add-ons → Get Add-ons, paste code <strong className="text-ink">{ANKICONNECT_CODE}</strong> (AnkiConnect), then restart Anki.</li>
            <li>Keep Anki open, and open MCAT OS in Chrome, Edge or Firefox on the same computer (phones and iPads can't reach Anki this way; sync on the computer, then Anki syncs to your phone through AnkiWeb).</li>
            <li>Press Connect to Anki and choose “Yes” when Anki asks to allow this site.</li>
          </ol>
        </details>
        {!conn ? (
          <Button variant="secondary" onClick={() => void connect()} loading={Boolean(step)} disabled={Boolean(step)}><ArrowLeftRight className="size-4" /> Connect to Anki</Button>
        ) : (
          <>
            <p className="text-xs text-muted">Connected. New cards go to Anki as “{conn.model.name}” notes.</p>
            <DeckPicks label="Send new cards from these MCAT OS decks to Anki" decks={appDecks} picked={picks.push} onToggle={(d) => setPicks({ ...picks, push: toggle(picks.push, d) })} />
            <DeckPicks label="Bring new notes from these Anki decks here" decks={conn.decks.filter((d) => !d.includes('::'))} picked={picks.pull} onToggle={(d) => setPicks({ ...picks, pull: toggle(picks.pull, d) })} />
            <Button variant="secondary" onClick={() => void check()} disabled={Boolean(step)}><RefreshCw className="size-4" /> Check what changed</Button>
          </>
        )}
        {step && <p role="status" className="text-sm text-muted">{step}</p>}
        {error && <Alert tone="error">{error}</Alert>}
        {plan && n && (
          <div className="space-y-3 rounded-xl border border-line p-3 text-sm">
            {nothing ? (
              <p className="text-ink">Everything is in sync ({n.same} linked card{n.same === 1 ? '' : 's'}).</p>
            ) : (
              <ul className="space-y-1 text-ink">
                {n.toAnki > 0 && <li>➡️ {n.toAnki} new card{n.toAnki === 1 ? '' : 's'} to add to Anki</li>}
                {n.toApp > 0 && <li>⬅️ {n.toApp} new Anki note{n.toApp === 1 ? '' : 's'} to add here</li>}
                {n.updateAnki > 0 && <li>✏️ {n.updateAnki} card{n.updateAnki === 1 ? '' : 's'} you edited here to update in Anki</li>}
                {n.updateApp > 0 && <li>✏️ {n.updateApp} note{n.updateApp === 1 ? '' : 's'} edited in Anki to update here</li>}
                {n.same > 0 && <li className="text-muted">{n.same} already the same</li>}
              </ul>
            )}
            {plan.conflicts.length > 0 && (
              <div className="space-y-2">
                <p className="font-medium text-ink">Different in both places: which one is right?</p>
                {plan.conflicts.slice(0, 50).map((p) => {
                  const k = pairKey(p.card.id, p.note.noteId)
                  return (
                    <div key={k} className="space-y-1 rounded-lg border border-line p-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Side title="MCAT OS" front={p.card.front} back={p.card.back} on={choices[k] === 'app'} onClick={() => setChoices({ ...choices, [k]: 'app' })} />
                        <Side title="Anki" front={p.anki.front} back={p.anki.back} on={choices[k] === 'anki'} onClick={() => setChoices({ ...choices, [k]: 'anki' })} />
                      </div>
                      <button className={cn('text-xs', choices[k] === 'skip' || !choices[k] ? 'text-ink' : 'text-muted')} onClick={() => setChoices({ ...choices, [k]: 'skip' })}>{!choices[k] || choices[k] === 'skip' ? '● ' : ''}Leave both as they are</button>
                    </div>
                  )
                })}
                {plan.conflicts.length > 50 && <p className="text-xs text-muted">{plan.conflicts.length - 50} more are left as they are this time.</p>}
              </div>
            )}
            {plan.skipped.length > 0 && (
              <details className="text-xs text-muted">
                <summary className="cursor-pointer">{plan.skipped.length} skipped</summary>
                <ul className="mt-1 space-y-0.5">{plan.skipped.slice(0, 100).map((s, i) => <li key={i}>{s.what || '(empty)'}: {s.why}</li>)}</ul>
              </details>
            )}
            {!nothing && <Button onClick={() => void sync()} disabled={Boolean(step)}><ArrowLeftRight className="size-4" /> Sync now</Button>}
          </div>
        )}
        {result && (
          <Alert tone="success">
            Synced: {result.addedToAnki} added to Anki, {result.addedHere} added here, {result.updatedInAnki} updated in Anki, {result.updatedHere} updated here.
            {result.refused > 0 && ` Anki refused ${result.refused} (usually a card with the same front already in that deck).`} Sync Anki to AnkiWeb to see it on your phone.
          </Alert>
        )}
      </CardBody>
    </Card>
  )
}

function DeckPicks({ label, decks, picked, onToggle }: { label: string; decks: string[]; picked: string[]; onToggle: (d: string) => void }) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-xs font-medium text-ink">{label}</legend>
      {decks.length === 0 ? (
        <p className="text-xs text-muted">No decks yet.</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {decks.map((d) => (
            <button key={d} aria-pressed={picked.includes(d)} onClick={() => onToggle(d)} className={cn('rounded-full border px-2.5 py-0.5 text-xs', picked.includes(d) ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}>{d}</button>
          ))}
        </div>
      )}
    </fieldset>
  )
}

function Side({ title, front, back, on, onClick }: { title: string; front: string; back: string; on: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-pressed={on} aria-label={`Keep the ${title} version`} className={cn('rounded-md border p-2 text-left text-xs', on ? 'border-primary bg-primary-soft' : 'border-line')}>
      <span className="block font-semibold text-ink">{on ? '● ' : ''}Keep {title}</span>
      <span className="block whitespace-pre-wrap text-ink">{front}</span>
      <span className="block whitespace-pre-wrap text-muted">{back}</span>
    </button>
  )
}
