import { useState } from 'react'
import { Alert, Button, Textarea } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { outcomeLine, parsePickWhy, pickOutcome, toggleBetween, type PickWhy } from './pickWhy'

const LETTERS = ['A', 'B', 'C', 'D']

/** Before the answer shows: mark the two choices you were between, what decided it and (CARS) the supporting line. */
export function PickWhyForm({ value, onChange, options, cars }: { value: PickWhy; onChange(p: PickWhy): void; options: number; cars: boolean }) {
  const [open, setOpen] = useState(cars)
  function grabSelection() {
    const s = window.getSelection()?.toString().trim()
    if (s) onChange({ ...value, line: s.slice(0, 1000) })
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm font-medium text-primary hover:underline">
        🤔 Why did I pick that? (optional)
      </button>
    )
  }
  return (
    <div className="space-y-3 rounded-xl border border-tint-3/40 bg-tint-3-soft/40 p-3">
      <p className="text-sm font-semibold text-ink">🤔 Why did I pick that?</p>
      <div>
        <p className="mb-1.5 text-xs text-muted">Tap the two choices you were between.</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choices you were between">
          {Array.from({ length: options }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={value.between.includes(i)}
              onClick={() => onChange({ ...value, between: toggleBetween(value.between, i) })}
              className={cn('size-9 rounded-full text-sm font-bold', value.between.includes(i) ? 'bg-tint-3 text-white' : 'bg-surface text-ink ring-1 ring-line')}
            >
              {LETTERS[i]}
            </button>
          ))}
        </div>
      </div>
      <Textarea aria-label="What decided it?" rows={2} value={value.decided} onChange={(e) => onChange({ ...value, decided: e.target.value })} placeholder="What decided it? e.g. 'C matches the trend in Figure 2'" />
      {cars && (
        <div className="space-y-1.5">
          <Textarea aria-label="Which line in the passage supports your choice?" rows={2} value={value.line} onChange={(e) => onChange({ ...value, line: e.target.value })} placeholder="Which line in the passage supports your choice?" />
          <Button size="sm" variant="secondary" onPointerDown={(e) => e.preventDefault()} onClick={grabSelection}>
            📌 Use the text I highlighted
          </Button>
        </div>
      )}
    </div>
  )
}

/** After the answer shows: your pick next to the answer, and why the wrong one looked convincing. */
export function PickWhyReview({ attemptId, selected, answer }: { attemptId: string | null; selected: number | null; answer: number }) {
  const { repo, invalidate } = useData()
  const q = useRepoQuery(`attempt:${attemptId ?? ''}`, async (r) => (attemptId ? ((await r.listAttempts()).find((a) => a.id === attemptId) ?? null) : null))
  const attempt = q.data ?? null
  const pick = parsePickWhy(attempt?.my_reasoning)
  const [text, setText] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  if (!attempt) return null
  const wrong = selected !== answer
  if (!pick && !wrong) return null
  const outcome = pick ? pickOutcome(pick, selected, answer) : null
  const value = text ?? attempt.what_confused ?? ''

  async function save() {
    if (!attempt) return
    setBusy(true)
    setError(null)
    try {
      await repo.updateAttempt(attempt.id, { what_confused: value.trim() || null, needs_review: true })
      setSaved(true)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save it.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2 rounded-xl border border-tint-3/40 bg-tint-3-soft/40 p-3 text-sm">
      <p className="font-semibold text-ink">🤔 Why you picked it</p>
      {pick && (
        <>
          {pick.between.length > 0 && (
            <p className="flex flex-wrap items-center gap-1.5 text-ink">
              Torn between
              {pick.between.map((i) => (
                <span key={i} className={cn('inline-flex size-7 items-center justify-center rounded-full text-xs font-bold', i === answer ? 'bg-primary text-primary-ink' : i === selected ? 'bg-danger text-white' : 'bg-surface ring-1 ring-line')}>
                  {LETTERS[i]}
                </span>
              ))}
            </p>
          )}
          {pick.decided && <p className="whitespace-pre-wrap text-ink"><span className="text-muted">What decided it:</span> {pick.decided}</p>}
          {pick.line && <blockquote className="border-l-4 border-tint-3 pl-3 italic text-ink">“{pick.line}”</blockquote>}
          {outcome && outcomeLine(outcome, answer) && <p className={cn('font-medium', outcome === 'right' ? 'text-primary' : 'text-danger')}>{outcomeLine(outcome, answer)}</p>}
        </>
      )}
      {wrong && (
        <div className="space-y-1.5">
          <Textarea aria-label="Why did the wrong answer look convincing?" rows={2} value={value} onChange={(e) => { setText(e.target.value); setSaved(false) }} placeholder="Why did the wrong answer look convincing? e.g. 'It used words straight from the passage'" />
          <div className="flex items-center gap-2">
            <Button size="sm" variant="secondary" loading={busy} disabled={!value.trim()} onClick={save}>
              Save
            </Button>
            {saved && <span className="text-xs text-primary">Saved. You'll see it when you review this question.</span>}
          </div>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
