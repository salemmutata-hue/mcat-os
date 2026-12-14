import { BarChart3, CalendarPlus, Gauge, Lightbulb, Snail, Target, TrendingUp, Zap, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Select, Spinner, Stat } from '@/components/ui'
import { labelOf, TASK_TYPES } from '@/data/catalog'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Exam, Flashcard, FlashcardReview, PracticeQuestion, Resource, ResourceSection, StudyTask, Topic } from '@/data/types'
import { dueReviews } from '@/features/flashcards/decks'
import { learnedCodes } from '@/features/planner/schedule'
import { diagnose, type Diagnosis } from './diagnose'
import { matchesFilter, reviewItems } from '@/features/review/review'
import { cn } from '@/lib/cn'
import { parseDateKey, todayKey } from '@/lib/dates'
import { analyse, MIN_ANSWERS, pct, scopeToSets, type Group, type MissKind } from './analysis'
import { buildPlan } from './plan'
import { recentChange, TREND_SECTIONS, weeklyTrend } from './trend'
import type { SectionId } from '@/data/curriculum'

const KIND_STYLE: Record<MissKind['id'], { icon: LucideIcon; tint: string }> = {
  confident: { icon: Target, tint: 'bg-tint-1-soft text-tint-1' },
  unsure: { icon: Gauge, tint: 'bg-tint-2-soft text-tint-2' },
  slow: { icon: Snail, tint: 'bg-tint-3-soft text-tint-3' },
  rushed: { icon: Zap, tint: 'bg-tint-4-soft text-tint-4' },
}

interface Data {
  answered: PracticeQuestion[]
  exams: Exam[]
  sections: ResourceSection[]
  resources: Resource[]
  topics: Topic[]
  tasks: StudyTask[]
  cards: Flashcard[]
  reviews: FlashcardReview[]
}

const examDate = (e: Exam) => new Date(e.completed_at ?? e.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** What kinds of questions you keep missing, and a study plan made from it. */
export function AnalyticsPage() {
  const [params, setParams] = useSearchParams()
  const q = useRepoQuery('analytics', async (r): Promise<Data> => {
    const since = new Date(Date.now() - 31 * 86400000).toISOString()
    const [answered, exams, sections, resources, topics, tasks, cards, reviews] = await Promise.all([
      r.listAnsweredPracticeQuestions(), r.listExams(), r.listSections(), r.listResources(), r.listTopics(),
      r.listTasks(), r.listFlashcards().catch(() => []), r.listFlashcardReviews(since).catch(() => []),
    ])
    return { answered, exams, sections, resources, topics, tasks, cards, reviews }
  })
  if (q.loading && !q.data) return <Spinner label="Loading your answers" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const data = q.data!
  const examId = params.get('exam')
  const exam = examId ? (data.exams.find((e) => e.id === examId) ?? null) : null
  const exams = [...data.exams].sort((a, b) => (b.completed_at ?? b.created_at).localeCompare(a.completed_at ?? a.created_at))

  return (
    <>
      <PageHeader title="Performance Analytics" description="The kinds of questions you keep missing, from your real answers. Every number shows how many answers it is based on." />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select aria-label="Which answers" className="sm:w-80" value={exam?.id ?? 'all'} onChange={(e) => setParams(e.target.value === 'all' ? {} : { exam: e.target.value })}>
          <option value="all">All practice sets, tests and exams</option>
          {exams.map((e) => <option key={e.id} value={e.id}>Exam: {e.title} ({examDate(e)})</option>)}
        </Select>
        {examId && !exam && <span className="text-sm text-danger">That exam was not found; showing everything.</span>}
      </div>
      <Analysis key={exam?.id ?? 'all'} data={data} exam={exam} />
    </>
  )
}

function Analysis({ data, exam }: { data: Data; exam: Exam | null }) {
  const answered = scopeToSets(data.answered, exam ? exam.set_ids : null)
  const a = analyse(answered)
  const missedNow = reviewItems(answered).filter((i) => matchesFilter(i, 'missed')).length
  const scope = exam ? `your exam "${exam.title}" (${examDate(exam)})` : 'all your practice'

  if (a.answered === 0) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<BarChart3 className="size-6" />} title={exam ? 'No answers in this exam yet' : 'Nothing to analyse yet'} action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
            Answer questions in a practice set, a timed test or the Exam Simulator. Rate your confidence on each so this page can tell guesses from knowledge.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Answers" value={a.answered} sub={exam ? 'In this exam' : 'All practice'} />
        <Stat label="Missed" value={a.missed} sub={`${pct(a.missRate!)} of answers`} />
        <Stat label="Sure, but wrong" value={a.ratedMisses ? a.kinds[0].count : null} sub={a.ratedMisses ? `of ${a.ratedMisses} rated misses` : undefined} emptyHint="No ratings" />
        <Stat label="Right, but guessed" value={a.luckyRight} sub={<Link to="/calibration" className="text-primary hover:underline">See them in Confidence Calibration</Link>} />
      </div>

      <Stuck
        findings={diagnose({ analysis: a, learned: learnedCodes(data.topics), missedNow, tasks: data.tasks, reviews: data.reviews, dueCards: dueReviews(data.cards).length, today: todayKey() })}
      />

      {!exam && <Trend answered={answered} />}

      <Card>
        <CardHeader title="How you miss" description="Confidence and time on each wrong answer." />
        <CardBody className="grid gap-3 pt-0 sm:grid-cols-2">
          {a.kinds.map((k) => {
            const base = k.id === 'confident' || k.id === 'unsure' ? a.ratedMisses : a.timedMisses
            const { icon: Icon, tint } = KIND_STYLE[k.id]
            return (
              <div key={k.id} className="flex gap-3 rounded-xl border border-line p-3">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tint)}><Icon className="size-5" /></span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">
                    {k.label}: {base ? `${k.count} of ${base}` : 'no data'}
                    {base > 0 && <span className="ml-1 font-normal text-muted">({pct(k.count / base)})</span>}
                  </p>
                  <p className="text-xs text-muted">{base ? k.hint : k.id === 'slow' || k.id === 'rushed' ? 'No timed misses yet.' : 'Rate your confidence when answering to see this.'}</p>
                </div>
              </div>
            )
          })}
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3 [&>*]:min-w-0">
        <BarCard title="By section" groups={a.sections} />
        <BarCard title="By reasoning skill" groups={a.skills} empty="No skill tags on these questions." />
        <BarCard title="Passage vs stand-alone" groups={a.formats} />
      </div>

      <Planner data={data} areas={a.areas} fewAreas={a.fewAreas} missedNow={missedNow} scope={scope} />
    </div>
  )
}

const SECTION_NAME: Record<SectionId, string> = { cp: 'Chem/Phys', cars: 'CARS', bb: 'Bio/Biochem', ps: 'Psych/Soc' }
const SECTION_BAR: Record<SectionId, string> = { cp: 'bg-tint-2', cars: 'bg-tint-4', bb: 'bg-tint-1', ps: 'bg-tint-3' }

/** Raw percent week by week, overall and by section, with the number of answers behind each. */
function Trend({ answered }: { answered: PracticeQuestion[] }) {
  const [now] = useState(() => new Date())
  const weeks = weeklyTrend(answered, now)
  const change = recentChange(weeks)
  const fmt = (k: string) => parseDateKey(k).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })
  return (
    <Card>
      <CardHeader
        title="Week by week"
        icon={<TrendingUp className="size-4" />}
        description={change ? `Last two weeks with 10+ answers: ${pct(change.from)} → ${pct(change.to)} (raw percent, not scaled).` : 'Raw percent correct each week. A change is shown once two weeks have 10+ answers each.'}
      />
      <CardBody className="space-y-4 pt-0">
        <div className="flex h-36 items-end gap-2" role="list" aria-label="Raw percent per week">
          {weeks.map((w) => (
            <div key={w.start} role="listitem" aria-label={`Week of ${w.start}: ${w.n ? `${pct(w.correct / w.n)} of ${w.n}` : 'no answers'}`} className="flex h-full flex-1 flex-col items-center gap-1">
              <span className="text-[11px] font-medium text-ink">{w.n ? pct(w.correct / w.n) : ''}</span>
              <div className="flex w-full flex-1 items-end rounded-md bg-surface-2">
                {w.n > 0 && <div className="w-full rounded-md bg-primary" style={{ height: `${Math.max(4, (w.correct / w.n) * 100)}%` }} />}
              </div>
              <span className="text-[10px] text-muted">{fmt(w.start)}</span>
              <span className="text-[10px] text-muted">{w.n || '–'}</span>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted">
                <th className="py-1 text-left font-medium">Section</th>
                {weeks.map((w, i) => <th key={w.start} className={cn('py-1 text-right font-medium', i < weeks.length - 4 && 'hidden sm:table-cell')}>{fmt(w.start)}</th>)}
              </tr>
            </thead>
            <tbody>
              {TREND_SECTIONS.map((s) => (
                <tr key={s} className="border-t border-line">
                  <td className="py-1.5 pr-2 text-ink"><span className={cn('mr-1.5 inline-block size-2 rounded-full', SECTION_BAR[s])} aria-hidden />{SECTION_NAME[s]}</td>
                  {weeks.map((w, i) => {
                    const x = w.bySection[s]
                    return <td key={w.start} className={cn('py-1.5 text-right text-ink', i < weeks.length - 4 && 'hidden sm:table-cell')} title={x.n ? `${x.correct} of ${x.n}` : undefined}>{x.n ? <>{pct(x.correct / x.n)}<span className="text-muted"> ·{x.n}</span></> : <span className="text-muted">–</span>}</td>
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  )
}

const WEIGHT_TINT: Record<Diagnosis['weight'], string> = { high: 'bg-tint-1-soft', medium: 'bg-tint-2-soft', low: 'bg-tint-5-soft' }

/** "Why am I stuck?": rule-based findings with the numbers behind each. */
function Stuck({ findings }: { findings: Diagnosis[] }) {
  return (
    <Card>
      <CardHeader title="Why am I stuck?" icon={<Lightbulb className="size-4" />} description="Simple rules over your answers, planner and flashcards. Each finding shows the numbers it is based on." />
      <CardBody className="pt-0">
        {findings.length === 0 ? (
          <p className="text-sm text-muted">Nothing stands out yet. Findings appear once there is enough data behind them (for example 5+ answers in an area, or 10+ passage and stand-alone answers).</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {findings.map((f) => (
              <li key={f.id} className="flex gap-3 rounded-xl border border-line p-3">
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl text-xl', WEIGHT_TINT[f.weight])} aria-hidden>{f.emoji}</span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-ink">
                    {f.title} {f.weight === 'high' && <Badge tone="danger">Biggest effect</Badge>}
                  </p>
                  <p className="text-xs font-medium text-muted">{f.evidence}</p>
                  <p className="text-sm text-ink">{f.advice}</p>
                  {f.action && <Link to={f.action.to} className="inline-block text-sm font-medium text-primary hover:underline">{f.action.label} →</Link>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function Bar({ g }: { g: Group }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="min-w-0 truncate text-ink" title={g.label}>{g.label}</span>
        <span className="shrink-0 text-xs text-muted">missed {g.missed}/{g.n}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-surface-2" role="img" aria-label={`${pct(g.missRate)} missed`}>
        <div className={cn('h-2 rounded-full', g.missRate >= 0.5 ? 'bg-danger' : g.missRate >= 0.3 ? 'bg-accent' : 'bg-primary')} style={{ width: `${Math.max(2, g.missRate * 100)}%` }} />
      </div>
    </li>
  )
}

function BarCard({ title, groups, empty = 'No data.' }: { title: string; groups: Group[]; empty?: string }) {
  return (
    <Card>
      <CardHeader title={title} description="Share of answers missed" />
      <CardBody className="pt-0">
        {groups.length ? <ul className="space-y-3">{groups.map((g) => <Bar key={g.key} g={g} />)}</ul> : <p className="text-sm text-muted">{empty}</p>}
      </CardBody>
    </Card>
  )
}

const DAY_CHOICES = [3, 5, 7, 10, 14]

function Planner({ data, areas, fewAreas, missedNow, scope }: { data: Data; areas: Group[]; fewAreas: Group[]; missedNow: number; scope: string }) {
  const { repo, invalidate } = useData()
  const defaults = areas.filter((g) => g.missed > 0).slice(0, 3).map((g) => g.key)
  const [picked, setPicked] = useState<string[] | null>(null)
  const [days, setDays] = useState(7)
  const [dropped, setDropped] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState<number | null>(null)
  const chosen = picked ?? defaults
  const start = todayKey()
  const plan = buildPlan({
    areas: areas.filter((g) => chosen.includes(g.key)),
    missedToRedo: missedNow,
    sections: data.sections,
    resources: data.resources,
    topics: data.topics,
    start,
    days,
    scope,
  })
  const kept = plan.filter((p) => !dropped.has(p.key))
  const byDay = new Map<string, typeof plan>()
  for (const p of plan) byDay.set(p.task.scheduled_date, [...(byDay.get(p.task.scheduled_date) ?? []), p])

  function toggleArea(key: string) {
    setAdded(null)
    setPicked(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key])
  }
  function toggleTask(key: string) {
    setAdded(null)
    const next = new Set(dropped)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setDropped(next)
  }

  async function add() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      for (const p of kept) {
        await repo.createTask(p.task)
        n++
      }
      setAdded(n)
    } catch (e) {
      setError(`${n ? `Added ${n} task${n === 1 ? '' : 's'}, then stopped: ` : ''}${e instanceof Error ? e.message : 'Could not add the tasks.'}`)
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
      <Card>
        <CardHeader title="Weakest areas" icon={<Target className="size-4" />} description={`AAMC content areas and CARS skills, worst first. Tick the ones to put in your plan. Areas need ${MIN_ANSWERS}+ answers to be ranked.`} />
        <CardBody className="pt-0">
          {areas.length === 0 ? (
            <p className="text-sm text-muted">No area has {MIN_ANSWERS} or more answers yet, so nothing is ranked. Keep practising.</p>
          ) : (
            <ul className="space-y-3">
              {areas.map((g) => (
                <li key={g.key} className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 accent-[var(--color-primary)]" checked={chosen.includes(g.key)} onChange={() => toggleArea(g.key)} aria-label={`Plan for ${g.key}`} />
                  <div className="min-w-0 flex-1">
                    <Bar g={{ ...g, label: `${g.key} · ${g.label}` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {fewAreas.length > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-muted">{fewAreas.length} area{fewAreas.length === 1 ? '' : 's'} with fewer than {MIN_ANSWERS} answers (not ranked)</summary>
              <ul className="mt-2 space-y-1">
                {fewAreas.map((g) => <li key={g.key} className="text-muted"><span className="font-medium text-ink">{g.key}</span> {g.label}: missed {g.missed} of {g.n}</li>)}
              </ul>
            </details>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Study plan"
          icon={<CalendarPlus className="size-4" />}
          description="Review the content, make cards, then practise again. Untick anything you don't want."
          action={
            <Select aria-label="Spread over" value={days} onChange={(e) => { setDays(Number(e.target.value)); setAdded(null) }}>
              {DAY_CHOICES.map((d) => <option key={d} value={d}>{d} days</option>)}
            </Select>
          }
        />
        <CardBody className="space-y-3 pt-0">
          {plan.length === 0 ? (
            <p className="text-sm text-muted">Tick a weak area to build a plan.</p>
          ) : (
            [...byDay.entries()].map(([date, tasks]) => (
              <div key={date}>
                <p className="mb-1 text-xs font-semibold text-muted">{date === start ? 'Today' : parseDateKey(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                <ul className="space-y-1.5">
                  {tasks.map((p) => (
                    <li key={p.key}>
                      <label className={cn('flex cursor-pointer items-start gap-2 rounded-lg border border-line p-2 text-sm', dropped.has(p.key) && 'opacity-50')}>
                        <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={!dropped.has(p.key)} onChange={() => toggleTask(p.key)} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-ink">{p.task.title}</span>
                          {p.task.resource_note && <span className="block text-xs text-muted">{p.task.resource_note}</span>}
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          <Badge tone={p.task.priority === 'high' ? 'danger' : 'neutral'}>{labelOf(TASK_TYPES, p.task.task_type!)}</Badge>
                          <span className="text-xs text-muted">{p.task.estimated_minutes} min</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
          {error && <Alert tone="error">{error}</Alert>}
          {added != null ? (
            <Alert tone="success">
              Added {added} task{added === 1 ? '' : 's'} to your planner. <Link to="/planner" className="font-medium underline">Open the Study Planner</Link>
            </Alert>
          ) : (
            plan.length > 0 && (
              <Button onClick={() => void add()} loading={busy} disabled={busy || kept.length === 0}>
                <CalendarPlus className="size-4" /> Add {kept.length} task{kept.length === 1 ? '' : 's'} to my planner
              </Button>
            )
          )}
        </CardBody>
      </Card>
    </div>
  )
}
