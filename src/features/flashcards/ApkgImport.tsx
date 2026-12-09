import { useEffect, useState } from 'react'
import { Alert, Button } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard } from '@/data/types'
import { formatBytes } from '@/lib/hash'
import { importApkg, loadSql, readApkg, type ApkgParse, type ImportProgress, type ImportResult } from './apkg'

/** Supabase's free plan has 1 GB of file storage, shared with uploaded books. */
const BIG_MEDIA = 250 * 1024 * 1024

const STEP_LABEL: Record<ImportProgress['step'], string> = { media: 'Uploading pictures and sounds', cards: 'Saving cards', history: 'Saving review history' }

/** Reads an Anki package in the browser, shows what's inside, then imports it. */
export function ApkgImport({ file, cards, onClose }: { file: File; cards: Flashcard[]; onClose(): void }) {
  const { repo, invalidate } = useData()
  const [parse, setParse] = useState<ApkgParse | null>(null)
  const [reading, setReading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [withMedia, setWithMedia] = useState(true)
  const [progress, setProgress] = useState<ImportProgress | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null)
  const existing = new Set(cards.map((c) => c.source_ref).filter((r): r is string => !!r))

  useEffect(() => {
    let live = true
    ;(async () => {
      try {
        const sql = await loadSql()
        const parsed = readApkg(new Uint8Array(await file.arrayBuffer()), sql)
        if (!live) return
        if (!parsed.cards.length) setError('No cards found in this package.')
        else {
          setParse(parsed)
          setWithMedia(parsed.mediaBytes <= BIG_MEDIA)
        }
      } catch (e) {
        if (live) setError(`Could not read this Anki package: ${e instanceof Error ? e.message : 'unknown error'}. Try exporting it again from Anki.`)
      } finally {
        if (live) setReading(false)
      }
    })()
    return () => {
      live = false
    }
  }, [file])

  async function run() {
    if (!parse) return
    setError(null)
    try {
      setResult(await importApkg(parse, repo, existing, { media: withMedia }, setProgress))
    } catch (e) {
      setError(`The import stopped: ${e instanceof Error ? e.message : 'unknown error'}. Cards saved before it stopped are kept; importing the file again skips them.`)
    } finally {
      setProgress(null)
      invalidate()
    }
  }

  if (reading) return <p className="rounded-lg border border-line p-3 text-sm text-muted">Reading {file.name}…</p>
  if (!parse) return <>{error && <Alert tone="error">{error}</Alert>}<Button size="sm" variant="ghost" onClick={onClose}>Close</Button></>

  const already = parse.cards.filter((c) => existing.has(c.source_ref ?? '')).length
  const suspended = parse.cards.filter((c) => c.suspended).length
  const newCount = parse.cards.length - already

  if (result) {
    return (
      <div className="space-y-2">
        <Alert tone="success">
          Imported {result.cards} card{result.cards === 1 ? '' : 's'}, {result.reviews} past review{result.reviews === 1 ? '' : 's'} and {result.media} picture{result.media === 1 ? '' : 's'} or sound{result.media === 1 ? '' : 's'} from {file.name}.
          {result.alreadyHad > 0 && ` ${result.alreadyHad} card${result.alreadyHad === 1 ? ' was' : 's were'} already here and left as they were.`}
        </Alert>
        {result.mediaFailed.length > 0 && <Alert tone="warning">{result.mediaFailed.length} file{result.mediaFailed.length === 1 ? '' : 's'} could not be uploaded, so those cards show the file name instead: {result.mediaFailed.slice(0, 5).join(', ')}{result.mediaFailed.length > 5 ? '…' : ''}</Alert>}
        <Button size="sm" variant="secondary" onClick={onClose}>Done</Button>
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-lg border border-line p-3 text-sm">
      <p className="font-medium text-ink">{file.name}</p>
      <ul className="space-y-0.5 text-muted">
        <li><span className="font-semibold text-ink">{parse.cards.length}</span> cards in {parse.decks.length} deck{parse.decks.length === 1 ? '' : 's'}{suspended ? ` (${suspended} suspended in Anki stay paused)` : ''}</li>
        <li><span className="font-semibold text-ink">{parse.reviews.length}</span> past reviews, which carry over to your streak, heatmap and true retention</li>
        <li><span className="font-semibold text-ink">{parse.media.size}</span> pictures and sounds ({formatBytes(parse.mediaBytes)})</li>
        {already > 0 && <li>{already} card{already === 1 ? ' is' : 's are'} already imported and will be skipped</li>}
        {(parse.skipped.empty > 0 || parse.skipped.tooLong > 0) && <li>{parse.skipped.empty > 0 && `${parse.skipped.empty} empty cards left out. `}{parse.skipped.tooLong > 0 && `${parse.skipped.tooLong} very long cards were shortened.`}</li>}
      </ul>
      <div className="max-h-28 overflow-y-auto rounded-md bg-surface-2 p-2 text-xs text-muted">
        {parse.decks.slice(0, 50).map((d) => <p key={d} className="truncate">{d.split('::').join(' › ')}</p>)}
        {parse.decks.length > 50 && <p>…and {parse.decks.length - 50} more</p>}
      </div>
      {parse.media.size > 0 && (
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={withMedia} onChange={(e) => setWithMedia(e.target.checked)} disabled={!!progress} />
          <span>
            <span className="text-ink">Include pictures and sounds ({formatBytes(parse.mediaBytes)})</span>
            <span className="block text-xs text-muted">
              They're stored privately in your Supabase storage. The free plan has 1 GB in total, shared with your uploaded books.
              {parse.mediaBytes > BIG_MEDIA && ' This is a lot of it, so it starts unticked.'} Without them, cards show the file name instead.
            </span>
          </span>
        </label>
      )}
      <p className="text-xs text-muted">Scheduling comes from Anki: cards Anki scheduled with FSRS keep their values; older (SM-2) cards get an FSRS estimate from their interval and ease. Text formatting such as colours and bold is not kept.</p>
      {progress && (
        <div>
          <p className="mb-1 text-xs text-muted">{STEP_LABEL[progress.step]}: {progress.done} of {progress.total}</p>
          <div className="h-2 rounded-full bg-surface-2"><div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 100}%` }} /></div>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void run()} loading={!!progress} disabled={!!progress || newCount === 0}>Import {newCount} card{newCount === 1 ? '' : 's'}</Button>
        <Button variant="ghost" onClick={onClose} disabled={!!progress}>Cancel</Button>
      </div>
    </div>
  )
}
