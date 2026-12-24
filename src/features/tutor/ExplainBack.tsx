import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, MicButton, Textarea } from '@/components/ui'
import type { Citation, Notebook, RecallCheck } from '@/data/types'
import type { SourceRange } from '@/features/notebooks/sources'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { explainBack, newTutorNotebook } from './tutor'

const STARS = ['Not yet', 'A few pieces', 'About half', 'Mostly there', 'Complete']

/**
 * Explain it back: say or type what you know about a topic from memory, then
 * the AI checks it against your read pages: what you got right, what you left
 * out, what to fix, with page numbers.
 */
export function ExplainBack({ initialTopic = '', notebook, ranges, readable, onCite, sleep }: {
  initialTopic?: string
  notebook: Notebook | null
  ranges: SourceRange[]
  readable: boolean
  onCite: (c: Citation) => void
  sleep?: (ms: number) => Promise<void>
}) {
  const { repo, invalidate } = useData()
  const [topic, setTopic] = useState(initialTopic)
  const [text, setText] = useState('')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ recall: RecallCheck; citations: Citation[]; notCovered: string } | null>(null)

  async function check() {
    setError(null)
    setStep('Starting…')
    try {
      const nb = notebook ?? (await repo.createNotebook(newTutorNotebook()))
      setResult(await explainBack(repo, { notebook: nb, topic, explanation: text, ranges }, setStep, sleep))
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader title="🗣️ Explain it back" description="Pick a topic, close your books, and explain it in your own words, out loud or typed. Explaining from memory is one of the strongest ways to make it stick." />
        <CardBody className="space-y-3 pt-0">
          <Field label="Topic">{(id) => <Input id={id} value={topic} maxLength={200} placeholder="e.g. Competitive vs noncompetitive inhibition" onChange={(e) => setTopic(e.target.value)} />}</Field>
          <Field label="Your explanation" hint={`${text.trim().length < 20 ? 'A few sentences at least. ' : ''}Don't look anything up: gaps are the point.`}>
            {(id) => (
              <div className="space-y-2">
                <Textarea id={id} value={text} maxLength={4000} className="min-h-40" placeholder="Explain it like you're teaching a friend…" onChange={(e) => setText(e.target.value)} />
                <MicButton onText={(t) => setText((x) => (x ? `${x} ${t}` : t))} label="Say it out loud" />
              </div>
            )}
          </Field>
          {!readable && <Alert tone="info">Run Read & tag on your books in the Library first, so there are pages to check against.</Alert>}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={() => void check()} loading={step !== null} disabled={step !== null || !readable}>Check my explanation</Button>
            {step && <span className="text-sm text-muted">{step}</span>}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="📋 The check" description="The AI compares your explanation with your own read pages only. The rating is its judgment, not a score." />
        <CardBody className="space-y-4 pt-0">
          {!result ? (
            <p className="text-sm text-muted">Your check shows here: what you got right, what you left out and what to fix, with page numbers. It is also saved in your tutor chat.</p>
          ) : (
            <>
              <RecallResult result={result} onCite={onCite} />
              <Button variant="secondary" onClick={() => { setText(''); setResult(null) }}>Try again from memory</Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

/** The AI's check of an explanation: rating, what was right, left out and wrong, with page links. */
export function RecallResult({ result, onCite }: { result: { recall: RecallCheck; citations: Citation[]; notCovered: string }; onCite: (c: Citation) => void }) {
  const pages = (ns: number[]) =>
    ns.map((n) => result.citations.find((c) => c.n === n)).filter((c): c is Citation => !!c).map((c) => (
      <button key={c.n} type="button" onClick={() => onCite(c)} className="ml-1 rounded bg-primary-soft px-1.5 text-xs font-medium text-primary hover:underline" aria-label={`Source ${c.n}, page ${c.page}`}>
        p. {c.page}
      </button>
    ))
  return (
    <div className="space-y-4">
      <div>
        <div className="flex gap-1" role="img" aria-label={`AI's rating: ${result.recall.rating ?? '?'} of 4`}>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={cn('h-3 flex-1 rounded-full', result.recall.rating != null && i <= result.recall.rating ? 'bg-primary' : 'bg-surface-2')} />
          ))}
        </div>
        <p className="mt-1 text-sm font-semibold text-ink">{result.recall.rating != null ? `${result.recall.rating}/4 · ${STARS[result.recall.rating]}` : 'No rating'} <span className="font-normal text-muted">(AI's check)</span></p>
      </div>
      {result.recall.right.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-primary">✅ What you got right</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">{result.recall.right.map((x, i) => <li key={i}>{x.point}{pages(x.sources)}</li>)}</ul>
        </section>
      )}
      {result.recall.missing.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-accent">🧩 What you left out</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink">{result.recall.missing.map((x, i) => <li key={i}>{x.point}{pages(x.sources)}</li>)}</ul>
        </section>
      )}
      {result.recall.wrong.length > 0 && (
        <section>
          <h3 className="text-sm font-semibold text-danger">🔧 What to fix</h3>
          <ul className="mt-1 space-y-2 text-sm text-ink">
            {result.recall.wrong.map((x, i) => (
              <li key={i} className="rounded-lg bg-danger-soft p-2">
                <span className="block text-muted">You said: {x.said}</span>
                <span className="block">→ {x.fix}{pages(x.sources)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {result.recall.follow_up && <p className="rounded-lg bg-surface-2 p-3 text-sm text-ink">🤔 {result.recall.follow_up}</p>}
      {result.notCovered && <p className="text-xs text-muted">Not in your sources: {result.notCovered}</p>}
    </div>
  )
}
