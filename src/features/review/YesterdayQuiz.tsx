import { Sunrise } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { MathText } from '@/features/notebooks/MathText'
import { confetti } from '@/features/fun/confetti'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { QUIZ_MAX, saveQuiz, savedQuiz, yesterdaysMisses } from './yesterday'

const LETTERS = 'ABCDEFGH'

/**
 * A short morning quiz on yesterday's misses. Answers here are practice only:
 * they aren't saved as answers, so your scores and the 3/7-day redos stay as
 * they are.
 */
export function YesterdayQuiz() {
  const today = todayKey()
  const q = useRepoQuery('answered', (r) => r.listAnsweredPracticeQuestions())
  const [started, setStarted] = useState(false)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [result, setResult] = useState(() => savedQuiz(today))

  const misses = q.data ? yesterdaysMisses(q.data, today).slice(0, QUIZ_MAX) : []
  const header = <CardHeader title="Yesterday’s misses" icon={<Sunrise className="size-4" />} description="A quick morning quiz. Practice only: it doesn’t change your scores or your spaced redos." />

  if (!q.data) return null
  if (misses.length === 0) {
    return (
      <Card>
        {header}
        <CardBody className="pt-0"><p className="text-sm text-muted">No misses from yesterday to go over. 🌤️</p></CardBody>
      </Card>
    )
  }

  if (!started) {
    return (
      <Card>
        {header}
        <CardBody className="space-y-2 pt-0">
          {result ? (
            <p className="text-sm text-ink">Done this morning: <strong>{result.right} of {result.total}</strong> right. {result.right === result.total ? 'Clean sweep! 🧹' : 'The rest come back in your redos.'}</p>
          ) : (
            <p className="text-sm text-ink">{misses.length} question{misses.length === 1 ? '' : 's'} you missed yesterday. About {Math.max(1, Math.round(misses.length * 1.5))} minutes.</p>
          )}
          <Button size="sm" variant={result ? 'secondary' : 'primary'} onClick={() => { setStarted(true); setI(0); setPicked(null); setRight(0) }}>
            {result ? 'Go again' : 'Start the quiz'}
          </Button>
        </CardBody>
      </Card>
    )
  }

  const x = misses[i]
  const answered = picked != null
  const last = i === misses.length - 1
  function next() {
    const score = right
    if (last) {
      saveQuiz(today, score, misses.length)
      setResult({ right: score, total: misses.length })
      setStarted(false)
      if (score === misses.length) confetti()
    } else {
      setI(i + 1)
      setPicked(null)
    }
  }
  return (
    <Card>
      {header}
      <CardBody className="space-y-3 pt-0">
        <p className="text-xs font-medium text-muted">Question {i + 1} of {misses.length}{x.passage ? ' · has a passage' : ''}</p>
        {x.passage && (
          <details className="rounded-lg border border-line p-2 text-sm">
            <summary className="cursor-pointer text-muted">{x.passage_title || 'Passage'}</summary>
            <p className="mt-2 whitespace-pre-wrap text-ink"><MathText text={x.passage} /></p>
          </details>
        )}
        <p className="whitespace-pre-wrap text-ink"><MathText text={x.stem} /></p>
        <ul className="space-y-1.5">
          {x.options.map((o, j) => {
            const isAnswer = j === x.answer
            return (
              <li key={j}>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => { setPicked(j); if (isAnswer) setRight((n) => n + 1) }}
                  className={cn(
                    'flex w-full gap-2 rounded-lg border p-2 text-left text-sm',
                    !answered && 'border-line hover:bg-surface-2',
                    answered && isAnswer && 'border-primary bg-primary-soft',
                    answered && picked === j && !isAnswer && 'border-danger bg-danger-soft',
                    answered && !isAnswer && picked !== j && 'border-line opacity-60',
                  )}
                >
                  <span className="font-semibold">{LETTERS[j]}.</span> <span className="min-w-0 flex-1"><MathText text={o} /></span>
                </button>
              </li>
            )
          })}
        </ul>
        {answered && (
          <div className="space-y-2">
            <p className={cn('text-sm font-medium', picked === x.answer ? 'text-primary' : 'text-danger')}>
              {picked === x.answer ? 'Got it this time. ✅' : `Not yet: the answer is ${LETTERS[x.answer]}.`} Yesterday you picked {x.selected != null ? LETTERS[x.selected] : 'nothing'}.
            </p>
            {x.explanation && <p className="whitespace-pre-wrap text-sm text-muted"><MathText text={x.explanation} /></p>}
            <Button size="sm" onClick={next}>{last ? 'Finish' : 'Next'}</Button>
          </div>
        )}
        <p className="text-xs text-muted">Want it to count? Redo misses from <Link to="/exam-review" className="text-primary hover:underline">Exam Review</Link>.</p>
      </CardBody>
    </Card>
  )
}
