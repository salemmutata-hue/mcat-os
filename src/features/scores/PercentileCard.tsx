import { Card, CardBody, CardHeader } from '@/components/ui'
import { PERCENTILE_SOURCE, percentileLabel, totalPercentile } from '@/data/aamcPercentiles'
import type { ScoreLog } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'

/** "74th percentile · " for a Stat sub line, or nothing. */
export function pctText(p: number | null): string {
  const l = percentileLabel(p)
  return l ? `${l} percentile · ` : ''
}

const LO = 472
const HI = 528
const at = (score: number) => ((score - LO) / (HI - LO)) * 100

/**
 * Where your latest, best and target totals sit on the AAMC percentile scale.
 * The bands and every number come from AAMC's published table.
 */
export function PercentileCard({ latest, best, target }: { latest: ScoreLog | null; best: ScoreLog | null; target: number | null }) {
  const marks = [
    latest && { key: 'latest', label: 'Latest', score: latest.total, cls: 'bg-primary text-primary-ink' },
    best && best.id !== latest?.id && { key: 'best', label: 'Best', score: best.total, cls: 'bg-tint-5 text-surface' },
    target != null && { key: 'target', label: 'Target', score: target, cls: 'bg-accent text-surface' },
  ].filter((m): m is { key: string; label: string; score: number; cls: string } => !!m && totalPercentile(m.score) != null)
  const bands = [
    { from: 472, to: 490, label: 'below 20th', cls: 'bg-tint-4/40' },
    { from: 490, to: 500, label: '20th–48th', cls: 'bg-tint-2/40' },
    { from: 500, to: 510, label: '48th–79th', cls: 'bg-tint-6/40' },
    { from: 510, to: 520, label: '79th–97th', cls: 'bg-tint-1/40' },
    { from: 520, to: 528, label: '97th+', cls: 'bg-tint-5/40' },
  ]
  const stale = todayKey() > PERCENTILE_SOURCE.validUntil
  return (
    <Card>
      <CardHeader title="🏔️ AAMC percentiles" description={`How a total would rank among real MCAT takers: the share of scores at or below it (${PERCENTILE_SOURCE.inEffect}). Practice-exam scores are estimates, so their ranks are too.`} />
      <CardBody className="space-y-3 pt-0">
        {marks.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {marks.map((m) => (
              <div key={m.key} className="rounded-xl bg-surface-2 p-2.5 text-center">
                <p className="text-xs text-muted">{m.label} · {m.score}</p>
                <p className="text-xl font-bold text-ink">{percentileLabel(totalPercentile(m.score))}</p>
                <p className="text-[11px] text-muted">percentile</p>
              </div>
            ))}
          </div>
        )}
        <div className="relative pt-7">
          {marks.map((m) => (
            <span key={m.key} className={cn('absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 py-0.5 text-[11px] font-semibold', m.cls)} style={{ left: `${at(m.score)}%` }}>{m.label}</span>
          ))}
          <div className="relative flex h-5 overflow-hidden rounded-full">
            {bands.map((b) => <span key={b.from} className={b.cls} style={{ width: `${((b.to - b.from) / (HI - LO)) * 100}%` }} title={`${b.from}–${b.to}: ${b.label} percentile`} />)}
            {marks.map((m) => <span key={m.key} className="absolute inset-y-0 w-1 -translate-x-1/2 bg-ink" style={{ left: `${at(m.score)}%` }} />)}
          </div>
          <div className="relative mt-1 h-4 text-[11px] text-muted" aria-hidden>
            {[472, 490, 500, 510, 520, 528].map((v) => <span key={v} className={cn('absolute', v === LO ? '' : v === HI ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: `${at(v)}%` }}>{v}</span>)}
          </div>
          <div className="relative h-4 text-[11px] text-muted" aria-hidden>
            {[490, 500, 510, 520].map((v) => <span key={v} className="absolute -translate-x-1/2" style={{ left: `${at(v)}%` }}>{percentileLabel(totalPercentile(v))}</span>)}
          </div>
        </div>
        <p className="text-xs text-muted">Source: {PERCENTILE_SOURCE.title}, {PERCENTILE_SOURCE.basis}.{stale && ' This table has been replaced by AAMC (new tables come out every May 1); ranks may be out of date.'}</p>
      </CardBody>
    </Card>
  )
}
