import { ArrowLeft, ArrowRight, Check, Lock, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { DataChart } from '@/features/data-drills/DataChart'
import { confetti } from '@/features/fun/confetti'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { CASES, LEVELS, STEP_INFO, caseById, type ResearchCase, type Science, type Step, type Task } from './cases'
import { cleanHistory, isRight, levelOpen, stepProfile, stepsRight, weakestStep, withAnswer, type Answer, type ResearchHistory } from './research'
import { Sketch, SketchLegend } from './Sketch'

const SECTION: Record<Science, { label: string; tint: string; soft: string }> = {
  bb: { label: 'Bio/Biochem', tint: 'bg-tint-5', soft: 'bg-tint-5-soft' },
  cp: { label: 'Chem/Phys', tint: 'bg-tint-2', soft: 'bg-tint-2-soft' },
  ps: { label: 'Psych/Soc', tint: 'bg-tint-3', soft: 'bg-tint-3-soft' },
}
const BUCKET_TINT = ['bg-tint-1-soft border-tint-1', 'bg-tint-4-soft border-tint-4', 'bg-tint-6-soft border-tint-6']
const ILLUSTRATIVE = 'Original teaching study written for MCAT OS. The data are illustrative, built to follow well-established science, not taken from a specific paper.'

/** Experiment and Research Room: work through a study in the ten steps of scientific reasoning. */
export function ResearchRoomPage() {
  const { repo } = useData()
  const [params, setParams] = useSearchParams()
  const q = useRepoQuery('research-room', async (r) => cleanHistory((await r.getProfile())?.preferences?.researchRoom))
  const [history, setHistory] = useState<ResearchHistory | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  if (q.loading && !history) return <Spinner label="Opening the Research Room" />
  if (q.error && !history) return <Alert tone="error">{q.error.message}</Alert>
  const h = history ?? q.data ?? {}
  const open = caseById(params.get('study'))

  function save(next: ResearchHistory) {
    setHistory(next)
    setSaveError(null)
    savePreference(repo, 'researchRoom', next).catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
  }

  const errorBox = saveError && <Alert tone="error" className="mb-4">Couldn't save to your account: {saveError}</Alert>

  if (open && levelOpen(open.level, h)) {
    return (
      <>
        {errorBox}
        <StudyView
          key={open.id} study={open} history={h} onSave={save}
          onBack={() => setParams({})}
          onNext={(id) => setParams({ study: id })}
        />
      </>
    )
  }

  const profile = stepProfile(h)
  const weak = weakestStep(profile)
  const anyAnswers = profile.some((p) => p.total > 0)

  return (
    <>
      <PageHeader
        title="Experiment and Research Room"
        description="Work through a study the way the MCAT wants you to: background, question, hypothesis, variables, controls, predictions, figures, conclusions, limitations and next steps. Each level adds messier science."
      />
      {errorBox}
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          {LEVELS.map((lv) => {
            const unlocked = levelOpen(lv.level, h)
            return (
              <section key={lv.level} aria-label={lv.title} className="space-y-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="font-serif text-lg font-semibold text-ink">{lv.title}</h2>
                  <span className="text-sm text-muted">{lv.blurb}</span>
                </div>
                {!unlocked && <p className="flex items-center gap-1.5 text-sm text-muted"><Lock className="size-4" /> Finish any Level {lv.level - 1} study to open this level.</p>}
                <div className="grid gap-3 sm:grid-cols-2 [&>*]:min-w-0">
                  {CASES.filter((c) => c.level === lv.level).map((c) => <StudyCard key={c.id} study={c} history={h} locked={!unlocked} onOpen={() => setParams({ study: c.id })} />)}
                </div>
              </section>
            )
          })}
        </div>

        <div className="order-first space-y-4 @4xl:order-none">
          <Card>
            <CardHeader title="🧭 Your reasoning profile" description="Right / answered for each step, across every study you've worked." />
            <CardBody className="space-y-2 pt-0">
              {!anyAnswers ? (
                <p className="text-sm text-muted">Start a study to see which steps of scientific reasoning come easily and which need work.</p>
              ) : (
                <>
                  {profile.map((p) => (
                    <div key={p.kind}>
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="text-ink">{p.emoji} {p.n}. {p.title}</span>
                        <span className="tabular-nums text-muted">{p.total ? `${p.right}/${p.total}` : '–'}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                        <div className={cn('h-full rounded-full', p.total && p.right / p.total < 0.5 ? 'bg-danger' : 'bg-primary')} style={{ width: `${p.total ? (p.right / p.total) * 100 : 0}%` }} />
                      </div>
                    </div>
                  ))}
                  {weak && <p className="rounded-lg bg-accent-soft p-2 text-sm text-ink"><strong>Focus next:</strong> {weak.emoji} {weak.title}. {STEP_INFO[weak.kind].tip}</p>}
                </>
              )}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="More experiment practice" />
            <CardBody className="space-y-2 pt-0 text-sm">
              <Link to="/experiments" className="block rounded-lg border border-line px-3 py-2 text-ink hover:bg-surface-2">🔬 <strong>Experiment Passages</strong>: full MCAT-style passages written from real recent papers, cited.</Link>
              <Link to="/data-drills" className="block rounded-lg border border-line px-3 py-2 text-ink hover:bg-surface-2">📈 <strong>Data Drills</strong>: six quick graph, table and statistics items a day.</Link>
              <Link to="/lab" className="block rounded-lg border border-line px-3 py-2 text-ink hover:bg-surface-2">⚗️ <strong>Science Lab</strong>: run the experiment yourself in a simulation.</Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  )
}

function StudyCard({ study: c, history, locked, onOpen }: { study: ResearchCase; history: ResearchHistory; locked: boolean; onOpen: () => void }) {
  const rec = history[c.id]
  const done = rec?.answers.length ?? 0
  const sec = SECTION[c.section]
  return (
    <Card className={cn('relative overflow-hidden', locked && 'opacity-60')}>
      <span className={cn('absolute inset-x-0 top-0 h-1.5', sec.tint)} />
      <CardBody className="space-y-2 pt-5">
        <div className="flex items-start gap-3">
          <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl text-2xl', sec.soft)} aria-hidden>{c.emoji}</span>
          <div className="min-w-0">
            <p className="font-semibold text-ink">{c.title}</p>
            <p className="text-xs text-muted">{sec.label}</p>
          </div>
        </div>
        <div className="flex gap-1" aria-label={`${done} of ${c.steps.length} steps answered`}>
          {c.steps.map((s, i) => {
            const a = rec?.answers[i]
            return <span key={i} className={cn('h-1.5 flex-1 rounded-full', a == null ? 'bg-surface-2' : isRight(s.task, a) ? 'bg-primary' : 'bg-danger')} />
          })}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">{rec?.done ? `Done · ${stepsRight(c, rec)}/10 right` : done ? `Step ${done + 1} of 10` : 'Not started'}</span>
          <Button size="sm" variant={rec?.done ? 'secondary' : 'primary'} disabled={locked} onClick={onOpen}>
            {locked ? <><Lock className="size-4" /> Locked</> : rec?.done ? 'Review' : done ? 'Continue' : 'Start'}
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}

function StudyView({ study: c, history, onSave, onBack, onNext }: { study: ResearchCase; history: ResearchHistory; onSave: (h: ResearchHistory) => void; onBack: () => void; onNext: (id: string) => void }) {
  const rec = history[c.id] ?? { answers: [] }
  const current = Math.min(rec.answers.length, c.steps.length - 1)
  const [view, setView] = useState(current)
  const [confirmReset, setConfirmReset] = useState(false)
  const finished = rec.answers.length === c.steps.length
  const step = c.steps[view]
  const answer = rec.answers[view] as Answer | undefined
  const figureShown = rec.answers.length >= 6 || view >= 6
  const sec = SECTION[c.section]
  const nextStudy = CASES.find((x) => x.id !== c.id && !history[x.id]?.done && levelOpen(x.level, history))

  function submit(a: Answer) {
    const next = withAnswer(history, c, view, a, todayKey())
    onSave(next)
    const r = next[c.id]
    if (r?.done && stepsRight(c, r) >= 8) confetti()
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="size-4" /> Research Room</Button>
        <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold text-ink', sec.soft)}>{sec.label}</span>
        <Badge>Level {c.level}</Badge>
        {c.codes.map((code) => <span key={code} title={categoryTitle(code)}><Badge>{code}</Badge></span>)}
      </div>
      <h1 className="font-serif text-2xl font-semibold text-ink">{c.emoji} {c.title}</h1>

      <ol className="flex flex-wrap gap-1.5" aria-label="Steps">
        {c.steps.map((s, i) => {
          const a = rec.answers[i]
          const reachable = i <= rec.answers.length
          const info = STEP_INFO[s.kind]
          return (
            <li key={i}>
              <button
                type="button" disabled={!reachable} onClick={() => setView(i)}
                aria-current={view === i ? 'step' : undefined}
                aria-label={`Step ${i + 1}: ${info.title}${a == null ? '' : isRight(s.task, a) ? ' (right)' : ' (missed)'}`}
                title={info.title}
                className={cn(
                  'grid size-9 place-items-center rounded-full border-2 text-base transition',
                  a == null ? 'border-line bg-surface' : isRight(s.task, a) ? 'border-primary bg-primary-soft' : 'border-danger bg-danger-soft',
                  view === i && 'ring-2 ring-primary/50 ring-offset-2 ring-offset-bg',
                  !reachable && 'opacity-40',
                )}
              >
                <span aria-hidden>{info.emoji}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="grid gap-4 @4xl:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-4">
          <Card>
            <CardHeader title="📖 Research background" />
            <CardBody className="space-y-2 pt-0">
              {step.task.type === 'tap' ? (
                <TapBackground study={c} task={step.task} answer={answer} onSubmit={submit} />
              ) : (
                <p className="text-sm leading-relaxed text-ink">{c.background.join(' ')}</p>
              )}
              <p className="text-xs text-muted">{ILLUSTRATIVE}</p>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="📊 Results" />
            <CardBody className="pt-0">
              {figureShown ? (
                <div className="space-y-2">
                  {c.figure.chart && <DataChart chart={c.figure.chart} />}
                  {c.figure.table && <DataTable table={c.figure.table} />}
                  <p className="text-xs text-muted">{c.figure.note} Illustrative data.</p>
                </div>
              ) : (
                <p className="flex items-center gap-2 rounded-lg bg-surface-2 p-3 text-sm text-muted"><Lock className="size-4 shrink-0" /> The results appear after you predict them (step 6). Scientists commit to a prediction first.</p>
              )}
            </CardBody>
          </Card>
        </div>

        <StepCard key={`${c.id}-${view}`} study={c} index={view} step={step} answer={answer} onSubmit={submit}
          onNext={view < c.steps.length - 1 && answer != null ? () => setView(view + 1) : undefined} />
      </div>

      {finished && (
        <Card>
          <CardHeader title={`🎓 Study complete: ${stepsRight(c, rec)}/10 steps right`} />
          <CardBody className="space-y-3 pt-0">
            <ul className="grid gap-1 sm:grid-cols-2">
              {c.steps.map((s, i) => {
                const ok = isRight(s.task, rec.answers[i])
                return (
                  <li key={i} className="flex items-center gap-2 text-sm text-ink">
                    {ok ? <Check className="size-4 text-primary" aria-label="right" /> : <X className="size-4 text-danger" aria-label="missed" />}
                    {STEP_INFO[s.kind].emoji} {STEP_INFO[s.kind].title}
                  </li>
                )
              })}
            </ul>
            <div className="flex flex-wrap gap-2">
              {nextStudy && <Button onClick={() => onNext(nextStudy.id)}>Next study: {nextStudy.title} <ArrowRight className="size-4" /></Button>}
              <Link to="/experiments" className="inline-flex items-center rounded-lg border border-line px-3 py-2 text-sm text-ink hover:bg-surface-2">🔬 Try it on a real paper</Link>
              {confirmReset ? (
                <span className="inline-flex flex-wrap items-center gap-2 text-sm text-ink">
                  Clear your answers for this study?
                  <Button size="sm" variant="danger" onClick={() => { const { [c.id]: _drop, ...rest } = history; void _drop; onSave(rest); setView(0); setConfirmReset(false) }}>Yes, start again</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>Keep them</Button>
                </span>
              ) : (
                <Button variant="ghost" onClick={() => setConfirmReset(true)}><RotateCcw className="size-4" /> Start again</Button>
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  )
}

function DataTable({ table }: { table: NonNullable<ResearchCase['figure']['table']> }) {
  return (
    <div className="overflow-x-auto">
      <table className="text-sm">
        <caption className="mb-1 text-left text-sm font-semibold text-ink">{table.caption}</caption>
        <thead><tr>{table.headers.map((c) => <th key={c} className="border-b border-line px-3 py-1.5 text-left text-muted">{c}</th>)}</tr></thead>
        <tbody>{table.rows.map((row, ri) => <tr key={ri}>{row.map((c, ci) => <td key={ci} className="border-b border-line px-3 py-1.5 tabular-nums text-ink">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

function TapBackground({ study, task, answer, onSubmit }: { study: ResearchCase; task: Extract<Task, { type: 'tap' }>; answer: Answer | undefined; onSubmit: (a: Answer) => void }) {
  const shown = answer != null
  return (
    <div className="space-y-1.5">
      {study.background.map((s, i) => (
        <button
          key={i} type="button" disabled={shown} onClick={() => onSubmit(i)}
          className={cn(
            'block w-full rounded-lg border-2 px-3 py-2 text-left text-sm leading-relaxed transition',
            !shown && 'border-dashed border-line text-ink hover:border-primary hover:bg-primary-soft',
            shown && i === task.answer && 'border-primary bg-primary-soft text-ink',
            shown && i !== task.answer && i === answer && 'border-danger bg-danger-soft text-ink',
            shown && i !== task.answer && i !== answer && 'border-transparent text-muted',
          )}
        >
          {s}
        </button>
      ))}
    </div>
  )
}

function StepCard({ study, index, step, answer, onSubmit, onNext }: { study: ResearchCase; index: number; step: Step; answer: Answer | undefined; onSubmit: (a: Answer) => void; onNext?: () => void }) {
  const info = STEP_INFO[step.kind]
  const shown = answer != null
  const ok = shown && isRight(step.task, answer)
  return (
    <Card className="@4xl:sticky @4xl:top-4 @4xl:self-start">
      <CardBody className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Step {index + 1} of 10</p>
        <h2 className="font-serif text-xl font-semibold text-ink">{info.emoji} {info.title}</h2>
        <p className="font-medium text-ink">{step.prompt}</p>

        {step.task.type === 'tap' && !shown && <p className="rounded-lg bg-surface-2 p-2 text-sm text-muted">👈 Tap a sentence in the background{' '}<span className="@4xl:hidden">above</span>.</p>}
        {step.task.type === 'choice' && <ChoiceTask study={study} task={step.task} answer={answer} onSubmit={onSubmit} />}
        {step.task.type === 'sort' && <SortTask task={step.task} answer={answer} onSubmit={onSubmit} />}
        {step.task.type === 'multi' && <MultiTask task={step.task} answer={answer} onSubmit={onSubmit} />}

        {shown && (
          <p className={cn('rounded-lg p-3 text-sm text-ink', ok ? 'bg-primary-soft' : 'bg-danger-soft')} role="status">
            {ok ? '✅ Right. ' : '❌ Not quite. '}{step.explain}
          </p>
        )}
        <details className="rounded-lg border border-line text-sm">
          <summary className="cursor-pointer px-3 py-2 font-medium text-ink">How to think about this step</summary>
          <p className="border-t border-line px-3 py-2 text-ink">{info.tip}</p>
        </details>
        {onNext && <Button onClick={onNext}>Next: {STEP_INFO[study.steps[index + 1].kind].title} <ArrowRight className="size-4" /></Button>}
      </CardBody>
    </Card>
  )
}

const LETTERS = 'ABCDEF'

function ChoiceTask({ study, task, answer, onSubmit }: { study: ResearchCase; task: Extract<Task, { type: 'choice' }>; answer: Answer | undefined; onSubmit: (a: Answer) => void }) {
  const shown = answer != null
  const tone = (ci: number) => cn(
    'rounded-lg border-2 text-left text-sm transition',
    !shown && 'border-line text-ink hover:bg-surface-2',
    shown && ci === task.answer && 'border-primary bg-primary-soft text-ink',
    shown && ci !== task.answer && ci === answer && 'border-danger bg-danger-soft text-ink',
    shown && ci !== task.answer && ci !== answer && 'border-line text-muted',
  )
  if (task.sketches) {
    return (
      <div className="space-y-2">
        <SketchLegend {...study.sketchLegend} />
        <div className="grid grid-cols-2 gap-2">
          {task.choices.map((c, ci) => (
            <button key={ci} type="button" disabled={shown} onClick={() => onSubmit(ci)} className={cn(tone(ci), 'flex flex-col items-center gap-1 p-2')} aria-label={`${LETTERS[ci]}. ${c}`}>
              <Sketch data={task.sketches![ci]} label={c} />
              <span className="text-center text-xs"><strong>{LETTERS[ci]}.</strong> {c}</span>
            </button>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div className="grid gap-2">
      {task.choices.map((c, ci) => (
        <button key={ci} type="button" disabled={shown} onClick={() => onSubmit(ci)} className={cn(tone(ci), 'px-3 py-2')}>
          <span className="mr-2 font-semibold">{LETTERS[ci]}.</span>{c}
        </button>
      ))}
    </div>
  )
}

function SortTask({ task, answer, onSubmit }: { task: Extract<Task, { type: 'sort' }>; answer: Answer | undefined; onSubmit: (a: Answer) => void }) {
  const shown = Array.isArray(answer)
  const [draft, setDraft] = useState<(number | null)[]>(() => task.items.map(() => null))
  const picks = shown ? (answer as number[]) : draft
  const ready = draft.every((d) => d != null)
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5 text-xs">
        {task.buckets.map((b, bi) => <span key={b} className={cn('rounded-full border px-2 py-0.5 font-semibold text-ink', BUCKET_TINT[bi])}>{b}</span>)}
      </div>
      <ul className="space-y-2">
        {task.items.map((it, ii) => {
          const mine = picks[ii]
          const wrong = shown && mine !== it.bucket
          return (
            <li key={ii} className={cn('rounded-lg border p-2', wrong ? 'border-danger' : shown ? 'border-primary' : 'border-line')}>
              <p className="mb-1.5 flex items-start gap-1.5 text-sm text-ink">
                {shown && (wrong ? <X className="mt-0.5 size-4 shrink-0 text-danger" aria-label="wrong" /> : <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-label="right" />)}
                {it.text}
              </p>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={it.text}>
                {task.buckets.map((b, bi) => (
                  <button
                    key={b} type="button" role="radio" aria-checked={mine === bi} disabled={shown}
                    onClick={() => setDraft((d) => d.map((v, k) => (k === ii ? bi : v)))}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-xs transition',
                      mine === bi ? cn(BUCKET_TINT[bi], 'font-semibold text-ink') : 'border-line text-muted hover:text-ink',
                      shown && bi === it.bucket && mine !== bi && 'border-primary border-dashed text-ink',
                    )}
                  >
                    {b}
                  </button>
                ))}
              </div>
              {wrong && <p className="mt-1 text-xs text-muted">Answer: {task.buckets[it.bucket]}</p>}
            </li>
          )
        })}
      </ul>
      {!shown && <Button disabled={!ready} onClick={() => onSubmit(draft as number[])}>Check</Button>}
    </div>
  )
}

function MultiTask({ task, answer, onSubmit }: { task: Extract<Task, { type: 'multi' }>; answer: Answer | undefined; onSubmit: (a: Answer) => void }) {
  const shown = Array.isArray(answer)
  const [draft, setDraft] = useState<number[]>([])
  const chosen = new Set(shown ? (answer as number[]) : draft)
  return (
    <div className="space-y-2">
      <div className="grid gap-2">
        {task.options.map((o, oi) => {
          const correct = task.correct.includes(oi)
          const on = chosen.has(oi)
          return (
            <button
              key={oi} type="button" role="checkbox" aria-checked={on} disabled={shown}
              onClick={() => setDraft((d) => (d.includes(oi) ? d.filter((x) => x !== oi) : [...d, oi]))}
              className={cn(
                'flex items-start gap-2 rounded-lg border-2 px-3 py-2 text-left text-sm transition',
                !shown && (on ? 'border-primary bg-primary-soft text-ink' : 'border-line text-ink hover:bg-surface-2'),
                shown && correct && 'border-primary bg-primary-soft text-ink',
                shown && !correct && on && 'border-danger bg-danger-soft text-ink',
                shown && !correct && !on && 'border-line text-muted',
              )}
            >
              <span className={cn('mt-0.5 grid size-4 shrink-0 place-items-center rounded border', on ? 'border-primary bg-primary text-primary-ink' : 'border-line')} aria-hidden>{on && <Check className="size-3" />}</span>
              <span className="flex-1">{o}</span>
              {shown && correct && !on && <span className="text-xs font-semibold text-primary">missed</span>}
            </button>
          )
        })}
      </div>
      {!shown && <Button disabled={draft.length === 0} onClick={() => onSubmit([...draft].sort((a, b) => a - b))}>Check</Button>}
    </div>
  )
}
