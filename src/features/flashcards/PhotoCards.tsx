import { Camera, Check, ImagePlus } from 'lucide-react'
import { useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { categoryTitle } from '@/data/curriculum'
import { useData } from '@/data/DataProvider'
import type { PhotoCardResult } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { shrinkImage, type PreparedImage } from '@/lib/image'
import { photoToNewCards } from './aiCards'

interface Draft extends PhotoCardResult {
  keep: boolean[]
  deck: string
  name: string
}

/**
 * Snap or pick a photo of notes, a textbook page, a slide or a whiteboard;
 * the AI writes cards from what it can read; you keep the ones you want.
 * The photo itself is not saved anywhere.
 */
export function PhotoCards({ prepare = shrinkImage }: { prepare?: (f: File) => Promise<PreparedImage> }) {
  const { repo, invalidate } = useData()
  const camera = useRef<HTMLInputElement>(null)
  const pick = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState<{ img: PreparedImage; name: string } | null>(null)
  const [note, setNote] = useState('')
  const [count, setCount] = useState(12)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  async function choose(file: File | undefined) {
    if (!file) return
    setError(null)
    setSaved(null)
    setDraft(null)
    try {
      setPhoto({ img: await prepare(file), name: file.name || 'photo' })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function write() {
    if (!photo) return
    setError(null)
    setStep('Reading your photo…')
    try {
      const r = await withAiRetry(() => repo.photoCards({ image: { mime: photo.img.mime, data: photo.img.data }, count, note: note.trim() || undefined }), { onStep: setStep })
      if (r.cards.length === 0) setError(`No cards: ${r.seen || 'the AI could not find readable study material in this photo.'} Try a sharper, closer photo.`)
      else setDraft({ ...r, keep: r.cards.map(() => true), deck: `Photos::${todayKey()}`, name: photo.name })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read the photo.')
    } finally {
      setStep(null)
    }
  }

  async function save() {
    if (!draft) return
    setStep('Saving…')
    setError(null)
    try {
      const rows = await repo.createFlashcards(photoToNewCards(draft))
      setSaved(`Saved ${rows.length} card${rows.length === 1 ? '' : 's'} to "${draft.deck.trim()}".`)
      setDraft(null)
      setPhoto(null)
      setNote('')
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
      <CardHeader title="Cards from a photo" icon={<Camera className="size-4" />} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">Snap your notes, a textbook page, a slide or a whiteboard. The AI writes cards only from what it can read; you choose which to keep. The photo isn't saved.</p>
        <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Take a photo" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = '' }} />
        <input ref={pick} type="file" accept="image/*" className="hidden" aria-label="Choose a picture" onChange={(e) => { void choose(e.target.files?.[0]); e.target.value = '' }} />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => camera.current?.click()} disabled={Boolean(step)}><Camera className="size-4" /> Take a photo</Button>
          <Button variant="ghost" onClick={() => pick.current?.click()} disabled={Boolean(step)}><ImagePlus className="size-4" /> Choose a picture</Button>
        </div>
        {photo && !draft && (
          <div className="space-y-3 rounded-xl border border-line p-3">
            <img src={photo.img.preview} alt="Your photo" className="max-h-64 w-full rounded-lg object-contain bg-surface-2" />
            <Field label="What is it? (optional)" hint="Helps with messy handwriting, e.g. “my notes on the Krebs cycle”.">
              {(id) => <Input id={id} value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />}
            </Field>
            <div className="flex flex-wrap items-end gap-2">
              <Field label="How many" className="w-28">
                {(id) => (
                  <Select id={id} value={count} onChange={(e) => setCount(Number(e.target.value))}>
                    {[6, 12, 20].map((n) => <option key={n} value={n}>Up to {n}</option>)}
                  </Select>
                )}
              </Field>
              <Button onClick={() => void write()} loading={Boolean(step)} disabled={Boolean(step)}>Write cards</Button>
              <Button variant="ghost" onClick={() => setPhoto(null)} disabled={Boolean(step)}>Remove photo</Button>
            </div>
          </div>
        )}
        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {error && <Alert tone="error">{error}</Alert>}
        {saved && <Alert tone="success">{saved}</Alert>}
        {draft && (
          <div className="space-y-3 rounded-xl border border-line p-3">
            <p className="text-sm text-ink">{draft.seen && <span className="text-muted">Saw: {draft.seen} </span>}Tap a card to leave it out.</p>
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
                      {c.code && <span className="mt-0.5 block text-xs text-muted">{c.code} · {categoryTitle(c.code)}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Field label="Deck">{(id) => <Input id={id} value={draft.deck} maxLength={120} onChange={(e) => setDraft({ ...draft, deck: e.target.value })} />}</Field>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void save()} disabled={!kept || !draft.deck.trim() || Boolean(step)}>Save {kept} card{kept === 1 ? '' : 's'}</Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>Discard</Button>
            </div>
            <p className="text-xs text-muted">Written by {draft.model} from your photo. Check each card before you rely on it.</p>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
