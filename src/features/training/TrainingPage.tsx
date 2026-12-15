import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { TrainingEntry } from '@/data/types'
import { cn } from '@/lib/cn'
import { OUTCOME_LABEL, PREDICT_MIN, readPredict, summarize, takeaway, outcome, type PredictOutcome } from './predict'

/** Question Training: how the training modes (predicting first, …) are going, from your own answers. */
export function TrainingPage() {
  const q = useRepoQuery('training:all', (r) => r.listTraining())
  return (
    <>
      <PageHeader
        title="Question Training"
        description="Modes that train how you answer, not just what you know. Every number here comes from your own answers; patterns show once there are enough of them."
      />
      {q.loading && !q.data ? <Spinner label="Loading your training log" /> : q.error ? <Alert tone="error">{q.error.message}</Alert> : (
        <div className="space-y-4">
          <PredictCard entries={q.data!.filter((e) => e.kind === 'predict')} />
        </div>
      )}
    </>
  )
}

function PredictCard({ entries }: { entries: TrainingEntry[] }) {
  const s = summarize(entries)
  const tip = takeaway(s)
  const order: PredictOutcome[] = ['confirmed', 'rescued', 'misled', 'followed_wrong', 'missed']
  return (
    <Card>
      <CardHeader title="🔮 Predict the Answer" icon={<Sparkles className="size-4" />} description="Turn on “Predict before choices” in any practice set (tutor mode). Write your own answer, reveal the choices, tap the one that matches, then answer." />
      <CardBody className="space-y-4 pt-0">
        {!s.total ? (
          <EmptyState title="No predictions yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>Open a practice set in tutor mode and switch on 🔮 Predict before choices.</EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Questions predicted" value={s.total} />
              <Stat label="Prediction was right" value={s.predictionRight === null ? null : `${s.predictionRight}%`} />
              <Stat label="Right when prediction was right" value={s.rightWhenPredicted === null ? null : `${s.rightWhenPredicted}%`} emptyHint="None yet" />
              <Stat label="Right when it wasn't" value={s.rightWhenNot === null ? null : `${s.rightWhenNot}%`} emptyHint="None yet" />
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium text-ink">Did the choices help or get in the way?</p>
              <div className="flex h-4 overflow-hidden rounded-full" aria-hidden>
                {order.map((o) => s.counts[o] > 0 && <div key={o} className={OUTCOME_LABEL[o].bar} style={{ width: `${(100 * s.counts[o]) / s.total}%` }} />)}
              </div>
              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {order.map((o) => (
                  <li key={o} className={cn('rounded-lg px-3 py-1.5 text-sm', OUTCOME_LABEL[o].tint)}>
                    {OUTCOME_LABEL[o].emoji} <strong>{OUTCOME_LABEL[o].label}: {s.counts[o]}</strong> <span className="opacity-90">· {OUTCOME_LABEL[o].meaning}</span>
                  </li>
                ))}
              </ul>
            </div>
            {tip ? <Alert tone="info" title="What this suggests">{tip}</Alert> : <p className="text-sm text-muted">Patterns show after {PREDICT_MIN} predictions ({s.total} so far).</p>}
            <details>
              <summary className="cursor-pointer text-sm font-medium text-ink">Your recent predictions</summary>
              <ul className="mt-2 space-y-1.5 text-sm">
                {entries.slice(0, 15).map((e) => {
                  const d = readPredict(e)
                  if (!d) return null
                  const o = OUTCOME_LABEL[outcome(d)]
                  return (
                    <li key={e.id} className="flex flex-wrap gap-x-2 border-b border-line pb-1.5">
                      <span className={cn('rounded px-1.5', o.tint)}>{o.emoji} {o.label}</span>
                      <span className="text-ink">“{d.prediction || '(no prediction)'}”</span>
                      <span className="text-muted">{new Date(e.created_at).toLocaleDateString()}</span>
                    </li>
                  )
                })}
              </ul>
            </details>
          </>
        )}
      </CardBody>
    </Card>
  )
}
