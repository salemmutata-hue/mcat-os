import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner } from '@/components/ui'
import type { Confidence } from '@/data/catalog'
import { entryByCode } from '@/features/content-map/contentMap'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { askedOf, buildCheck, finishCheck, isKnown, MIN_FINISHED, missedLessons, optionOrder, setRun, startRun, subsOf, type Asked } from './check'
import { findLesson, SUBTOPICS } from './content'
import { LookSwitch } from './LookSwitch'
import { countsForLog, LEVEL_PASS, type CheckRun } from './progress'
import { SURE } from './QuestionCard'
import { Rich } from './Rich'
import type { LearnSubtopic } from './types'
import { useLearnRecord } from './useLearnRecord'
import { worldOf } from './worlds'

type Learn = ReturnType<typeof useLearnRecord>

/** /learn/concept/:n/check — the checkpoint at the end of a foundational concept. */
export function CheckPage() {
  const { n } = useParams()
  const learn = useLearnRecord()
  const subs = subsOf(Number(n), SUBTOPICS)
  if (!subs.length)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="No such checkpoint" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        There is one for each foundational concept, 1 to 10.
      </EmptyState>
    )
  if (!learn.ready && !learn.error) return <Spinner label="Loading the checkpoint" />
  return <Checkpoint key={n} concept={Number(n)} subs={subs} learn={learn} />
}

function Checkpoint({ concept, subs, learn }: { concept: number; subs: LearnSubtopic[]; learn: Learn }) {
  const world = worldOf(concept)
  const T = tint(world.tint)
  const record = learn.rec.checks?.[concept]
  const [run, setLocal] = useState<CheckRun | null>(null)
  const [ended, setEnded] = useState<{ run: CheckRun; asked: Asked[] } | null>(null)
  const top = useRef<HTMLDivElement>(null)
  const known = subs.filter((s) => isKnown(learn.rec, s))
  const part = known.length >= MIN_FINISHED && known.length < subs.length
  const [onlyKnown, setOnlyKnown] = useState(true)
  const saved = record?.run

  const keep = (next: CheckRun) => {
    setLocal(next)
    void learn.update((r) => setRun(r, concept, next))
  }
  const begin = () => keep(startRun(buildCheck(learn.rec, part && onlyKnown ? known : subs, record?.results.at(-1)?.ids)))

  function finish(done: CheckRun) {
    const asked = askedOf(done.ids, subs)
    asked.forEach(({ sub, q }, i) => {
      const picked = done.picks[i]
      const sure = done.sure[i]
      if (picked !== null && sure && countsForLog(learn.rec, q.id)) void learn.logAnswer(entryByCode(sub.code)!, q, picked, sure, Math.min(7200, Math.max(1, done.secs[i])))
    })
    void learn.update((r) => finishCheck(r, concept, done, asked))
    setEnded({ run: done, asked })
    setLocal(null)
    if (!learn.rec.look && asked.filter((a, i) => done.picks[i] === a.q.answer).length / asked.length >= LEVEL_PASS) confetti(90)
    top.current?.scrollIntoView?.({ block: 'start' })
  }

  return (
    <div ref={top} className="mx-auto max-w-3xl space-y-5 max-sm:pr-5">
      <Link to={`/learn/concept/${concept}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> {world.name}</Link>
      <div className={cn('rounded-3xl p-5', T.soft)}>
        <p className={cn('text-sm font-bold', T.text)}>Foundational concept {concept}</p>
        <h1 className="font-serif text-2xl font-semibold text-ink">🏁 Checkpoint: {world.name}</h1>
        {!run && !ended && <p className="mt-1 text-sm text-muted">Two research passages and single questions from all over this foundation, about 25 minutes. As on the MCAT, the answers come at the end. Then you see which lessons to go back to, and only those.</p>}
      </div>
      {(learn.rec.look || (!run && !ended)) && <LookSwitch learn={learn} />}
      {learn.error && <Alert tone="error">{learn.error}</Alert>}

      {ended ? <Results concept={concept} {...ended} looking={!!learn.rec.look} onAgain={begin} clear={() => setEnded(null)} />
        : run ? <Test run={run} asked={askedOf(run.ids, subs)} color={world.tint} keep={keep} finish={finish} />
        : (
          <div className="space-y-4 rounded-3xl border border-line bg-surface p-5">
            {part && (
              <fieldset className="space-y-1 text-sm text-ink">
                <legend className="mb-1 font-semibold">What should it cover?</legend>
                <label className="flex min-h-11 items-center gap-3"><input type="radio" name="check-what" className="size-5" checked={onlyKnown} onChange={() => setOnlyKnown(true)} /> Only the {known.length} subtopics I’ve finished</label>
                <label className="flex min-h-11 items-center gap-3"><input type="radio" name="check-what" className="size-5" checked={!onlyKnown} onChange={() => setOnlyKnown(false)} /> The whole foundation, {subs.length} subtopics</label>
              </fieldset>
            )}
            {!part && known.length < subs.length && <p className="text-sm text-ink">You’ve finished {known.length} of {subs.length} subtopics here. You can take it anyway: it shows which lessons to start with.</p>}
            {record && record.results.length > 0 && <p className="text-sm text-muted">So far: {record.results.map((x) => `${x.right} of ${x.total}`).join(', ')}. New questions come first each time.</p>}
            <div className="flex flex-wrap gap-2">
              {saved && <Button className="min-h-11 rounded-full px-6" onClick={() => setLocal(saved)}>Go on where I stopped <ArrowRight className="size-4" /></Button>}
              <Button variant={saved ? 'secondary' : 'primary'} className="min-h-11 rounded-full px-6" onClick={begin}>{saved ? 'Start a new one' : 'Start the checkpoint'}</Button>
            </div>
          </div>
        )}
    </div>
  )
}

function Test({ run, asked, color, keep, finish }: { run: CheckRun; asked: Asked[]; color: number; keep: (r: CheckRun) => void; finish: (r: CheckRun) => void }) {
  const T = tint(color)
  const [i, setI] = useState(() => Math.max(0, run.picks.findIndex((p) => p === null)))
  const [sureEnd, setSureEnd] = useState(false)
  const since = useRef(Date.now())
  const heading = useRef<HTMLParagraphElement>(null)
  const moved = useRef(false)
  const { q, passage } = asked[i]
  const picked = run.picks[i]
  const sure = run.sure[i]
  const open = run.picks.filter((p) => p === null).length
  const last = i === asked.length - 1

  useEffect(() => {
    if (moved.current) heading.current?.focus()
  }, [i])

  const timed = (r: CheckRun): CheckRun => {
    const spent = Math.round((Date.now() - since.current) / 1000)
    since.current = Date.now()
    return { ...r, secs: r.secs.map((s, k) => (k === i ? s + spent : s)) }
  }
  const put = <K extends 'picks' | 'sure'>(key: K, value: CheckRun[K][number]) => keep(timed({ ...run, [key]: run[key].map((x, k) => (k === i ? value : x)) }))
  function go(to: number) {
    keep(timed(run))
    moved.current = true
    setSureEnd(false)
    setI(to)
  }

  return (
    <div className="space-y-5">
      <nav aria-label="Questions" className="flex flex-wrap gap-1.5">
        {asked.map((a, k) => (
          <button key={a.q.id} type="button" disabled={picked !== null && !sure && k !== i} aria-current={k === i ? 'step' : undefined} aria-label={`Question ${k + 1}${run.picks[k] === null ? '' : ', answered'}`} onClick={() => go(k)}
            className={cn('size-9 rounded-full text-xs font-bold', k === i ? 'ring-2 ring-ink ring-offset-2 ring-offset-bg' : '', run.picks[k] === null ? 'border border-line bg-surface text-muted' : cn(T.bg, 'text-white dark:text-bg'))}>{k + 1}</button>
        ))}
      </nav>
      {passage && (
        <details open key={passage.id} className="rounded-3xl border border-line bg-surface p-5">
          <summary className="cursor-pointer font-serif text-lg font-semibold text-ink">📄 {passage.title}</summary>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink">
            {passage.text.map((t, k) => <p key={k}><Rich text={t} /></p>)}
            {passage.figure?.()}
          </div>
        </details>
      )}
      <p ref={heading} tabIndex={-1} className="text-lg font-semibold text-ink outline-none"><span className="block text-xs font-semibold text-muted">Question {i + 1} of {asked.length}</span><MathText text={q.prompt} /></p>
      <div key={q.id}>{q.visual?.()}</div>
      <div className="grid gap-2.5" role="radiogroup" aria-label="Answer choices">
        {optionOrder(run.at + q.id, q.options.length).map((o, at) => (
          <button key={o} type="button" role="radio" aria-checked={picked === o} onClick={() => put('picks', o)} className={cn('flex min-h-12 items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left text-sm font-medium text-ink transition', picked === o ? cn(T.soft, 'border-ink') : 'border-line bg-surface hover:bg-surface-2')}>
            <span className={cn('flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', picked === o ? cn(T.bg, 'text-white dark:text-bg') : 'bg-surface-2 text-ink')}>{'ABCD'[at]}</span>
            <span><MathText text={q.options[o]} /></span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface-2 p-3" role="group" aria-label="How sure are you?">
          <span className="text-sm font-medium text-ink">How sure are you?</span>
          {SURE.map((s) => <button key={s.id} type="button" aria-pressed={sure === s.id} onClick={() => put('sure', s.id as Confidence)} className={cn('min-h-10 rounded-full border px-3 text-sm font-medium text-ink', sure === s.id ? cn(T.soft, 'border-ink') : 'border-line bg-surface hover:bg-primary-soft')}>{s.label}</button>)}
        </div>
      )}
      {sureEnd && <Alert tone="info">{open} {open === 1 ? 'question is' : 'questions are'} still open and will count as missed. Tap “Finish” again if that’s fine.</Alert>}
      <div className="flex justify-between gap-2">
        <Button variant="ghost" className="min-h-11 rounded-full" disabled={i === 0 || (picked !== null && !sure)} onClick={() => go(i - 1)}><ArrowLeft className="size-4" /> Back</Button>
        <Button className="min-h-11 rounded-full px-6" disabled={picked !== null && !sure} onClick={() => (!last ? go(i + 1) : open && !sureEnd ? setSureEnd(true) : finish(timed(run)))}>
          {last ? 'Finish' : picked === null ? 'Skip for now' : 'Next'} <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}

function Results({ concept, run, asked, looking, onAgain, clear }: { concept: number; run: CheckRun; asked: Asked[]; looking: boolean; onAgain: () => void; clear: () => void }) {
  const good = asked.map((a, i) => run.picks[i] === a.q.answer)
  const right = good.filter(Boolean).length
  const passed = right / asked.length >= LEVEL_PASS
  const back = missedLessons(asked, run.picks).flatMap((id) => findLesson(id) ?? [])
  const pace = Math.round(run.secs.reduce((a, b) => a + b, 0) / asked.length)
  return (
    <div className="learn-in space-y-5">
      <div className={cn('space-y-3 rounded-3xl p-6 text-center', passed ? 'bg-tint-5-soft' : 'bg-tint-6-soft')}>
        <div className="text-6xl" aria-hidden>{passed ? '🏅' : '🧭'}</div>
        <h2 className="font-serif text-3xl font-semibold text-ink">{right} of {asked.length} right</h2>
        <p className="text-sm text-ink">{looking ? 'You were just looking around, so nothing was recorded.' : passed ? 'Checkpoint passed. You earned this foundation’s medal.' : 'Passing takes 80%. You don’t need the whole foundation again, only what’s below.'}</p>
        <p className="text-xs text-muted">You took about {pace} seconds per question. The real test gives you about 95.</p>
      </div>
      {back.length > 0 && (
        <section aria-labelledby="back">
          <h2 id="back" className="font-serif text-xl font-semibold text-ink">Go back to {back.length === 1 ? 'this lesson' : `these ${back.length} lessons`}</h2>
          <p className="mb-3 text-sm text-muted">{looking ? 'Each one teaches a question you missed.' : 'Each one teaches a question you missed. They stay on your learning map until you’ve done them again.'}</p>
          <BackList ids={back.map((b) => b.lesson.id)} />
        </section>
      )}
      <section aria-labelledby="review">
        <h2 id="review" className="mb-3 font-serif text-xl font-semibold text-ink">Every question, explained</h2>
        <ol className="space-y-2">
          {asked.map(({ q, sub, passage }, i) => (
            <li key={q.id}>
              <details className="rounded-2xl border border-line bg-surface p-4">
                <summary className="cursor-pointer text-sm font-medium text-ink">
                  <span className={cn('mr-2 inline-flex size-6 items-center justify-center rounded-full align-middle text-white dark:text-bg', good[i] ? 'bg-tint-5' : 'bg-danger')}>{good[i] ? <Check className="size-3.5" aria-label="Right" /> : <X className="size-3.5" aria-label="Missed" />}</span>
                  <span className="text-xs font-bold text-muted">{sub.code}{passage ? ` · ${passage.title}` : ''}</span> <MathText text={q.prompt} />
                </summary>
                {passage && (
                  <details className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-sm text-ink">
                    <summary className="cursor-pointer font-medium">📄 Read the passage again</summary>
                    <div className="mt-2 space-y-2 leading-relaxed">{passage.text.map((t, k) => <p key={k}><Rich text={t} /></p>)}{passage.figure?.()}</div>
                  </details>
                )}
                <ul className="mt-3 space-y-2">
                  {q.options.map((o, k) => (
                    <li key={o} className={cn('rounded-xl px-3 py-2 text-sm text-ink', k === q.answer ? 'bg-tint-5-soft' : k === run.picks[i] ? 'bg-danger-soft' : 'bg-surface-2')}>
                      <MathText text={o} />{k === run.picks[i] && <span className="ml-2 text-xs font-bold">your answer</span>}{k === q.answer && <span className="ml-2 text-xs font-bold">right answer</span>}
                      <span className="mt-0.5 block text-xs text-muted"><MathText text={q.why[k]} /></span>
                    </li>
                  ))}
                </ul>
                {run.picks[i] === null && <p className="mt-2 text-xs text-muted">You left this one open.</p>}
              </details>
            </li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" className="min-h-11 rounded-full" onClick={() => { clear(); onAgain() }}>New checkpoint</Button>
        <Link to={`/learn/concept/${concept}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">Back to {worldOf(concept).name} <ArrowRight className="size-4" /></Link>
      </div>
    </div>
  )
}

/** Lessons a checkpoint sent you back to. */
export function BackList({ ids }: { ids: string[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {ids.flatMap((id) => findLesson(id) ?? []).map(({ sub, lesson }) => (
        <li key={lesson.id}>
          <Link to={`/learn/lesson/${lesson.id}`} className="flex h-full items-center gap-3 rounded-2xl bg-tint-6-soft p-3 transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="text-2xl" aria-hidden>{lesson.emoji}</span>
            <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-muted">{sub.code}</span><span className="block text-sm font-semibold text-ink">{lesson.title}</span></span>
            <ArrowRight className="size-4 shrink-0 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
