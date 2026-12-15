import { Dna } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { MutationKind, PracticeQuestion } from '@/data/types'
import { cn } from '@/lib/cn'
import { DEFAULT_KINDS, KIND_LABEL, KINDS, makeVariations, type MutationOutcome } from './mutate'

/** "Make variations" on a question you struggled with: pick the kinds, the AI writes original ones, saved as a practice set. */
export function MutatePanel({ question }: { question: PracticeQuestion }) {
  const { repo, invalidate } = useData()
  const [open, setOpen] = useState(false)
  const [kinds, setKinds] = useState<MutationKind[]>(DEFAULT_KINDS)
  const [count, setCount] = useState(3)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<MutationOutcome | null>(null)

  async function run() {
    setBusy(true)
    setError(null)
    try {
      const out = await makeVariations(repo, question, kinds, count)
      setDone(out)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    const thrown = done.dropped.copied + done.dropped.invalid + done.dropped.disagreed
    return (
      <Alert tone="success" title={`🧬 ${done.kept} AI variation${done.kept === 1 ? '' : 's'} saved`}>
        {done.principle && <p>Principle: {done.principle}</p>}
        <p className="text-sm">
          AI-generated, original wording; each answer was confirmed by a second, blind AI solve{done.checkedAgainstBook ? ' and checked against pages of your textbook' : ' (no read textbook covers this topic, so no book check)'}.
          {thrown > 0 && ` ${thrown} thrown away (${[done.dropped.disagreed && `${done.dropped.disagreed} failed the re-solve`, done.dropped.copied && `${done.dropped.copied} too close to the original`, done.dropped.invalid && `${done.dropped.invalid} malformed`].filter(Boolean).join(', ')}).`}
        </p>
        <Link to={`/practice/${done.set.id}`} className="mt-1 inline-block font-medium text-primary hover:underline">Practice them now →</Link>
      </Alert>
    )
  }

  if (!open) {
    return <Button size="sm" variant="secondary" onClick={() => setOpen(true)}><Dna className="size-4" /> Make variations</Button>
  }
  return (
    <div className="space-y-3 rounded-xl border-2 border-dashed border-tint-12 bg-tint-12-soft p-4 text-sm">
      <p className="font-semibold text-tint-12">🧬 Make original variations that test the same principle</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kinds of variation">
        {KINDS.map((k) => {
          const on = kinds.includes(k)
          return (
            <button key={k} type="button" aria-pressed={on} onClick={() => setKinds(on ? kinds.filter((x) => x !== k) : [...kinds, k])}
              className={cn('rounded-full border px-3 py-1', on ? 'border-transparent bg-tint-12 font-medium text-surface' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
              {KIND_LABEL[k].emoji} {KIND_LABEL[k].label}
            </button>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="How many">
        <span className="text-ink">How many:</span>
        {[3, 5].map((n) => (
          <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} className={cn('size-8 rounded-full border font-semibold', count === n ? 'border-transparent bg-tint-12 text-surface' : 'border-line bg-surface text-ink')}>{n}</button>
        ))}
      </div>
      <p className="text-xs text-muted">Written by AI in new words (never copied from the original), labelled as AI-generated, and saved under Practice Sets. Each answer is checked by a second AI solve, and against your own textbook pages on this topic when you've read some. Uses your AI provider (two short calls).</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void run()} loading={busy} disabled={!kinds.length}>Write {count} variations</Button>
        <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
