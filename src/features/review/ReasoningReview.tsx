import { BookmarkPlus, Brain, Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, MicButton, Textarea } from '@/components/ui'
import { labelOf, MISTAKE_TYPES } from '@/data/catalog'
import { useData } from '@/data/DataProvider'
import type { PracticeQuestion, ReasoningReview as Review } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { appendSpeech } from '@/lib/dictation'
import { mistakeFromReview } from './reasoning'

/** "Why did I miss it?": say how you chose, get AI feedback on the step that went wrong, and save it to the Mistake Notebook. */
export function ReasoningReview({ q }: { q: PracticeQuestion }) {
  const { repo, invalidate } = useData()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [review, setReview] = useState<{ model: string; review: Review } | null>(null)
  const [saved, setSaved] = useState(false)

  async function check() {
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      setReview(await repo.reviewReasoning({ passage: q.passage, stem: q.stem, options: q.options, answer: q.answer, selected: q.selected, explanation: q.explanation, reasoning: text.trim() }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The AI could not review it.')
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!review) return
    setBusy(true)
    setError(null)
    try {
      await repo.createMistake(mistakeFromReview(q, text, review.review))
      setSaved(true)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save it.')
    } finally {
      setBusy(false)
    }
  }

  const r = review?.review
  return (
    <div className="space-y-2 rounded-xl border border-line bg-tint-2-soft p-3">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink"><Brain className="size-4 text-tint-2" aria-hidden /> Why did I miss it?</p>
      <p className="text-xs text-muted">Write or say how you picked your answer, step by step. The AI compares it with the explanation and points to the step that went wrong (about 1¢ on your AI key).</p>
      <div className="flex items-start gap-2">
        <Textarea aria-label="How I chose my answer" rows={3} maxLength={3000} value={text} placeholder="e.g. I thought an inhibitor always lowers Vmax, so I picked C…" onChange={(e) => setText(e.target.value)} />
        <MicButton label="Say how you chose" onText={(t) => setText((p) => appendSpeech(p, t).slice(0, 3000))} />
      </div>
      <Button size="sm" onClick={() => void check()} loading={busy && !review} disabled={busy || !text.trim()}>
        <Brain className="size-4" /> Check my reasoning
      </Button>
      {error && <Alert tone="error">{error}</Alert>}
      {r && (
        <div className="space-y-2 rounded-lg border border-line bg-surface p-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="accent">{labelOf(MISTAKE_TYPES, r.mistake_type)}</Badge>
            <span className="text-xs text-muted">AI review ({review!.model}); check it against the explanation</span>
          </div>
          {r.right_parts && <p className="text-ink"><span aria-hidden>👍 </span><span className="font-medium">You got right:</span> <MathText text={r.right_parts} /></p>}
          <p className="text-ink"><span aria-hidden>🔍 </span><span className="font-medium">Where it went wrong:</span> <MathText text={r.where} /></p>
          {r.correct_path.length > 0 && (
            <div>
              <p className="font-medium text-ink"><span aria-hidden>🧭 </span>The right path</p>
              <ol className="ml-5 list-decimal space-y-0.5 text-ink">{r.correct_path.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol>
            </div>
          )}
          <p className="rounded-md bg-tint-5-soft p-2 text-ink"><span aria-hidden>💡 </span><MathText text={r.next_time} /></p>
          {saved ? (
            <p className="flex items-center gap-1 text-sm text-primary"><Check className="size-4" aria-hidden /> Saved to your <Link to="/mistakes" className="underline">Mistake Notebook</Link> (review again in 3 days).</p>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => void save()} loading={busy} disabled={busy}>
              <BookmarkPlus className="size-4" /> Save to Mistake Notebook
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
