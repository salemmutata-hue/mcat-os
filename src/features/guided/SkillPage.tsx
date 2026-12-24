import { ArrowLeft, ArrowRight, Lightbulb } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner } from '@/components/ui'
import type { Confidence } from '@/data/catalog'
import { confetti } from '@/features/fun/confetti'
import { lessonInfo } from '@/features/learn/content/library'
import { LookSwitch } from '@/features/learn/LookSwitch'
import { Rich } from '@/features/learn/Rich'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { cn } from '@/lib/cn'
import { AnswerInput, Blank } from './Answer'
import { judge } from './check'
import { canDo, countsForLog, finishSolo, finishStage, skillOf, soloIndex, stageOf, type Stage } from './progress'
import { RouteStrip } from './RouteStrip'
import { skillById, SKILLS } from './skills'
import { StepCard } from './StepCard'
import type { Problem, Skill } from './types'
import { useGuided } from './useGuided'

const STAGES: { id: Stage; emoji: string; name: string }[] = [
  { id: 'watch', emoji: '👀', name: 'Watch' },
  { id: 'fill', emoji: '✍️', name: 'Fill in' },
  { id: 'solo', emoji: '🧗', name: 'On your own' },
]

/** /problems/:skill — one kind of problem: watch it, fill it in, do it alone. */
export function SkillPage() {
  const { skill: id } = useParams()
  const skill = skillById(id)
  const learn = useLearnRecord()
  if (!skill)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="No such problem type" action={<Link to="/problems" className="text-sm font-medium text-primary">All guided problems</Link>}>
        That address doesn’t match any of the guided problems.
      </EmptyState>
    )
  if (!learn.ready && !learn.error) return <Spinner label="Opening the problem" />
  return <Guided key={`${skill.id}${learn.rec.look ? ' look' : ''}`} skill={skill} learn={learn} />
}

function Guided({ skill, learn }: { skill: Skill; learn: ReturnType<typeof useLearnRecord> }) {
  const looking = !!learn.rec.look
  const g = useGuided(looking)
  if (!g.ready && !g.error) return <Spinner label="Opening the problem" />
  return <Stages skill={skill} g={g} learn={learn} />
}

function Stages({ skill, g, learn }: { skill: Skill; g: ReturnType<typeof useGuided>; learn: ReturnType<typeof useLearnRecord> }) {
  const looking = !!learn.rec.look
  const rec = skillOf(g.rec, skill.id)
  const [stage, setStage] = useState<Stage>(() => stageOf(rec))
  /** Counted here and not from the record, so look-around mode moves on too. */
  const [solo, setSolo] = useState(rec.n)
  const lesson = lessonInfo(skill.lesson)
  const next = SKILLS[SKILLS.indexOf(skill) + 1]
  const top = useRef<HTMLDivElement>(null)
  const done: Record<Stage, boolean> = { watch: !!rec.watched, fill: !!rec.filled, solo: canDo(rec) }

  function go(s: Stage) {
    setStage(s)
    top.current?.scrollIntoView?.({ block: 'start' })
  }

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-20 space-y-5 max-sm:pr-5">
      <Link to="/problems" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> All guided problems</Link>
      <header className="flex items-start gap-4">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-3xl bg-tint-1-soft text-4xl" aria-hidden>{skill.emoji}</span>
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">{skill.title}</h1>
          <p className="mt-1 text-sm text-muted"><strong className="text-ink">Spot it:</strong> {skill.spot}</p>
          {lesson && <Link to={`/learn/lesson/${skill.lesson}`} className="mt-1 inline-block text-sm font-medium text-primary hover:underline">{skill.code} lesson: {lesson.lesson.emoji} {lesson.lesson.title}</Link>}
        </div>
      </header>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Stages">
        {STAGES.map((s) => (
          <button key={s.id} type="button" aria-pressed={stage === s.id} onClick={() => go(s.id)} className={cn('flex min-h-14 flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-sm font-semibold transition', stage === s.id ? 'border-primary bg-primary-soft text-ink' : 'border-line bg-surface text-muted hover:text-ink')}>
            <span aria-hidden className="text-xl">{done[s.id] ? '✅' : s.emoji}</span>
            <span>{s.name}{done[s.id] && <span className="sr-only"> (done)</span>}</span>
          </button>
        ))}
      </div>
      {looking && <LookSwitch learn={learn} />}
      {(g.error ?? learn.error) && <Alert tone="error">{g.error ?? learn.error}</Alert>}

      {stage === 'watch' && <Watch problem={skill.problems[0]} skill={skill} onEnd={() => g.update((r) => finishStage(r, skill.id, 'watched'))} onNext={() => go('fill')} />}
      {stage === 'fill' && <Fill problem={skill.problems[1]} skill={skill} onEnd={() => g.update((r) => finishStage(r, skill.id, 'filled'))} onNext={() => go('solo')} />}
      {stage === 'solo' && (
        <Solo
          key={solo}
          skill={skill}
          index={soloIndex(skill, solo)}
          solid={done.solo}
          onEnd={(alone, sure, seconds) => {
            const i = soloIndex(skill, solo)
            if (alone && !looking) confetti(60)
            if (sure && countsForLog(g.rec, skill.id, i)) g.logSolo(skill, i, alone, sure, seconds)
            g.update((r) => finishSolo(r, skill.id, i, alone))
          }}
          onAgain={() => { setSolo((n) => n + 1); top.current?.scrollIntoView?.({ block: 'start' }) }}
          next={next}
        />
      )}
    </div>
  )
}

function Ask({ problem, reached }: { problem: Problem; reached: number }) {
  return (
    <section aria-label="The problem" className="space-y-4 rounded-3xl border border-line bg-surface p-5 shadow-sm">
      <p className="text-lg leading-relaxed text-ink"><Rich text={problem.text} /></p>
      <RouteStrip problem={problem} reached={reached} />
    </section>
  )
}

function Sense({ problem }: { problem: Problem }) {
  return <p className="learn-in rounded-2xl border border-line bg-surface p-4 text-sm text-ink"><strong>🔎 Does it make sense?</strong> <Rich text={problem.sense} /></p>
}

function FirstMove({ skill }: { skill: Skill }) {
  return <p className="learn-in rounded-2xl bg-tint-6-soft p-4 text-sm text-ink"><strong>🚪 First move: {skill.first.options[0]}.</strong> <Rich text={skill.first.why[0]} /></p>
}

function Watch({ problem, skill, onEnd, onNext }: { problem: Problem; skill: Skill; onEnd: () => void; onNext: () => void }) {
  /** 0 = nothing yet, 1 = the first move, then one more for each step. */
  const [at, setAt] = useState(0)
  const steps = problem.steps
  const all = at > steps.length
  return (
    <div className="space-y-4">
      <Ask problem={problem} reached={Math.max(0, at - 1)} />
      {at > 0 && <FirstMove skill={skill} />}
      {at > 1 && <ol className="space-y-3">{steps.slice(0, at - 1).map((s, i) => <StepCard key={i} step={s} index={i} />)}</ol>}
      {all ? (
        <>
          <Sense problem={problem} />
          <Button onClick={onNext} className="min-h-12 w-full rounded-full">Your turn: fill in the steps <ArrowRight className="size-4" /></Button>
        </>
      ) : (
        <div className="space-y-2 text-center">
          <p className="text-sm text-muted">{at === 0 ? 'Think first: how would you start? Then look.' : 'What would you do next? Then look.'}</p>
          <Button onClick={() => { setAt(at + 1); if (at === steps.length) onEnd() }} className="min-h-12 rounded-full px-6">
            {at === 0 ? 'Show the first move' : `Show step ${at}: ${steps[at - 1].title}`}
          </Button>
        </div>
      )}
    </div>
  )
}

function Fill({ problem, skill, onEnd, onNext }: { problem: Problem; skill: Skill; onEnd: () => void; onNext: () => void }) {
  const { steps, answer } = problem
  const [begun, setBegun] = useState(false)
  const [at, setAt] = useState(0)
  /** Steps that come already done open by themselves; the last one always asks for the answer. */
  const askOf = (i: number) => (i === steps.length - 1 ? answer : steps[i]?.ask)
  function pass(from: number) {
    let n = from
    while (n < steps.length && !askOf(n)) n++
    setAt(n)
    if (n >= steps.length) onEnd()
  }
  const blank = askOf(at)
  return (
    <div className="space-y-4">
      <Ask problem={problem} reached={at} />
      {!begun ? (
        <section className="rounded-3xl border-2 border-dashed border-line bg-surface p-4"><Blank ask={skill.first} hint="" onDone={() => { setBegun(true); pass(0) }} /></section>
      ) : (
        <>
          <FirstMove skill={skill} />
          <ol className="space-y-3">
            {steps.slice(0, at).map((s, i) => <StepCard key={i} step={s} index={i} />)}
            {blank && at < steps.length && (
              <StepCard key={at} step={steps[at]} index={at}><Blank ask={blank} hint={steps[at].why} onDone={() => pass(at + 1)} /></StepCard>
            )}
          </ol>
        </>
      )}
      {at >= steps.length && (
        <>
          <Sense problem={problem} />
          <Button onClick={onNext} className="min-h-12 w-full rounded-full">Now one on your own <ArrowRight className="size-4" /></Button>
        </>
      )}
    </div>
  )
}

const SURE: { id: Confidence; label: string }[] = [
  { id: 'certain', label: '💪 Sure' },
  { id: 'unsure', label: '🤔 Not sure' },
  { id: 'guessed', label: '🎲 Guessing' },
]

function Solo({ skill, index, solid, onEnd, onAgain, next }: { skill: Skill; index: number; solid: boolean; onEnd: (alone: boolean, sure: Confidence | null, seconds: number) => void; onAgain: () => void; next?: Skill }) {
  const problem = skill.problems[index]
  const { steps, answer } = problem
  const id = useId()
  const started = useRef(0)
  useEffect(() => { started.current = Date.now() }, [])
  const [value, setValue] = useState('')
  /** Hints opened: first the opening move, then one step at a time. */
  const [hints, setHints] = useState(0)
  const [say, setSay] = useState<string | null>(null)
  /** Set by your first real answer, or by asking for the solution; later tries don't change it. */
  const [first, setFirst] = useState<boolean | null>(null)
  const [end, setEnd] = useState<'right' | 'shown' | null>(null)

  function settle(alone: boolean, sure: Confidence | null) {
    if (first !== null) return
    setFirst(alone)
    onEnd(alone, sure, Math.min(7200, Math.round((Date.now() - started.current) / 1000)))
  }

  function check(sure: Confidence | null) {
    const v = judge(answer, value)
    if (!v.ok && v.unreadable) return setSay(v.say)
    settle(v.ok && hints === 0, sure)
    if (v.ok) setEnd('right')
    else setSay(`Not yet. ${v.say ?? 'Go through your steps again, or open a hint.'}`)
  }

  return (
    <div className="space-y-4">
      <Ask problem={problem} reached={end ? steps.length : Math.max(0, hints - 1)} />
      {!end && hints > 0 && <FirstMove skill={skill} />}
      {(end || hints > 1) && <ol className="space-y-3">{steps.slice(0, end ? steps.length : hints - 1).map((s, i) => <StepCard key={i} step={s} index={i} />)}</ol>}
      {!end ? (
        <form className="space-y-3 rounded-3xl border-2 border-line bg-surface p-4" onSubmit={(e) => { e.preventDefault(); if (first !== null && value.trim()) check(null) }}>
          <label htmlFor={id} className="block font-semibold text-ink"><Rich text={answer.q} /></label>
          <div className="flex flex-wrap items-center gap-2">
            <AnswerInput ask={answer} value={value} onChange={setValue} id={id} />
            {first !== null && <Button type="submit" disabled={!value.trim()} className="min-h-12 rounded-full px-6">Check again</Button>}
          </div>
          {first === null && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="How sure are you?">
              <span className="text-sm text-muted">{value.trim() ? 'How sure are you? Tap to check:' : 'Work it out on paper, type your answer, then say how sure you are.'}</span>
              {value.trim() && SURE.map((s) => <button key={s.id} type="button" onClick={() => check(s.id)} className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-primary-soft">{s.label}</button>)}
            </div>
          )}
          <p aria-live="polite" className={cn('text-sm', say && 'rounded-xl bg-tint-6-soft p-3 text-ink')}>{say && <Rich text={say} />}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3">
            {hints < steps.length && (
              <button type="button" onClick={() => setHints(hints + 1)} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                <Lightbulb className="size-4" /> {hints === 0 ? 'I’m stuck: how do I start?' : 'Show the next step'}
              </button>
            )}
            {(hints > 0 || first !== null) && <button type="button" onClick={() => { settle(false, 'guessed'); setEnd('shown') }} className="min-h-10 text-sm text-muted hover:underline">Show the whole solution</button>}
            {hints === 0 && first === null && <span className="text-xs text-muted">A hint is fine. It just doesn’t count as solved alone.</span>}
          </div>
        </form>
      ) : (
        <div className={cn('learn-in space-y-4 rounded-3xl p-5 text-center', first ? 'bg-tint-5-soft' : 'bg-tint-6-soft')}>
          <p className="text-4xl" aria-hidden>{first ? '🎉' : '🌱'}</p>
          <h2 className="font-serif text-2xl font-semibold text-ink">{first ? 'Solved on your own' : end === 'right' ? 'You got there' : 'Now you have seen it'}: {answer.show}</h2>
          <p className="text-sm text-ink">{first ? (solid ? 'That is two in a row with no help. You can do this kind of problem.' : 'One more like that and this kind of problem is yours.') : 'Read the steps above once more, then try the next one alone.'}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant={first && solid && next ? 'secondary' : 'primary'} onClick={onAgain} className="min-h-11 rounded-full px-5">Another one like this</Button>
            {first && solid && next && <Link to={`/problems/${next.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">Next: {next.emoji} {next.title} <ArrowRight className="size-4" /></Link>}
          </div>
        </div>
      )}
      {end && <Sense problem={problem} />}
    </div>
  )
}
