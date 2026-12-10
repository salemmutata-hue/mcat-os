import { useEffect, useMemo, useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { confetti } from '@/features/fun/confetti'
import { DataChart } from './DataChart'
import { cleanHistory, dailyDrill, streak, type DrillHistory, type DrillItem } from './generate'

const KIND_LABEL: Record<DrillItem['kind'], { emoji: string; label: string; tone: string }> = {
  graph: { emoji: '📈', label: 'Graph', tone: 'bg-tint-1-soft text-tint-1' },
  table: { emoji: '🧮', label: 'Table', tone: 'bg-tint-5-soft text-tint-5' },
  design: { emoji: '🧪', label: 'Experiment design', tone: 'bg-tint-2-soft text-tint-2' },
  stats: { emoji: '📊', label: 'Statistics', tone: 'bg-tint-4-soft text-tint-4' },
}

/** Daily experiment & data drills: six original items a day, the same on every device. */
export function DataDrillsPage() {
  const { repo } = useData()
  const today = todayKey()
  const items = useMemo(() => dailyDrill(today), [today])
  const q = useRepoQuery('data-drills', async (r) => cleanHistory((await r.getProfile())?.preferences?.dataDrills))
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [history, setHistory] = useState<DrillHistory | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (q.data && history === null) setHistory(q.data)
  }, [q.data, history])

  const answered = items.filter((i) => picked[i.id] != null)
  const correct = answered.filter((i) => picked[i.id] === i.answer).length
  const finished = answered.length === items.length

  useEffect(() => {
    if (!finished || !history || history[today]) return
    const next = { ...history, [today]: { n: items.length, correct } }
    setHistory(next)
    if (correct >= items.length - 1) confetti()
    savePreference(repo, 'dataDrills', next).catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
  }, [finished, history, today, items.length, correct, repo])

  if (q.loading && !history) return <Spinner label="Loading today's drill" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const h = history ?? {}
  const days = Object.entries(h).sort(([a], [b]) => a.localeCompare(b))
  const last14 = days.slice(-14)
  const done = h[today]

  return (
    <>
      <PageHeader
        title="Experiment & Data Drills"
        description="Six quick items a day on reading graphs and tables, experiment design and statistics (AAMC Skills 3 and 4). Written by the app from its own templates: original practice, not AAMC questions. Raw percent right, not a scaled score."
      />
      {saveError && <Alert tone="error">Couldn't save today's result to your account: {saveError}</Alert>}
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {items.map((it, idx) => {
            const k = KIND_LABEL[it.kind]
            const mine = picked[it.id]
            const shown = mine != null
            return (
              <Card key={it.id}>
                <CardBody className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-muted">{idx + 1}/{items.length}</span>
                    <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', k.tone)}>{k.emoji} {k.label}</span>
                    <Badge>Skill {it.skill}</Badge>
                  </div>
                  {it.setup && <p className="rounded-lg bg-surface-2 p-3 text-sm text-ink">{it.setup}</p>}
                  {it.chart && <DataChart chart={it.chart} />}
                  {it.table && (
                    <div className="overflow-x-auto">
                      <table className="text-sm">
                        <caption className="mb-1 text-left text-sm font-semibold text-ink">{it.table.caption}</caption>
                        <thead><tr>{it.table.headers.map((c) => <th key={c} className="border-b border-line px-3 py-1.5 text-left text-muted">{c}</th>)}</tr></thead>
                        <tbody>{it.table.rows.map((row, ri) => <tr key={ri}>{row.map((c, ci) => <td key={ci} className="border-b border-line px-3 py-1.5 tabular-nums text-ink">{c}</td>)}</tr>)}</tbody>
                      </table>
                    </div>
                  )}
                  <p className="font-medium text-ink">{it.prompt}</p>
                  <div className="grid gap-2">
                    {it.choices.map((c, ci) => {
                      const right = ci === it.answer
                      return (
                        <button
                          key={ci} type="button" disabled={shown} onClick={() => setPicked({ ...picked, [it.id]: ci })}
                          className={cn(
                            'rounded-lg border-2 px-3 py-2 text-left text-sm transition',
                            !shown && 'border-line text-ink hover:bg-surface-2',
                            shown && right && 'border-primary bg-primary-soft text-primary',
                            shown && !right && ci === mine && 'border-danger bg-danger-soft text-danger',
                            shown && !right && ci !== mine && 'border-line text-muted',
                          )}
                        >
                          <span className="mr-2 font-semibold">{'ABCD'[ci]}.</span>{c}
                        </button>
                      )
                    })}
                  </div>
                  {shown && (
                    <p className={cn('rounded-lg p-3 text-sm', mine === it.answer ? 'bg-primary-soft text-ink' : 'bg-danger-soft text-ink')}>
                      {mine === it.answer ? '✅ Right. ' : `❌ The answer is ${'ABCD'[it.answer]}. `}{it.explain}
                    </p>
                  )}
                </CardBody>
              </Card>
            )
          })}
        </div>

        <div className="order-first space-y-4 @4xl:order-none">
          <Card>
            <CardHeader title="🔥 Your drills" />
            <CardBody className="space-y-3 pt-0">
              <p className="text-sm text-ink">
                Today: {done ? <strong>{done.correct}/{done.n} right ✓</strong> : `${answered.length}/${items.length} answered`}
              </p>
              <p className="text-sm text-ink">Streak: <strong>{streak(h, today)}</strong> day{streak(h, today) === 1 ? '' : 's'}</p>
              {last14.length > 0 ? (
                <div>
                  <p className="mb-1 text-xs text-muted">Last {last14.length} drill days (percent right)</p>
                  <div className="flex h-20 items-end gap-1" role="img" aria-label={last14.map(([d, v]) => `${d}: ${v.correct} of ${v.n}`).join(', ')}>
                    {last14.map(([d, v]) => (
                      <div key={d} className="flex-1 rounded-t bg-tint-2" style={{ height: `${Math.max(6, (v.correct / v.n) * 100)}%` }} title={`${d}: ${v.correct}/${v.n}`} />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted">Finish today's six to start your streak.</p>
              )}
              {!done && answered.length > 0 && <Button variant="ghost" size="sm" onClick={() => setPicked({})}>Start over</Button>}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  )
}
