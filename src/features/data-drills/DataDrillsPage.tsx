import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { confetti } from '@/features/fun/confetti'
import { DataChart } from './DataChart'
import { cleanHistory, dailyDrill, dayResult, isComplete, kindTrends, streak, type DrillHistory, type DrillItem, type DrillKind } from './generate'
import { LESSONS, lessonFor, type Lesson } from './lessons'

const KIND_LABEL: Record<DrillKind, { emoji: string; label: string; tone: string; bar: string }> = {
  graph: { emoji: '📈', label: 'Graph', tone: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1' },
  table: { emoji: '🧮', label: 'Table', tone: 'bg-tint-5-soft text-tint-5', bar: 'bg-tint-5' },
  design: { emoji: '🧪', label: 'Experiment design', tone: 'bg-tint-2-soft text-tint-2', bar: 'bg-tint-2' },
  stats: { emoji: '📊', label: 'Statistics', tone: 'bg-tint-4-soft text-tint-4', bar: 'bg-tint-4' },
}
const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** Daily experiment & data drills: six original items a day, the same on every device, with your answers kept. */
export function DataDrillsPage() {
  const { repo } = useData()
  const today = todayKey()
  const items = useMemo(() => dailyDrill(today), [today])
  const q = useRepoQuery('data-drills', async (r) => cleanHistory((await r.getProfile())?.preferences?.dataDrills))
  const [history, setHistory] = useState<DrillHistory | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [openDay, setOpenDay] = useState<string | null>(null)

  useEffect(() => {
    if (q.data && history === null) setHistory(q.data)
  }, [q.data, history])

  if (q.loading && !history) return <Spinner label="Loading today's drill" />
  if (q.error && !history) return <Alert tone="error">{q.error.message}</Alert>
  const h = history ?? {}
  const picks = h[today]?.picks ?? {}
  const legacyDone = !!h[today] && !h[today].picks
  const answered = items.filter((i) => picks[i.id] != null)

  function save(next: DrillHistory) {
    setHistory(next)
    setSaveError(null)
    savePreference(repo, 'dataDrills', next).catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
  }

  function pick(item: DrillItem, choice: number) {
    if (picks[item.id] != null) return
    const day = dayResult(today, { ...picks, [item.id]: choice })
    save({ ...h, [today]: day })
    if (isComplete(day) && day.correct >= day.n - 1) confetti()
  }

  const days = Object.entries(h).filter(([, d]) => isComplete(d)).sort(([a], [b]) => a.localeCompare(b))
  const last14 = days.slice(-14)
  const past = Object.keys(h).filter((d) => d < today).sort().reverse()
  const trends = kindTrends(h)
  const todayDone = isComplete(h[today])

  return (
    <>
      <PageHeader
        title="Experiment & Data Drills"
        description="Six quick items a day on reading graphs and tables, experiment design and statistics (AAMC Skills 3 and 4). Written by the app from its own templates: original practice, not AAMC questions. Raw percent right, not a scaled score."
      />
      {saveError && <Alert tone="error" className="mb-4">Couldn't save to your account: {saveError}</Alert>}
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          {legacyDone && <Alert tone="info">You finished today's drill before answers were saved, so your picks aren't shown. Your score is kept.</Alert>}
          {items.map((it, idx) => (
            <DrillCard key={it.id} item={it} index={idx} total={items.length} mine={picks[it.id]} onPick={legacyDone ? undefined : (c) => pick(it, c)} />
          ))}
        </div>

        <div className="order-first space-y-4 @4xl:order-none">
          <Card>
            <CardHeader title="🔥 Your drills" />
            <CardBody className="space-y-3 pt-0">
              <p className="text-sm text-ink">
                Today: {todayDone ? <strong>{h[today].correct}/{h[today].n} right ✓</strong> : `${answered.length}/${items.length} answered`}
              </p>
              <p className="text-sm text-ink">Streak: <strong>{streak(h, today)}</strong> day{streak(h, today) === 1 ? '' : 's'}</p>
              {last14.length > 0 ? (
                <div>
                  <p className="mb-1 text-xs text-muted">Last {last14.length} finished day{last14.length === 1 ? '' : 's'} (percent right)</p>
                  <div className="flex h-24 items-end gap-1.5" role="img" aria-label={last14.map(([d, v]) => `${d}: ${v.correct} of ${v.n}`).join(', ')}>
                    {last14.map(([d, v]) => {
                      const pct = Math.round((v.correct / v.n) * 100)
                      return (
                        <div key={d} className="flex h-full w-7 flex-col items-center justify-end gap-0.5" title={`${fmtDay(d)}: ${v.correct}/${v.n}`}>
                          <span className="text-[10px] tabular-nums text-muted">{pct}</span>
                          <div className="w-full rounded-t bg-tint-2" style={{ height: `${Math.max(4, pct * 0.7)}%` }} />
                          <span className="text-[9px] text-muted">{d.slice(8)}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-muted">Finish today's six to start your streak.</p>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="📊 By kind of item" description="From the days saved with your answers. Last 7 drill days in brackets." />
            <CardBody className="space-y-2 pt-0">
              {trends.every((t) => !t.total) ? (
                <p className="text-sm text-muted">Answer a few items to see which kinds you're strongest at.</p>
              ) : (
                trends.map((t) => (
                  <div key={t.kind}>
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="text-ink">{KIND_LABEL[t.kind].emoji} {KIND_LABEL[t.kind].label}</span>
                      <span className="tabular-nums text-muted">{t.total ? `${Math.round((t.right / t.total) * 100)}% · ${t.right}/${t.total}` : '–'}{t.recentTotal ? ` (${Math.round((t.recentRight / t.recentTotal) * 100)}%)` : ''}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className={cn('h-full rounded-full', KIND_LABEL[t.kind].bar)} style={{ width: `${t.total ? (t.right / t.total) * 100 : 0}%` }} />
                    </div>
                  </div>
                ))
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="📚 How to work each kind" description="Short lessons. Each answer also links to the one it needs." />
            <CardBody className="space-y-2 pt-0">
              {LESSONS.map((l) => <LessonBox key={l.id} lesson={l} />)}
            </CardBody>
          </Card>

          <Link to="/research" className="block rounded-xl border border-line bg-tint-3-soft px-4 py-3 text-sm text-ink hover:ring-2 hover:ring-primary/30">
            🔭 <strong>Go deeper:</strong> the Research Room takes one study through all ten steps, from research question to the next experiment.
          </Link>

          <Card>
            <CardHeader title="🗂️ Past drills" description="Every day you did is kept. Open one to go over it." />
            <CardBody className="space-y-2 pt-0">
              {past.length === 0 ? (
                <p className="text-sm text-muted">Your past days show up here from tomorrow.</p>
              ) : (
                <ul className="space-y-1">
                  {past.slice(0, 60).map((d) => (
                    <li key={d}>
                      <button type="button" onClick={() => setOpenDay(openDay === d ? null : d)} aria-expanded={openDay === d}
                        className="flex w-full items-center justify-between rounded-lg border border-line px-3 py-1.5 text-left text-sm hover:bg-surface-2">
                        <span className="text-ink">{fmtDay(d)}</span>
                        <span className="tabular-nums text-muted">{h[d].correct}/{h[d].n}{isComplete(h[d]) ? '' : ' · unfinished'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      {openDay && h[openDay] && (
        <section className="mt-6 space-y-4" aria-label={`Drill for ${fmtDay(openDay)}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-ink">{fmtDay(openDay)}: {h[openDay].correct}/{h[openDay].n} right</h2>
            <Button variant="ghost" size="sm" onClick={() => setOpenDay(null)}>Close</Button>
          </div>
          {!h[openDay].picks && <p className="text-sm text-muted">This day was saved before answers were kept, so only the questions and explanations are shown.</p>}
          {dailyDrill(openDay).map((it, idx, all) => (
            <DrillCard key={it.id} item={it} index={idx} total={all.length} mine={h[openDay].picks?.[it.id]} reveal />
          ))}
        </section>
      )}
    </>
  )
}

function DrillCard({ item: it, index, total, mine, onPick, reveal }: { item: DrillItem; index: number; total: number; mine: number | undefined; onPick?: (c: number) => void; reveal?: boolean }) {
  const k = KIND_LABEL[it.kind]
  const shown = mine != null || !!reveal || !onPick
  const lesson = lessonFor(it)
  return (
    <Card>
      <CardBody className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-muted">{index + 1}/{total}</span>
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', k.tone)}>{k.emoji} {k.label}</span>
          <Badge>Skill {it.skill}</Badge>
          {mine != null && <span className="ml-auto text-xs font-medium text-muted">Done ✓</span>}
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
                key={ci} type="button" disabled={shown} onClick={() => onPick?.(ci)}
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
          <div className="space-y-2">
            <p className={cn('rounded-lg p-3 text-sm text-ink', mine == null ? 'bg-surface-2' : mine === it.answer ? 'bg-primary-soft' : 'bg-danger-soft')}>
              {mine == null ? `The answer is ${'ABCD'[it.answer]}. ` : mine === it.answer ? '✅ Right. ' : `❌ The answer is ${'ABCD'[it.answer]}. `}{it.explain}
            </p>
            <LessonBox lesson={lesson} compact />
          </div>
        )}
      </CardBody>
    </Card>
  )
}

function LessonBox({ lesson, compact }: { lesson: Lesson; compact?: boolean }) {
  return (
    <details className="rounded-lg border border-line text-sm">
      <summary className="cursor-pointer px-3 py-2 font-medium text-ink">{compact ? `How to work it: ${lesson.title}` : lesson.title}</summary>
      <div className="space-y-2 border-t border-line px-3 py-2">
        <ol className="list-decimal space-y-1 pl-5 text-ink">{lesson.steps.map((s) => <li key={s}>{s}</li>)}</ol>
        <p className="rounded-md bg-accent-soft px-2 py-1 text-ink"><strong>Trap:</strong> {lesson.trap}</p>
        <p className="text-xs text-muted">
          Want more? <Link to={`/tutor?ask=${encodeURIComponent(lesson.ask)}`} className="text-primary hover:underline">Ask the AI Tutor</Link> (it answers from your books), or go over the research methods and data chapters in your Psych/Soc and Bio review books.
        </p>
      </div>
    </details>
  )
}
