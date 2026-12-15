import { Puzzle, Timer, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { PracticeQuestion } from '@/data/types'
import { confetti } from '@/features/fun/confetti'
import { MathText } from '@/features/notebooks/MathText'
import { questionKey } from '@/features/review/review'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import {
  addResult, addRush, MAX_TRIES, PREF_KEY, puzzleFor, puzzlePool, puzzleStreak, readPuzzles, RUSH_SECONDS, RUSH_STRIKES, rushBest, shuffled,
  type PuzzleState,
} from './puzzles'

const LETTERS = 'ABCDEFGH'
const OPTION_TINTS = ['border-tint-1 bg-tint-1-soft', 'border-tint-2 bg-tint-2-soft', 'border-tint-3 bg-tint-3-soft', 'border-tint-6 bg-tint-6-soft']

function usePuzzleData() {
  return useRepoQuery('puzzles', async (r) => {
    const [profile, answered] = await Promise.all([r.getProfile(), r.listAnsweredPracticeQuestions()])
    return { profile, answered }
  })
}

function QuestionBody({ q }: { q: PracticeQuestion }) {
  return (
    <>
      {q.passage && (
        <details className="rounded-lg bg-surface-2 p-2 text-sm">
          <summary className="cursor-pointer text-muted">📄 {q.passage_title ?? 'Passage'} (tap to read)</summary>
          <p className="mt-2 whitespace-pre-wrap text-ink"><MathText text={q.passage} /></p>
        </details>
      )}
      <p className="font-medium text-ink"><MathText text={q.stem} /></p>
    </>
  )
}

/** Today's puzzle: up to 3 tries, wrong picks get crossed out. */
function DailyPuzzle({ q, state, today }: { q: PracticeQuestion; state: PuzzleState; today: string }) {
  const done = state.log.find((r) => r.day === today)
  const [wrong, setWrong] = useState<number[]>([])
  const [shake, setShake] = useState<number | null>(null)
  const save = useMutation((r, next: PuzzleState) => savePreference(r, PREF_KEY, next))
  const finished = done != null
  const solved = done?.solved ?? false

  async function pick(i: number) {
    if (finished || wrong.includes(i)) return
    const tries = wrong.length + 1
    if (i === q.answer) {
      confetti()
      await save.run(addResult(state, { day: today, key: questionKey(q), tries, solved: true }))
    } else {
      setShake(i)
      setTimeout(() => setShake(null), 400)
      const next = [...wrong, i]
      setWrong(next)
      if (next.length >= MAX_TRIES) await save.run(addResult(state, { day: today, key: questionKey(q), tries, solved: false }))
    }
  }

  return (
    <div className="space-y-3">
      <QuestionBody q={q} />
      <ol className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const isWrong = wrong.includes(i)
          const showKey = finished && i === q.answer
          return (
            <li key={i}>
              <button type="button" onClick={() => void pick(i)} disabled={finished || isWrong || save.pending}
                className={cn('flex min-h-12 w-full items-start gap-2 rounded-xl border-2 p-3 text-left text-sm text-ink transition-transform', OPTION_TINTS[i % 4], !finished && !isWrong && 'hover:-translate-y-0.5', isWrong && 'border-line bg-surface opacity-60 line-through', showKey && 'border-tint-5 bg-tint-5-soft ring-2 ring-tint-5', shake === i && 'motion-safe:animate-[wiggle_0.4s]')}>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface font-bold">{LETTERS[i]}</span>
                <span className="min-w-0 flex-1"><MathText text={o} /></span>
                {showKey && <span aria-label="Answer">✓</span>}
              </button>
            </li>
          )
        })}
      </ol>
      {!finished && <p className="text-sm text-muted">{MAX_TRIES - wrong.length} {MAX_TRIES - wrong.length === 1 ? 'try' : 'tries'} left. {wrong.length ? 'Not that one. Look again.' : 'You missed this once before. Get it now.'}</p>}
      {save.error && <Alert tone="error">{save.error}</Alert>}
      {finished && (
        <>
          <p className={cn('rounded-xl p-3 text-sm', solved ? 'bg-tint-5-soft text-ink' : 'bg-tint-4-soft text-ink')}>
            {solved ? (done!.tries === 1 ? '🎯 Solved first try. Nice.' : `✅ Solved in ${done!.tries} tries.`) : `🧩 Not this time. The answer is ${LETTERS[q.answer]}. It may come back in another puzzle.`}
          </p>
          {q.explanation && <div className="rounded-xl bg-surface-2 p-3 text-sm"><p className="mb-1 text-xs font-semibold text-muted">Explanation</p><p className="whitespace-pre-wrap text-ink"><MathText text={q.explanation} /></p></div>}
          <SeeItPanel codes={q.category_codes} />
        </>
      )}
    </div>
  )
}

/** Puzzle Rush: as many past misses as you can in 3 minutes; 3 wrong and it's over. */
function Rush({ pool, state }: { pool: PracticeQuestion[]; state: PuzzleState }) {
  const [run, setRun] = useState<{ list: PracticeQuestion[]; i: number; score: number; strikes: number; left: number } | null>(null)
  const [last, setLast] = useState<{ score: number; best: boolean } | null>(null)
  const [flash, setFlash] = useState<'ok' | 'no' | null>(null)
  const save = useMutation((r, next: PuzzleState) => savePreference(r, PREF_KEY, next))
  const best = rushBest(state.rush)
  const ended = useRef(false)

  const running = run != null
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setRun((r) => (r ? { ...r, left: r.left - 1 } : r)), 1000)
    return () => clearInterval(t)
  }, [running])

  const over = run != null && (run.left <= 0 || run.strikes >= RUSH_STRIKES || run.i >= run.list.length)
  useEffect(() => {
    if (!over || !run || ended.current) return
    ended.current = true
    const isBest = best == null || run.score > best
    if (isBest && run.score > 0) confetti()
    setLast({ score: run.score, best: isBest && run.score > 0 })
    setRun(null)
    void save.run(addRush(state, { day: todayKey(), score: run.score }))
  }, [over, run, best, save, state])

  if (!run) {
    return (
      <div className="space-y-3">
        <p className="text-sm text-ink">3 minutes. Your past misses, one try each. Three wrong and the rush ends. Practice only: nothing here changes your scores.</p>
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => { ended.current = false; setLast(null); setRun({ list: shuffled(pool), i: 0, score: 0, strikes: 0, left: RUSH_SECONDS }) }}><Zap className="size-4" /> Start a rush</Button>
          <span className="text-sm text-muted">Best: <strong className="text-ink">{best ?? '—'}</strong> · {state.rush.length} run{state.rush.length === 1 ? '' : 's'}</span>
        </div>
        {last && <p className="rounded-xl bg-accent-soft p-3 text-sm font-semibold text-ink">{last.best ? `🏆 New best: ${last.score}!` : `Rush over: ${last.score} solved.`}</p>}
        {save.error && <Alert tone="error">{save.error}</Alert>}
      </div>
    )
  }
  const q = run.list[run.i]
  if (!q) return null
  return (
    <div className={cn('space-y-3 rounded-xl p-1 transition-colors', flash === 'ok' && 'bg-tint-5-soft', flash === 'no' && 'bg-tint-4-soft')}>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-3 py-1 font-semibold tabular-nums text-ink" role="timer"><Timer className="size-4" /> {Math.floor(run.left / 60)}:{String(run.left % 60).padStart(2, '0')}</span>
        <span className="rounded-full bg-tint-5-soft px-3 py-1 font-semibold text-tint-5">✓ {run.score}</span>
        <span className="rounded-full bg-tint-4-soft px-3 py-1 font-semibold text-tint-4" aria-label={`${run.strikes} of ${RUSH_STRIKES} strikes`}>{'✕'.repeat(run.strikes)}{'·'.repeat(RUSH_STRIKES - run.strikes)}</span>
      </div>
      <QuestionBody q={q} />
      <ol className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <li key={i}>
            <button type="button" className={cn('flex min-h-12 w-full items-start gap-2 rounded-xl border-2 p-3 text-left text-sm text-ink hover:-translate-y-0.5', OPTION_TINTS[i % 4])}
              onClick={() => {
                const ok = i === q.answer
                setFlash(ok ? 'ok' : 'no')
                setTimeout(() => setFlash(null), 300)
                setRun((r) => (r ? { ...r, i: r.i + 1, score: r.score + (ok ? 1 : 0), strikes: r.strikes + (ok ? 0 : 1) } : r))
              }}>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface font-bold">{LETTERS[i]}</span>
              <span className="min-w-0 flex-1"><MathText text={o} /></span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Daily Puzzle + Puzzle Rush, from your own past misses. */
export function PuzzlesPage() {
  const today = todayKey()
  const q = usePuzzleData()
  if (q.loading && !q.data) return <Spinner label="Finding your puzzle" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load your misses">{q.error.message}</Alert>
  if (!q.data) return null
  const state = readPuzzles(q.data.profile?.preferences)
  const pool = puzzlePool(q.data.answered)
  const puzzle = puzzleFor(today, pool, state.log)
  const streak = puzzleStreak(state.log, today)
  const solved = state.log.filter((r) => r.solved)
  const firstTry = solved.filter((r) => r.tries === 1).length
  return (
    <>
      <PageHeader title="Puzzles" description="Like chess puzzles, but every one is an MCAT question you missed before. One daily puzzle, plus a 3-minute rush. Practice only: your scores and redos don’t change." />
      <div className="mb-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-tint-2-soft p-3 text-center"><p className="text-2xl font-bold text-ink">🔥 {streak}</p><p className="text-xs text-muted">day puzzle streak</p></div>
        <div className="rounded-xl bg-tint-5-soft p-3 text-center"><p className="text-2xl font-bold text-ink">{solved.length ? `${firstTry}/${solved.length}` : '—'}</p><p className="text-xs text-muted">solved first try</p></div>
        <div className="rounded-xl bg-tint-1-soft p-3 text-center"><p className="text-2xl font-bold text-ink">{pool.length}</p><p className="text-xs text-muted">past misses in the pool</p></div>
      </div>
      {pool.length === 0 ? (
        <EmptyState icon={<Puzzle className="size-5" />} title="No misses yet">Puzzles come from questions you got wrong in <Link to="/practice" className="text-primary hover:underline">practice sets</Link>. Miss a few (it happens), then come back.</EmptyState>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader title="🧩 Today’s puzzle" description="A new one each day, from the questions you still get wrong first." />
            <CardBody className="pt-0">{puzzle && <DailyPuzzle key={today + questionKey(puzzle)} q={puzzle} state={state} today={today} />}</CardBody>
          </Card>
          <Card>
            <CardHeader title="⚡ Puzzle Rush" />
            <CardBody className="pt-0"><Rush pool={pool} state={state} /></CardBody>
          </Card>
        </div>
      )}
    </>
  )
}
