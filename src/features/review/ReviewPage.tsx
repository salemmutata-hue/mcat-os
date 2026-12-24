import { CheckCircle2, ChevronDown, ChevronRight, RotateCcw, XCircle } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Select, Spinner, Stat, useShowMore } from '@/components/ui'
import { CONFIDENCE_LEVELS, EXAM_SECTIONS, labelOf } from '@/data/catalog'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { PracticeSet } from '@/data/types'
import { LETTERS } from '@/features/practice-sets/generate'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { PickWhyReview } from '@/features/practice/PickWhy'
import { pickPattern } from '@/features/practice/pickWhy'
import { ReasoningReview } from './ReasoningReview'
import { buildFileSet } from '@/features/question-bank/importFiles'
import { matchesFilter, redoQueue, redoQuestions, reviewItems, sectionOf, weakTopicQueue, TOPIC_DAYS, type RedoQueue, type ReviewFilter, type ReviewItem, type TopicEntry, type TopicQueue } from './review'
import { MathText } from '@/features/notebooks/MathText'

const FILTERS: { id: ReviewFilter; label: string }[] = [
  { id: 'missed', label: 'Missed (last try wrong)' },
  { id: 'unsure', label: 'Right, but not sure' },
  { id: 'all', label: 'Everything answered' },
]

/** Every question from practice sets and timed tests, as last answered: review misses and redo them. */
export function ReviewPage() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('review', async (r) => {
    const [answered, sets, attempts] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listPracticeSets(), r.listAttempts()])
    return { items: reviewItems(answered), sets, picks: pickPattern(attempts), queue: redoQueue(answered, todayKey()), topics: weakTopicQueue(answered, todayKey(), categoryTitle) }
  })
  // "?set=<id>" (e.g. from today's CARS passage) shows one set's questions.
  const [params, setParams] = useSearchParams()
  const onlySet = params.get('set')
  const [filter, setFilter] = useState<ReviewFilter>(onlySet ? 'all' : 'missed')
  const [section, setSection] = useState('all')
  const [open, setOpen] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (q.loading && !q.data) return <Spinner label="Loading your answers" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const { items, sets, queue, topics, picks } = q.data!
  const setOf = new Map(sets.map((s) => [s.id, s]))
  const missed = items.filter((i) => matchesFilter(i, 'missed')).length
  const unsure = items.filter((i) => matchesFilter(i, 'unsure')).length
  const shown = items.filter((i) => matchesFilter(i, filter) && (section === 'all' || sectionOf(i.latest) === section) && (!onlySet || i.latest.set_id === onlySet))

  async function redo(list: ReviewItem[], title?: string) {
    setBusy(true)
    setError(null)
    try {
      const chosen = list.slice(0, 59)
      const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const fromFiles = chosen.every((i) => i.latest.bank_question_id)
      const set = await repo.createPracticeSet(
        {
          title: title ?? `Redo: ${FILTERS.find((f) => f.id === filter)!.label.toLowerCase()} · ${date}`.slice(0, 200),
          category_codes: [...new Set(chosen.flatMap((i) => i.latest.category_codes))].slice(0, 20),
          origin: fromFiles ? 'files' : 'ai',
        },
        redoQuestions(chosen),
      )
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not make the redo set.')
      setBusy(false)
    }
  }

  async function practiseTopic(t: TopicEntry) {
    setBusy(true)
    setError(null)
    const title = `Weak topic · ${t.label} · ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`.slice(0, 200)
    try {
      let set: PracticeSet | null = null
      // Fresh questions from your files first, then ones you've done, then your own past answers.
      for (const unusedOnly of [true, false]) {
        try {
          set = await buildFileSet(repo, { resourceIds: [], codes: [t.code], size: 10, unusedOnly }, title)
          break
        } catch { /* try the next source */ }
      }
      if (!set) {
        const own = items.filter((i) => i.latest.category_codes.includes(t.code)).sort((a, b) => Number(a.latest.is_correct) - Number(b.latest.is_correct))
        if (own.length === 0) throw new Error(`No questions on ${t.label} in your files or past answers.`)
        await redo(own.slice(0, 10), title)
        return
      }
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not make the practice set.')
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Exam Review" description="Every question you've answered in practice sets and timed tests, as you last answered it. Go over what you missed, then redo it." />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label="Questions answered" value={items.length || null} emptyHint="None yet" />
        <Stat label="Missed" value={items.length ? missed : null} sub="Last try was wrong" emptyHint="None yet" />
        <Stat label="Right but unsure" value={items.length ? unsure : null} sub="Worth reviewing too" emptyHint="None yet" />
      </div>
      {(queue.due.length > 0 || queue.upcoming.length > 0 || queue.lockedIn > 0) && (
        <SpacedRedo queue={queue} busy={busy} onRedo={() => void redo(queue.due.map((e) => e.item), `Spaced redo · ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`)} />
      )}
      {(topics.due.length > 0 || topics.upcoming.length > 0 || topics.strengthened.length > 0) && (
        <WeakTopics topics={topics} busy={busy} onPractise={(t) => void practiseTopic(t)} />
      )}
      {picks.runnerUp + picks.outside + picks.right > 0 && <PickPattern picks={picks} />}
      {error && <Alert tone="error" className="mb-4">{error}</Alert>}
      {items.length === 0 ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<RotateCcw className="size-6" />} title="Nothing to review yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
              Answer questions in a practice set or a timed test. Missed and unsure ones show up here.
            </EmptyState>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardHeader title="Questions" />
          <CardBody className="space-y-3 pt-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select aria-label="Which questions" className="sm:w-64" value={filter} onChange={(e) => setFilter(e.target.value as ReviewFilter)}>
                {FILTERS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
              </Select>
              <Select aria-label="Section" className="sm:w-48" value={section} onChange={(e) => setSection(e.target.value)}>
                <option value="all">All sections</option>
                {EXAM_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
              </Select>
              <Button className="sm:ml-auto" onClick={() => void redo(shown)} loading={busy} disabled={busy || shown.length === 0}>
                <RotateCcw className="size-4" /> Redo {Math.min(shown.length, 59)} question{Math.min(shown.length, 59) === 1 ? '' : 's'}
              </Button>
            </div>
            {onlySet && (
              <Alert tone="info">
                Showing one set: {setOf.get(onlySet)?.title ?? 'practice set'}. Open a missed question and tap Check my reasoning.{' '}
                <button className="font-medium text-primary hover:underline" onClick={() => setParams({})}>Show everything</button>
              </Alert>
            )}
            {shown.length > 59 && <p className="text-xs text-muted">A redo set holds up to 59 questions (one exam section); it takes the most recent ones.</p>}
            {shown.length === 0 ? (
              <p className="py-4 text-sm text-muted">No questions match. Try another filter.</p>
            ) : (
              <LongList items={shown} row={(item) => (
                <ReviewRow key={item.latest.id} item={item} set={setOf.get(item.latest.set_id)} open={open === item.latest.id} onToggle={() => setOpen(open === item.latest.id ? null : item.latest.id)} />
              )} />
            )}
          </CardBody>
        </Card>
      )}
    </>
  )
}

/** Across questions where you marked the two choices you were between: where the right answer sat. */
function PickPattern({ picks }: { picks: ReturnType<typeof pickPattern> }) {
  const misses = picks.runnerUp + picks.outside
  const tip = misses < 2 ? null : picks.runnerUp >= picks.outside
    ? 'Most misses were coin flips you lost: you had the right answer in your two. Before you commit, find the line that proves one and breaks the other.'
    : 'Most misses had the right answer outside your two: you crossed it out too early. Reread the stem and check each choice before narrowing down.'
  return (
    <Card className="mb-4">
      <CardHeader title="🤔 Why did I pick that?" description="From questions where you marked the two choices you were between." />
      <CardBody className="space-y-2 pt-0 text-sm">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-tint-5-soft p-2"><p className="font-serif text-xl font-semibold tabular-nums text-ink">{picks.right}</p><p className="text-xs text-muted">Right</p></div>
          <div className="rounded-lg bg-tint-3-soft p-2"><p className="font-serif text-xl font-semibold tabular-nums text-ink">{picks.runnerUp}</p><p className="text-xs text-muted">Missed: answer was your other choice</p></div>
          <div className="rounded-lg bg-tint-7-soft p-2"><p className="font-serif text-xl font-semibold tabular-nums text-ink">{picks.outside}</p><p className="text-xs text-muted">Missed: answer wasn't in your two</p></div>
        </div>
        {tip && <p className="text-ink">{tip}</p>}
      </CardBody>
    </Card>
  )
}

function SpacedRedo({ queue, busy, onRedo }: { queue: RedoQueue; busy: boolean; onRedo(): void }) {
  const n = Math.min(queue.due.length, 59)
  const first = queue.due.filter((e) => e.stage === 1).length
  const next = queue.upcoming[0]
  return (
    <Card className="mb-4">
      <CardHeader
        title="🔁 Spaced redo"
        description="Each miss comes back 3 days later, then once more 7 days after the miss. A wrong redo starts it over. Right twice and it's locked in."
      />
      <CardBody className="space-y-3 pt-0">
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Due now" value={queue.due.length} sub={queue.due.length ? `${first} first · ${queue.due.length - first} second redo` : 'All caught up'} />
          <Stat label="Coming up" value={queue.upcoming.length} sub={next ? `Next on ${new Date(`${next.dueOn}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}` : 'Nothing waiting'} />
          <Stat label="Locked in" value={queue.lockedIn} sub="Missed, then right twice" />
        </div>
        {queue.due.length > 0 && (
          <Button onClick={onRedo} loading={busy} disabled={busy}>
            <RotateCcw className="size-4" /> Redo {n} due question{n === 1 ? '' : 's'}
          </Button>
        )}
        {queue.due.length > 59 && <p className="text-xs text-muted">A redo set holds up to 59 questions; the oldest due come first.</p>}
      </CardBody>
    </Card>
  )
}

const shortDay = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

function WeakTopics({ topics, busy, onPractise }: { topics: TopicQueue; busy: boolean; onPractise(t: TopicEntry): void }) {
  return (
    <Card className="mb-4" id="weak-topics">
      <CardHeader
        title="🧩 Weak topics on repeat"
        description={`Topics where you missed 4+ of your last 10. Each comes back ${TOPIC_DAYS.join(', ')} days after you practise it, stretching out as you have good days (60%+ right).`}
      />
      <CardBody className="space-y-3 pt-0">
        {topics.due.length > 0 ? (
          <ul className="space-y-2">
            {topics.due.slice(0, 6).map((t) => (
              <li key={t.code} className="flex flex-wrap items-center gap-3 rounded-lg border border-line p-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{t.label}</span>
                  <span className="block text-xs text-muted">
                    {Math.round(t.recentMissRate * 100)}% wrong in your last {Math.min(t.answers, 10)} · {t.goodDays ? `${t.goodDays} good day${t.goodDays === 1 ? '' : 's'} in a row` : 'last day was rough'} · last practised {shortDay(t.lastDay)}
                  </span>
                </span>
                <Button size="sm" onClick={() => onPractise(t)} loading={busy} disabled={busy}>Practise 10</Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No weak topic is due today. 🎉</p>
        )}
        {topics.due.length > 6 && <p className="text-xs text-muted">{topics.due.length - 6} more due; the worst come first.</p>}
        <div className="flex flex-wrap gap-2 text-xs">
          {topics.upcoming.slice(0, 6).map((t) => <Badge key={t.code} tone="neutral">{t.label} · {shortDay(t.dueOn)}</Badge>)}
          {topics.strengthened.slice(0, 6).map((t) => <Badge key={t.code} tone="primary">💪 {t.label}</Badge>)}
        </div>
        {topics.strengthened.length > 0 && <p className="text-xs text-muted">💪 = was weak overall, now mostly right in your last 10.</p>}
      </CardBody>
    </Card>
  )
}

/** The first rows of a list that can hold thousands, with a button for more. */
function LongList<T>({ items, row }: { items: T[]; row: (item: T) => ReactNode }) {
  const { shown, more } = useShowMore(items)
  return (
    <ul className="divide-y divide-line rounded-lg border border-line">
      {shown.map(row)}
      {more && <li className="px-3 pb-3">{more}</li>}
    </ul>
  )
}

function ReviewRow({ item, set, open, onToggle }: { item: ReviewItem; set: PracticeSet | undefined; open: boolean; onToggle(): void }) {
  const q = item.latest
  const when = q.answered_at ? new Date(q.answered_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : ''
  return (
    <li>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-surface-2">
        {open ? <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted" /> : <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted" />}
        {q.is_correct ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-label="Right" /> : <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-label="Wrong" />}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm text-ink"><MathText text={q.stem} /></span>
          <span className="mt-0.5 block text-xs text-muted">
            {set?.title ?? 'Practice set'} · {when}
            {item.tries > 1 && ` · tried ${item.tries} times, missed ${item.misses}`}
            {q.confidence && ` · ${labelOf(CONFIDENCE_LEVELS, q.confidence)}`}
          </span>
        </span>
      </button>
      {open && (
        <div className="space-y-3 border-t border-line px-3 py-3 pl-12 text-sm">
          {q.passage && (
            <details className="rounded-lg bg-surface-2 p-3">
              <summary className="cursor-pointer text-xs font-semibold text-muted">Passage{q.passage_title ? `: ${q.passage_title}` : ''}</summary>
              <p className="mt-2 whitespace-pre-wrap text-ink"><MathText text={q.passage} /></p>
            </details>
          )}
          <p className="whitespace-pre-wrap text-ink"><MathText text={q.stem} /></p>
          <ul className="space-y-1">
            {q.options.map((o, i) => (
              <li key={i} className={cn('rounded-md border px-3 py-1.5', i === q.answer ? 'border-primary bg-primary-soft' : i === q.selected ? 'border-danger bg-danger-soft' : 'border-line')}>
                <span className="font-semibold">{LETTERS[i]}.</span> <MathText text={o} />
                {i === q.answer && <span className="ml-2 text-xs font-medium text-primary">Correct</span>}
                {i === q.selected && i !== q.answer && <span className="ml-2 text-xs font-medium text-danger">Your answer</span>}
              </li>
            ))}
          </ul>
          <div className="rounded-lg border border-line p-3">
            <p className="mb-1 text-xs font-semibold text-muted">Explanation</p>
            <p className="whitespace-pre-wrap text-ink"><MathText text={q.explanation} /></p>
          </div>
          <PickWhyReview attemptId={q.attempt_id} selected={q.selected} answer={q.answer} />
          {!q.is_correct && <ReasoningReview q={q} />}
          <div className="flex flex-wrap items-center gap-1.5">
            {q.category_codes.map((c) => <Badge key={c} tone="primary">{c} · {categoryTitle(c)}</Badge>)}
            {q.time_seconds != null && <Badge>{q.time_seconds}s</Badge>}
            <Link to={`/practice/${q.set_id}`} className="ml-auto text-xs font-medium text-primary hover:underline">Open the set</Link>
          </div>
        </div>
      )}
    </li>
  )
}
