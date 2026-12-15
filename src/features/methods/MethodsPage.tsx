import { FlaskConical, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner, Stat } from '@/components/ui'
import { CARS_SKILLS, CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { pctOf } from '@/lib/stats'
import {
  addToLog, cellVerdict, experiment, firstTries, METHODS, MIN_CELL, PREF_KEY, readLog, WINDOWS,
  type Cell, type LoggedEpisode, type MethodId, type MethodInput, type MethodRow,
} from './methods'

async function load(r: Repository): Promise<MethodInput> {
  const [answered, sessions, topics, cards, reviews, videos, canvas, notebooks, profile] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listSessions(),
    r.listTopics(),
    r.listFlashcards(),
    r.listFlashcardReviews(),
    r.listVideos(),
    r.listAllCanvasNotes(),
    r.listNotebooks(),
    r.getProfile(),
  ])
  return { answered, sessions, topics, cards, reviews, videos, canvas, notebooks, log: readLog(profile?.preferences) }
}

/** Which ways of studying seem to work best for you, judged by later performance on new questions. */
export function MethodsPage() {
  const q = useRepoQuery('methods', load)
  if (q.loading && !q.data) return <Spinner label="Loading your study history" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  return (
    <>
      <PageHeader
        title="Study Method Experiment"
        description="After you study an area a certain way, how do you do on questions in that area you've never seen, 1, 7 and 14 days later? Sample sizes and likely ranges are shown everywhere; this is a guide, not proof."
      />
      <Methods input={q.data!} />
    </>
  )
}

function Methods({ input }: { input: MethodInput }) {
  const rows = experiment(input)
  const fresh = firstTries(input.answered).length
  const anyShown = rows.some((r) => r.cells.some((c) => c.accuracy.n >= MIN_CELL))
  const totalEpisodes = rows.reduce((s, r) => s + r.episodes, 0)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="🧪 Study episodes" value={totalEpisodes} sub="Method × area × day" />
        <Stat label="✍️ Logged by you" value={input.log.length} sub="On this page" />
        <Stat label="🆕 New-question answers" value={fresh} sub="First tries only" />
        <Stat label="📊 Methods with results" value={rows.filter((r) => r.cells.some((c) => c.accuracy.n >= MIN_CELL)).length} sub={`Cells need ${MIN_CELL}+ answers`} />
      </div>

      <Logger log={input.log} />

      {!anyShown && (
        <Alert tone="info" title="No results yet">
          Results appear once a method has {MIN_CELL}+ answers to new questions in the same area in a window after you studied it. Keep logging, and answer fresh (not redo) questions a day, a week and two weeks after you study something.
        </Alert>
      )}

      <Card>
        <CardHeader
          title="🔬 Results by method"
          description="Each cell: how often you got new questions right in that window after studying the area that way, and how that compares with your usual first-try accuracy in the same areas (to soften differences in topic difficulty). Better or worse only when the whole likely range is on one side."
        />
        <CardBody className="grid gap-3 pt-0 md:grid-cols-2">
          {rows.map((r) => <MethodCard key={r.id} row={r} />)}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="⚖️ Read this before you trust a winner" />
        <CardBody className="space-y-1.5 pt-0 text-sm text-muted">
          <p>• This watches what you already do; it isn't a controlled experiment. You may pick videos for hard topics and flashcards for easy ones, so methods aren't compared on equal ground. The "vs your usual" number helps, but only partly.</p>
          <p>• If you studied an area several ways in the same week, the same answers count for each method.</p>
          <p>• Small samples swing a lot. A likely range of ±20 points means "we don't know yet".</p>
          <p>• Fairest test: pick two similar subtopics, study one with method A and one with method B on the same day, log both here, then do 10+ new questions on each a week later.</p>
          <p>• Automatic episodes come from your Study Log (reading, video, flashcards, practice, active recall), videos marked watched, flashcard reviews, handwritten notes and answered questions. Diagrams, teaching aloud and simulations come from what you log here.</p>
        </CardBody>
      </Card>
    </div>
  )
}

function MethodCard({ row }: { row: MethodRow }) {
  return (
    <div className={cn('rounded-xl border-l-4 p-3', row.tint)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-ink"><span aria-hidden>{row.emoji}</span> {row.name}</p>
        <p className="text-xs text-muted">{row.episodes} episode{row.episodes === 1 ? '' : 's'}{row.logged ? ` · ${row.logged} logged by you` : ''}</p>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {row.cells.map((c, i) => <CellBox key={WINDOWS[i].days} cell={c} label={WINDOWS[i].label} />)}
      </div>
    </div>
  )
}

const VERDICT: Record<ReturnType<typeof cellVerdict>, { text: string; cls: string }> = {
  better: { text: 'Better than usual', cls: 'text-tint-5' },
  worse: { text: 'Worse than usual', cls: 'text-tint-7' },
  unclear: { text: 'No clear difference', cls: 'text-muted' },
  too_few: { text: '', cls: 'text-muted' },
}

function CellBox({ cell, label }: { cell: Cell; label: string }) {
  const v = cellVerdict(cell)
  const pts = (x: number | null) => (x == null ? '—' : `${x > 0 ? '+' : ''}${Math.round(x * 100)}`)
  return (
    <div className="min-w-0 rounded-lg bg-surface p-2 text-center" aria-label={`${label}: ${v === 'too_few' ? `${cell.accuracy.n} answers, needs ${MIN_CELL}` : `${pctOf(cell.accuracy.rate)} right from ${cell.accuracy.n} answers`}`}>
      <p className="text-[11px] font-medium text-muted">{label}</p>
      {v === 'too_few' ? (
        <p className="mt-1 text-xs text-muted">{cell.accuracy.n}/{MIN_CELL} answers</p>
      ) : (
        <>
          <p className="font-serif text-xl font-semibold text-ink tabular-nums">{pctOf(cell.accuracy.rate)}</p>
          <p className="text-[11px] text-muted tabular-nums">n={cell.accuracy.n} · {cell.areas} area{cell.areas === 1 ? '' : 's'}</p>
          <p className="text-[11px] text-ink tabular-nums">{pts(cell.vsUsual.mean)} pts vs usual</p>
          <p className="text-[10px] text-muted tabular-nums">likely {pts(cell.vsUsual.low)} to {pts(cell.vsUsual.high)}</p>
          <p className={cn('mt-0.5 text-[11px] font-semibold', VERDICT[v].cls)}>{VERDICT[v].text}</p>
        </>
      )}
    </div>
  )
}

const AREAS = [...CONTENT_CATEGORIES.map((c) => ({ code: c.code, title: c.title })), ...CARS_SKILLS.map((s) => ({ code: s.code, title: s.title }))]

function Logger({ log }: { log: LoggedEpisode[] }) {
  const [method, setMethod] = useState<MethodId>('diagrams')
  const [code, setCode] = useState('1A')
  const [day, setDay] = useState(todayKey())
  const [saved, setSaved] = useState(false)
  const save = useMutation((r, next: LoggedEpisode[]) => savePreference(r, PREF_KEY, next))

  async function add() {
    setSaved(false)
    const ok = await save.run(addToLog(log, { method, code, day }))
    if (ok) setSaved(true)
  }

  return (
    <Card>
      <CardHeader title="📝 Log how you studied" icon={<FlaskConical className="size-4" />} description="Most methods are picked up automatically. Log the rest here (drawing diagrams, teaching aloud, simulations), or anything the app missed." />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Method">
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={method === m.id}
              onClick={() => setMethod(m.id)}
              className={cn('rounded-full border px-3 py-1 text-sm transition', method === m.id ? cn(m.tint, 'font-semibold text-ink') : 'border-line text-muted hover:text-ink')}
            >
              <span aria-hidden>{m.emoji}</span> {m.name}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_11rem_auto] sm:items-end">
          <Field label="Area">
            {(id) => (
              <Select id={id} value={code} onChange={(e) => setCode(e.target.value)}>
                {AREAS.map((a) => <option key={a.code} value={a.code}>{a.code} · {a.title}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Day">{(id) => <Input id={id} type="date" value={day} max={todayKey()} onChange={(e) => setDay(e.target.value)} />}</Field>
          <Button onClick={() => void add()} loading={save.pending} disabled={!day}>Log it</Button>
        </div>
        {save.error && <Alert tone="error">Could not save: {save.error}</Alert>}
        {saved && <p className="text-sm text-primary">✅ Logged. Answer new questions in {code} over the next two weeks to see how it held.</p>}
        {log.length > 0 && <RecentLog log={log} />}
      </CardBody>
    </Card>
  )
}

function RecentLog({ log }: { log: LoggedEpisode[] }) {
  const remove = useMutation((r, next: LoggedEpisode[]) => savePreference(r, PREF_KEY, next))
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Logged by you</p>
      <ul className="space-y-1">
        {log.slice(0, 8).map((e, i) => {
          const m = METHODS.find((x) => x.id === e.method)!
          return (
            <li key={`${e.method}${e.code}${e.day}`} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1 text-sm">
              <span aria-hidden>{m.emoji}</span>
              <span className="min-w-0 flex-1 truncate text-ink">{m.name} · <span className="text-muted">{e.code} {categoryTitle(e.code)}</span></span>
              <Badge>{e.day}</Badge>
              <button type="button" className="text-muted hover:text-danger" aria-label={`Remove ${m.name} on ${e.day}`} onClick={() => void remove.run(log.filter((_, j) => j !== i))}>
                <Trash2 className="size-4" />
              </button>
            </li>
          )
        })}
      </ul>
      {remove.error && <Alert tone="error">Could not remove: {remove.error}</Alert>}
    </div>
  )
}
