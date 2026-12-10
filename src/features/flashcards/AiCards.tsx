import { Check, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Flashcard, GeneratedCard, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { CARD_COUNTS, chapterParts, codesWithChapters, defaultDeck, toNewCards, usedParts, type ChapterPart } from './aiCards'
import { MathText } from '@/features/notebooks/MathText'

interface Draft {
  part: ChapterPart
  code: string
  model: string
  cards: GeneratedCard[]
  keep: boolean[]
  deck: string
}

/**
 * Writes flashcards from a part of a chapter you've read: the AI sees only
 * those pages and cites the page each answer comes from. You review the cards
 * and keep the ones you want.
 */
export function AiCards({ cards, topic }: { cards: Flashcard[]; topic: Topic | null }) {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('flashcards:chapters', async (r) => {
    const [sections, resources] = await Promise.all([r.listSections(), r.listResources()])
    return { sections, resources }
  })
  const codes = q.data ? codesWithChapters(q.data.sections, q.data.resources) : []
  const [pickedCode, setCode] = useState<string | null>(null)
  const code = pickedCode ?? (topic?.category_codes.find((c) => codes.some((x) => x.code === c)) || codes[0]?.code || '')
  const parts = q.data && code ? chapterParts(q.data.sections, q.data.resources, code) : []
  const used = usedParts(cards)
  const [pickedPart, setPart] = useState<string | null>(null)
  const part = parts.find((p) => p.ref === pickedPart) ?? parts.find((p) => !used.has(p.ref)) ?? parts[0] ?? null
  const [count, setCount] = useState<number>(15)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  async function write() {
    if (!part) return
    setError(null)
    setSaved(null)
    setDraft(null)
    setStep('Reading the pages…')
    try {
      const pages = await repo.getPageRange(part.resource.id, part.start, part.end)
      if (!pages.length) throw new Error('No saved text for these pages. Run Read & tag on this book in the Library first.')
      setStep(`Writing up to ${count} cards…`)
      const result = await withAiRetry(() => repo.generateCards({ codes: [code], count, source: { title: part.resource.title, pages } }), { onStep: setStep })
      setDraft({ part, code, model: result.model, cards: result.cards, keep: result.cards.map(() => true), deck: defaultDeck(part, code) })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not write the cards.')
    } finally {
      setStep(null)
    }
  }

  async function save() {
    if (!draft) return
    setError(null)
    setStep('Saving…')
    try {
      const chosen = draft.cards.filter((_, i) => draft.keep[i])
      const rows = await repo.createFlashcards(toNewCards(chosen, draft.part, draft.deck, topic && topic.category_codes.includes(draft.code) ? topic.id : null))
      setSaved(`Saved ${rows.length} card${rows.length === 1 ? '' : 's'} to "${draft.deck}".`)
      setDraft(null)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the cards.')
    } finally {
      setStep(null)
    }
  }

  const kept = draft ? draft.keep.filter(Boolean).length : 0
  return (
    <Card>
      <CardHeader title="Write cards with AI" icon={<Sparkles className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">Pick part of a chapter you've read. The AI writes cards from those pages only and notes the page on each answer. You choose which to keep.</p>
        {q.error && !q.data ? (
          <Alert tone="error">{q.error.message}</Alert>
        ) : !q.data ? (
          <p className="text-sm text-muted">Loading your chapters…</p>
        ) : codes.length === 0 ? (
          <p className="text-sm text-muted">
            No read chapters yet. Run Read & tag on a textbook in the <Link to="/library" className="text-primary hover:underline">Library</Link> first.
          </p>
        ) : (
          <>
            <Field label="AAMC area">
              {(id) => (
                <Select id={id} value={code} onChange={(e) => { setCode(e.target.value); setPart(null) }}>
                  {codes.map((c) => <option key={c.code} value={c.code}>{c.code} · {categoryTitle(c.code)} ({c.count} chapter{c.count === 1 ? '' : 's'})</option>)}
                </Select>
              )}
            </Field>
            <Field label="Pages" hint={part && used.has(part.ref) ? 'You already made cards from these pages.' : undefined}>
              {(id) => (
                <Select id={id} value={part?.ref ?? ''} onChange={(e) => setPart(e.target.value)}>
                  {parts.map((p) => <option key={p.ref} value={p.ref}>{used.has(p.ref) ? '✓ ' : ''}{p.label}</option>)}
                </Select>
              )}
            </Field>
            <div className="flex flex-wrap items-end gap-2">
              <Field label="How many" className="w-28">
                {(id) => (
                  <Select id={id} value={count} onChange={(e) => setCount(Number(e.target.value))}>
                    {CARD_COUNTS.map((n) => <option key={n} value={n}>Up to {n}</option>)}
                  </Select>
                )}
              </Field>
              <Button onClick={() => void write()} loading={Boolean(step) && !draft} disabled={Boolean(step) || !part}>
                <Sparkles className="size-4" /> Write cards
              </Button>
            </div>
          </>
        )}
        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {error && <Alert tone="error">{error}</Alert>}
        {saved && <Alert tone="success">{saved}</Alert>}
        {draft && (
          <div className="space-y-3 rounded-xl border border-line p-3">
            <p className="text-sm text-ink">
              {draft.cards.length} card{draft.cards.length === 1 ? '' : 's'} from {draft.part.label}. Tap a card to leave it out.
            </p>
            <ul className="space-y-2">
              {draft.cards.map((c, i) => (
                <li key={i}>
                  <button
                    type="button"
                    aria-pressed={draft.keep[i]}
                    onClick={() => setDraft({ ...draft, keep: draft.keep.map((k, j) => (j === i ? !k : k)) })}
                    className={cn('flex w-full gap-2 rounded-lg border p-2.5 text-left text-sm transition', draft.keep[i] ? 'border-primary/40 bg-primary-soft' : 'border-line opacity-60')}
                  >
                    <span className={cn('mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border', draft.keep[i] ? 'border-primary bg-primary text-primary-ink' : 'border-line')}>
                      {draft.keep[i] && <Check className="size-3" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-medium text-ink"><MathText text={c.front} /></span>
                      <span className="mt-0.5 block whitespace-pre-wrap text-muted"><MathText text={c.back} /></span>
                      <span className="mt-0.5 block text-xs text-muted">{c.code} · p. {c.pages.join(', ')}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Field label="Deck">{(id) => <Input id={id} value={draft.deck} maxLength={120} onChange={(e) => setDraft({ ...draft, deck: e.target.value })} />}</Field>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void save()} disabled={!kept || !draft.deck.trim() || Boolean(step)}>
                Save {kept} card{kept === 1 ? '' : 's'}
              </Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>Discard</Button>
            </div>
            <p className="text-xs text-muted">Written by {draft.model}. Check each card against the page before you rely on it.</p>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
