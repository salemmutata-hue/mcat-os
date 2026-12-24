import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { learnSubtopic, outlineOf, useLessons } from './content/library'
import { LookSwitch } from './LookSwitch'
import { answerQuestion, countsForLog, LEVEL_PASS, SKIP_MISSES, skipSubtopic, skipTest } from './progress'
import { QuestionCard } from './QuestionCard'
import { Rich } from './Rich'
import { LEVELS, type LearnSubtopic, type LevelQuestion } from './types'
import { useLearnRecord } from './useLearnRecord'

/** /learn/:code/level/:level, and /learn/:code/skip for the skip-ahead test. */
export function LevelPage({ skip = false }: { skip?: boolean }) {
  const { code, level } = useParams()
  const known = outlineOf(code)
  const lessons = useLessons(known ? [known.code] : [])
  const info = LEVELS.find((l) => String(l.level) === level)
  const learn = useLearnRecord()
  if (!known || (!skip && !info))
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="Those questions aren’t here" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        They may not be built yet.
      </EmptyState>
    )
  if (lessons.error) return <Alert tone="error">{lessons.error}</Alert>
  const sub = learnSubtopic(known.code)
  if (!sub || (!learn.ready && !learn.error)) return <Spinner label="Loading the questions" />
  const questions = skip ? skipTest(sub.questions) : sub.questions.filter((q) => q.level === info!.level)
  return <Run key={skip ? 'skip' : info!.level} sub={sub} questions={questions} skip={skip} title={skip ? '⏭️ Skip-ahead test' : `${info!.emoji} Level ${info!.level}: ${info!.name}`} color={skip ? 9 : info!.tint} level={info?.level} learn={learn} />
}

function Run({ sub, questions, skip, title, color, level, learn }: { sub: LearnSubtopic; questions: LevelQuestion[]; skip: boolean; title: string; color: number; level?: number; learn: ReturnType<typeof useLearnRecord> }) {
  const entry = entryByCode(sub.code)!
  const T = tint(color)
  const looking = !!learn.rec.look
  const [i, setI] = useState(0)
  const [marks, setMarks] = useState<boolean[]>([])
  const [end, setEnd] = useState(false)
  const started = useRef(Date.now())
  const q = questions[i]
  const passage = sub.passages.find((p) => p.id === q.passage)
  const right = marks.filter(Boolean).length
  const passed = skip ? questions.length - right <= SKIP_MISSES : right / questions.length >= LEVEL_PASS
  const nextLevel = LEVELS.find((l) => l.level === (level ?? 0) + 1)
  const missed = [...new Set(questions.filter((_, k) => marks[k] === false).map((x) => x.lesson))].map((id) => sub.lessons.find((l) => l.id === id)).filter((l) => l !== undefined)

  function finish() {
    setEnd(true)
    if (passed && !looking) confetti(90)
    if (skip && passed) learn.update((r) => skipSubtopic(r, sub.code))
    void learn.share()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 max-sm:pr-5">
      <Link to={`/learn/${sub.code}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {entry.name}
      </Link>
      <div className={cn('rounded-3xl p-5', T.soft)}>
        <h1 className="font-serif text-2xl font-semibold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-muted">
          {skip ? `${questions.length} questions from every level. Miss at most ${SKIP_MISSES} and this subtopic counts as known.` : LEVELS.find((l) => l.level === level)?.blurb}{looking ? '' : ' Your answers go to the Brain Model.'}
        </p>
        <div className="mt-3 flex gap-1.5" aria-label={`Question ${Math.min(i + 1, questions.length)} of ${questions.length}`} role="img">
          {questions.map((x, k) => <span key={x.id} className={cn('h-2.5 flex-1 rounded-full', marks[k] === undefined ? (k === i ? T.bg : 'bg-surface') : marks[k] ? 'bg-tint-5' : 'bg-danger')} />)}
        </div>
      </div>
      {looking && <LookSwitch learn={learn} />}
      {learn.error && <Alert tone="error">{learn.error}</Alert>}

      {end ? (
        <div className={cn('learn-in space-y-4 rounded-3xl p-6 text-center', passed ? 'bg-tint-5-soft' : 'bg-tint-6-soft')}>
          <div className="text-6xl" aria-hidden>{passed ? '👑' : '🌱'}</div>
          <h2 className="font-serif text-3xl font-semibold text-ink">{right} of {questions.length} right</h2>
          <p className="text-sm text-ink">
            {looking ? 'You were just looking around, so nothing was recorded.' : passed ? (skip ? 'You know this one. The path moves on, and the lessons stay open if you want them.' : 'Level cleared. You earned a crown.') : skip ? 'Not quite enough to skip. The lessons will fill in what was missing.' : 'Clearing a level takes 80%. Look back at the lessons below, then try again.'}
          </p>
          {missed.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2">
              {missed.map((l) => (
                <Link key={l.id} to={`/learn/lesson/${l.id}`} className="inline-flex min-h-10 items-center rounded-full bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
                  Relearn: {l.emoji} {l.title}
                </Link>
              ))}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            {!skip && (
              <Button variant="secondary" className="min-h-11 rounded-full" onClick={() => { setMarks([]); setI(0); setEnd(false); started.current = Date.now() }}>
                Try again
              </Button>
            )}
            <Link to={passed && nextLevel && !skip ? `/learn/${sub.code}/level/${nextLevel.level}` : `/learn/${sub.code}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">
              {passed && nextLevel && !skip ? `Next: ${nextLevel.name}` : `Back to ${entry.name}`} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      ) : (
        <>
          {passage && (
            <details open className="rounded-3xl border border-line bg-surface p-5">
              <summary className="cursor-pointer font-serif text-lg font-semibold text-ink">📄 {passage.title}</summary>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink">
                {passage.text.map((t, k) => <p key={k}><Rich text={t} /></p>)}
                {passage.figure?.()}
              </div>
            </details>
          )}
          <QuestionCard
            key={q.id}
            question={q}
            askSure={!looking}
            onDone={(picked, sure) => {
              const ok = picked === q.answer
              setMarks((m) => [...m.slice(0, i), ok])
              const seconds = Math.min(7200, Math.round((Date.now() - started.current) / 1000))
              if (sure && countsForLog(learn.rec, q.id)) void learn.logAnswer(entry, q, picked, sure, seconds)
              learn.update((r) => answerQuestion(r, q.id, ok))
            }}
          />
          <div className="flex justify-end">
            <Button
              disabled={marks[i] === undefined && !looking}
              className="min-h-11 rounded-full px-6"
              onClick={() => {
                if (i === questions.length - 1) finish()
                else {
                  setI(i + 1)
                  started.current = Date.now()
                }
              }}
            >
              {i === questions.length - 1 ? 'See how you did' : 'Next question'} <ArrowRight className="size-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
