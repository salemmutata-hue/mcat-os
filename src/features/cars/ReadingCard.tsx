import { Gauge } from 'lucide-react'
import { Card, CardBody, CardHeader, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { pct } from '@/features/analytics/analysis'
import { cn } from '@/lib/cn'
import { MIN_PASSAGES, readingEntries, readingSummary, recommendations } from './reading'

const fmtSecs = (s: number | null) => (s == null ? null : s >= 90 ? `${(s / 60).toFixed(1)} min` : `${Math.round(s)} s`)

/** Reading performance from timed CARS passages: the numbers, recent passages and recommendations. */
export function ReadingCard() {
  const q = useRepoQuery('training:reading', (r) => r.listTraining('reading'))
  const list = readingEntries(q.data ?? [])
  const s = readingSummary(list)
  const recs = recommendations(list)
  const recent = list.slice(-6).reverse()
  return (
    <Card>
      <CardHeader title="📈 Reading performance" icon={<Gauge className="size-4" />} description="From timed CARS passages (including the daily passage): reading time before your first answer, how often you went back, highlights and time per question." />
      <CardBody className="space-y-4 pt-0">
        {q.error ? (
          <p className="text-xs text-muted">Could not load your reading log: {q.error.message}</p>
        ) : !list.length ? (
          <p className="text-sm text-muted">No timed CARS passages tracked yet. Do today’s passage or any CARS set as a timed test; tracking starts from now.</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Reading time" value={fmtSecs(s.readSeconds)} sub={s.readPer100 != null ? `${Math.round(s.readPer100)} s per 100 words` : undefined} emptyHint="—" />
              <Stat label="Revisits a passage" value={s.revisits == null ? null : s.revisits.toFixed(1)} sub="times you went back to a question" />
              <Stat label="Highlights a passage" value={s.highlights == null ? null : s.highlights.toFixed(1)} />
              <Stat label="Time per question" value={fmtSecs(s.questionSeconds)} sub={`median · ${s.questions ? pct(s.correct / s.questions) : '–'} right`} />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-ink">What to work on</p>
              {recs.length ? (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {recs.map((r) => (
                    <li key={r.id} className="rounded-xl border border-line bg-surface-2 p-3">
                      <p className="text-sm font-medium text-ink">{r.emoji} {r.title}</p>
                      <p className="mt-1 text-xs text-muted">{r.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Recommendations start after {MIN_PASSAGES} tracked passages ({list.length} so far).</p>
              )}
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-ink">Recent passages</p>
              <ul className="divide-y divide-line text-xs">
                {recent.map((p, i) => {
                  const answered = p.questions.filter((x) => x.correct != null)
                  const right = answered.filter((x) => x.correct).length
                  return (
                    <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5 text-muted">
                      <span className="min-w-0 flex-1 truncate text-ink">{p.setTitle}</span>
                      <span>📖 {fmtSecs(p.readSeconds) ?? '–'}</span>
                      <span>🔁 {p.revisits}</span>
                      <span>🖍️ {p.highlights}</span>
                      <span className={cn(answered.length && right / answered.length < 0.5 && 'font-medium text-danger')}>{right}/{answered.length}</span>
                      {p.level ? <span className="rounded-full bg-tint-4-soft px-1.5 text-tint-4">L{p.level}</span> : null}
                    </li>
                  )
                })}
              </ul>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  )
}
