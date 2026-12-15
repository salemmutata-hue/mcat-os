import { EyeOff, Flag } from 'lucide-react'
import { useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Textarea } from '@/components/ui'
import { CONFIDENCE_LEVELS, type Confidence } from '@/data/catalog'
import { useData } from '@/data/DataProvider'
import type { PracticeQuestion, PracticeSet } from '@/data/types'
import { PassageText } from '@/features/experiments/PassageText'
import { MathText } from '@/features/notebooks/MathText'
import { ConfidenceChips } from '@/features/practice-sets/TestView'
import { cn } from '@/lib/cn'
import { BLIND_LABEL, blindOutcome, suggestBlind, type BlindData } from './blindReview'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
const confName = (c: Confidence | null | undefined) => CONFIDENCE_LEVELS.find((x) => x.id === c)?.name ?? 'not rated'

interface Timed {
  answers: Record<string, number>
  confidence: Record<string, Confidence>
  timeOn: Record<string, number>
  flags: string[]
}

interface Revision { revised?: number; confidence?: Confidence; reasoning: string; seconds: number }
const EMPTY: Revision = { reasoning: '', seconds: 0 }

/**
 * After a timed set and before the answer key: pick questions, answer them
 * again with no clock, then see timed vs untimed side by side.
 */
export function BlindReview({ set, questions, timed, onDone }: { set: PracticeSet; questions: PracticeQuestion[]; timed: Timed; onDone(): void }) {
  const { repo } = useData()
  const ids = questions.map((q) => q.id)
  const [phase, setPhase] = useState<'pick' | 'review' | 'results'>('pick')
  const [picked, setPicked] = useState<string[]>(() => suggestBlind(ids, timed.answers, timed.confidence, timed.flags))
  const [idx, setIdx] = useState(0)
  const [rev, setRev] = useState<Record<string, Revision>>({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [results, setResults] = useState<(BlindData & { position: number })[]>([])
  const startedAt = useRef(Date.now())

  const chosen = questions.filter((q) => picked.includes(q.id))
  const q = chosen[idx]

  function begin() {
    setIdx(0)
    startedAt.current = Date.now()
    setPhase('review')
  }

  function leave(next: number) {
    const spent = Math.round((Date.now() - startedAt.current) / 1000)
    setRev((r) => ({ ...r, [q.id]: { ...(r[q.id] ?? EMPTY), seconds: (r[q.id]?.seconds ?? 0) + spent } }))
    startedAt.current = Date.now()
    setIdx(next)
  }

  async function finish() {
    const spent = Math.round((Date.now() - startedAt.current) / 1000)
    const all = { ...rev, [q.id]: { ...(rev[q.id] ?? EMPTY), seconds: (rev[q.id]?.seconds ?? 0) + spent } }
    setRev(all)
    setSaving(true)
    setError(null)
    const list = chosen.map((x) => ({
      position: x.position,
      setTitle: set.title.slice(0, 160),
      original: timed.answers[x.id] ?? null,
      originalConfidence: timed.confidence[x.id] ?? null,
      originalSeconds: timed.timeOn[x.id] ?? 0,
      flagged: timed.flags.includes(x.id),
      revised: all[x.id].revised!,
      revisedConfidence: all[x.id].confidence!,
      reasoning: all[x.id].reasoning.trim().slice(0, 1500),
      reviewSeconds: all[x.id].seconds,
      answer: x.answer,
      code: x.category_codes[0] ?? null,
    }))
    try {
      // The timed answers were just saved: link each review to its attempt.
      const saved = new Map((await repo.listPracticeQuestions(set.id)).map((x) => [x.id, x.attempt_id]))
      for (const [i, x] of chosen.entries()) await repo.createTraining({ kind: 'blind_review', attempt_id: saved.get(x.id) ?? null, question_ref: x.id, data: { ...list[i] } })
    } catch (e) {
      setError(`Your timed answers are saved, but the blind review was not: ${e instanceof Error ? e.message : String(e)}`)
    } finally {
      setSaving(false)
      setResults(list)
      setPhase('results')
    }
  }

  if (phase === 'pick') {
    return (
      <Card>
        <CardHeader title="🙈 Blind review before the answer key" icon={<EyeOff className="size-4" />} description="Pick questions to look at again with no clock. You answer them a second time, then see your timed and untimed answers side by side. Flagged, omitted and unsure ones are picked for you." />
        <CardBody className="space-y-4 pt-0">
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {questions.map((x) => {
              const on = picked.includes(x.id)
              const a = timed.answers[x.id]
              return (
                <li key={x.id}>
                  <label className={cn('flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm', on ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}>
                    <input type="checkbox" checked={on} onChange={() => setPicked(on ? picked.filter((p) => p !== x.id) : [...picked, x.id])} className="accent-forest-700" aria-label={`Review question ${x.position}`} />
                    <span className="w-7 font-semibold tabular-nums text-ink">Q{x.position}</span>
                    <span className="flex-1 text-ink">{a == null ? 'Omitted' : `${LETTERS[a]} · ${confName(timed.confidence[x.id])}`}</span>
                    {timed.flags.includes(x.id) && <Flag className="size-4 text-accent" aria-label="Flagged" />}
                  </label>
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={onDone}>Skip, show the answer key</Button>
            <Button onClick={begin} disabled={!picked.length}>Start blind review ({picked.length})</Button>
          </div>
        </CardBody>
      </Card>
    )
  }

  if (phase === 'results') {
    const counts = results.reduce<Record<string, number>>((m, d) => ({ ...m, [blindOutcome(d)]: (m[blindOutcome(d)] ?? 0) + 1 }), {})
    const timedRight = results.filter((d) => d.original === d.answer).length
    const untimedRight = results.filter((d) => d.revised === d.answer).length
    return (
      <Card>
        <CardHeader title="Timed vs untimed" description={`On the ${results.length} question${results.length === 1 ? '' : 's'} you reviewed: ${timedRight} right under time, ${untimedRight} right without the clock.`} />
        <CardBody className="space-y-4 pt-0">
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(BLIND_LABEL) as (keyof typeof BLIND_LABEL)[]).filter((k) => counts[k]).map((k) => (
              <span key={k} className={cn('rounded-full px-3 py-1 text-sm', BLIND_LABEL[k].tint)}>{BLIND_LABEL[k].emoji} {BLIND_LABEL[k].label}: {counts[k]}</span>
            ))}
          </div>
          <ul className="space-y-2">
            {results.map((d) => {
              const o = BLIND_LABEL[blindOutcome(d)]
              return (
                <li key={d.position} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line px-3 py-2 text-sm">
                  <span className="font-semibold text-ink">Q{d.position}</span>
                  <span className="text-muted">Timed <strong className="text-ink">{d.original == null ? '—' : LETTERS[d.original]}</strong> → untimed <strong className="text-ink">{LETTERS[d.revised]}</strong> · answer <strong className="text-primary">{LETTERS[d.answer]}</strong></span>
                  <span className={cn('rounded px-2 py-0.5', o.tint)}>{o.emoji} {o.label}</span>
                </li>
              )
            })}
          </ul>
          <div className="flex justify-end"><Button onClick={onDone}>See all answers and explanations</Button></div>
        </CardBody>
      </Card>
    )
  }

  const r = rev[q.id]
  const a = timed.answers[q.id]
  const ready = r?.revised != null && r.confidence != null
  return (
    <div className={cn('grid gap-4', q.passage && 'lg:grid-cols-2')}>
      {q.passage && (
        <Card className="lg:max-h-[75vh] lg:overflow-y-auto">
          <CardBody className="pt-5">
            {q.passage_title && <h2 className="mb-2 font-semibold text-ink">{q.passage_title}</h2>}
            <div className="space-y-3 text-sm leading-relaxed text-ink"><PassageText text={q.passage} /></div>
          </CardBody>
        </Card>
      )}
      <Card>
        <CardBody className="space-y-4 pt-5">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-tint-2-soft px-2.5 py-0.5 font-medium text-tint-2">🙈 Blind review {idx + 1} of {chosen.length}</span>
            <span className="text-muted">Q{q.position} · timed answer: <strong className="text-ink">{a == null ? 'omitted' : LETTERS[a]}</strong> ({confName(timed.confidence[q.id])}, {timed.timeOn[q.id] ?? 0}s). No clock now.</span>
          </p>
          <p className="whitespace-pre-wrap text-ink"><MathText text={q.stem} /></p>
          <fieldset className="space-y-2">
            <legend className="sr-only">Answer again</legend>
            {q.options.map((opt, i) => (
              <label key={i} className={cn('flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm', r?.revised === i ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}>
                <input type="radio" name={`blind-${q.id}`} className="mt-0.5 accent-forest-700" checked={r?.revised === i} onChange={() => setRev((x) => ({ ...x, [q.id]: { ...(x[q.id] ?? EMPTY), revised: i } }))} />
                <span className="font-semibold text-ink">{LETTERS[i]}.</span>
                <span className="flex-1 text-ink"><MathText text={opt} /></span>
                {a === i && <span className="text-xs text-muted">timed pick</span>}
              </label>
            ))}
          </fieldset>
          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">How sure are you now?</p>
            <ConfidenceChips label="How sure are you now?" value={r?.confidence} onChange={(c) => setRev((x) => ({ ...x, [q.id]: { ...(x[q.id] ?? EMPTY), confidence: c } }))} />
          </div>
          <Textarea aria-label="Your reasoning now" rows={3} maxLength={1500} value={r?.reasoning ?? ''} onChange={(e) => setRev((x) => ({ ...x, [q.id]: { ...(x[q.id] ?? EMPTY), reasoning: e.target.value } }))} placeholder="What do you see now that you didn't under time? (optional)" />
          <div className="flex justify-between gap-2 border-t border-line pt-3">
            <Button variant="ghost" onClick={() => leave(idx - 1)} disabled={idx === 0}>Previous</Button>
            {idx < chosen.length - 1
              ? <Button onClick={() => leave(idx + 1)} disabled={!ready}>Next</Button>
              : <Button onClick={() => void finish()} loading={saving} disabled={!ready || chosen.some((x) => x.id !== q.id && (rev[x.id]?.revised == null || rev[x.id]?.confidence == null))}>Reveal the answer key</Button>}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
