import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { sectionShort } from '@/features/exam/exam'
import { cn } from '@/lib/cn'
import { MIN_ANSWERS_TO_PREDICT, PREDICT_SECTIONS, type Prediction } from './predict'

const fmt = (lo: number, hi: number) => (lo === hi ? String(lo) : `${lo}–${hi}`)
const TINT = ['bg-tint-1-soft text-tint-1', 'bg-tint-2-soft text-tint-2', 'bg-tint-3-soft text-tint-3', 'bg-tint-4-soft text-tint-4']

/** The predicted score, always labelled as an estimate. */
export function PredictionCard({ p, className }: { p: Prediction; className?: string }) {
  const any = PREDICT_SECTIONS.some((s) => p.sections[s])
  return (
    <Card className={className}>
      <CardHeader
        title="🔮 Predicted score (estimate)"
        description={
          p.calibratedWith
            ? `From your last 60 days of practice, tuned to how your ${p.calibratedWith} logged AAMC score${p.calibratedWith === 1 ? '' : 's'} compared with your practice then. An estimate, not an AAMC score.`
            : 'From your last 60 days of practice on a simple percent-to-scale mapping. An estimate, not an AAMC score. Log AAMC scores to tune it to you.'
        }
      />
      <CardBody className="space-y-3 pt-0 text-sm">
        {p.total ? (
          <p className="text-ink"><span className="font-serif text-3xl font-semibold">{fmt(p.total.lo, p.total.hi)}</span><span className="text-muted"> · most likely around {p.total.score}</span></p>
        ) : (
          <p className="text-muted">{any ? 'A total needs all four sections.' : `Answer at least ${MIN_ANSWERS_TO_PREDICT} questions in a section to see its prediction.`}</p>
        )}
        <ul className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
          {PREDICT_SECTIONS.map((s, i) => {
            const x = p.sections[s]
            return (
              <li key={s} className={cn('rounded-lg p-2.5', x ? TINT[i] : 'bg-surface-2 text-muted')}>
                <p className="text-xs font-medium">{sectionShort(s)}</p>
                <p className="text-lg font-semibold tabular-nums">{x ? fmt(x.lo, x.hi) : '—'}</p>
                <p className="text-xs">{x ? `${Math.round(x.accuracy * 100)}% of last ${x.answers}` : `Needs ${MIN_ANSWERS_TO_PREDICT}+ answers`}</p>
              </li>
            )
          })}
        </ul>
        {!p.calibratedWith && <p className="text-xs text-muted"><Link to="/scores" className="text-primary hover:underline">Log an AAMC full-length</Link> to make this fit you better.</p>}
      </CardBody>
    </Card>
  )
}
