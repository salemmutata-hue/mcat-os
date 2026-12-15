import { Calculator, Flag, Medal, Timer, Trophy, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { confetti } from '@/features/fun/confetti'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { savePreference } from '@/lib/preferences'
import { MiniGraph } from './MiniGraph'
import { makeProblem, seeded, SKILL_IDS, SKILLS, skillInfo, type Problem, type Rand, type SkillId } from './problems'
import { averageSeconds, cleanProgress, emptySkill, raceKey, recentAccuracy, recordAnswer, recordRace, weakest, type MathProgress } from './progress'

type Mode = { kind: 'practice'; count: number } | { kind: 'race'; seconds: number }

interface Run {
  mode: Mode
  skills: SkillId[]
  problem: Problem
  shownAt: number
  done: number
  right: number
  picked: number | null
  /** Race: when the clock runs out. */
  endsAt: number | null
  misses: { problem: Problem; picked: number }[]
}

interface Finished {
  mode: Mode
  skills: SkillId[]
  right: number
  total: number
  misses: Run['misses']
  best: boolean
  previous: number | null
}

const PREF = 'mentalMath'
const RACES = [60, 120] as const

/** Mental math drills: 14 MCAT calculation skills, adaptive levels, timed races and personal records. */
export function MentalMathPage() {
  const { repo } = useData()
  const q = useRepoQuery('mental-math', async (r) => cleanProgress((await r.getProfile())?.preferences?.[PREF]))
  const [progress, setProgress] = useState<MathProgress | null>(null)
  const [skills, setSkills] = useState<SkillId[]>(['sci', 'logs', 'estimate'])
  const [run, setRun] = useState<Run | null>(null)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [levelNote, setLevelNote] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const rand = useRef<Rand>(seeded(Date.now()))
  const progressRef = useRef<MathProgress | null>(null)

  useEffect(() => {
    if (q.data && !progress) {
      setProgress(q.data)
      progressRef.current = q.data
    }
  }, [q.data, progress])

  // Race clock.
  useEffect(() => {
    if (!run?.endsAt) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [run?.endsAt])

  useEffect(() => {
    if (run?.endsAt && now >= run.endsAt) finish(run)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now])

  if (q.loading && !progress) return <Spinner label="Loading your math drills" />
  if (q.error && !progress) return <Alert tone="error">{q.error.message}</Alert>
  const p = progress ?? cleanProgress(null)

  function persist(next: MathProgress) {
    progressRef.current = next
    setProgress(next)
    savePreference(repo, PREF, next).catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
  }

  function nextProblem(list: SkillId[], prog: MathProgress): Problem {
    const skill = list[Math.floor(rand.current() * list.length)]
    return makeProblem(skill, (prog.skills[skill] ?? emptySkill()).level, rand.current)
  }

  function start(mode: Mode) {
    if (!skills.length) return
    const t = Date.now()
    setFinished(null)
    setLevelNote(null)
    setNow(t)
    setRun({ mode, skills, problem: nextProblem(skills, p), shownAt: t, done: 0, right: 0, picked: null, endsAt: mode.kind === 'race' ? t + mode.seconds * 1000 : null, misses: [] })
  }

  function answer(j: number) {
    if (!run || run.picked != null) return
    const ok = j === run.problem.answer
    const { progress: next, change } = recordAnswer(progressRef.current ?? p, run.problem.skill, ok, Date.now() - run.shownAt)
    persist(next)
    const info = skillInfo(run.problem.skill)
    if (change) setLevelNote(change === 'up' ? `${info.emoji} ${info.label}: level up to ${next.skills[run.problem.skill]!.level}! ⬆️` : `${info.emoji} ${info.label}: back to level ${next.skills[run.problem.skill]!.level} to firm it up.`)
    const updated: Run = { ...run, picked: j, done: run.done + 1, right: run.right + (ok ? 1 : 0), misses: ok ? run.misses : [...run.misses, { problem: run.problem, picked: j }] }
    if (run.mode.kind === 'race') {
      // Races keep moving: a short flash of right/wrong, then the next one.
      setRun(updated)
      window.setTimeout(() => setRun((cur) => (cur && cur.picked === j && cur.done === updated.done ? { ...cur, picked: null, problem: nextProblem(cur.skills, progressRef.current ?? next), shownAt: Date.now() } : cur)), ok ? 250 : 700)
    } else setRun(updated)
  }

  function next() {
    if (!run) return
    if (run.mode.kind === 'practice' && run.done >= run.mode.count) return finish(run)
    setRun({ ...run, picked: null, problem: nextProblem(run.skills, progressRef.current ?? p), shownAt: Date.now() })
  }

  function finish(r: Run) {
    let best = false
    let previous: number | null = null
    if (r.mode.kind === 'race') {
      const res = recordRace(progressRef.current ?? p, r.skills, r.mode.seconds, r.right, r.done - r.right, new Date().toISOString())
      best = res.best
      previous = res.previous?.score ?? null
      persist(res.progress)
    }
    if (best || (r.mode.kind === 'practice' && r.right === r.done && r.done > 0)) confetti()
    setFinished({ mode: r.mode, skills: r.skills, right: r.right, total: r.done, misses: r.misses, best, previous })
    setRun(null)
  }

  const weak = weakest(p)

  return (
    <>
      <PageHeader
        title="Mental Math"
        description="Short drills for the calculations the MCAT expects without a calculator. Every problem is built by fixed rules, so answers are exact. Levels adapt to you: 3 quick right answers in a row move you up, 2 misses move you down."
      />
      {saveError && <Alert tone="error" className="mb-4">Couldn't save your progress to your account: {saveError}</Alert>}
      {run ? (
        <RunView run={run} now={now} levelNote={levelNote} onAnswer={answer} onNext={next} onStop={() => finish(run)} />
      ) : (
        <div className="space-y-4">
          {finished && <Summary f={finished} />}
          <Card>
            <CardHeader title="Pick what to drill" icon={<Calculator className="size-4" />} description={weak.length ? `Weakest lately: ${weak.map((s) => skillInfo(s).label).join(', ')}.` : 'Choose one skill for a focused round, or several to mix them.'} />
            <CardBody className="space-y-4 pt-0">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Skills">
                {SKILLS.map((s) => {
                  const on = skills.includes(s.id)
                  return (
                    <button key={s.id} type="button" aria-pressed={on} onClick={() => setSkills(on ? skills.filter((x) => x !== s.id) : [...skills, s.id])}
                      className={cn('rounded-full border px-3 py-1 text-sm', on ? cn('border-transparent font-medium', s.tint) : 'border-line text-muted hover:bg-surface-2')}>
                      {s.emoji} {s.label}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <button type="button" className="text-primary hover:underline" onClick={() => setSkills([...SKILL_IDS])}>All 14</button>
                {weak.length > 0 && <button type="button" className="text-primary hover:underline" onClick={() => setSkills(weak)}>My weakest</button>}
                <button type="button" className="text-muted hover:underline" onClick={() => setSkills([])}>Clear</button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Button onClick={() => start({ kind: 'practice', count: 10 })} disabled={!skills.length}><Zap className="size-4" /> Practice 10</Button>
                {RACES.map((s) => {
                  const rec = p.records[`${raceKey(skills)}:${s}`]
                  return (
                    <Button key={s} variant="secondary" onClick={() => start({ kind: 'race', seconds: s })} disabled={!skills.length}>
                      <Timer className="size-4" /> {s === 60 ? '1-minute' : '2-minute'} race{rec ? ` · best ${rec.score}` : ''}
                    </Button>
                  )
                })}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Your skills" icon={<Medal className="size-4" />} description="Level, accuracy over your last 20 answers, average time, and race records. Empty until you practise a skill." />
            <CardBody className="grid gap-2 pt-0 sm:grid-cols-2 lg:grid-cols-3">
              {SKILLS.map((s) => {
                const st = p.skills[s.id]
                const acc = recentAccuracy(st)
                const avg = averageSeconds(st)
                const rec = p.records[`${s.id}:60`]
                return (
                  <div key={s.id} className={cn('rounded-xl p-3', s.tint)}>
                    <p className="flex items-center justify-between gap-2 text-sm font-semibold">
                      <span>{s.emoji} {s.label}</span>
                      <span aria-label={`Level ${st?.level ?? 1}`}>{'★'.repeat(st?.level ?? 1)}{'☆'.repeat(3 - (st?.level ?? 1))}</span>
                    </p>
                    <p className="mt-1 text-xs opacity-90">
                      {st ? `${acc}% recent · ${avg}s avg · ${st.seen} done` : 'Not practised yet'}
                      {rec ? ` · 🏆 ${rec.score} in 1 min` : ''}
                    </p>
                  </div>
                )
              })}
            </CardBody>
          </Card>
          {p.races.length > 0 && (
            <Card>
              <CardHeader title="Recent races" icon={<Trophy className="size-4" />} />
              <CardBody className="pt-0">
                <ul className="divide-y divide-line text-sm">
                  {p.races.slice(0, 10).map((r) => (
                    <li key={r.at} className="flex justify-between gap-2 py-1.5">
                      <span className="text-ink">{r.key === 'mixed' ? '🎲 Mixed' : `${skillInfo(r.key as SkillId).emoji} ${skillInfo(r.key as SkillId).label}`} · {r.seconds / 60} min</span>
                      <span className="tabular-nums text-muted">{r.score} right, {r.wrong} wrong · {new Date(r.at).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </>
  )
}

function RunView({ run, now, levelNote, onAnswer, onNext, onStop }: { run: Run; now: number; levelNote: string | null; onAnswer(j: number): void; onNext(): void; onStop(): void }) {
  const { problem, picked } = run
  const info = skillInfo(problem.skill)
  const race = run.mode.kind === 'race'
  const left = run.endsAt ? Math.max(0, Math.ceil((run.endsAt - now) / 1000)) : null
  return (
    <Card>
      <CardBody className="space-y-4 pt-5">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={cn('rounded-full px-2.5 py-0.5 font-medium', info.tint)}>{info.emoji} {info.label} · level {problem.level}</span>
          {race ? (
            <span className={cn('inline-flex items-center gap-1 font-semibold tabular-nums', left != null && left <= 10 ? 'text-danger' : 'text-ink')} role="timer" aria-label="Time left"><Timer className="size-4" /> {left}s</span>
          ) : (
            <span className="text-muted">{run.done + (picked == null ? 1 : 0)} of {run.mode.kind === 'practice' ? run.mode.count : ''}</span>
          )}
          <span className="ml-auto font-semibold text-primary tabular-nums">✅ {run.right}{race ? ` · ❌ ${run.done - run.right}` : ''}</span>
          <Button size="sm" variant="ghost" onClick={onStop}><Flag className="size-4" /> Stop</Button>
        </div>
        {levelNote && <p className="rounded-lg bg-accent-soft px-3 py-1.5 text-sm text-ink" role="status">{levelNote}</p>}
        <p className="text-lg font-semibold text-ink"><MathText text={problem.prompt} /></p>
        {problem.graph && <MiniGraph graph={problem.graph} />}
        <ul className="grid gap-2 sm:grid-cols-2">
          {problem.choices.map((c, j) => {
            const isAnswer = j === problem.answer
            return (
              <li key={`${j}-${c}`}>
                <button type="button" disabled={picked != null} onClick={() => onAnswer(j)} aria-label={`Choice ${j + 1}`}
                  className={cn('min-h-14 w-full overflow-x-auto rounded-xl border-2 p-3 text-left text-base text-ink transition-colors',
                    picked == null && 'border-line hover:border-primary hover:bg-surface-2',
                    picked != null && isAnswer && 'border-primary bg-primary-soft',
                    picked === j && !isAnswer && 'border-danger bg-danger-soft',
                    picked != null && !isAnswer && picked !== j && 'border-line opacity-50')}>
                  <MathText text={c} />
                </button>
              </li>
            )
          })}
        </ul>
        {picked != null && !race && (
          <div className="space-y-2 text-sm">
            <p className={cn('font-semibold', picked === problem.answer ? 'text-primary' : 'text-danger')}>{picked === problem.answer ? 'Right! ✅' : 'Not this time.'}</p>
            <p className="text-ink"><MathText text={problem.explain} /></p>
            <Button size="sm" onClick={onNext}>{run.mode.kind === 'practice' && run.done >= run.mode.count ? 'Finish' : 'Next'}</Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

function Summary({ f }: { f: Finished }) {
  const race = f.mode.kind === 'race'
  return (
    <Card>
      <CardBody className="space-y-3 pt-5">
        <p className="text-lg font-semibold text-ink" role="status">
          {race ? `${f.right} right in ${(f.mode as { seconds: number }).seconds / 60} min` : `${f.right} of ${f.total} right`}
          {f.best ? ' · 🏆 New personal record!' : race && f.previous != null ? ` · record ${f.previous}` : ''}
          {!race && f.right === f.total && f.total > 0 ? ' 🎯' : ''}
        </p>
        {f.misses.length > 0 && (
          <details open={!race}>
            <summary className="cursor-pointer text-sm font-medium text-ink">Review {f.misses.length} miss{f.misses.length === 1 ? '' : 'es'}</summary>
            <ul className="mt-2 space-y-3">
              {f.misses.map((m, i) => (
                <li key={i} className="rounded-lg border border-line p-3 text-sm">
                  <p className="font-medium text-ink"><MathText text={m.problem.prompt} /></p>
                  <p className="mt-1 text-danger">You: <MathText text={m.problem.choices[m.picked]} /></p>
                  <p className="text-primary">Answer: <MathText text={m.problem.choices[m.problem.answer]} /></p>
                  <p className="mt-1 text-muted"><MathText text={m.problem.explain} /></p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </CardBody>
    </Card>
  )
}
