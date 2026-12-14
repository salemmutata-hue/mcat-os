import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Textarea } from '@/components/ui'
import { labelOf, MISTAKE_TYPES } from '@/data/catalog'
import { useData } from '@/data/DataProvider'
import type { Mistake, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { checkDue, masteryCounts, recordTry, stageOf, STAGES, triesOf, writeFix } from './mastery'

/** One mistake on the ladder: the next step, right where you are. */
function Rung({ m, topic, today }: { m: Mistake; topic: Topic | undefined; today: string }) {
  const { repo, invalidate } = useData()
  const [fix, setFix] = useState(m.lesson ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [carded, setCarded] = useState(false)
  const stage = stageOf(m)

  async function run(fn: () => Promise<unknown>) {
    setBusy(true)
    setError(null)
    try {
      await fn()
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="rounded-xl border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className={cn('rounded-full px-2 py-0.5 font-medium', STAGES[stage].tint)}>
          {STAGES[stage].emoji} {STAGES[stage].label}
        </span>
        <span className="text-muted">{labelOf(MISTAKE_TYPES, m.mistake_type)}</span>
        {topic && (
          <Link to={topic.outline_code ? `/content-map/${topic.outline_code}` : `/subjects/${topic.id}`} className="text-primary hover:underline">
            {topic.name}
          </Link>
        )}
        {triesOf(m).length > 0 && (
          <span className="ml-auto flex gap-0.5" aria-label={`${triesOf(m).filter((t) => t.ok).length} of ${triesOf(m).length} tries right`}>
            {triesOf(m).slice(-8).map((t, i) => (
              <span key={i} className={cn('size-2.5 rounded-full', t.ok ? 'bg-tint-5' : 'bg-tint-7')} />
            ))}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm text-ink">{m.description}</p>
      {stage === 0 ? (
        <div className="mt-2 space-y-2">
          <Textarea aria-label="The fix" rows={2} value={fix} onChange={(e) => setFix(e.target.value)} placeholder="The rule that would have stopped this, e.g. “Lineweaver-Burk: same y-intercept = competitive”" />
          <Button size="sm" disabled={!fix.trim() || busy} onClick={() => run(() => repo.updateMistake(m.id, writeFix(fix, today)))}>
            💡 Save the fix
          </Button>
        </div>
      ) : (
        <>
          {m.lesson && <p className="mt-1 rounded-lg bg-tint-6-soft/60 px-2 py-1 text-sm text-ink">💡 {m.lesson}</p>}
          <p className="mt-2 text-xs text-muted">{stage === 1 ? 'Try a fresh question on this (or redo the same one cold). Did you get it right?' : 'A week on: try it again without looking at the fix.'}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => repo.updateMistake(m.id, recordTry(m, true, today)))}>
              ✅ Got it right
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => run(() => repo.updateMistake(m.id, recordTry(m, false, today)))}>
              ❌ Missed again
            </Button>
            {m.lesson && !carded && (
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    await repo.createFlashcards([{ front: m.description, back: m.lesson!, source: 'mistake', source_ref: m.id, topic_id: m.topic_id, deck: 'Mistakes' }])
                    setCarded(true)
                  })
                }
              >
                🃏 Make a flashcard
              </Button>
            )}
            {carded && <span className="self-center text-xs text-muted">✓ Added to the Mistakes deck</span>}
          </div>
        </>
      )}
      {error && <Alert tone="error" className="mt-2">{error}</Alert>}
    </li>
  )
}

/** Mistake to mastery: the ladder with counts, and the mistakes whose next step is due. */
export function MasteryBoard({ mistakes, topics, today }: { mistakes: Mistake[]; topics: Topic[]; today: string }) {
  const counts = masteryCounts(mistakes)
  const total = mistakes.length
  const todo = mistakes
    .filter((m) => stageOf(m) === 0 || checkDue(m, today))
    .sort((a, b) => stageOf(b) - stageOf(a) || (a.review_on ?? '').localeCompare(b.review_on ?? ''))
  const [all, setAll] = useState(false)
  const shown = all ? todo : todo.slice(0, 4)
  const next = mistakes.filter((m) => (stageOf(m) === 1 || stageOf(m) === 2) && !checkDue(m, today)).sort((a, b) => (a.review_on ?? '').localeCompare(b.review_on ?? ''))[0]

  return (
    <Card className="mb-6">
      <CardHeader title="Mistake to mastery" icon={<Trophy className="size-4" />} description="Write the fix, get a fresh try right, then get it right again a week later." />
      <CardBody className="space-y-4 pt-0">
        <ol className="grid grid-cols-4 gap-1.5" aria-label="Mastery ladder">
          {STAGES.map((s, i) => (
            <li key={s.step} className={cn('rounded-xl p-2 text-center', s.tint)}>
              <p className="text-lg leading-none">{s.emoji}</p>
              <p className="mt-1 font-serif text-xl font-semibold tabular-nums">{counts[i]}</p>
              <p className="text-[11px] font-medium sm:text-xs">{s.label}</p>
            </li>
          ))}
        </ol>
        {total > 0 && (
          <div className="flex h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            {STAGES.map((s, i) => counts[i] > 0 && <span key={s.step} className={s.bar} style={{ width: `${(counts[i] / total) * 100}%` }} />)}
          </div>
        )}
        {total === 0 ? (
          <p className="text-sm text-muted">No mistakes yet. Missed questions you log land here.</p>
        ) : todo.length === 0 ? (
          <p className="text-sm text-muted">Nothing to do right now.{next?.review_on ? ` Next try is due ${next.review_on}.` : ''}</p>
        ) : (
          <>
            <ul className="space-y-2">
              {shown.map((m) => (
                <Rung key={m.id} m={m} topic={topics.find((t) => t.id === m.topic_id)} today={today} />
              ))}
            </ul>
            {todo.length > shown.length && (
              <Button size="sm" variant="ghost" onClick={() => setAll(true)}>
                Show all {todo.length}
              </Button>
            )}
          </>
        )}
      </CardBody>
    </Card>
  )
}
