import { ArrowLeft, ArrowRight, Flag, Highlighter, LayoutGrid, Pause, Play, Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { CONFIDENCE_LEVELS, type Confidence } from '@/data/catalog'
import { sectionOfCategory } from '@/data/curriculum'
import { useData } from '@/data/DataProvider'
import type { PracticeQuestion, PracticeSet, Resource } from '@/data/types'
import { cn } from '@/lib/cn'
import { BlindReview } from '@/features/training/BlindReview'
import { confetti } from '@/features/fun/confetti'
import { LETTERS } from './generate'
import { saveReplay } from '@/features/game-review/gameReview'
import { changedFrom, choose, clearDraft, drillPace, formatClock, saveDraft, splitHighlights, testScore, unrated, type TestDraft } from './testMode'
import { MathText } from '@/features/notebooks/MathText'
import { isCarsSet } from '@/features/cars/cars'
import { readingFromTest } from '@/features/cars/reading'
import { nextAfterSkip, returnTarget, saveSkipLog, SKIP_AT } from '@/features/drills/drills'

type Screen = 'question' | 'review' | 'rate' | 'blind'
/** One question whose answer you changed during the test. */
type ChangeRow = { attemptId: string; questionId: string; first: number; final: number; answer: number; code: string | null }

/**
 * A timed test like the real exam: one clock for the whole set, no answers until the end,
 * flag, highlight and strike-out, and a review screen before ending.
 */
export function TestView({
  set,
  questions,
  resources,
  initial,
  onDone,
  blindReview = false,
}: {
  set: PracticeSet
  questions: PracticeQuestion[]
  resources: Resource[]
  initial: TestDraft
  onDone(): void
  /** Offer Blind Review (re-answer chosen questions with no clock) before the answer key. */
  blindReview?: boolean
}) {
  const { repo, invalidate } = useData()
  const [d, setD] = useState<TestDraft>(initial)
  const [screen, setScreen] = useState<Screen>('question')
  const [paused, setPaused] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** Answers saved, but the answer changes could not be (usually: the answer-changes SQL is not run yet). */
  const [changeError, setChangeError] = useState<string | null>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const remaining = d.limitSeconds - d.usedSeconds
  const timeUp = remaining <= 0
  const q = questions[Math.min(d.current, questions.length - 1)]
  const pace = drillPace(d, q?.id)
  const strict = Boolean(d.testDay)

  const update = (f: (x: TestDraft) => TestDraft) =>
    setD((x) => {
      const n = f(x)
      saveDraft(n)
      return n
    })

  // One clock for the whole test; time is also added to the question on screen.
  useEffect(() => {
    if (paused || screen === 'rate' || screen === 'blind' || timeUp) return
    const t = setInterval(() => {
      update((x) => {
        const id = questions[x.current]?.id
        return { ...x, usedSeconds: x.usedSeconds + 1, timeOn: id ? { ...x.timeOn, [id]: (x.timeOn[id] ?? 0) + 1 } : x.timeOn }
      })
    }, 1000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, screen, timeUp])

  useEffect(() => {
    if (timeUp && (screen === 'question' || screen === 'review')) setScreen('rate')
  }, [timeUp, screen])

  const go = (i: number) => {
    update((x) => {
      const current = Math.max(0, Math.min(questions.length - 1, i))
      const id = questions[current]?.id
      // Coming back to a skipped question counts as the return pass.
      const back = id && x.skipped?.includes(id) && !x.revisited?.includes(id) && current !== x.current
      const visits = id && current !== x.current ? { ...x.visits, [id]: (x.visits?.[id] ?? (x.timeOn[id] ? 1 : 0)) + 1 } : x.visits
      return { ...x, current, visits, ...(back ? { revisited: [...(x.revisited ?? []), id] } : {}) }
    })
    setScreen('question')
  }
  const flagged = d.flags.includes(q.id)
  const skipMode = Boolean(d.drill?.skipReturn)
  const wasSkipped = (d.skipped ?? []).includes(q.id)
  const overTime = Boolean(pace && pace.onThis >= pace.target * SKIP_AT)

  function skip() {
    const skipped = wasSkipped ? d.skipped ?? [] : [...(d.skipped ?? []), q.id]
    const next = nextAfterSkip(questions.map((x) => x.id), d.answers, skipped, d.current, d.revisited)
    update((x) => ({ ...x, skipped, flags: x.flags.includes(q.id) ? x.flags : [...x.flags, q.id] }))
    if (next >= 0) go(next)
    else setScreen('review')
  }

  function highlight() {
    const sel = window.getSelection()
    const text = sel?.toString().trim() ?? ''
    if (!text || !textRef.current || !sel?.anchorNode || !textRef.current.contains(sel.anchorNode)) return
    update((x) => ({ ...x, highlights: { ...x.highlights, [q.id]: [...(x.highlights[q.id] ?? []), text.slice(0, 500)] } }))
    sel.removeAllRanges()
  }

  async function save() {
    setSaving(true)
    setError(null)
    const changes: ChangeRow[] = []
    try {
      for (const question of questions) {
        const selected = d.answers[question.id]
        if (selected == null || question.selected !== null) continue
        const first = changedFrom(d, question.id)
        const conf = d.confidence[question.id]
        const code = question.category_codes[0] ?? null
        const isCorrect = selected === question.answer
        const resource = resources.find((r) => r.id === question.resource_id)
        const attempt = await repo.createAttempt({
          source: question.bank_question_id ? (resource?.title ?? 'Your question file').slice(0, 120) : 'MCAT OS practice set (AI-written)',
          question_ref: `${set.title} · Q${question.position}`.slice(0, 120),
          section_id: code ? sectionOfCategory(code) : null,
          category_code: code,
          question_type: question.question_type,
          selected_answer: LETTERS[selected],
          correct_answer: LETTERS[question.answer],
          is_correct: isCorrect,
          confidence: conf,
          time_seconds: Math.min(7200, d.timeOn[question.id] ?? 0),
          changed_answer: first !== null,
        })
        await repo.answerPracticeQuestion(question.id, {
          selected,
          confidence: conf,
          is_correct: isCorrect,
          time_seconds: attempt.time_seconds,
          attempt_id: attempt.id,
          answered_at: new Date().toISOString(),
        })
        if (first !== null) changes.push({ attemptId: attempt.id, questionId: question.id, first, final: selected, answer: question.answer, code })
      }
      await repo.updatePracticeSet(set.id, { status: 'done', completed_at: new Date().toISOString() })
      if (d.drill?.skipReturn) saveSkipLog(set.id, d.skipped ?? [])
      saveReplay(d)
      clearDraft(set.id)
      const changeFail = (await saveChanges(changes)) ?? (await saveReading())
      invalidate()
      confetti()
      if (changeFail) setChangeError(changeFail)
      else finish()
    } catch (e) {
      setError(`Some answers were not saved yet: ${e instanceof Error ? e.message : 'unknown error'}. Press Save again; nothing is lost.`)
      invalidate()
    } finally {
      setSaving(false)
    }
  }

  const finish = () => (blindReview ? setScreen('blind') : onDone())

  /** CARS sets: logs reading behaviour per passage (reading time, revisits, highlights, answer times). */
  async function saveReading(): Promise<string | null> {
    if (!isCarsSet(set)) return null
    try {
      for (const r of readingFromTest(set, questions, d, d.carsLevel ?? null)) await repo.createTraining({ kind: 'reading', question_ref: set.id, data: { ...r } })
      return null
    } catch (e) {
      return `Your reading performance was not saved: ${e instanceof Error ? e.message : String(e)}`
    }
  }

  /** Logs each changed answer for the Point Recovery Center. The answers themselves are already saved. */
  async function saveChanges(list: ChangeRow[]): Promise<string | null> {
    try {
      for (const c of list) {
        await repo.createTraining({ kind: 'answer_change', attempt_id: c.attemptId, question_ref: c.questionId, data: { setTitle: set.title.slice(0, 200), first: c.first, final: c.final, answer: c.answer, code: c.code } })
      }
      return null
    } catch (e) {
      return e instanceof Error ? e.message : String(e)
    }
  }

  const header = (
    <div className={cn('sticky top-0 z-10 mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border px-4 py-2.5 shadow-sm', strict ? 'border-primary border-2 bg-primary-soft' : 'border-line bg-surface')} data-test-day={strict || undefined}>
      <span className="text-sm font-semibold text-ink">
        {screen === 'question' ? `Item ${d.current + 1} of ${questions.length}` : screen === 'review' ? 'Review screen' : 'Test ended'}
      </span>
      <span className={cn('inline-flex items-center gap-1.5 text-sm tabular-nums', remaining < 300 ? (strict ? 'rounded bg-danger-soft px-1.5 font-semibold text-danger' : 'font-semibold text-danger') : 'text-ink')} role="timer" aria-label="Time remaining">
        <Timer className="size-4" /> {formatClock(remaining)} left
      </span>
      {pace && screen === 'question' && (
        <span className="inline-flex flex-wrap items-center gap-x-2 text-sm tabular-nums" aria-label="Pace">
          <span className={cn(pace.onThis > pace.target ? 'font-semibold text-danger' : 'text-ink')}>This one {formatClock(pace.onThis)} / {formatClock(pace.target)}</span>
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', pace.ahead >= 0 ? 'bg-primary-soft text-primary' : 'bg-danger-soft text-danger')}>
            {pace.ahead >= 0 ? `${formatClock(pace.ahead)} ahead` : `${formatClock(-pace.ahead)} behind`}
          </span>
        </span>
      )}
      {screen !== 'rate' && (
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {screen === 'question' && (
            <>
              <Button size="sm" variant={flagged ? 'primary' : 'secondary'} aria-pressed={flagged} onClick={() => update((x) => ({ ...x, flags: flagged ? x.flags.filter((f) => f !== q.id) : [...x.flags, q.id] }))}>
                <Flag className="size-4" /> {strict ? (flagged ? 'Flagged for Review' : 'Flag for Review') : flagged ? 'Flagged' : 'Flag'}
              </Button>
              <Button size="sm" variant="secondary" onMouseDown={(e) => e.preventDefault()} onClick={highlight} title="Select text in the passage or question, then press Highlight">
                <Highlighter className="size-4" /> Highlight
              </Button>
            </>
          )}
          {strict ? (
            <span className="text-xs text-muted">Test-day mode · no pause</span>
          ) : (
            <Button size="sm" variant="ghost" onClick={() => setPaused(!paused)}>
              {paused ? <><Play className="size-4" /> Resume</> : <><Pause className="size-4" /> Pause</>}
            </Button>
          )}
        </div>
      )}
    </div>
  )

  if (paused) {
    return (
      <>
        {header}
        <Card><CardBody className="py-12 text-center text-sm text-muted">The clock is paused and the question is hidden. Press Resume to go on.</CardBody></Card>
      </>
    )
  }

  if (screen === 'blind') return <BlindReview set={set} questions={questions} timed={d} onDone={onDone} />

  if (screen === 'rate') {
    const need = unrated(d)
    const score = testScore(questions, d)
    return (
      <>
        {header}
        <Card>
          <CardHeader title={timeUp ? 'Time is up' : 'Test ended'} description={`${score.answered} answered · ${score.omitted} omitted. Answers and explanations come next.`} />
          <CardBody className="space-y-4 pt-0">
            {need.length > 0 && (
              <>
                <p className="text-sm text-ink">How sure were you? Rate each answer so your Mistake Notebook and analytics can tell lucky guesses from solid answers.</p>
                <ul className="space-y-3">
                  {questions.filter((x) => need.includes(x.id)).map((x) => (
                    <li key={x.id} className="rounded-lg border border-line p-3">
                      <p className="line-clamp-2 text-sm text-ink"><span className="font-semibold">Q{x.position}.</span> <MathText text={x.stem} /></p>
                      <p className="mb-2 text-xs text-muted">Your answer: {LETTERS[d.answers[x.id]]}. {x.options[d.answers[x.id]]}</p>
                      <ConfidenceChips value={d.confidence[x.id]} onChange={(c) => update((y) => ({ ...y, confidence: { ...y.confidence, [x.id]: c } }))} />
                    </li>
                  ))}
                </ul>
              </>
            )}
            {error && <Alert tone="error">{error}</Alert>}
            {changeError && (
              <Alert tone="error" title="Your answers are saved, but some training details were not">
                The Point Recovery Center uses your answer changes, and the CARS Trainer your reading performance. If this says the kind is not set up or not allowed, run supabase-answer-changes.sql and supabase-cars-training.sql in the Supabase SQL editor. ({changeError})
                <div className="mt-2"><Button size="sm" onClick={finish}>Continue to results</Button></div>
              </Alert>
            )}
            {!changeError && <div className="flex flex-wrap justify-end gap-2">
              {!timeUp && <Button variant="ghost" onClick={() => setScreen('review')} disabled={saving}>Back to the test</Button>}
              <Button onClick={() => void save()} loading={saving} disabled={saving || need.length > 0}>
                {need.length > 0 ? `Rate ${need.length} more to see results` : 'See results and explanations'}
              </Button>
            </div>}
          </CardBody>
        </Card>
      </>
    )
  }

  if (screen === 'review') {
    const answered = Object.keys(d.answers).length
    return (
      <>
        {header}
        <Card>
          <CardHeader title={strict ? 'Navigation' : 'Review your answers'} description={`${answered} of ${questions.length} answered · ${d.flags.length} flagged. Pick a question to go back to it.`} />
          <CardBody className="space-y-4 pt-0">
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {questions.map((x, i) => {
                const a = d.answers[x.id]
                return (
                  <li key={x.id}>
                    <button onClick={() => go(i)} className="flex w-full items-center gap-3 rounded-lg border border-line px-3 py-2 text-left text-sm hover:bg-surface-2">
                      <span className="w-8 font-semibold tabular-nums text-ink">{x.position}</span>
                      <span className={cn('flex-1', a == null ? 'text-danger' : 'text-ink')}>{a == null ? 'Not answered' : `Answered ${LETTERS[a]}`}</span>
                      {d.flags.includes(x.id) && <Flag className="size-4 text-accent" aria-label="Flagged" />}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap justify-end gap-2">
              {d.flags.length > 0 && <Button variant="secondary" onClick={() => go(questions.findIndex((x) => d.flags.includes(x.id)))}>Review flagged</Button>}
              {answered < questions.length && <Button variant="secondary" onClick={() => go(questions.findIndex((x) => d.answers[x.id] == null))}>Review unanswered</Button>}
              <Button onClick={() => setScreen('rate')}>End test</Button>
            </div>
          </CardBody>
        </Card>
      </>
    )
  }

  const marks = d.highlights[q.id] ?? []
  const struck = d.struck[q.id] ?? []
  const choice = d.answers[q.id]
  return (
    <>
      {header}
      <div ref={textRef} className={cn('grid gap-4', q.passage && 'lg:grid-cols-2')}>
        {q.passage && (
          <Card className="lg:max-h-[75vh] lg:overflow-y-auto">
            <CardBody className="pt-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Passage</p>
              {q.passage_title && <h2 className="mb-2 font-semibold text-ink">{q.passage_title}</h2>}
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink"><Marked text={q.passage} marks={marks} /></div>
            </CardBody>
          </Card>
        )}
        <Card>
          <CardBody className="space-y-4 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-ink">Question {q.position}</span>
              <Badge>{q.question_type === 'passage' ? 'Passage-based' : 'Discrete'}</Badge>
            </div>
            {skipMode && wasSkipped && (
              <div className="rounded-xl bg-tint-5-soft px-3 py-2 text-sm text-ink" role="status">🔁 <span className="font-semibold">Return pass.</span> You skipped this one earlier. Use the time you saved.</div>
            )}
            {skipMode && !wasSkipped && overTime && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-tint-4-soft px-3 py-2 text-sm text-ink" role="alert">
                <span className="flex-1">⏭️ <span className="font-semibold">Past {formatClock(pace!.target)}.</span> Pick your best guess, then skip it and come back at the end.</span>
                <Button size="sm" onClick={skip}>Skip &amp; come back</Button>
              </div>
            )}
            <p className="whitespace-pre-wrap text-ink"><Marked text={q.stem} marks={marks} /></p>
            <fieldset className="space-y-2">
              <legend className="sr-only">Answer choices</legend>
              {q.options.map((opt, i) => {
                const out = struck.includes(i)
                return (
                  <div
                    key={i}
                    className={cn('flex items-start gap-2 rounded-lg border p-3 text-sm', choice === i ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}
                    onContextMenu={(e) => {
                      e.preventDefault()
                      update((x) => ({ ...x, struck: { ...x.struck, [q.id]: out ? struck.filter((s) => s !== i) : [...struck, i] } }))
                    }}
                  >
                    <label className="flex flex-1 cursor-pointer items-start gap-3">
                      <input type="radio" name={`t-${q.id}`} className="mt-0.5 accent-forest-700" checked={choice === i} onChange={() => update((x) => choose(x, q.id, i))} />
                      <span className={cn('font-semibold text-ink', out && 'text-muted line-through')}>{LETTERS[i]}.</span>
                      <span className={cn('flex-1 text-ink', out && 'text-muted line-through')}><Marked text={opt} marks={marks} /></span>
                    </label>
                    <button
                      type="button"
                      className="rounded px-1.5 text-xs text-muted hover:bg-surface-2 hover:text-ink"
                      aria-label={out ? `Bring back choice ${LETTERS[i]}` : `Cross out choice ${LETTERS[i]}`}
                      aria-pressed={out}
                      onClick={() => update((x) => ({ ...x, struck: { ...x.struck, [q.id]: out ? struck.filter((s) => s !== i) : [...struck, i] } }))}
                    >
                      {out ? 'Undo' : 'Cross out'}
                    </button>
                  </div>
                )
              })}
            </fieldset>
            {marks.length > 0 && (
              <button className="text-xs text-muted underline hover:text-ink" onClick={() => update((x) => ({ ...x, highlights: { ...x.highlights, [q.id]: [] } }))}>
                Clear highlights on this question
              </button>
            )}
            <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3">
              <Button variant="ghost" onClick={() => go(d.current - 1)} disabled={d.current === 0}><ArrowLeft className="size-4" /> Previous</Button>
              <Button variant="secondary" onClick={() => setScreen('review')}><LayoutGrid className="size-4" /> {strict ? 'Navigation' : 'Review'}</Button>
              {d.current < questions.length - 1 ? (
                <Button onClick={() => go(d.current + 1)}>Next <ArrowRight className="size-4" /></Button>
              ) : (
                skipMode && returnTarget(questions.map((x) => x.id), d.skipped ?? [], d.revisited ?? [], d.current) >= 0 ? (
                  <Button onClick={() => go(returnTarget(questions.map((x) => x.id), d.skipped ?? [], d.revisited ?? [], d.current))}>🔁 Return to skipped</Button>
                ) : (
                  <Button onClick={() => setScreen('review')}>Finish <ArrowRight className="size-4" /></Button>
                )
              )}
            </div>
          </CardBody>
        </Card>
      </div>
      {!strict && <nav aria-label="Questions" className="mt-4 flex flex-wrap gap-1.5">
        {questions.map((x, i) => (
          <button
            key={x.id}
            onClick={() => go(i)}
            aria-current={i === d.current ? 'step' : undefined}
            aria-label={`Question ${x.position}${d.answers[x.id] != null ? ', answered' : ''}${d.flags.includes(x.id) ? ', flagged' : ''}`}
            className={cn(
              'relative size-8 rounded-md border text-sm font-medium',
              d.answers[x.id] != null ? 'border-primary/40 bg-primary-soft text-primary' : 'border-line bg-surface text-ink',
              i === d.current && 'ring-2 ring-primary',
            )}
          >
            {x.position}
            {d.flags.includes(x.id) && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-accent" />}
          </button>
        ))}
      </nav>}
    </>
  )
}

function Marked({ text, marks }: { text: string; marks: string[] }) {
  return (
    <>
      {splitHighlights(text, marks).map((p, i) => (p.marked ? <mark key={i} className="rounded bg-accent-soft px-0.5 text-ink"><MathText text={p.text} /></mark> : <span key={i}><MathText text={p.text} /></span>))}
    </>
  )
}

const CHIP_TINT: Record<Confidence, string> = {
  certain: 'border-tint-5 bg-tint-5-soft',
  mostly: 'border-tint-1 bg-tint-1-soft',
  between_two: 'border-tint-2 bg-tint-2-soft',
  unsure: 'border-tint-4 bg-tint-4-soft',
  guessed: 'border-tint-3 bg-tint-3-soft',
}
const CHIP_EMOJI: Record<Confidence, string> = { certain: '💯', mostly: '👍', between_two: '⚖️', unsure: '🤔', guessed: '🎲' }

/** One-tap confidence rating, used in every mode; feeds Confidence Calibration. */
export function ConfidenceChips({ value, onChange, label = 'How sure were you?' }: { value: Confidence | undefined; onChange(c: Confidence): void; label?: string }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
      {CONFIDENCE_LEVELS.map((c) => (
        <button
          key={c.id}
          type="button"
          role="radio"
          aria-checked={value === c.id}
          onClick={() => onChange(c.id)}
          className={cn('rounded-full border px-2.5 py-1 text-xs transition', value === c.id ? cn(CHIP_TINT[c.id], 'font-semibold text-ink ring-2 ring-primary/40') : 'border-line text-muted hover:text-ink')}
        >
          <span aria-hidden className="mr-1">{CHIP_EMOJI[c.id]}</span>{c.name}
        </button>
      ))}
    </div>
  )
}
