import { Timer } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, PageHeader, Select, Spinner } from '@/components/ui'
import { EXAM_SECTIONS } from '@/data/catalog'
import type { SectionId } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { PracticeQuestion, PracticeSet } from '@/data/types'
import { isCarsSet } from '@/features/cars/cars'
import { sectionOfQuestion } from '@/features/exam/exam'
import { formatClock, newDraft, saveDraft } from '@/features/practice-sets/testMode'
import { setFromBank } from '@/features/question-bank/importFiles'
import { sectionOf } from '@/features/review/review'
import { cn } from '@/lib/cn'
import { DRILL_PACES, DRILL_PREFIX, DRILL_SIZES, drillPool, FAST, loadSkipLog, minuteSinks, PACE_COLUMNS, paceBySection, paceGrid, paceTips, pickDrill, skipSummary, SLOW, targetSeconds, type Band, type DrillPace, type PaceCell } from './drills'

const short = (s: SectionId) => EXAM_SECTIONS.find((x) => x.id === s)?.short ?? s
const pct = (b: Band) => (b.n ? `${Math.round((b.correct / b.n) * 100)}%` : '—')

/** A drill set's section, from its title ("Timing drill · CARS · …"). */
export function drillSection(set: Pick<PracticeSet, 'title'>): SectionId | null {
  if (!set.title.startsWith(DRILL_PREFIX)) return null
  return EXAM_SECTIONS.find((s) => set.title.includes(`· ${s.short} ·`))?.id ?? null
}

/** Timing drills: short sets at AAMC pace with a per-question clock, and your pace from every timed answer. */
export function DrillsPage() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('drills', async (r) => {
    const [answered, sets, summaries, used, resources] = await Promise.all([
      r.listAnsweredPracticeQuestions(), r.listPracticeSets(), r.listBankSummaries().catch(() => []), r.listUsedBankQuestionIds().catch(() => []), r.listResources(),
    ])
    return { answered, sets, summaries, used: new Set(used), resources }
  })
  const [section, setSection] = useState<SectionId>('cars')
  const [size, setSize] = useState(10)
  const [speed, setSpeed] = useState<DrillPace>('aamc')
  const [unusedOnly, setUnusedOnly] = useState(true)
  const [skipReturn, setSkipReturn] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (q.loading && !q.data) return <Spinner label="Loading your timing" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const { answered, sets, summaries, used, resources } = q.data!
  const setOf = new Map(sets.map((s) => [s.id, s]))
  const resourceOf = new Map(resources.map((r) => [r.id, r]))
  const sectionOfAnswer = (x: PracticeQuestion): SectionId | null => {
    const set = setOf.get(x.set_id)
    // The set's section, then the question's AAMC categories, then the file it came from (e.g. "UWorld Biology").
    return (set && (drillSection(set) ?? (isCarsSet(set) ? 'cars' : null)))
      ?? (sectionOf(x) as SectionId | null)
      ?? (x.resource_id ? sectionOfQuestion({ category_codes: [] }, resourceOf.get(x.resource_id)) : null)
  }
  const paces = paceBySection(answered, sectionOfAnswer)
  const grid = paceGrid(answered, sectionOfAnswer)
  const pool = drillPool(summaries, resources, used, unusedOnly)
  const perQuestion = Math.round(targetSeconds(section) * DRILL_PACES[speed].factor)
  const drills = sets.filter((s) => s.title.startsWith(DRILL_PREFIX)).slice(0, 8)

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const chosen = pickDrill(summaries, resources, used, section, size, unusedOnly)
      if (chosen.length === 0) throw new Error(`No ${short(section)} questions left in your files${unusedOnly ? ' that you haven’t done' : ''}. Try another section${unusedOnly ? ' or include questions you have done' : ''}.`)
      const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const set = await setFromBank(repo, chosen, `${DRILL_PREFIX} · ${short(section)} · ${date}${skipReturn ? ' · skip & return' : ''}`)
      saveDraft(newDraft(set.id, perQuestion * chosen.length, skipReturn ? { perQuestion, skipReturn: true } : { perQuestion }))
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the drill.')
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Timing Drills"
        description="Short timed sets from your own question files with a clock for every question, so AAMC pace becomes a habit. Your pace below comes from every timed answer you've given."
      />
      <div className="grid items-start gap-4 @3xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="⏱️ Start a drill" description="Questions from your files, kept in order so a passage's questions stay together." />
          <CardBody className="space-y-3 pt-0">
            {summaries.length === 0 ? (
              <EmptyState compact icon={<Timer className="size-5" />} title="No question files yet" action={<Link to="/questions" className="text-primary hover:underline">Go to the Question Bank</Link>}>
                Import your question files first; drills use those questions.
              </EmptyState>
            ) : (
              <>
                <Field label="Section">
                  {(id) => (
                    <Select id={id} value={section} onChange={(e) => setSection(e.target.value as SectionId)}>
                      {EXAM_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.short} ({pool[s.id as SectionId]} available)</option>)}
                    </Select>
                  )}
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Questions">
                    {(id) => (
                      <Select id={id} value={size} onChange={(e) => setSize(Number(e.target.value))}>
                        {DRILL_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                      </Select>
                    )}
                  </Field>
                  <Field label="Pace">
                    {(id) => (
                      <Select id={id} value={speed} onChange={(e) => setSpeed(e.target.value as DrillPace)}>
                        {Object.entries(DRILL_PACES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </Select>
                    )}
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" checked={unusedOnly} onChange={(e) => setUnusedOnly(e.target.checked)} /> Only questions I haven't done
                </label>
                <label className="flex items-start gap-2 rounded-lg bg-tint-4-soft p-2.5 text-sm text-ink">
                  <input type="checkbox" className="mt-1 shrink-0" checked={skipReturn} onChange={(e) => setSkipReturn(e.target.checked)} />
                  <span><span className="font-semibold">⏭️ Skip-and-return practice.</span> When a question passes its target time you're nudged to guess, skip and come back at the end, like on test day.</span>
                </label>
                <p className="text-sm text-muted">
                  {formatClock(perQuestion)} a question · {formatClock(perQuestion * Math.min(size, pool[section]))} in all.
                  {section === 'cars' ? ' AAMC CARS pace is 90 minutes for 53 questions.' : ' AAMC science pace is 95 minutes for 59 questions.'}
                </p>
                {error && <Alert tone="error">{error}</Alert>}
                <Button onClick={() => void start()} loading={busy} disabled={busy || pool[section] === 0}>
                  <Timer className="size-4" /> Start the drill
                </Button>
              </>
            )}
          </CardBody>
        </Card>

        <div className="space-y-4">
          <PaceHeatmap cells={grid} />
          <Card>
            <CardHeader title="📊 Your pace" description={`Seconds per question against AAMC pace. Quick = under half the target; slow = over ${SLOW}× the target. From practice sets, timed tests, exams and drills.`} />
            <CardBody className="space-y-3 pt-0">
              {paces.length === 0 ? (
                <p className="text-sm text-muted">No timed answers yet. Do a drill or a timed test and your pace shows here.</p>
              ) : (
                EXAM_SECTIONS.map(({ id }) => {
                  const p = paces.find((x) => x.section === id)
                  if (!p) {
                    return (
                      <div key={id} className="rounded-lg border border-dashed border-line p-3">
                        <p className="font-semibold text-ink">{short(id as SectionId)}</p>
                        <p className="mt-1 text-sm text-muted">
                          No timed {short(id as SectionId)} answers yet.{' '}
                          {pool[id as SectionId] > 0 ? (
                            <button type="button" className="font-medium text-primary underline" onClick={() => setSection(id as SectionId)}>Pick {short(id as SectionId)} for your next drill</button>
                          ) : `None of your question files are sorted into ${short(id as SectionId)} yet.`}
                        </p>
                      </div>
                    )
                  }
                  const tips = paceTips(p)
                  const over = p.avg > p.target
                  return (
                    <div key={p.section} className="rounded-lg border border-line p-3">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <p className="font-semibold text-ink">{short(p.section)}</p>
                        <p className={cn('text-sm tabular-nums', over ? 'text-danger' : 'text-primary')}>{formatClock(p.avg)} avg vs {formatClock(p.target)} target</p>
                        <p className="text-xs text-muted">{p.n} timed answer{p.n === 1 ? '' : 's'}</p>
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                        {([['⚡ Quick', p.fast], ['🎯 On pace', p.onPace], ['🐢 Slow', p.slow]] as const).map(([label, b]) => (
                          <div key={label} className="rounded-md bg-surface-2 p-2">
                            <p className="text-xs text-muted">{label}</p>
                            <p className="text-sm font-semibold text-ink">{b.n} · {pct(b)} right</p>
                          </div>
                        ))}
                      </div>
                      {tips.length > 0 ? (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
                      ) : p.n < 10 ? (
                        <p className="mt-2 text-xs text-muted">Tips show after 10 timed answers in this section.</p>
                      ) : null}
                    </div>
                  )
                })
              )}
              <p className="text-xs text-muted">Quick means under {Math.round(FAST * 100)}% of the target time. Raw percent right, not a scaled score.</p>
            </CardBody>
          </Card>

          {drills.length > 0 && (
            <Card>
              <CardHeader title="Recent drills" />
              <CardBody className="pt-0">
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {drills.map((s) => {
                    const qs = answered.filter((x) => x.set_id === s.id)
                    const right = qs.filter((x) => x.is_correct).length
                    const time = qs.reduce((n, x) => n + (x.time_seconds ?? 0), 0)
                    const sec = drillSection(s)
                    return (
                      <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-sm">
                        <Link to={`/practice/${s.id}`} className="min-w-0 flex-1 text-ink hover:text-primary hover:underline">{s.title}</Link>
                        {qs.length ? (
                          <>
                            <Badge tone="primary">{right}/{qs.length} right</Badge>
                            {sec && <Badge tone={time / qs.length > targetSeconds(sec) ? 'danger' : 'neutral'}>{formatClock(time / qs.length)} a question</Badge>}
                            {(() => {
                              const log = loadSkipLog(s.id)
                              if (!log) return null
                              const k = skipSummary(qs, log)
                              return <Badge tone="accent">⏭️ {k.skipped} skipped{k.skipped ? ` · ${k.skippedRight}/${k.skipped} right on return` : ''}</Badge>
                            })()}
                          </>
                        ) : (
                          <Badge>{s.status === 'done' ? 'No answers' : 'Not finished'}</Badge>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

const HEAT: { max: number; soft: string; bar: string; label: string }[] = [
  { max: FAST, soft: 'bg-tint-1-soft', bar: 'bg-tint-1', label: 'Quick' },
  { max: 1, soft: 'bg-tint-5-soft', bar: 'bg-tint-5', label: 'On pace' },
  { max: SLOW, soft: 'bg-tint-6-soft', bar: 'bg-tint-6', label: 'A bit slow' },
  { max: 1.6, soft: 'bg-tint-4-soft', bar: 'bg-tint-4', label: 'Slow' },
  { max: Infinity, soft: 'bg-tint-3-soft', bar: 'bg-tint-3', label: 'Very slow' },
]
const heatOf = (ratio: number) => HEAT.find((h) => ratio < h.max) ?? HEAT[HEAT.length - 1]

/** Time per question by section and question type, coloured against AAMC pace. */
function PaceHeatmap({ cells }: { cells: PaceCell[] }) {
  const cols = PACE_COLUMNS.filter((c) => cells.some((x) => x.column === c.id))
  const rows = EXAM_SECTIONS.map((s) => s.id as SectionId).filter((s) => cells.some((x) => x.section === s))
  const sinks = minuteSinks(cells)
  return (
    <Card>
      <CardHeader title="🔥 Pacing heatmap" description="Average time per question against AAMC pace, by section and question type (and AAMC skill when the question has one). Each cell shows how many answers it comes from." />
      <CardBody className="space-y-3 pt-0">
        {cells.length === 0 ? <p className="text-sm text-muted">No timed answers yet. Your heatmap fills in as you do drills, timed tests and practice sets.</p> : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] border-separate border-spacing-1 text-left text-xs">
                <thead>
                  <tr>
                    <th className="sr-only">Section</th>
                    {cols.map((c) => <th key={c.id} scope="col" className="whitespace-nowrap px-1 font-medium text-muted">{c.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr key={s}>
                      <th scope="row" className="whitespace-nowrap pr-1 text-sm font-semibold text-ink">{short(s)}</th>
                      {cols.map((c) => {
                        const cell = cells.find((x) => x.section === s && x.column === c.id)
                        if (!cell) return <td key={c.id} className="rounded-lg border border-dashed border-line p-2 text-center text-muted">—</td>
                        const h = heatOf(cell.ratio)
                        return (
                          <td key={c.id} className={cn('relative overflow-hidden rounded-lg p-2', h.soft)} title={`${h.label}: ${formatClock(cell.avg)} vs ${formatClock(cell.target)} target`}>
                            <span className={cn('absolute inset-x-0 top-0 h-1', h.bar)} />
                            <p className="text-sm font-semibold text-ink tabular-nums">{formatClock(cell.avg)}</p>
                            <p className="whitespace-nowrap text-muted tabular-nums">{Math.round((cell.correct / cell.n) * 100)}% · {cell.n}</p>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted">Cells: average time, then % right · answers. Skills are the AAMC reasoning skills (1 concepts, 2 reasoning, 3 research design, 4 data and statistics); only AI-written questions carry them.</p>
            <div className="flex flex-wrap gap-2 text-xs">
              {HEAT.map((h) => <span key={h.label} className={cn('flex items-center gap-1 rounded-full px-2 py-0.5 text-ink', h.soft)}><span className={cn('size-2 rounded-full', h.bar)} />{h.label}</span>)}
            </div>
            {sinks.length > 0 && (
              <div className="rounded-xl bg-surface-2 p-3">
                <p className="text-sm font-semibold text-ink">⌛ Where your minutes go</p>
                <ul className="mt-1 space-y-0.5 text-sm text-ink">
                  {sinks.map((c) => (
                    <li key={`${c.section}${c.column}`}>
                      {short(c.section)} · {PACE_COLUMNS.find((x) => x.id === c.column)!.label.toLowerCase()}: <span className="font-semibold">{c.overSeconds >= 90 ? `${Math.round(c.overSeconds / 60)} min` : `${c.overSeconds} s`}</span> over target across {c.n} answers
                    </li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-muted">Try a skip-and-return drill in that section to practise moving on.</p>
              </div>
            )}
          </>
        )}
      </CardBody>
    </Card>
  )
}
