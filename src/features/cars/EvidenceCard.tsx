import { Pin } from 'lucide-react'
import { useState } from 'react'
import { Card, CardBody, CardHeader, RateBar } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { proportion } from '@/lib/stats'
import { cn } from '@/lib/cn'
import { evidenceModeOn, evidenceStats, setEvidenceMode, VERDICT_LABEL } from './evidence'

const BAR: Record<string, string> = { matched: 'bg-tint-5', partly: 'bg-tint-2', elsewhere: 'bg-tint-4', unknown: 'bg-muted' }

/** Evidence mode on the CARS page: the switch, and accuracy by how well your evidence matched. */
export function EvidenceCard() {
  const [on, setOn] = useState(evidenceModeOn)
  const q = useRepoQuery('training:evidence:on', (r) => r.listTraining('evidence'))
  const stats = evidenceStats(q.data ?? [])
  return (
    <Card>
      <CardHeader title="📌 Evidence mode" icon={<Pin className="size-4" />} description="In tutor mode, mark the passage lines that prove your answer before you can submit. In review, your lines are compared with the lines behind the correct answer." />
      <CardBody className="space-y-3 pt-0">
        <button type="button" aria-pressed={on} onClick={() => { setEvidenceMode(!on); setOn(!on) }}
          className={cn('rounded-full border px-3 py-1 text-sm', on ? 'border-transparent bg-tint-4-soft font-medium text-tint-4' : 'border-line text-muted hover:bg-surface-2')}>
          📌 Evidence mode: {on ? 'on' : 'off'}
        </button>
        {q.error ? (
          <p className="text-xs text-muted">Could not load your evidence log: {q.error.message}</p>
        ) : stats.questions === 0 ? (
          <p className="text-sm text-muted">No questions answered with evidence yet. Turn it on, then do a CARS passage in tutor mode.</p>
        ) : (
          <>
            <p className="text-sm text-ink">{stats.questions} question{stats.questions === 1 ? '' : 's'} with evidence · {stats.linesPerQuestion} line{stats.linesPerQuestion === 1 ? '' : 's'} marked on average. Accuracy when your evidence…</p>
            <div className="space-y-2">
              {stats.byVerdict.filter((v) => v.n > 0).map((v) => (
                <RateBar key={v.verdict} min={5} bar={BAR[v.verdict]} label={`${VERDICT_LABEL[v.verdict].emoji} ${VERDICT_LABEL[v.verdict].label}`} p={proportion(v.correct, v.n)} />
              ))}
            </div>
            <p className="text-[11px] text-muted">Lines matched by shared words with the explanation, not by AI. Rates show once there are 5 answers in a row.</p>
          </>
        )}
      </CardBody>
    </Card>
  )
}
