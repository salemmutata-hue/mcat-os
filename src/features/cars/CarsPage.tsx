import { BookOpenText, Clock, Play, RotateCcw, Sparkles, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Select, Spinner, Stat } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { NewPracticeQuestion, PracticeQuestion, PracticeSet } from '@/data/types'
import { pct } from '@/features/analytics/analysis'
import { CARS_THEMES } from '@/features/exam/exam'
import { cn } from '@/lib/cn'
import { parseDateKey, todayKey } from '@/lib/dates'
import { newDraft, saveDraft } from '@/features/practice-sets/testMode'
import { EvidenceCard } from './EvidenceCard'
import { ReadingCard } from './ReadingCard'
import { dailyResults, ladderLevel, LEVEL_MINUTES, LEVEL_NAMES, LEVELS, levelBands, passagesAtLevel, readingEntries } from './reading'
import { PASSAGE_TYPES, statsByType, type CarsAnswer, bankToPractice, dailyStreak, dailyTitle, dayRand, carsAnswers, carsBankIds, carsFileSets, carsStats, groupBankPassages, MINUTES_PER_PASSAGE, passageResults, pickPassages, type CarsPassage } from './cars'

interface Data {
  answered: PracticeQuestion[]
  sets: PracticeSet[]
  passages: CarsPassage[]
  used: Set<string>
}

const COUNTS = [1, 2, 3, 5, 9]
const SKILL_TINT = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3']
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** CARS Trainer: passage practice from your own files or AI-written passages, with pace and skill tracking. */
export function CarsPage({ rand }: { rand?: () => number }) {
  // Your answers load fast; passages from question files can be thousands of
  // rows, so they load on their own and the page shows while they arrive.
  const q = useRepoQuery('cars', async (r) => {
    const [answered, sets, used] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listPracticeSets(), r.listUsedBankQuestionIds()])
    return { answered, sets, used: new Set(used) }
  })
  const files = useRepoQuery('cars:passages', async (r) => {
    const [summaries, resources] = await Promise.all([r.listBankSummaries(), r.listResources()])
    return groupBankPassages(await r.getBankQuestions(carsBankIds(summaries, resources)))
  })
  return (
    <>
      <PageHeader title="CARS Trainer" description="Passage practice at AAMC pace (10 minutes a passage), from your own question files or AI-written original passages, with your accuracy by skill and your pace over time." />
      {q.loading && !q.data ? (
        <Spinner label="Loading your CARS practice" />
      ) : q.error && !q.data ? (
        <Alert tone="error">{q.error.message}</Alert>
      ) : (
        <>
          {files.error && !files.data && <Alert tone="error" className="mb-4">Could not load the passages in your question files: {files.error.message}</Alert>}
          <Trainer data={{ ...q.data!, passages: files.data ?? [] }} passagesLoading={!files.data && !files.error} rand={rand} />
        </>
      )}
    </>
  )
}

function Trainer({ data, passagesLoading, rand }: { data: Data; passagesLoading: boolean; rand?: () => number }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const answers = carsAnswers(data.answered, data.sets)
  const stats = carsStats(answers)
  const recent = passageResults(answers).slice(-10).reverse()
  const fresh = data.passages.filter((p) => p.questions.every((x) => !data.used.has(x.id))).length
  const [count, setCount] = useState(3)
  const [picked, setSource] = useState<'files' | 'ai' | null>(null)
  const source = picked ?? (data.passages.length || passagesLoading ? 'files' : 'ai')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const aiReady = repo.kind === 'supabase'

  async function start() {
    setError(null)
    setStep('Starting…')
    try {
      let set: PracticeSet
      if (source === 'files') {
        const picked = pickPassages(data.passages, data.used, count, rand)
        if (picked.length === 0) throw new Error('No CARS passages found in your question files.')
        const questions = picked.flatMap(bankToPractice)
        set = await repo.createPracticeSet({ title: `CARS · ${picked.length} passage${picked.length === 1 ? '' : 's'} from your files`, category_codes: [...new Set(questions.flatMap((x) => x.category_codes))], origin: 'files' }, questions)
      } else {
        const themes = [...CARS_THEMES].sort(() => (rand ?? Math.random)() - 0.5)
        const questions: NewPracticeQuestion[] = []
        let model: string | null = null
        let written = 0
        for (let i = 0; i < count; i++) {
          setStep(`Writing passage ${i + 1} of ${count}…`)
          try {
            const r = await withAiRetry(() => repo.generateCars({ theme: themes[i % themes.length] }), { onStep: setStep })
            model = r.model
            questions.push(...r.questions.map((x) => ({ ...x, resource_id: null })))
            written++
          } catch (e) {
            if (written === 0) throw e
            setError(`Stopped after ${written} passage${written === 1 ? '' : 's'}: ${e instanceof Error ? e.message : String(e)}`)
            break
          }
        }
        set = await repo.createPracticeSet({ title: `CARS · ${written} AI-written passage${written === 1 ? '' : 's'}`, category_codes: [...new Set(questions.flatMap((x) => x.category_codes))], model, origin: 'ai' }, questions)
      }
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  const pace = stats.minutesPerPassage
  const maxWeek = Math.max(1, ...stats.weeks.map((w) => w.n))

  return (
    <div className="space-y-4">
      <DailyPassage data={data} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Link to="/cars/author" className="flex items-center gap-3 rounded-xl border border-tint-6 bg-tint-6-soft p-3 hover:shadow-sm">
          <span className="text-2xl" aria-hidden>🪑</span>
          <span><span className="block font-semibold text-ink">Author's chair</span><span className="block text-xs text-muted">New situations: how would the author respond?</span></span>
        </Link>
        <Link to="/cars/traps" className="flex items-center gap-3 rounded-xl border border-tint-1 bg-tint-1-soft p-3 hover:shadow-sm">
          <span className="text-2xl" aria-hidden>🪤</span>
          <span><span className="block font-semibold text-ink">CARS trap training</span><span className="block text-xs text-muted">Extreme, unsupported, outside knowledge, half-right and more.</span></span>
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Passages done" value={stats.passages || null} sub={stats.questions ? `${stats.questions} questions` : undefined} emptyHint="None yet" />
        <Stat label="Raw score" value={stats.questions ? pct(stats.correct / stats.questions) : null} sub={stats.questions ? `${stats.correct} of ${stats.questions} · raw %, not scaled` : undefined} emptyHint="No answers yet" />
        <Stat label="Minutes a passage" value={pace == null ? null : pace.toFixed(1)} sub={pace == null ? undefined : `${pace > MINUTES_PER_PASSAGE + 1 ? 'Slower than' : pace < MINUTES_PER_PASSAGE - 3 ? 'Much faster than' : 'Near'} the 10-min pace · ${stats.timedPassages} timed`} emptyHint="Do a timed set" />
        <Stat label="Passages in your files" value={data.passages.length || null} sub={data.passages.length ? `${fresh} not done yet` : undefined} emptyHint={passagesLoading ? 'Loading…' : 'None found'} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardHeader title="Practise" icon={<Play className="size-4" />} description="You choose tutor mode or a timed test on the next screen." />
          <CardBody className="space-y-4 pt-0">
            <div role="radiogroup" aria-label="Passages from" className="grid gap-2 sm:grid-cols-2">
              <label className={cn('flex cursor-pointer gap-2 rounded-lg border p-3 text-sm', source === 'files' ? 'border-primary bg-primary-soft' : 'border-line', !data.passages.length && 'opacity-60')}>
                <input type="radio" name="cars-source" className="mt-0.5 accent-[var(--color-primary)]" checked={source === 'files'} disabled={!data.passages.length} onChange={() => setSource('files')} />
                <span>
                  <span className="block font-medium text-ink">📄 From my files</span>
                  <span className="block text-xs text-muted">{data.passages.length ? `${data.passages.length} passages; new ones first.` : passagesLoading ? 'Finding the passages in your question files…' : 'No CARS passages found yet. Import your CARS question files in the Question Bank.'}</span>
                </span>
              </label>
              <label className={cn('flex cursor-pointer gap-2 rounded-lg border p-3 text-sm', source === 'ai' ? 'border-primary bg-primary-soft' : 'border-line', !aiReady && 'opacity-60')}>
                <input type="radio" name="cars-source" className="mt-0.5 accent-[var(--color-primary)]" checked={source === 'ai'} disabled={!aiReady} onChange={() => setSource('ai')} />
                <span>
                  <span className="block font-medium text-ink"><Sparkles className="mr-1 inline size-3.5" />AI-written passages</span>
                  <span className="block text-xs text-muted">{aiReady ? 'Original humanities and social science passages in AAMC style, labelled as AI-written. Uses a little of your AI credit.' : 'Needs the synced version (Supabase).'}</span>
                </span>
              </label>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-sm font-medium text-ink">
                Passages
                <Select aria-label="Passages" className="mt-1 w-40" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                  {COUNTS.map((c) => <option key={c} value={c}>{c === 9 ? '9 (a full section)' : c}</option>)}
                </Select>
              </label>
              <Button onClick={() => void start()} loading={Boolean(step)} disabled={Boolean(step) || (source === 'files' ? !data.passages.length : !aiReady)}>
                <Play className="size-4" /> Start {count} passage{count === 1 ? '' : 's'}
              </Button>
            </div>
            {step && <p className="text-sm text-muted" role="status">{step}</p>}
            {error && <Alert tone="error">{error}</Alert>}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="By CARS skill" icon={<BookOpenText className="size-4" />} description="Questions tagged with an AAMC CARS skill. Untagged ones count in the totals only." />
          <CardBody className="space-y-3 pt-0">
            {stats.bySkill.map((s, i) => (
              <div key={s.code}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate text-ink">{s.title}</span>
                  <span className="shrink-0 text-xs text-muted">{s.n ? `${s.correct}/${s.n} · ${pct(s.correct / s.n)}` : 'no answers'}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-surface-2" role="img" aria-label={s.n ? `${pct(s.correct / s.n)} correct` : 'No answers'}>
                  {s.n > 0 && <div className={cn('h-2 rounded-full', SKILL_TINT[i])} style={{ width: `${Math.max(2, (s.correct / s.n) * 100)}%` }} />}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <ReadingCard />
      <EvidenceCard />

      {answers.length > 0 && <ByType answers={answers} />}

      {answers.length === 0 ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<TrendingUp className="size-6" />} title="No CARS answers yet">
              Do a passage above. Your pace and accuracy show up here, and in <Link to="/analytics" className="text-primary hover:underline">Performance Analytics</Link>.
            </EmptyState>
          </CardBody>
        </Card>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
          <Card>
            <CardHeader title="Week by week" icon={<TrendingUp className="size-4" />} description="Raw percent correct each week (the number of questions is under each bar)." />
            <CardBody className="pt-0">
              <div className="flex h-40 items-end gap-2" role="list">
                {stats.weeks.map((w) => (
                  <div key={w.start} role="listitem" className="flex h-full flex-1 flex-col items-center gap-1" aria-label={`Week of ${w.start}: ${w.n ? pct(w.correct / w.n) : 'no answers'}`}>
                    <span className="text-[11px] font-medium text-ink">{w.n ? pct(w.correct / w.n) : ''}</span>
                    <div className="flex w-full flex-1 items-end rounded-md bg-surface-2">
                      {w.n > 0 && <div className="w-full rounded-md bg-tint-4" style={{ height: `${Math.max(4, (w.correct / w.n) * 100)}%`, opacity: 0.5 + 0.5 * (w.n / maxWeek) }} />}
                    </div>
                    <span className="text-[10px] text-muted">{parseDateKey(w.start).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}</span>
                    <span className="text-[10px] text-muted">{w.n || '–'}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Recent passages" icon={<Clock className="size-4" />} />
            <CardBody className="pt-0">
              <ul className="divide-y divide-line">
                {recent.map((p) => {
                  const mins = p.seconds == null ? null : p.seconds / 60
                  return (
                    <li key={p.key} className="flex items-center justify-between gap-2 py-2 text-sm">
                      <Link to={`/practice/${p.setId}`} className="min-w-0 truncate text-ink hover:text-primary">{data.sets.find((s) => s.id === p.setId)?.title ?? 'Practice set'}</Link>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-muted">
                        {fmtDay(p.answeredAt)}
                        <Badge tone={p.correct === p.questions ? 'primary' : p.correct / p.questions < 0.5 ? 'danger' : 'neutral'}>{p.correct}/{p.questions}</Badge>
                        {mins != null && <span className={cn(mins > MINUTES_PER_PASSAGE + 2 && 'font-medium text-danger')}>{mins.toFixed(1)} min</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </CardBody>
          </Card>
        </div>
      )}

      <ResetCars data={data} />
    </div>
  )
}

/** Deletes the CARS sets made here from your files (and their answers), e.g. to try again after a file is re-read. */
function ResetCars({ data }: { data: Data }) {
  const { repo, invalidate } = useData()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const sets = carsFileSets(data.sets)
  if (!sets.length) return null
  const ids = new Set(sets.map((s) => s.id))
  const answers = data.answered.filter((q) => ids.has(q.set_id)).length

  async function reset() {
    setBusy(true)
    setError(null)
    try {
      for (const s of sets) await repo.deletePracticeSet(s.id)
      setOpen(false)
      invalidate()
    } catch (e) {
      setError(`Could not reset every set: ${e instanceof Error ? e.message : String(e)}`)
      invalidate()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardBody className="space-y-3 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted">
            Start CARS from your files over: deletes the {sets.length} CARS set{sets.length === 1 ? '' : 's'} made here from your files, including daily passages.
          </p>
          {!open && (
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              <RotateCcw className="size-4" /> Reset CARS from my files
            </Button>
          )}
        </div>
        {open && (
          <Alert tone="warning" title="Reset CARS practice from your files?">
            <p>
              This deletes {sets.length} set{sets.length === 1 ? '' : 's'} and {answers} answer{answers === 1 ? '' : 's'} for good, so they leave your CARS stats, streak and analytics. Your question files, AI-written passages, exams and mixed sets stay.
            </p>
            <div className="mt-2 flex gap-2">
              <Button size="sm" onClick={() => void reset()} loading={busy} disabled={busy}>Delete and reset</Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
            </div>
          </Alert>
        )}
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  )
}

/** One passage a day from your files, timed at 10 minutes, with a streak and a link to review your reasoning. */
function DailyPassage({ data }: { data: Data }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const today = todayKey()
  const set = data.sets.find((s) => s.title === dailyTitle(today))
  const done = set ? data.answered.filter((x) => x.set_id === set.id) : []
  const right = done.filter((x) => x.is_correct).length
  const secs = done.reduce((n, x) => n + (x.time_seconds ?? 0), 0)
  const finished = set?.status === 'done' && done.length > 0
  const streak = dailyStreak(data.sets, data.answered, today)
  const readingQ = useRepoQuery('training:reading', (r) => r.listTraining('reading'))
  const reading = readingEntries(readingQ.data ?? [])
  const nextLevel = ladderLevel(dailyResults(data.sets, data.answered, reading, today))
  const level = (set && reading.find((r) => r.setId === set.id)?.level) || (set ? null : nextLevel)
  if (!data.passages.length) return null

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const [p] = pickPassages(passagesAtLevel(data.passages, nextLevel), data.used, 1, dayRand(today))
      const created = await repo.createPracticeSet({ title: dailyTitle(today), category_codes: [...new Set(bankToPractice(p).flatMap((x) => x.category_codes))], origin: 'files' }, bankToPractice(p))
      const limit = Math.round(LEVEL_MINUTES[nextLevel - 1] * 60)
      saveDraft({ ...newDraft(created.id, limit, { perQuestion: Math.round(limit / p.questions.length) }), carsLevel: levelBands(data.passages).get(p.key) ?? nextLevel })
      invalidate()
      navigate(`/practice/${created.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(false)
    }
  }

  async function startOver() {
    if (!set) return
    setBusy(true)
    setError(null)
    try {
      await repo.deletePracticeSet(set.id)
      setConfirm(false)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="border-tint-4 bg-tint-4-soft">
      <CardBody className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl" aria-hidden>📖</span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink">Today’s CARS passage</p>
          <p className="text-sm text-muted">
            {finished
              ? `Done: ${right} of ${done.length} right in ${(secs / 60).toFixed(1)} min (10-min pace).`
              : set
                ? 'Started. Finish it to keep your streak.'
                : `One passage from your files at level ${nextLevel}, ${LEVEL_MINUTES[nextLevel - 1]} minutes, a clock on every question.`}
            {streak > 0 && ` 🔥 ${streak}-day streak.`}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted" aria-label={`Difficulty level ${level ?? nextLevel} of ${LEVELS}`}>
            <span className="flex gap-0.5" aria-hidden>
              {Array.from({ length: LEVELS }, (_, i) => <span key={i} className={cn('h-2 w-5 rounded-full', i < (level ?? nextLevel) ? 'bg-tint-4' : 'bg-surface')} />)}
            </span>
            <span>Level {level ?? nextLevel}: {LEVEL_NAMES[(level ?? nextLevel) - 1]}. 75%+ in time moves you up; 40% or less moves you down. Difficulty is estimated from sentence length and long words among your own passages.</span>
          </div>
          {confirm && set && (
            <Alert tone="warning" className="mt-2" title="Start today’s passage over?">
              <p>This deletes today’s set{done.length ? ` and your ${done.length} answer${done.length === 1 ? '' : 's'} on it` : ''}, then you can start it again with the passage as your files read now.</p>
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={() => void startOver()} loading={busy} disabled={busy}>Delete and start over</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirm(false)} disabled={busy}>Cancel</Button>
              </div>
            </Alert>
          )}
          {error && <Alert tone="error" className="mt-2">{error}</Alert>}
        </div>
        {set && !confirm && (
          <Button size="sm" variant="ghost" className="shrink-0 self-start sm:self-center" onClick={() => setConfirm(true)}>
            <RotateCcw className="size-4" /> Start over
          </Button>
        )}
        {finished ? (
          <Link to={`/exam-review?set=${set!.id}`} className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-surface px-3 py-2 text-sm font-medium text-primary hover:underline sm:self-center">
            Review my reasoning
          </Link>
        ) : set ? (
          <Link to={`/practice/${set.id}`} className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-surface px-3 py-2 text-sm font-medium text-primary hover:underline sm:self-center">
            Continue
          </Link>
        ) : (
          <Button className="shrink-0" onClick={() => void start()} loading={busy} disabled={busy}>
            <Play className="size-4" /> Start today’s passage
          </Button>
        )}
      </CardBody>
    </Card>
  )
}

/** Accuracy and minutes per passage for humanities vs social sciences passages. */
function ByType({ answers }: { answers: CarsAnswer[] }) {
  const rows = statsByType(passageResults(answers)).filter((r) => r.passages > 0)
  return (
    <Card className="mb-4">
      <CardHeader title="By passage type" icon={<BookOpenText className="size-4" />} description="Humanities vs social sciences, sorted by the words in each passage: a best guess, not an AAMC label. Minutes only from fully timed passages; the AAMC pace is about 10." />
      <CardBody className="pt-0">
        <ul className="grid gap-3 sm:grid-cols-3">
          {rows.map((r) => {
            const t = PASSAGE_TYPES.find((x) => x.id === r.type)!
            const slow = r.minutesPerPassage != null && r.minutesPerPassage > MINUTES_PER_PASSAGE + 1
            return (
              <li key={r.type} className="rounded-xl border border-line p-3">
                <p className="text-sm font-medium text-ink">{t.emoji} {t.label}</p>
                <p className="mt-1 font-serif text-2xl font-semibold tabular-nums text-ink">{r.questions ? pct(r.correct / r.questions) : '–'}</p>
                <p className="text-xs text-muted">{r.correct}/{r.questions} right · {r.passages} passage{r.passages === 1 ? '' : 's'}</p>
                <p className={cn('mt-1 text-xs', slow ? 'font-medium text-accent' : 'text-muted')}>
                  {r.minutesPerPassage == null ? 'No timed passages yet' : `${r.minutesPerPassage} min a passage${slow ? ' · slower than pace' : ''} (${r.timed} timed)`}
                </p>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}
