import { ArrowLeft, ArrowRight, Clapperboard, Flag } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { CONFIDENCE_LEVELS, MISTAKE_TYPES } from '@/data/catalog'
import { useRepoQuery } from '@/data/DataProvider'
import type { Mistake, PracticeQuestion, QuestionAttempt, TrainingEntry } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { parsePickWhy } from '@/features/practice/pickWhy'
import { LETTERS } from '@/features/practice-sets/generate'
import { TRAPS } from '@/features/training/distractors'
import { cn } from '@/lib/cn'
import { blocks, classify, loadReplay, MOVE_ORDER, MOVES, PACE_SECONDS, tally, type MoveKind, type Replay } from './gameReview'

const secs = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s` : `${Math.round(s)}s`)

/** The list of finished sets to replay. */
export function GameReviewListPage() {
  const q = useRepoQuery('practice-sets', (r) => r.listPracticeSets())
  const done = (q.data ?? []).filter((s) => s.status === 'done').sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
  return (
    <>
      <PageHeader title="Game Review" description="Replay a finished set one question at a time, like a chess game review: every answer labelled from your own time, confidence and changes, plus a Passage Autopsy." />
      {q.error && <Alert tone="error">{q.error.message}</Alert>}
      {!q.data && !q.error ? <Spinner label="Loading your sets" /> : done.length === 0 ? (
        <EmptyState icon={<Clapperboard className="size-5" />} title="No finished sets yet">Finish a practice set or a timed test, then come back to replay it.</EmptyState>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {done.map((s) => (
            <li key={s.id}>
              <Link to={`/game-review/${s.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:border-primary">
                <span className="grid size-10 place-items-center rounded-full bg-tint-1-soft text-xl" aria-hidden>🎬</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{s.title}</span>
                  <span className="text-xs text-muted">{s.completed_at ? new Date(s.completed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}{loadReplay(s.id) ? ' · timed, with replay record' : ''}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

interface Ctx {
  replay: Replay | null
  attempts: Map<string, QuestionAttempt>
  mistakes: Map<string, Mistake>
  traps: Map<string, TrainingEntry>
  changes: Map<string, TrainingEntry>
}

/** First choice when the answer was changed: from the replay record, else from the saved answer-change row. */
function firstOf(q: PracticeQuestion, ctx: Ctx): number | null {
  const f = ctx.replay?.first[q.id]
  if (f != null && f !== q.selected) return f
  const row = q.attempt_id ? ctx.changes.get(q.attempt_id) : undefined
  return typeof row?.data.first === 'number' && row.data.first !== q.selected ? row.data.first : null
}

function Timeline({ qs, moves, current, onPick, replay }: { qs: PracticeQuestion[]; moves: MoveKind[]; current: number; onPick: (i: number) => void; replay: Replay | null }) {
  const total = qs.reduce((a, q) => a + Math.max(20, q.time_seconds ?? 0), 0)
  let i = -1
  return (
    <div className="flex flex-wrap gap-y-3">
      {blocks(qs).map((b, bi) => (
        <div key={bi} className="min-w-0 pr-1" style={{ flexGrow: b.questions.reduce((a, q) => a + Math.max(20, q.time_seconds ?? 0), 0) / total, flexBasis: `${b.questions.length * 30}px` }}>
          <p className="truncate text-[11px] text-muted">{b.passage ? `📄 ${b.passage}` : 'Discrete'}</p>
          <div className="mt-0.5 flex gap-0.5">
            {b.questions.map((q) => {
              i++
              const n = i
              const m = MOVES[moves[n]]
              return (
                <button key={q.id} type="button" onClick={() => onPick(n)} aria-label={`Question ${q.position}: ${m.label}`} aria-current={current === n}
                  className={cn('relative h-10 min-w-6 rounded-md text-xs font-semibold text-surface transition-transform hover:-translate-y-0.5', m.bar, current === n && 'ring-2 ring-ink ring-offset-2 ring-offset-surface')}
                  style={{ flexGrow: Math.max(20, q.time_seconds ?? 0) }}>
                  {replay?.flags.includes(q.id) && <Flag className="absolute -top-2 right-0 size-3 fill-current text-tint-4" aria-hidden />}
                  <span aria-hidden>{m.emoji}</span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-2 border-b border-line py-1.5 text-sm last:border-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  )
}

function Detail({ q, move, ctx }: { q: PracticeQuestion; move: MoveKind; ctx: Ctx }) {
  const m = MOVES[move]
  const att = q.attempt_id ? ctx.attempts.get(q.attempt_id) : undefined
  const mistake = q.attempt_id ? ctx.mistakes.get(q.attempt_id) : undefined
  const trapRow = q.attempt_id ? ctx.traps.get(q.attempt_id) : undefined
  const trap = TRAPS.find((t) => t.id === trapRow?.data.trap)
  const first = firstOf(q, ctx)
  const why = parsePickWhy(att?.my_reasoning)
  const struck = ctx.replay?.struck[q.id] ?? []
  const highlights = ctx.replay?.highlights[q.id] ?? []
  const t = q.time_seconds ?? 0
  return (
    <div className="space-y-3">
      <p className={cn('inline-flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-sm', m.chip)}>
        <span className="text-xl" aria-hidden>{m.emoji}</span><strong>{m.label}.</strong><span>{m.meaning}</span>
      </p>
      {q.passage && <details className="rounded-lg bg-surface-2 p-2 text-sm"><summary className="cursor-pointer text-muted">Passage: {q.passage_title ?? 'show'}</summary><p className="mt-2 whitespace-pre-wrap text-ink"><MathText text={q.passage} /></p></details>}
      <p className="text-sm font-medium text-ink"><MathText text={q.stem} /></p>
      <ol className="space-y-1">
        {q.options.map((o, i) => (
          <li key={i} className={cn('flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-sm', i === q.answer ? 'border-tint-5 bg-tint-5-soft' : i === q.selected ? 'border-tint-4 bg-tint-4-soft' : 'border-line', struck.includes(i) && 'text-muted line-through')}>
            <span className="font-semibold">{LETTERS[i]}</span>
            <span className="min-w-0 flex-1"><MathText text={o} /></span>
            <span className="shrink-0 text-xs">{i === q.answer && '✓ key'}{i === q.selected && ' · your pick'}{i === first && ' · first pick'}</span>
          </li>
        ))}
      </ol>
      <dl>
        <Row label="Time">
          {t ? <>{secs(t)} <span className="text-muted">(AAMC pace ≈ {PACE_SECONDS}s)</span>
            <span className="mt-1 block h-2 rounded-full bg-surface-2"><span className={cn('block h-2 rounded-full', t > PACE_SECONDS * 1.5 ? 'bg-tint-4' : t > PACE_SECONDS ? 'bg-tint-2' : 'bg-tint-5')} style={{ width: `${Math.min(100, (t / (PACE_SECONDS * 2)) * 100)}%` }} /></span></> : <span className="text-muted">Not recorded (tutor mode times only some answers)</span>}
        </Row>
        <Row label="Confidence">{CONFIDENCE_LEVELS.find((c) => c.id === q.confidence)?.name ?? '—'}</Row>
        {first != null && <Row label="Answer change">{LETTERS[first]} → {q.selected != null ? LETTERS[q.selected] : '—'} {first === q.answer ? '(changed away from the right answer)' : q.is_correct ? '(changed to the right answer)' : '(wrong to wrong)'}</Row>}
        {ctx.replay?.flags.includes(q.id) && <Row label="Flagged">Yes{ctx.replay.skipped.includes(q.id) ? ', skipped and came back' : ''}</Row>}
        {struck.length > 0 && <Row label="Crossed out">{struck.map((i) => LETTERS[i]).join(', ')}</Row>}
        {highlights.length > 0 && <Row label="You highlighted">{highlights.map((h, i) => <q key={i} className="mr-1 rounded bg-tint-2-soft px-1">{h}</q>)}</Row>}
        {why && (why.decided || why.line || why.between.length > 0) && (
          <Row label="Why you picked">
            {why.between.length > 0 && <>Torn between {why.between.map((i) => LETTERS[i]).join(' and ')}. </>}
            {why.decided}{why.line && <> · Line: “{why.line}”</>}
          </Row>
        )}
        {trap && <Row label="Trap">{trap.emoji} {trap.label}</Row>}
        {mistake && <Row label="Cause you logged">{MISTAKE_TYPES.find((x) => x.id === mistake.mistake_type)?.name ?? mistake.mistake_type}{mistake.description ? `: ${mistake.description}` : ''}</Row>}
        {att?.what_confused && <Row label="What confused you">{att.what_confused}</Row>}
      </dl>
      {q.explanation && (
        <div className="rounded-lg bg-surface-2 p-3 text-sm">
          <p className="mb-1 text-xs font-semibold text-muted">The question’s explanation (evidence and the intended approach)</p>
          <p className="whitespace-pre-wrap text-ink"><MathText text={q.explanation} /></p>
        </div>
      )}
    </div>
  )
}

function Autopsy({ qs, moves, replay }: { qs: PracticeQuestion[]; moves: Map<string, MoveKind>; replay: Replay | null }) {
  const list = blocks(qs).filter((b) => b.passage)
  if (!list.length) return null
  return (
    <Card className="mt-4">
      <CardHeader title="🔬 Passage Autopsy" description="Per passage: time on its questions, score, highlights and flags. Reading time before the first question isn’t recorded separately." />
      <CardBody className="space-y-2 pt-0">
        {list.map((b, i) => {
          const hl = b.questions.reduce((a, q) => a + (replay?.highlights[q.id]?.length ?? 0), 0)
          const fl = b.questions.filter((q) => replay?.flags.includes(q.id)).length
          const pace = b.questions.length * PACE_SECONDS
          return (
            <div key={i} className="rounded-xl border border-line p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-ink">📄 {b.passage}</p>
                <p className="text-sm tabular-nums text-ink">{b.right}/{b.questions.length} right · {secs(b.seconds)} <span className="text-muted">(pace {secs(pace)})</span></p>
              </div>
              <div className="mt-2 h-2 rounded-full bg-surface-2"><span className={cn('block h-2 rounded-full', b.seconds > pace * 1.25 ? 'bg-tint-4' : 'bg-tint-5')} style={{ width: `${Math.min(100, (b.seconds / (pace * 2)) * 100)}%` }} /></div>
              <p className="mt-2 flex flex-wrap gap-1.5 text-xs">
                {b.questions.map((q) => <span key={q.id} className={cn('rounded-full px-2 py-0.5', MOVES[moves.get(q.id)!].chip)}>Q{q.position} {MOVES[moves.get(q.id)!].emoji}</span>)}
                {replay && <span className="rounded-full bg-surface-2 px-2 py-0.5 text-muted">🖍️ {hl} highlight{hl === 1 ? '' : 's'} · 🚩 {fl} flag{fl === 1 ? '' : 's'}</span>}
              </p>
            </div>
          )
        })}
      </CardBody>
    </Card>
  )
}

/** One set, replayed. */
export function GameReviewPage() {
  const { setId = '' } = useParams()
  const [cur, setCur] = useState(0)
  const q = useRepoQuery(`game-review:${setId}`, async (r) => {
    const [sets, questions, attempts, mistakes, traps, changes] = await Promise.all([
      r.listPracticeSets(), r.listPracticeQuestions(setId), r.listAttempts(), r.listMistakes(),
      r.listTraining('distractor').catch(() => []), r.listTraining('answer_change').catch(() => []),
    ])
    return { set: sets.find((s) => s.id === setId) ?? null, questions, attempts, mistakes, traps, changes }
  })
  const qs = (q.data?.questions ?? []).filter((x) => x.answered_at || x.selected != null).sort((a, b) => a.position - b.position)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea,select')) return
      if (e.key === 'ArrowRight') setCur((c) => Math.min(c + 1, Math.max(0, qs.length - 1)))
      if (e.key === 'ArrowLeft') setCur((c) => Math.max(0, c - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [qs.length])

  if (q.loading && !q.data) return <Spinner label="Setting up the replay" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load this set">{q.error.message}</Alert>
  if (!q.data?.set) return <EmptyState icon={<Clapperboard className="size-5" />} title="Set not found"><Link to="/game-review" className="text-primary hover:underline">Back to Game Review</Link></EmptyState>
  const d = q.data
  const set = d.set!
  const replay = loadReplay(setId)
  const ctx: Ctx = {
    replay,
    attempts: new Map(d.attempts.map((a) => [a.id, a])),
    mistakes: new Map(d.mistakes.filter((m) => m.attempt_id).map((m) => [m.attempt_id!, m])),
    traps: new Map(d.traps.filter((t) => t.attempt_id).map((t) => [t.attempt_id!, t])),
    changes: new Map(d.changes.filter((t) => t.attempt_id).map((t) => [t.attempt_id!, t])),
  }
  const moves = qs.map((x) => classify(x, firstOf(x, ctx)))
  const byId = new Map(qs.map((x, i) => [x.id, moves[i]]))
  const count = tally(moves)
  const right = qs.filter((x) => x.is_correct).length
  const time = qs.reduce((a, x) => a + (x.time_seconds ?? 0), 0)
  const i = Math.min(cur, Math.max(0, qs.length - 1))

  return (
    <>
      <Link to="/game-review" className="mb-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"><ArrowLeft className="size-4" /> All sets</Link>
      <PageHeader title={`🎬 ${set.title}`} description={`Game Review · ${right}/${qs.length} right${time ? ` · ${secs(time)} on questions` : ''}${replay ? ' · timed (replay record on this device)' : ''}`} />
      {qs.length === 0 ? (
        <EmptyState icon={<Clapperboard className="size-5" />} title="No answers in this set">Answer some questions first.</EmptyState>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-7">
            {MOVE_ORDER.filter((k) => k !== 'omitted' || count.omitted).map((k) => (
              <div key={k} className={cn('rounded-xl p-2 text-center', MOVES[k].chip)} title={MOVES[k].meaning}>
                <p className="text-2xl" aria-hidden>{MOVES[k].emoji}</p>
                <p className="text-xl font-bold tabular-nums">{count[k]}</p>
                <p className="text-xs">{MOVES[k].label}</p>
              </div>
            ))}
          </div>
          <Card>
            <CardBody className="pt-4"><Timeline qs={qs} moves={moves} current={i} onPick={setCur} replay={replay} /></CardBody>
          </Card>
          <Card className="mt-4">
            <CardHeader
              title={`Question ${qs[i].position} of ${qs.length}`}
              action={<div className="flex gap-1"><Button size="sm" variant="secondary" onClick={() => setCur(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous question"><ArrowLeft className="size-4" /></Button><Button size="sm" variant="secondary" onClick={() => setCur(Math.min(qs.length - 1, i + 1))} disabled={i === qs.length - 1} aria-label="Next question"><ArrowRight className="size-4" /></Button></div>}
            />
            <CardBody className="pt-0"><Detail q={qs[i]} move={moves[i]} ctx={ctx} /></CardBody>
          </Card>
          <Autopsy qs={qs} moves={byId} replay={replay} />
          <p className="mt-3 text-xs text-muted">Only what MCAT OS recorded is shown. Flags, highlights and crossed-out choices are kept on the device where you took a timed test (from today on). Labels use AAMC pace ({PACE_SECONDS}s a question) and your confidence rating.</p>
        </>
      )}
    </>
  )
}
