import { Check, FileText, Layers, RefreshCw, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Spinner, Textarea } from '@/components/ui'
import { useMutation } from '@/data/DataProvider'
import type { Video, VideoNotes } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { formatTime, notesToCards, videoDeck } from './videos'

/** AI notes for one video: make them (Gemini watches it, or from a pasted transcript), then read, quiz and turn into cards. */
export function VideoNotesPanel({ v, onJump }: { v: Video; onJump: (seconds: number) => void }) {
  const [pasting, setPasting] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [redo, setRedo] = useState(false)
  const make = useMutation((r, text?: string) => r.makeVideoNotes(v, text))

  async function run(text?: string) {
    if (await make.run(text)) {
      setPasting(false)
      setRedo(false)
      setTranscript('')
    }
  }

  const notes = v.notes
  const showMaker = !notes || redo

  return (
    <section aria-label="Video notes" className="space-y-3 border-t border-line p-3">
      {showMaker && (
        <div className="space-y-2 rounded-lg border border-dashed border-line p-3">
          <p className="flex items-center gap-2 text-sm font-medium text-ink"><Sparkles className="size-4 text-accent" /> Make study notes from this video</p>
          <p className="text-xs text-muted">
            AI writes a summary, key points with times you can jump to, terms and a short quiz. Gemini watches the video itself (public videos only, up to 3 hours;
            about 100 tokens a second of video). Or paste the transcript (YouTube: … → Show transcript) and your chosen AI uses only that.
          </p>
          {pasting ? (
            <div className="space-y-2">
              <Textarea aria-label="Video transcript" rows={6} value={transcript} onChange={(e) => setTranscript(e.target.value)} placeholder="Paste the transcript here (times like 1:15 help the key points link to the right spot)." />
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => run(transcript)} disabled={make.pending || !transcript.trim()}><FileText className="size-4" /> Make notes from transcript</Button>
                <Button size="sm" variant="ghost" onClick={() => setPasting(false)} disabled={make.pending}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => run()} disabled={make.pending}><Sparkles className="size-4" /> Make notes</Button>
              <Button size="sm" variant="secondary" onClick={() => setPasting(true)} disabled={make.pending}><FileText className="size-4" /> Paste transcript instead</Button>
              {redo && <Button size="sm" variant="ghost" onClick={() => setRedo(false)} disabled={make.pending}>Keep current notes</Button>}
            </div>
          )}
          {make.pending && <Spinner label="Making notes… a long video can take a minute or two" />}
          {make.error && <Alert tone="error" title="Couldn't make notes">{make.error}</Alert>}
        </div>
      )}
      {notes && <NotesView v={v} notes={notes} onJump={onJump} onRedo={() => setRedo(true)} />}
    </section>
  )
}

function NotesView({ v, notes, onJump, onRedo }: { v: Video; notes: VideoNotes; onJump: (s: number) => void; onRedo: () => void }) {
  const [withQuiz, setWithQuiz] = useState(true)
  const addCards = useMutation((r, list: ReturnType<typeof notesToCards>) => r.createFlashcards(list))
  const [added, setAdded] = useState<number | null>(null)
  const cards = notesToCards(v, notes, { questions: withQuiz })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">AI notes from the {v.notes_from === 'transcript' ? 'transcript' : 'video'}</span>
        <span className="text-xs text-muted">{[v.notes_model, v.notes_at && new Date(v.notes_at).toLocaleDateString()].filter(Boolean).join(' · ')} · check anything important against your books</span>
        <Button size="sm" variant="ghost" className="ml-auto" onClick={onRedo}><RefreshCw className="size-4" /> Make again</Button>
      </div>

      {notes.summary.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-ink">Summary</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink">{notes.summary.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ul>
        </div>
      )}

      {notes.key_points.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-ink">Key points <span className="text-xs font-normal text-muted">(times are approximate; tap to jump)</span></h3>
          <ol className="space-y-1">
            {notes.key_points.map((k, i) => (
              <li key={i} className="flex gap-2 text-sm">
                <button onClick={() => onJump(k.t)} className="shrink-0 rounded bg-primary/10 px-1.5 font-mono text-xs text-primary tabular-nums hover:bg-primary/20" aria-label={`Jump to ${formatTime(k.t)}`}>{formatTime(k.t)}</button>
                <span className="min-w-0 text-ink"><MathText text={k.point} /></span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {notes.terms.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-ink">Terms <span className="text-xs font-normal text-muted">(tap to flip)</span></h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{notes.terms.map((t, i) => <TermCard key={i} term={t.term} definition={t.definition} tint={i % 6} />)}</div>
        </div>
      )}

      {notes.questions.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-ink">Quick quiz</h3>
          <div className="space-y-3">{notes.questions.map((q, i) => <QuizItem key={i} n={i + 1} q={q} />)}</div>
        </div>
      )}

      {notes.not_covered && <p className="text-xs text-muted">Not covered in this video: {notes.not_covered}</p>}

      {cards.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-2 p-2">
          <Button size="sm" variant="secondary" onClick={async () => { const r = await addCards.run(cards); if (r) setAdded(r.length) }} disabled={addCards.pending || added != null}>
            {added != null ? <Check className="size-4" /> : <Layers className="size-4" />} {added != null ? `Added ${added} cards` : `Make ${cards.length} flashcards`}
          </Button>
          {notes.questions.length > 0 && added == null && (
            <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" checked={withQuiz} onChange={(e) => setWithQuiz(e.target.checked)} /> include quiz questions</label>
          )}
          <span className="text-xs text-muted">Deck: {videoDeck(v)}</span>
          {addCards.error && <Alert tone="error">{addCards.error}</Alert>}
        </div>
      )}
    </div>
  )
}

function TermCard({ term, definition, tint }: { term: string; definition: string; tint: number }) {
  const [open, setOpen] = useState(false)
  return (
    <button
      onClick={() => setOpen(!open)}
      aria-pressed={open}
      className="min-h-16 rounded-lg border border-line p-2 text-left text-sm transition hover:shadow-sm"
      style={{ background: `var(--app-tint-${tint + 1}-soft)` }}
    >
      {open ? <span className="text-ink"><MathText text={definition} /></span> : <span className="font-medium text-ink"><MathText text={term} /></span>}
    </button>
  )
}

function QuizItem({ n, q }: { n: number; q: VideoNotes['questions'][number] }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <div className="rounded-lg border border-line p-2">
      <p className="text-sm text-ink">{n}. <MathText text={q.stem} /></p>
      <div className="mt-2 grid gap-1">
        {q.options.map((o, i) => (
          <button
            key={i}
            onClick={() => setPick(i)}
            disabled={pick != null}
            className={cn(
              'rounded-md border px-2 py-1 text-left text-sm',
              pick == null ? 'border-line hover:bg-surface-2' : i === q.answer ? 'border-primary bg-primary-soft text-ink' : i === pick ? 'border-danger bg-danger-soft text-ink' : 'border-line opacity-60',
            )}
          >
            {'ABCD'[i]}. <MathText text={o} />
          </button>
        ))}
      </div>
      {pick != null && <p className="mt-2 text-xs text-muted">{pick === q.answer ? 'Right. ' : `The answer is ${'ABCD'[q.answer]}. `}<MathText text={q.explanation} /></p>}
    </div>
  )
}
