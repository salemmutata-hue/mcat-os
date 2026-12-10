import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { analyse } from '@/features/analytics/analysis'
import { areaInfo } from '@/features/knowledge-map/map'
import { cn } from '@/lib/cn'
import { contentGate, GATE_EXAMS, scoreGate } from './readiness'

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** 🚦 Readiness gate: 3 AAMC full-lengths in a row at your goal, and content gaps down to zero. */
export function ReadinessCard({ compact = false }: { compact?: boolean }) {
  const q = useRepoQuery('readiness', async (r) => {
    const [logs, profile, answered, topics] = await Promise.all([r.listScoreLogs(), r.getProfile(), r.listAnsweredPracticeQuestions(), r.listTopics()])
    return { logs, target: profile?.target_score ?? null, answered, topics }
  })
  if (q.loading && !q.data) return <Spinner label="Checking your readiness" />
  if (q.error && !q.data) return <Alert tone="error">{q.error.message}</Alert>
  const { logs, target, answered, topics } = q.data!
  const a = analyse(answered)
  const groups = [...a.areas, ...a.fewAreas]
  const info = new Map(CONTENT_CATEGORIES.map((c) => [c.code, areaInfo(c.code, groups, topics)]))
  const scores = scoreGate(logs, target)
  const content = contentGate(info)
  const ready = scores.pass && content.pass
  const light = (pass: boolean) => (pass ? '🟢' : '🔴')

  return (
    <Card className={cn(ready && 'border-2 border-primary')}>
      <CardHeader
        title={ready ? '🚦 Readiness gate: you are through! 🎉' : '🚦 Readiness gate'}
        description="Two checks from your own records before test day: your last 3 AAMC full-lengths all at your goal, and no content gaps left."
      />
      <CardBody className="space-y-4 pt-0">
        <section className="space-y-2">
          <p className="text-sm font-semibold text-ink">{light(scores.pass)} Last {GATE_EXAMS} AAMC full-lengths at your goal{target != null ? ` (${target})` : ''}: {scores.atGoal}/{GATE_EXAMS}</p>
          {target == null ? (
            <p className="text-sm text-muted">Set a target score in <Link to="/settings" className="text-primary underline">Settings</Link> to use this check.</p>
          ) : scores.recent.length === 0 ? (
            <p className="text-sm text-muted">No AAMC full-lengths in your <Link to="/scores" className="text-primary underline">Score Log</Link> yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: GATE_EXAMS }, (_, i) => scores.recent[i - (GATE_EXAMS - scores.recent.length)] ?? null).map((l, i) => (
                <div key={i} className={cn('min-w-24 rounded-lg p-2 text-center text-sm', !l ? 'border border-dashed border-line text-muted' : l.total >= target ? 'bg-primary-soft text-primary' : 'bg-danger-soft text-danger')}>
                  {l ? <><p className="text-lg font-bold tabular-nums">{l.total}</p><p className="text-xs">{fmtDay(l.taken_on)}</p></> : <p className="py-2 text-xs">Not taken</p>}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-2">
          <p className="text-sm font-semibold text-ink">{light(content.pass)} Content gaps: {content.gaps.length} of {content.total} areas</p>
          {content.pass ? (
            <p className="text-sm text-muted">Every AAMC area is reviewed and none is weak in your answers.</p>
          ) : (
            <>
              <p className="text-xs text-muted">{content.weak} weak in your answers (40%+ missed, 5+ answers) · {content.notReviewed} not reviewed yet (no learned topics and too few answers to judge).</p>
              <ul className="divide-y divide-line rounded-lg border border-line">
                {content.gaps.slice(0, compact ? 5 : 12).map((g) => (
                  <li key={g.code} className="flex gap-2 px-3 py-2 text-sm">
                    <span aria-hidden>{g.kind === 'weak' ? '🔥' : '📖'}</span>
                    <span className="min-w-0 flex-1">
                      <span className="text-ink"><strong>{g.code}</strong> {g.title}</span>
                      <span className="block text-xs text-muted">{g.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {content.gaps.length > (compact ? 5 : 12) && <p className="text-xs text-muted">and {content.gaps.length - (compact ? 5 : 12)} more on the <Link to="/knowledge-map" className="text-primary underline">Knowledge Map</Link>.</p>}
            </>
          )}
        </section>
        <p className="text-xs text-muted">A check of what you logged, not a prediction. CARS has no content areas, so it counts only in your scores.</p>
      </CardBody>
    </Card>
  )
}
