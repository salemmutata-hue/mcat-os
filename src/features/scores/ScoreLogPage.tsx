import { Pencil, Trash2, Trophy } from 'lucide-react'
import { PredictionCard } from './PredictionCard'
import { PercentileCard, pctText } from './PercentileCard'
import { percentileLabel, sectionPercentile, totalPercentile } from '@/data/aamcPercentiles'
import { predictScore } from './predict'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner, Stat, Textarea } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewScoreLog, ScoreLog } from '@/data/types'
import { todayKey } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { SECTIONS, summarize, sumSections, type SectionKey } from './scores'
import { DebriefTrends } from '@/features/debrief/DebriefTrends'
import { ReadinessCard } from '@/features/readiness/ReadinessCard'
import { STATUS_LABEL, statusOf } from '@/features/debrief/debrief'

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

/** Score Log: full-length scores you type in, a trend against your target, and section averages. */
export function ScoreLogPage() {
  const q = useRepoQuery('scores', async (r) => {
    const [logs, profile, answered, debrief] = await Promise.all([
      r.listScoreLogs(), r.getProfile(), r.listAnsweredPracticeQuestions(),
      // Before migration 002600 there is no debrief table: the rest of the page still works.
      r.listDebriefItems().catch((e: unknown) => (e instanceof Error ? e : new Error(String(e)))),
    ])
    return { logs, target: profile?.target_score ?? null, prediction: predictScore(answered, logs, todayKey()), debrief }
  })
  const [editing, setEditing] = useState<ScoreLog | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)
  const remove = useMutation((r, id: string) => r.deleteScoreLog(id))

  if (q.loading && !q.data) return <Spinner label="Loading your scores" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const { logs, target, prediction, debrief } = q.data!
  const debriefItems = debrief instanceof Error ? null : debrief
  const s = summarize(logs, target)

  return (
    <>
      <PageHeader
        title="Score Log"
        description="Type in your full-length practice exam scores (AAMC or other companies) to see your trend against your target. Your trend shows only the scores you enter. The predicted score is a labelled estimate from your practice."
      />
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Latest" value={s.latest?.total ?? null} sub={s.latest ? `${pctText(totalPercentile(s.latest.total))}${s.latest.exam_name}${s.change != null ? ` · ${signed(s.change)} vs before` : ''}` : undefined} emptyHint="No scores yet" />
        <Stat label="Best" value={s.best?.total ?? null} sub={s.best ? `${pctText(totalPercentile(s.best.total))}${s.best.exam_name}` : undefined} emptyHint="No scores yet" />
        <Stat label="Recent average" value={s.recentAverage} sub={s.count ? `Last ${Math.min(3, s.count)} exam${s.count === 1 ? '' : 's'}` : undefined} emptyHint="No scores yet" />
        <Stat
          label="To your target"
          value={s.gap == null ? null : s.gap <= 0 ? 'Reached' : `${s.gap} pts`}
          sub={target ? `Target ${target}${totalPercentile(target) != null ? ` (${percentileLabel(totalPercentile(target))} percentile)` : ''}` : undefined}
          emptyHint={target ? 'Log a score first' : 'Set a target in Settings'}
        />
      </div>

      <div className="grid items-start gap-4 @3xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <ScoreForm key={editing?.id ?? 'new'} editing={editing} onDone={() => setEditing(null)} names={[...new Set(logs.map((l) => l.exam_name))]} />
        <div className="space-y-4">
          <PredictionCard p={prediction} />
          <PercentileCard latest={s.latest} best={s.best} target={target} />
          <Card>
            <CardHeader title="📈 Your trend" description={target ? `Dashed line: your target of ${target}.` : <>Set a target score in <Link className="text-primary hover:underline" to="/settings">Settings</Link> to see it here.</>} />
            <CardBody className="pt-0">
              {logs.length === 0 ? (
                <EmptyState icon={<Trophy className="size-6" />} title="No scores yet">After a full-length, type the scores in on this page. Two or more show a trend.</EmptyState>
              ) : (
                <TrendChart logs={logs} target={target} />
              )}
            </CardBody>
          </Card>
          {logs.length > 0 && (
            <Card>
              <CardHeader title="Sections" description="Average of your last 3 scores for each section (118–132)." />
              <CardBody className="grid grid-cols-2 gap-3 pt-0 sm:grid-cols-4">
                {s.sections.map((x) => (
                  <div key={x.key} className={cn('rounded-lg border p-3', s.weakest === x.key ? 'border-danger bg-danger-soft' : 'border-line')}>
                    <p className="text-xs font-semibold text-muted">{x.short}</p>
                    <p className="text-xl font-semibold text-ink">{x.average ?? '—'}</p>
                    <p className="text-xs text-muted">{x.n ? `${x.n} score${x.n === 1 ? '' : 's'}` : 'Not entered'}{s.weakest === x.key ? ' · lowest' : ''}</p>
                  </div>
                ))}
              </CardBody>
            </Card>
          )}
          {debrief instanceof Error && <Alert tone="warning">Full-length debriefs need one more step: run supabase-fl-debrief.sql in the Supabase SQL editor. ({debrief.message})</Alert>}
          {debriefItems && <DebriefTrends logs={logs} items={debriefItems} />}
          <ReadinessCard />
          {logs.length > 0 && (
            <Card>
              <CardHeader title="All scores" />
              <CardBody className="pt-0">
                {remove.error && <Alert tone="error">{remove.error}</Alert>}
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {[...logs].reverse().map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5">
                      <span className="text-lg font-semibold text-ink">{l.total}</span>
                      {totalPercentile(l.total) != null && <span className="rounded-full bg-tint-1-soft px-2 py-0.5 text-xs font-semibold text-tint-1" title="AAMC percentile rank, 2026–27 table">{percentileLabel(totalPercentile(l.total))} pct</span>}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-ink">{l.exam_name} <Badge tone={l.source === 'aamc' ? 'primary' : 'neutral'}>{l.source === 'aamc' ? 'AAMC' : 'Other company'}</Badge></span>
                        <span className="block text-xs text-muted">
                          {fmtDay(l.taken_on)}
                          {SECTIONS.some((x) => l[x.key] != null) && ` · ${SECTIONS.map((x) => `${x.short} ${l[x.key] ?? '—'}${sectionPercentile(x.key, l[x.key]) != null ? ` (${percentileLabel(sectionPercentile(x.key, l[x.key]))})` : ''}`).join(' · ')}`}
                        </span>
                        {l.notes && <span className="block text-xs whitespace-pre-wrap text-muted">{l.notes}</span>}
                      </span>
                      {debriefItems && (() => {
                        const st = statusOf(debriefItems.filter((i) => i.score_log_id === l.id))
                        return <Link to={`/scores/${l.id}/debrief`} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', st === 'done' ? 'bg-primary-soft text-primary' : 'bg-accent-soft text-accent')}>🔎 {st === 'not_started' ? 'Debrief' : STATUS_LABEL[st]}</Link>
                      })()}
                      <Button variant="ghost" size="sm" aria-label={`Edit ${l.exam_name}`} onClick={() => setEditing(l)}><Pencil className="size-4" /></Button>
                      {confirm === l.id ? (
                        <Button variant="danger" size="sm" onClick={() => { setConfirm(null); void remove.run(l.id) }}>Delete it</Button>
                      ) : (
                        <Button variant="ghost" size="sm" aria-label={`Delete ${l.exam_name}`} onClick={() => setConfirm(l.id)}><Trash2 className="size-4" /></Button>
                      )}
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

type Draft = { taken_on: string; exam_name: string; source: 'aamc' | 'third_party'; total: string; notes: string } & Record<SectionKey, string>

function toDraft(l: ScoreLog | null): Draft {
  const str = (v: number | null | undefined) => (v == null ? '' : String(v))
  return {
    taken_on: l?.taken_on ?? todayKey(), exam_name: l?.exam_name ?? '', source: l?.source ?? 'aamc', total: str(l?.total), notes: l?.notes ?? '',
    chem_phys: str(l?.chem_phys), cars: str(l?.cars), bio_biochem: str(l?.bio_biochem), psych_soc: str(l?.psych_soc),
  }
}

function ScoreForm({ editing, onDone, names }: { editing: ScoreLog | null; onDone(): void; names: string[] }) {
  const [d, setD] = useState<Draft>(() => toDraft(editing))
  const save = useMutation((r, input: NewScoreLog) => (editing ? r.updateScoreLog(editing.id, input) : r.createScoreLog(input)))
  const num = (v: string) => (v.trim() === '' ? null : Number(v))
  const sections = Object.fromEntries(SECTIONS.map((x) => [x.key, num(d[x.key])])) as Record<SectionKey, number | null>
  const sum = sumSections(sections)
  const total = sum ?? num(d.total)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const saved = await save.run({ taken_on: d.taken_on, exam_name: d.exam_name, source: d.source, total: total ?? Number.NaN, notes: d.notes, ...sections })
    if (saved) {
      setD(toDraft(null))
      onDone()
    }
  }

  return (
    <Card>
      <CardHeader title={editing ? 'Edit score' : '✏️ Log a score'} description="Copy the scores from the exam's score report." />
      <CardBody className="pt-0">
        <form onSubmit={(e) => void submit(e)} className="space-y-3">
          <Field label="Exam">
            {(id) => (
              <>
                <Input id={id} list="score-exam-names" value={d.exam_name} maxLength={120} placeholder="e.g. AAMC Full-Length 1" onChange={(e) => setD({ ...d, exam_name: e.target.value })} />
                <datalist id="score-exam-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
              </>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Taken on">{(id) => <Input id={id} type="date" value={d.taken_on} onChange={(e) => setD({ ...d, taken_on: e.target.value })} />}</Field>
            <Field label="Made by">
              {(id) => (
                <Select id={id} value={d.source} onChange={(e) => setD({ ...d, source: e.target.value as Draft['source'] })}>
                  <option value="aamc">AAMC</option>
                  <option value="third_party">Other company</option>
                </Select>
              )}
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {SECTIONS.map((x) => (
              <Field key={x.key} label={x.short}>
                {(id) => <Input id={id} type="number" inputMode="numeric" min={118} max={132} placeholder="118–132" value={d[x.key]} onChange={(e) => setD({ ...d, [x.key]: e.target.value })} />}
              </Field>
            ))}
          </div>
          <Field label="Total" hint={sum != null ? 'Added up from the four sections.' : 'Fill in all four sections to add them up, or type the total.'}>
            {(id) => <Input id={id} type="number" inputMode="numeric" min={472} max={528} placeholder="472–528" value={sum != null ? String(sum) : d.total} readOnly={sum != null} onChange={(e) => setD({ ...d, total: e.target.value })} />}
          </Field>
          <Field label="Notes (optional)">{(id) => <Textarea id={id} value={d.notes} maxLength={2000} placeholder="How it went, timing, what to fix" onChange={(e) => setD({ ...d, notes: e.target.value })} />}</Field>
          {save.error && <Alert tone="error">{save.error}</Alert>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={save.pending} disabled={save.pending}>{editing ? 'Save changes' : 'Add score'}</Button>
            {editing && <Button type="button" variant="ghost" onClick={onDone}>Cancel</Button>}
          </div>
        </form>
      </CardBody>
    </Card>
  )
}

/** Totals over time as a line, with the target as a dashed line. Even spacing: one point per exam. */
function TrendChart({ logs, target }: { logs: ScoreLog[]; target: number | null }) {
  const W = 600, H = 220, L = 40, R = 16, T = 16, B = 36
  const vals = logs.map((l) => l.total).concat(target != null ? [target] : [])
  const lo = Math.max(472, Math.floor((Math.min(...vals) - 4) / 5) * 5)
  const hi = Math.min(528, Math.ceil((Math.max(...vals) + 4) / 5) * 5)
  const x = (i: number) => (logs.length === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (logs.length - 1))
  const y = (v: number) => T + ((hi - v) * (H - T - B)) / Math.max(1, hi - lo)
  const step = hi - lo <= 30 ? 5 : 10
  const ticks = Array.from({ length: Math.floor((hi - lo) / step) + 1 }, (_, i) => lo + i * step)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Total scores: ${logs.map((l) => `${l.exam_name} ${l.total}`).join(', ')}`}>
      {ticks.map((t) => (
        <g key={t} className="text-muted">
          <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity={0.15} />
          <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize={11} fill="currentColor">{t}</text>
        </g>
      ))}
      {target != null && <line className="text-accent" x1={L} x2={W - R} y1={y(target)} y2={y(target)} stroke="currentColor" strokeWidth={2} strokeDasharray="6 5" />}
      {logs.length > 1 && <polyline className="text-primary" fill="none" stroke="currentColor" strokeWidth={2.5} points={logs.map((l, i) => `${x(i)},${y(l.total)}`).join(' ')} />}
      {logs.map((l, i) => (
        <g key={l.id} className="text-primary">
          <circle cx={x(i)} cy={y(l.total)} r={5} fill="currentColor" />
          <text x={x(i)} y={y(l.total) - 10} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-ink">{l.total}</text>
          <text x={x(i)} y={H - 12} textAnchor="middle" fontSize={10} className="fill-muted">{new Date(`${l.taken_on}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</text>
        </g>
      ))}
    </svg>
  )
}
