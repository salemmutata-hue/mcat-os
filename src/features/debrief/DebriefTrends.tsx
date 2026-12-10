import { Card, CardBody, CardHeader } from '@/components/ui'
import type { DebriefItem, ScoreLog } from '@/data/types'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, type ColorId } from '@/lib/personalize'
import { byExam, findings, KINDS, PICKS } from './debrief'

/** Debrief trends across full-lengths: kinds of misses per exam and why wrong answers got picked. */
export function DebriefTrends({ logs, items }: { logs: ScoreLog[]; items: DebriefItem[] }) {
  const exams = byExam(logs, items)
  if (!exams.length) return null
  const lines = findings(exams)
  const withPick = items.filter((i) => i.pick_reason)
  return (
    <Card>
      <CardHeader title="🔎 Debrief trends" description="From the misses you sorted in your full-length debriefs." />
      <CardBody className="space-y-4 pt-0">
        <ul className="space-y-2">
          {exams.map((e) => (
            <li key={e.log.id}>
              <p className="text-sm text-ink">{e.log.exam_name} <span className="text-muted">· {e.items.length} misses</span></p>
              <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={e.kinds.map((k) => `${k.n} ${k.id}`).join(', ')}>
                {e.kinds.filter((k) => k.n).map((k) => {
                  const meta = KINDS.find((x) => x.id === k.id)!
                  return <div key={k.id} className={COLOR_CLASS[meta.tint as ColorId].dot} style={{ width: `${(k.n / e.items.length) * 100}%` }} title={`${meta.label}: ${k.n}`} />
                })}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {KINDS.map((k) => <span key={k.id} className="inline-flex items-center gap-1"><span className={cn('size-2.5 rounded-full', COLOR_CLASS[k.tint as ColorId].dot)} />{k.emoji} {k.label}</span>)}
        </div>
        {withPick.length > 0 && (
          <div>
            <p className="text-sm font-medium text-ink">Why you picked wrong answers</p>
            <ul className="mt-1 space-y-1">
              {PICKS.map((p) => ({ p, n: withPick.filter((i) => i.pick_reason === p.id).length })).filter((x) => x.n).sort((a, b) => b.n - a.n).map(({ p, n }) => (
                <li key={p.id} className="flex items-center gap-2 text-sm">
                  <span className="w-48 shrink-0 text-ink">{p.emoji} {p.label}</span>
                  <span className="h-2 rounded-full bg-accent" style={{ width: `${Math.max(6, (n / withPick.length) * 100)}%`, maxWidth: '50%' }} />
                  <span className="tabular-nums text-muted">{n}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {lines.length > 0 ? (
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        ) : (
          <p className="text-xs text-muted">Tips show once you've sorted 5 or more misses.</p>
        )}
      </CardBody>
    </Card>
  )
}
