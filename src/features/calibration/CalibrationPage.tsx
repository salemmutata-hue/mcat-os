import { Gauge, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { PracticeQuestion } from '@/data/types'
import { LETTERS } from '@/features/practice-sets/generate'
import { redoQuestions, reviewItems } from '@/features/review/review'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { byArea, byLevel, calibrationGap, LEVEL_EMOJI, luckyGuesses, MIN_AREA, MIN_LEVEL, rated, sureButWrong, type LevelRow } from './calibration'

const LEVEL_TINT: Record<LevelRow['id'], { bar: string; soft: string }> = {
  certain: { bar: 'bg-tint-5', soft: 'bg-tint-5-soft' },
  mostly: { bar: 'bg-tint-1', soft: 'bg-tint-1-soft' },
  between_two: { bar: 'bg-tint-2', soft: 'bg-tint-2-soft' },
  unsure: { bar: 'bg-tint-4', soft: 'bg-tint-4-soft' },
  guessed: { bar: 'bg-tint-3', soft: 'bg-tint-3-soft' },
}

const pct = (x: number) => `${Math.round(x * 100)}%`

/** Does "sure" mean right for you? Lucky guesses, sure-but-wrong misses and the areas you under- or over-rate. */
export function CalibrationPage() {
  const q = useRepoQuery('calibration', (r) => r.listAnsweredPracticeQuestions())
  if (q.loading && !q.data) return <Spinner label="Loading your answers" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  return (
    <>
      <PageHeader
        title="Confidence Calibration"
        description="Every answer you rate (sure, unsure, guessed) is compared with whether it was right. Lucky guesses look like wins on a score report; this page shows them, and the areas where you know more, or less, than you think."
      />
      <Calibration answered={q.data!} />
    </>
  )
}

function Calibration({ answered }: { answered: PracticeQuestion[] }) {
  // Judge each question by your latest answer, so a later confident right answer clears an old lucky guess.
  const latest = reviewItems(answered).map((i) => i.latest)
  const all = rated(answered)
  const levels = byLevel(all)
  const gap = calibrationGap(levels)
  const lucky = luckyGuesses(latest)
  const sureWrong = sureButWrong(latest)
  const areas = byArea(all)

  if (all.length === 0) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<Gauge className="size-6" />} title="No rated answers yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
            Answer a few questions and tap how sure you were on each one (💯 sure, 🤔 unsure, 🎲 guessed). This page fills in from those taps.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }

  const underrated = areas.filter((a) => a.kind === 'underrated')
  const over = areas.filter((a) => a.kind === 'overconfident')

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Rated answers" value={all.length} sub="With a confidence tap" />
        <Stat label="Tuning" value={gap == null ? null : `±${Math.round(gap * 100)}`} sub="Points off, on average" emptyHint="Needs 10 rated answers" />
        <Stat label="🍀 Lucky guesses" value={lucky.length} sub="Right, but not sure" />
        <Stat label="⚠️ Sure but wrong" value={sureWrong.length} sub="The costly misses" />
      </div>

      <Card>
        <CardHeader title="🎯 Does your feeling match your results?" description={`Each bar is how often you were right with that feeling. The dark line is where a well-tuned feeling would land (a reference, not your data). Judged after ${MIN_LEVEL} answers.`} />
        <CardBody className="space-y-3 pt-0">
          {levels.map((l) => <LevelBar key={l.id} row={l} />)}
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <QuestionList
          title="🍀 Lucky guesses"
          description="Right answers you weren't sure of. Your score counts them; your brain hasn't locked them in. Tap one to see it again."
          empty="No lucky guesses right now. Every right answer you rated came with confidence."
          list={lucky}
          all={answered}
          setTitle="Lucky guesses redo"
        />
        <QuestionList
          title="⚠️ Sure, but wrong"
          description="Misses you were confident about. These are the ones to slow down on: a wrong idea that feels right."
          empty="None. Every miss you rated, you already doubted."
          list={sureWrong}
          all={answered}
          setTitle="Sure-but-wrong redo"
        />
      </div>

      <Card>
        <CardHeader title="🧭 By content area" description={`Areas with ${MIN_AREA}+ rated answers. Underrated = 70%+ right but mostly unsure. Overconfident = your sure answers are right under 60% of the time.`} />
        <CardBody className="grid gap-3 pt-0 md:grid-cols-2">
          <AreaColumn tone="good" title="💪 Trust yourself more" empty="No underrated areas yet." rows={underrated} />
          <AreaColumn tone="bad" title="🐢 Slow down here" empty="No overconfident areas yet." rows={over} />
          {areas.length === 0 && <p className="text-sm text-muted md:col-span-2">No area has {MIN_AREA} rated answers yet.</p>}
        </CardBody>
      </Card>
    </div>
  )
}

function LevelBar({ row }: { row: LevelRow }) {
  const tint = LEVEL_TINT[row.id]
  return (
    <div className={cn('rounded-xl p-3', tint.soft)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-semibold text-ink"><span aria-hidden>{LEVEL_EMOJI[row.id]}</span> {row.name}</p>
        <p className="text-sm text-ink tabular-nums">
          {row.rate == null ? <span className="text-muted">No answers yet</span> : <>{pct(row.rate)} right <span className="text-muted">({row.correct}/{row.n})</span></>}
          {row.verdict === 'over' && <Badge tone="danger" className="ml-2">Overconfident</Badge>}
          {row.verdict === 'under' && <Badge tone="primary" className="ml-2">You know more than you think</Badge>}
          {row.verdict === 'ok' && <Badge className="ml-2">Well tuned</Badge>}
        </p>
      </div>
      <div className="relative mt-2 h-3 rounded-full bg-surface" role="img" aria-label={`${row.name}: ${row.rate == null ? 'no answers' : pct(row.rate) + ' right'}, reference ${pct(row.reference)}`}>
        {row.rate != null && <div className={cn('h-3 rounded-full transition-all', tint.bar)} style={{ width: `${Math.max(2, row.rate * 100)}%` }} />}
        <div className="absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `${row.reference * 100}%` }} title={`Reference: ${pct(row.reference)}`} />
      </div>
    </div>
  )
}

function QuestionList({ title, description, empty, list, all, setTitle }: {
  title: string; description: string; empty: string; list: PracticeQuestion[]; all: PracticeQuestion[]; setTitle: string
}) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState<string | null>(null)
  const [more, setMore] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const shown = more ? list : list.slice(0, 6)

  async function redo() {
    setBusy(true)
    setError(null)
    try {
      const items = reviewItems(all).filter((i) => list.some((q) => q.id === i.latest.id)).slice(0, 30)
      const codes = [...new Set(items.flatMap((i) => i.latest.category_codes))].slice(0, 20)
      const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const set = await repo.createPracticeSet({ title: `${setTitle} · ${date}`, category_codes: codes, origin: items.every((i) => i.latest.bank_question_id) ? 'files' : 'ai' }, redoQuestions(items))
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not make the redo set.')
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title={title} description={description} />
      <CardBody className="space-y-2 pt-0">
        {list.length === 0 ? <p className="text-sm text-muted">{empty}</p> : (
          <>
            <ul className="space-y-2">
              {shown.map((q) => (
                <li key={q.id} className="rounded-lg border border-line">
                  <button type="button" className="flex w-full items-start gap-2 p-3 text-left text-sm" aria-expanded={open === q.id} onClick={() => setOpen(open === q.id ? null : q.id)}>
                    <span aria-hidden>{LEVEL_EMOJI[q.confidence!]}</span>
                    <span className="line-clamp-2 flex-1 text-ink"><MathText text={q.stem} /></span>
                  </button>
                  {open === q.id && (
                    <div className="space-y-1 border-t border-line p-3 text-sm">
                      <p className="text-muted">You picked <span className="font-semibold text-ink">{q.selected != null ? LETTERS[q.selected] : '—'}</span> · answer <span className="font-semibold text-primary">{LETTERS[q.answer]}</span>: <MathText text={q.options[q.answer] ?? ''} /></p>
                      <Link to={`/practice/${q.set_id}`} className="text-primary hover:underline">Open the set</Link>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            {list.length > 6 && <button type="button" className="block text-sm text-primary hover:underline" onClick={() => setMore(!more)}>{more ? 'Show fewer' : `Show all ${list.length}`}</button>}
            {error && <Alert tone="error">{error}</Alert>}
            <Button size="sm" onClick={() => void redo()} loading={busy}><RotateCcw className="size-4" /> Redo {Math.min(list.length, 30)} as a set</Button>
          </>
        )}
      </CardBody>
    </Card>
  )
}

function AreaColumn({ title, empty, rows, tone }: { title: string; empty: string; rows: ReturnType<typeof byArea>; tone: 'good' | 'bad' }) {
  return (
    <div className={cn('rounded-xl p-3', tone === 'good' ? 'bg-tint-5-soft' : 'bg-tint-4-soft')}>
      <p className="mb-2 font-semibold text-ink">{title}</p>
      {rows.length === 0 ? <p className="text-sm text-muted">{empty}</p> : (
        <ul className="space-y-1.5">
          {rows.map((a) => (
            <li key={a.code} className="rounded-lg bg-surface p-2 text-sm">
              <p className="font-medium text-ink">{a.code} · {a.title}</p>
              <p className="text-xs text-muted">{pct(a.rate)} right ({a.correct}/{a.n}) · sure on {pct(a.sureShare)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
