import { CalendarPlus, Check, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { cn } from '@/lib/cn'
import { addDays, todayKey, toDateKey } from '@/lib/dates'
import { coverage, detectBlindSpots, KIND_INFO, LOOKBACK_DAYS, type BlindSpot, type BlindSpotInput, type BlindSpotKind } from './blindspots'

const KIND_TINT: Record<BlindSpotKind, string> = {
  reading_no_practice: 'bg-tint-1-soft border-tint-1',
  cards_vs_passages: 'bg-tint-2-soft border-tint-2',
  familiar_questions: 'bg-tint-3-soft border-tint-3',
  videos_no_recall: 'bg-tint-10-soft border-tint-10',
  postponed: 'bg-tint-4-soft border-tint-4',
  not_tested_recently: 'bg-tint-12-soft border-tint-12',
  too_little_testing: 'bg-tint-6-soft border-tint-6',
  timed_vs_untimed: 'bg-tint-5-soft border-tint-5',
}

async function load(r: Repository): Promise<Omit<BlindSpotInput, 'today'>> {
  const since = toDateKey(addDays(new Date(), -120))
  const [answered, sessions, topics, cards, reviews, videos, tasks] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listSessions({ since: `${since}T00:00:00Z` }),
    r.listTopics(),
    r.listFlashcards(),
    r.listFlashcardReviews(`${since}T00:00:00Z`),
    r.listVideos(),
    r.listTasks({ from: since }),
  ])
  return { answered, sessions, topics, cards, reviews, videos, tasks }
}

/** Where your study activity may be giving you a misleading sense of mastery. */
export function BlindSpotsPage() {
  const q = useRepoQuery('blindspots', load)
  if (q.loading && !q.data) return <Spinner label="Checking your study activity" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const input = { ...q.data!, today: todayKey() }
  return (
    <>
      <PageHeader
        title="Blind Spot Detector"
        description="Places where your study activity may make you feel readier than your results show. Each finding shows the numbers behind it and one next step you can put in today's plan."
      />
      <BlindSpots input={input} />
    </>
  )
}

function BlindSpots({ input }: { input: BlindSpotInput }) {
  const spots = detectBlindSpots(input)
  const cov = coverage(input)
  const kinds = [...new Set(spots.map((s) => s.kind))]
  const nothing = cov.answers + cov.sessions + cov.reviews + cov.videosWatched + cov.tasks === 0

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="🔦 Blind spots" value={nothing ? null : spots.length} sub={`${kinds.length} kind${kinds.length === 1 ? '' : 's'}`} emptyHint="Nothing to check yet" />
        <Stat label="✍️ Answers checked" value={cov.answers} sub="Practice questions" />
        <Stat label="🃏 Card reviews" value={cov.reviews} sub="Last 120 days" />
        <Stat label="⏲️ Study sessions" value={cov.sessions} sub={`${cov.videosWatched} videos watched`} />
      </div>

      {nothing ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<EyeOff className="size-6" />} title="Nothing to check yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
              This page compares what you study (reading, videos, flashcards, planner tasks) with how you do on questions. Log some study time and answer some questions first.
            </EmptyState>
          </CardBody>
        </Card>
      ) : spots.length === 0 ? (
        <Card className="border-tint-5 bg-tint-5-soft">
          <CardBody className="pt-4 text-sm text-ink">
            <p className="font-semibold">✨ No blind spots found right now.</p>
            <p className="mt-1 text-muted">Checked {cov.answers} answers, {cov.reviews} card reviews, {cov.sessions} study sessions and {cov.tasks} planner tasks. The more you log, the more this can catch.</p>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {spots.map((s) => <SpotCard key={s.key} spot={s} />)}
        </div>
      )}

      <Card>
        <CardHeader title="📏 The rules" description={`What each check looks for. "Recent" means the last ${LOOKBACK_DAYS} days. "Clearly" means the likely ranges (95%) don't overlap.`} />
        <CardBody className="grid gap-2 pt-0 sm:grid-cols-2">
          {(Object.keys(KIND_INFO) as BlindSpotKind[]).map((k) => (
            <div key={k} className={cn('rounded-xl border-l-4 p-3 text-sm', KIND_TINT[k])}>
              <p className="font-semibold text-ink"><span aria-hidden>{KIND_INFO[k].emoji}</span> {KIND_INFO[k].title}{kinds.includes(k) && <Badge tone="danger" className="ml-2">{spots.filter((s) => s.kind === k).length} found</Badge>}</p>
              <p className="mt-0.5 text-xs text-muted">{KIND_INFO[k].rule}</p>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  )
}

function SpotCard({ spot }: { spot: BlindSpot }) {
  const { repo, invalidate } = useData()
  const [state, setState] = useState<'idle' | 'busy' | 'added'>('idle')
  const [error, setError] = useState<string | null>(null)
  const info = KIND_INFO[spot.kind]

  async function add() {
    setState('busy')
    setError(null)
    try {
      await repo.createTask(spot.task)
      setState('added')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the task.')
      setState('idle')
    }
  }

  return (
    <div className={cn('rounded-[var(--radius-card)] border-l-4 p-4', KIND_TINT[spot.kind])}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span aria-hidden className="text-lg">{info.emoji}</span>
        <p className="font-semibold text-ink">{info.title}</p>
        <span className="text-sm text-muted">· {spot.label}</span>
      </div>
      <p className="mt-1 text-sm text-ink tabular-nums">📊 {spot.evidence}</p>
      <p className="mt-1 text-sm text-ink">👉 {spot.advice}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {state === 'added' ? (
          <Badge tone="primary"><Check className="mr-1 size-3" /> Added to today's plan</Badge>
        ) : (
          <Button size="sm" onClick={() => void add()} loading={state === 'busy'}><CalendarPlus className="size-4" /> Add to today: {spot.task.estimated_minutes} min</Button>
        )}
        {spot.link && <Link to={spot.link.to} className="text-sm text-primary hover:underline">{spot.link.label}</Link>}
      </div>
      {error && <Alert tone="error" className="mt-2">{error}</Alert>}
    </div>
  )
}
