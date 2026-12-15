import { BatteryMedium } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Card, CardBody, CardHeader, EmptyState, PageHeader, RateBar, Spinner, Stat } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { PracticeQuestion } from '@/data/types'
import { cn } from '@/lib/cn'
import { pctOf } from '@/lib/stats'
import {
  BREAK_MIN, endurance, isRight, MIN_BUCKET, MIN_SITTING, MIN_SITTINGS, pointChange, RUSHED_SECONDS, SITTING_GAP_MIN, verdictText,
  type Bucket, type Comparison, type Sitting,
} from './endurance'

const QUARTER_TINT = [
  { bar: 'bg-tint-5', soft: 'bg-tint-5-soft' },
  { bar: 'bg-tint-1', soft: 'bg-tint-1-soft' },
  { bar: 'bg-tint-2', soft: 'bg-tint-2-soft' },
  { bar: 'bg-tint-4', soft: 'bg-tint-4-soft' },
]

const secs = (b: Bucket) => (b.seconds.mean == null ? '—' : `${Math.round(b.seconds.mean)} s`)

/** How your accuracy, speed and guessing change as a sitting or full-length goes on. */
export function EndurancePage() {
  const q = useRepoQuery('endurance', (r) => r.listAnsweredPracticeQuestions())
  if (q.loading && !q.data) return <Spinner label="Loading your answers" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  return (
    <>
      <PageHeader
        title="Mental Endurance"
        description="How your answers change from the start of a sitting to the end: accuracy, speed, guessing, breaks and hard passages. Worked out only from your real answers, with the count behind every number."
      />
      <EnduranceView answered={q.data!} />
    </>
  )
}

function EnduranceView({ answered }: { answered: PracticeQuestion[] }) {
  const e = endurance(answered)

  if (e.all.length === 0) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<BatteryMedium className="size-6" />} title="No answers yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
            Answer practice questions in tutor or timed mode, or take a full-length. Each sitting of {MIN_SITTING}+ questions adds to this page.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }

  const longest = e.all.reduce((m, s) => (s.items.length > m.items.length ? s : m), e.all[0])
  const minutes = (s: Sitting) => Math.max(1, Math.round((s.end - s.start) / 60000))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="🪑 Sittings" value={e.all.length} sub={`${e.long.length} with ${MIN_SITTING}+ answers`} />
        <Stat label="🏃 Longest" value={`${longest.items.length} Qs`} sub={`${minutes(longest)} min`} />
        <Stat label="☕ Breaks taken" value={e.breaks.count} sub={`Gaps of ${BREAK_MIN}–${SITTING_GAP_MIN} min`} />
        <Stat label="📉 Faded sittings" value={e.declines.judged ? `${e.declines.dropped}/${e.declines.judged}` : null} sub="2nd half 15+ pts lower" emptyHint="Needs a sitting of 20+" />
      </div>

      {!e.enough && (
        <Card className="border-tint-2 bg-tint-2-soft">
          <CardBody className="space-y-2 pt-4">
            <p className="font-semibold text-ink">🔒 Trends unlock after {MIN_SITTINGS} sittings of {MIN_SITTING}+ questions</p>
            <div className="flex gap-1.5" aria-label={`${e.long.length} of ${MIN_SITTINGS} sittings`}>
              {Array.from({ length: MIN_SITTINGS }, (_, i) => (
                <span key={i} className={cn('h-3 flex-1 rounded-full', i < e.long.length ? 'bg-tint-2' : 'bg-surface')} />
              ))}
            </div>
            <p className="text-sm text-muted">
              You have {e.long.length}. Until then the numbers below are shown with their counts but not read as trends. A full-length, or a few 20–30 question sets in one go, fills this fastest.
            </p>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="🧭 Across a sitting, quarter by quarter" description={`Each sitting of ${MIN_SITTING}+ answers is cut into four equal parts. Bars show how often you were right; the thin line is the likely range. Figures appear at ${MIN_BUCKET}+ answers.`} />
        <CardBody className="grid gap-3 pt-0 sm:grid-cols-2 lg:grid-cols-4">
          {e.quarters.map((b, i) => (
            <div key={b.key} className={cn('rounded-xl p-3', QUARTER_TINT[i].soft)}>
              <RateBar label={<>{['🌅', '☀️', '🌤️', '🌙'][i]} {b.label}</>} p={b.accuracy} min={MIN_BUCKET} bar={QUARTER_TINT[i].bar} soft="bg-surface" />
              <dl className="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
                <Mini k="Per question" v={secs(b)} />
                <Mini k="🎲 Guessed" v={b.guessed.n ? pctOf(b.guessed.rate) : '—'} sub={b.guessed.n ? `of ${b.guessed.n}` : undefined} />
                <Mini k="⚡ Rushed" v={b.rushed.n ? pctOf(b.rushed.rate) : '—'} sub={b.rushed.n ? `of ${b.rushed.n}` : undefined} />
              </dl>
            </div>
          ))}
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <FaceOff title="🥊 First 20 vs last 20" description="Sittings of 40+ answers only (a full-length section is 53–59)." c={e.firstLast} better="You finish stronger than you start." worse="You fade: the last 20 are clearly weaker than the first 20." />
        <FaceOff title="🏁 Beginning vs end" description="First quarter vs last quarter of every sitting." c={e.beginEnd} better="Your last stretch is your best." worse="Accuracy clearly drops by the last quarter." />
        <FaceOff title="☕ Before vs after a break" description={`10 answers on each side of a ${BREAK_MIN}–${SITTING_GAP_MIN} minute gap (${e.breaks.count} break${e.breaks.count === 1 ? '' : 's'}).`} c={e.breaks} better="Breaks work for you: accuracy clearly rises after one." worse="You come back from breaks colder: warm up with an easy question first." />
        <FaceOff title="🌪️ After a hard passage" description={`The 5 answers after a passage where you missed half or more (${e.afterHard.hardPassages} so far), vs after one that went fine.`} c={e.afterHard} better="A hard passage doesn't shake you." worse="A hard passage carries over: reset (breathe, flag it, move on) before the next one." />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <Card>
          <CardHeader title="⏳ Accuracy by hour into the sitting" description="Hours since the first question of that sitting." />
          <CardBody className="space-y-3 pt-0">
            {e.byHour.map((b, i) => <RateBar key={b.key} label={b.label} p={b.accuracy} min={MIN_BUCKET} bar={QUARTER_TINT[i].bar} extra={b.seconds.n ? `${secs(b)} per question` : undefined} />)}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="🕰️ Accuracy by time of day" description="When the question was answered, in your time zone. Useful for picking the hour you sit the real exam." />
          <CardBody className="space-y-3 pt-0">
            {e.byClock.map((b, i) => <RateBar key={b.key} label={b.label} p={b.accuracy} min={MIN_BUCKET} bar={['bg-tint-6', 'bg-tint-10', 'bg-tint-3', 'bg-tint-9'][i]} />)}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="📖 Speed and guessing as you tire" description={`Seconds per question (all, and passage questions, which include reading time), plus how often you tapped 🎲 guessed or answered in under ${RUSHED_SECONDS} s.`} />
        <CardBody className="pt-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="py-1 pr-2 font-medium" />
                  {e.quarters.map((b, i) => <th key={b.key} className="px-2 py-1 text-center font-medium"><span className={cn('rounded-full px-2 py-0.5 text-ink', QUARTER_TINT[i].soft)}>{b.label}</span></th>)}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                <Row label="⏱️ Answering speed" cells={e.quarters.map((b) => ({ v: secs(b), n: b.seconds.n }))} />
                <Row label="📖 Passage questions" cells={e.reading.map((b) => ({ v: secs(b), n: b.seconds.n }))} />
                <Row label="🎲 Guessed" cells={e.quarters.map((b) => ({ v: pctOf(b.guessed.rate), n: b.guessed.n }))} />
                <Row label="⚡ Rushed" cells={e.quarters.map((b) => ({ v: pctOf(b.rushed.rate), n: b.rushed.n }))} />
              </tbody>
            </table>
          </div>
          <GuessTrend quarters={e.quarters} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="🧠 Concentration pattern" />
        <CardBody className="space-y-2 pt-0 text-sm">
          {e.dropOff ? (
            <p className="rounded-xl bg-tint-4-soft p-3 text-ink">
              📉 Your accuracy is clearly lower from about <strong>{e.dropOff.minute} minutes</strong> in: {pctOf(e.dropOff.after.accuracy.rate)} ({e.dropOff.after.accuracy.n} answers) vs {pctOf(e.dropOff.before.accuracy.rate)} in the first half hour ({e.dropOff.before.accuracy.n}). Try a 2-minute reset just before that mark, and build up longer timed blocks.
            </p>
          ) : (
            <p className="rounded-xl bg-tint-5-soft p-3 text-ink">No clear drop-off point yet. That means either your focus holds, or there aren't enough answers deep into long sittings to tell ({e.long.flatMap((s) => s.items).filter((i) => i.elapsedMin >= 60).length} answers past the first hour).</p>
          )}
          {e.declines.judged > 0 && (
            <p className="text-muted">{e.declines.dropped} of {e.declines.judged} sittings of 20+ answers had a second half at least 15 points below the first half.</p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="🧵 Your recent sittings" description="Each dot is one answer, in order: green right, red wrong. A gap marks a break. Timed tests are laid out by question order and the time you spent on each." />
        <CardBody className="space-y-3 pt-0">
          {[...e.all].reverse().slice(0, 8).map((s) => <Strip key={s.start} s={s} />)}
        </CardBody>
      </Card>
    </div>
  )
}

function Mini({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="rounded-lg bg-surface p-1.5">
      <dt className="text-muted">{k}</dt>
      <dd className="font-semibold text-ink tabular-nums">{v}</dd>
      {sub && <dd className="text-[10px] text-muted">{sub}</dd>}
    </div>
  )
}

function Row({ label, cells }: { label: string; cells: { v: string; n: number }[] }) {
  return (
    <tr className="border-t border-line">
      <th scope="row" className="py-1.5 pr-2 text-left font-medium text-ink">{label}</th>
      {cells.map((c, i) => (
        <td key={i} className="whitespace-nowrap px-1.5 py-1.5 text-center text-ink">
          {c.n ? c.v : '—'}
          <span className="block text-[10px] text-muted">{c.n ? `n=${c.n}` : ''}</span>
        </td>
      ))}
    </tr>
  )
}

function GuessTrend({ quarters }: { quarters: Bucket[] }) {
  const a = quarters[0].guessed
  const b = quarters[3].guessed
  if (a.n < MIN_BUCKET || b.n < MIN_BUCKET) return <p className="mt-2 text-xs text-muted">Guessing trends show once the first and last quarters each have {MIN_BUCKET}+ rated answers.</p>
  const up = b.low! > a.high!
  return (
    <p className={cn('mt-2 rounded-lg p-2 text-sm text-ink', up ? 'bg-tint-4-soft' : 'bg-surface-2')}>
      {up ? `🎲 You guess clearly more by the end (${pctOf(b.rate)} vs ${pctOf(a.rate)}). Late guesses are often fatigue, not content: practise longer timed blocks.` : `🎲 Guessing is about the same at the start (${pctOf(a.rate)}) and the end (${pctOf(b.rate)}).`}
    </p>
  )
}

function FaceOff({ title, description, c, better, worse }: { title: string; description: string; c: Comparison; better: string; worse: string }) {
  const change = pointChange(c)
  const tone = c.verdict === 'lower' ? 'bg-tint-4-soft' : c.verdict === 'higher' ? 'bg-tint-5-soft' : 'bg-surface-2'
  return (
    <Card>
      <CardHeader title={title} description={description} action={change != null && c.verdict !== 'too_few' ? <Badge tone={c.verdict === 'lower' ? 'danger' : c.verdict === 'higher' ? 'primary' : 'neutral'}>{change > 0 ? '+' : ''}{change} pts</Badge> : undefined} />
      <CardBody className="space-y-3 pt-0">
        <RateBar label={c.a.label} p={c.a.accuracy} min={MIN_BUCKET} bar="bg-tint-1" extra={c.a.seconds.n ? `${secs(c.a)} per question` : undefined} />
        <RateBar label={c.b.label} p={c.b.accuracy} min={MIN_BUCKET} bar="bg-tint-3" extra={c.b.seconds.n ? `${secs(c.b)} per question` : undefined} />
        <p className={cn('rounded-lg p-2 text-sm text-ink', tone)}>{verdictText(c, better, worse)}</p>
      </CardBody>
    </Card>
  )
}

function Strip({ s }: { s: Sitting }) {
  const right = s.items.filter(isRight).length
  const when = new Date(s.start).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
  const mins = Math.max(1, Math.round((s.end - s.start) / 60000))
  return (
    <div>
      <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
        <span className="font-medium text-ink">{when}</span>
        <span>{s.items.length} Qs · {mins} min · {pctOf(right / s.items.length)} right</span>
        {s.items.some((i) => i.timed) && <Badge>Timed</Badge>}
        {s.items.length < MIN_SITTING && <Badge>Too short to count</Badge>}
      </p>
      <div className="mt-1 flex flex-wrap items-center gap-[3px]" role="img" aria-label={`${right} of ${s.items.length} right, ${s.breaks} breaks`}>
        {s.items.map((i) => (
          <span key={i.q.id} className="flex items-center gap-[3px]">
            {i.afterBreak && <span className="mx-1 h-3 w-0.5 rounded bg-tint-6" title="Break" />}
            <span className={cn('size-2.5 rounded-full', i.q.is_correct ? 'bg-tint-5' : 'bg-tint-7')} title={`Q${i.index + 1}: ${i.q.is_correct ? 'right' : 'wrong'}${i.q.time_seconds != null ? `, ${i.q.time_seconds}s` : ''}`} />
          </span>
        ))}
      </div>
    </div>
  )
}

