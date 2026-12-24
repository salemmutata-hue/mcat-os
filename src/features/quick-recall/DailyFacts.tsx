import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { COURSE, outlineOf } from '@/features/learn/content/library'
import { subtopicState } from '@/features/learn/progress'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import type { Fact } from './facts'
import { dailyMix, nextDue, pickRound, recordAnswer, type RecallQuestion } from './recall'
import { Round } from './Round'
import { useRecallRecord } from './useRecallRecord'

/** Today's facts: the due ones and a few new ones from the subtopics finished in Learn. */
export function useDailyFacts() {
  const learn = useLearnRecord()
  const off = learn.rec.look === true
  const recall = useRecallRecord(off)
  const finished = COURSE.map((e) => e.code).filter((c) => {
    const sub = outlineOf(c)
    return sub && subtopicState(learn.rec, sub) === 'done'
  })
  return { ...recall, off, ready: learn.ready && !recall.loading, mix: dailyMix(recall.rec, finished) }
}

export type DailyFacts = ReturnType<typeof useDailyFacts>

const facts = (n: number) => `${n} fact${n === 1 ? '' : 's'}`

/** Quick Recall's part of the daily review, beside the decks. */
export function DailyFactsCard({ daily, onStart }: { daily: DailyFacts; onStart: () => void }) {
  if (!daily.ready) return null
  const { due, fresh, round } = daily.mix
  const next = nextDue(daily.rec)
  return (
    <Card>
      <CardHeader title="⚡ Facts from Quick Recall" description="Every fact you play and every diagram label you place joins the same schedule as your cards and comes back just before you’d forget it." />
      <CardBody className="space-y-2 pt-0">
        {daily.error && <Alert tone="error">{daily.error}</Alert>}
        {round.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-xl bg-accent-soft p-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-semibold text-ink">{due.length ? `${facts(due.length)} due today` : `${facts(fresh.length)} to start`}</p>
              <p className="text-xs text-muted">
                {fresh.length > 0 && `${due.length ? `Plus ${fresh.length} new` : 'New ones'} from subtopics you finished in Learn. `}
                {due.length + fresh.length > round.length ? `Played in rounds of ${round.length}.` : 'Just tap the right answer.'}
              </p>
            </div>
            <Button onClick={onStart}>⚡ Play {facts(round.length)}</Button>
          </div>
        ) : (
          <p className="text-sm text-muted">
            {next ? `All caught up. ${facts(next.count)} come${next.count === 1 ? 's' : ''} back ${next.inDays === 1 ? 'tomorrow' : `in ${next.inDays} days`}.` : 'Nothing here yet. Play a round and its facts come back here on the right day.'}{' '}
            <Link to="/quick-recall" className="font-medium text-primary underline underline-offset-2">Open Quick Recall</Link>
          </p>
        )}
      </CardBody>
    </Card>
  )
}

/** Rounds of today's facts until none are left. */
export function DailyFactsSession({ daily, onExit }: { daily: DailyFacts; onExit: () => void }) {
  const deal = (pool: Fact[], n: number): { n: number; questions: RecallQuestion[] } => ({ n, questions: pickRound(daily.rec, pool, pool.length) })
  const [round, setRound] = useState(() => deal(daily.mix.round, 0))
  const left = daily.mix.round.length

  function leave() {
    daily.flush()
    onExit()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {daily.error && <Alert tone="error">{daily.error}</Alert>}
      {daily.off && <Alert tone="info">“Just looking around” is on, so these answers aren’t saved. <Link to="/learn" className="font-medium underline">Turn it off in Learn</Link></Alert>}
      <Round
        key={round.n}
        questions={round.questions}
        onAnswer={(f, right) => daily.update((r) => recordAnswer(r, f, right))}
        onDone={() => daily.flush()}
        onQuit={leave}
        onAgain={left ? () => setRound(deal(daily.mix.round, round.n + 1)) : undefined}
        onMissed={(missed) => setRound(deal(missed, round.n + 1))}
        againLabel="Next facts"
        quitLabel="Back to flashcards"
      />
    </div>
  )
}
