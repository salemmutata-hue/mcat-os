import { ArrowRight, ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { pct } from '@/features/analytics/analysis'
import { LETTERS } from '@/features/practice-sets/generate'
import { cn } from '@/lib/cn'
import { allPassages, CARS_TRAPS, carsTrap, loadRounds, sortDeck, trapStats, weakestTrap, type CarsTrapId, type TrapData } from './workshop'
import { PassagePicker, RoundMaker, WorkshopPassageCard } from './WorkshopShared'
import type { TrapQuestion, WorkshopPassage } from './workshopContent'

type Mode = 'question' | 'sort'
type Call = CarsTrapId | 'valid'

/** CARS trap training: full questions where you name every wrong choice's trap, and a quick trap sorter. */
export function TrapTrainingPage({ rand }: { rand?: () => number }) {
  const [rounds, setRounds] = useState(loadRounds)
  const passages = allPassages(rounds).filter((p) => p.traps.length > 0)
  const log = useRepoQuery('training:cars_trap', (r) => r.listTraining('cars_trap'))
  const stats = trapStats(log.data ?? [])
  const weakest = weakestTrap(stats.rows)
  const [mode, setMode] = useState<Mode>('question')
  const [pid, setPid] = useState(passages[0].id)
  const passage = passages.find((p) => p.id === pid) ?? passages[0]

  return (
    <>
      <PageHeader title="🪤 CARS trap training" description={<>The seven ways CARS wrong answers are built. Pick the supported answer, then name the trap in every other choice, or sort single choices fast. · <Link to="/cars" className="text-primary hover:underline">CARS Trainer</Link></>} />
      <TrapLegend />
      <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Questions done" value={stats.questions || null} sub={stats.questions ? `${pct(stats.right / stats.questions)} answered right` : undefined} emptyHint="None yet" />
        <Stat label="Traps named right" value={(() => { const seen = stats.rows.reduce((n, r) => n + r.seen, 0); return seen ? pct(stats.rows.reduce((n, r) => n + r.spotted, 0) / seen) : null })()} sub={`${stats.rows.reduce((n, r) => n + r.seen, 0)} wrong choices named`} emptyHint="None yet" />
        <Stat label="Supported answers spotted" value={stats.validSeen ? pct(stats.validSpotted / stats.validSeen) : null} sub={stats.validSeen ? `${stats.validSpotted} of ${stats.validSeen} in the sorter` : undefined} emptyHint="Try the sorter" />
        <Stat label="Weakest trap" value={weakest ? `${carsTrap(weakest.trap).emoji} ${carsTrap(weakest.trap).label}` : null} sub={weakest ? `${weakest.fell} fall${weakest.fell === 1 ? '' : 's'} · spotted ${weakest.spotted}/${weakest.seen}` : undefined} emptyHint="Needs a few answers" />
      </div>
      {log.error && <Alert tone="error" className="mb-4">Could not load your trap log: {log.error.message}</Alert>}
      {stats.rows.some((r) => r.seen > 0 || r.fell > 0) && <TrapTable stats={stats.rows} />}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Mode">
        {([['question', '🎯 Full questions'], ['sort', '🗂️ Trap sorter']] as const).map(([m, label]) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
            className={cn('rounded-full border px-4 py-1.5 text-sm', mode === m ? 'border-transparent bg-primary text-primary-ink font-medium' : 'border-line text-muted hover:bg-surface-2')}>
            {label}
          </button>
        ))}
      </div>

      {mode === 'question' ? (
        <>
          <Card className="mb-4">
            <CardBody className="space-y-3 pt-5">
              <PassagePicker passages={passages} current={passage.id} onPick={setPid} count={(p) => `${p.traps.length} q`} />
              <RoundMaker onMade={(p) => { setRounds(loadRounds()); setPid(p.id) }} />
            </CardBody>
          </Card>
          <QuestionDrill key={passage.id} passage={passage} onSaved={log.reload} />
        </>
      ) : (
        <Sorter passages={passages} focus={weakest?.trap ?? null} onSaved={log.reload} rand={rand} />
      )}
    </>
  )
}

function TrapLegend() {
  const [open, setOpen] = useState<CarsTrapId | null>(null)
  const t = open ? carsTrap(open) : null
  return (
    <Card>
      <CardBody className="space-y-2 pt-5">
        <div className="flex flex-wrap gap-1.5">
          {CARS_TRAPS.map((x) => (
            <button key={x.id} type="button" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)} className={cn('rounded-full px-3 py-1 text-xs font-medium', x.tint, open === x.id && 'ring-2 ring-primary/40')}>
              {x.emoji} {x.label}
            </button>
          ))}
        </div>
        {t ? (
          <p className="rounded-lg bg-surface-2 px-3 py-2 text-sm text-ink"><strong>{t.emoji} {t.label}:</strong> {t.looks} <span className="text-muted">Test: {t.test}</span></p>
        ) : (
          <p className="text-xs text-muted">Tap a trap to see what it looks like and how to test for it.</p>
        )}
      </CardBody>
    </Card>
  )
}

function TrapTable({ stats }: { stats: ReturnType<typeof trapStats>['rows'] }) {
  return (
    <Card className="mb-4">
      <CardHeader title="Your traps" icon={<ShieldAlert className="size-4" />} description="Spotted = wrong choices you named correctly. Fell for = times you picked a choice built on that trap. Counts only from your answers here." />
      <CardBody className="pt-0">
        <ul className="grid gap-2 sm:grid-cols-2">
          {stats.map((r) => {
            const t = carsTrap(r.trap)
            return (
              <li key={r.trap} className="rounded-xl border border-line p-3">
                <p className="text-sm font-medium text-ink">{t.emoji} {t.label}</p>
                <div className="mt-1 h-2 rounded-full bg-surface-2" role="img" aria-label={r.seen ? `Spotted ${r.spotted} of ${r.seen}` : 'Not seen yet'}>
                  {r.seen > 0 && <div className={cn('h-2 rounded-full', t.bar)} style={{ width: `${Math.max(4, (r.spotted / r.seen) * 100)}%` }} />}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {r.seen ? `Spotted ${r.spotted}/${r.seen}` : 'Not named yet'}{r.fell ? ` · fell for it ${r.fell}×` : ''}
                  {r.confusedWith && r.seen > r.spotted ? ` · often called “${r.confusedWith === 'valid' ? 'supported' : carsTrap(r.confusedWith).label}”` : ''}
                </p>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}

/** Chips to name a choice: one of the seven traps, or "supported". */
function CallChips({ value, onChange, label, disabled, withValid = false }: { value: Call | undefined; onChange(c: Call): void; label: string; disabled?: boolean; withValid?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={label}>
      {withValid && (
        <button type="button" role="radio" aria-checked={value === 'valid'} disabled={disabled} onClick={() => onChange('valid')}
          className={cn('rounded-full border px-2.5 py-1 text-xs', value === 'valid' ? 'border-primary bg-primary-soft font-semibold text-ink' : 'border-line text-muted hover:text-ink')}>
          ✅ Supported
        </button>
      )}
      {CARS_TRAPS.map((t) => (
        <button key={t.id} type="button" role="radio" aria-checked={value === t.id} disabled={disabled} onClick={() => onChange(t.id)}
          className={cn('rounded-full border px-2.5 py-1 text-xs', value === t.id ? cn('border-transparent font-semibold ring-2 ring-primary/40', t.tint) : 'border-line text-muted hover:text-ink')}>
          {t.emoji} {t.label}
        </button>
      ))}
    </div>
  )
}

function QuestionDrill({ passage, onSaved }: { passage: WorkshopPassage; onSaved(): void }) {
  const { repo } = useData()
  const [index, setIndex] = useState(0)
  const q: TrapQuestion = passage.traps[Math.min(index, passage.traps.length - 1)]
  const [answer, setAnswer] = useState<number | null>(null)
  const [calls, setCalls] = useState<Record<number, Call>>({})
  const [checked, setChecked] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supported = q.choices.findIndex((c) => c.trap === null)
  const wrong = q.choices.map((c, i) => ({ c, i })).filter(({ i }) => i !== answer)
  const ready = answer !== null && wrong.every(({ i }) => calls[i])

  function check() {
    if (!ready || answer === null) return
    setChecked(true)
    const data: TrapData = {
      itemId: q.id,
      passageId: passage.id,
      mode: 'question',
      right: answer === supported,
      fellFor: q.choices[answer].trap,
      calls: wrong.map(({ c, i }) => ({ actual: c.trap, called: calls[i] === 'valid' ? null : (calls[i] as CarsTrapId) })),
      source: passage.source,
    }
    repo.createTraining({ kind: 'cars_trap', question_ref: q.id, data: { ...data } }).then(onSaved).catch((e: unknown) => setError(`Not saved to your log: ${e instanceof Error ? e.message : String(e)}`))
  }

  function next() {
    setIndex(index + 1)
    setAnswer(null)
    setCalls({})
    setChecked(false)
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
      <WorkshopPassageCard passage={passage} />
      <Card>
        <CardHeader title={`Question ${index + 1} of ${passage.traps.length}`} description={answer === null ? 'Step 1: pick the answer the passage supports.' : checked ? 'How you did:' : 'Step 2: name the trap in each other choice.'} />
        <CardBody className="space-y-3 pt-0">
          <p className="font-medium text-ink">{q.stem}</p>
          <ul className="space-y-2">
            {q.choices.map((c, i) => {
              const mine = answer === i
              const trap = c.trap ? carsTrap(c.trap) : null
              const call = calls[i]
              const callRight = checked && !mine && (call === 'valid' ? c.trap === null : call === c.trap)
              return (
                <li key={i} className={cn('rounded-lg border p-3 text-sm', checked ? (c.trap === null ? 'border-primary bg-primary-soft' : mine ? 'border-danger bg-danger-soft' : 'border-line') : mine ? 'border-primary' : 'border-line')}>
                  <button type="button" disabled={answer !== null} onClick={() => setAnswer(i)} className="flex w-full items-start gap-2 text-left text-ink disabled:cursor-default">
                    <span className="font-semibold">{LETTERS[i]}.</span><span className="flex-1">{c.text}</span>
                    {mine && <span className="shrink-0 text-xs font-medium text-primary">Your answer</span>}
                  </button>
                  {answer !== null && !mine && !checked && <div className="mt-2"><CallChips label={`Trap in choice ${LETTERS[i]}`} value={call} onChange={(v) => setCalls({ ...calls, [i]: v })} withValid /></div>}
                  {checked && (
                    <p className="mt-2 text-xs text-ink">
                      {trap ? <span className={cn('mr-1 rounded-full px-2 py-0.5 font-medium', trap.tint)}>{trap.emoji} {trap.label}</span> : <span className="mr-1 rounded-full bg-primary-soft px-2 py-0.5 font-medium text-primary">✅ Supported</span>}
                      {!mine && (callRight ? '· you named it ✓ ' : `· you said ${call === 'valid' ? 'supported' : carsTrap(call as CarsTrapId).label} ✗ `)}
                      <span className="text-muted">{c.why}</span>
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
            {answer !== null && !checked && <Button variant="ghost" onClick={() => { setAnswer(null); setCalls({}) }}>Change answer</Button>}
            {!checked && <Button onClick={check} disabled={!ready}>{answer === null ? 'Pick an answer' : ready ? 'Check' : `Name ${wrong.filter(({ i }) => !calls[i]).length} more`}</Button>}
            {checked && index < passage.traps.length - 1 && <Button onClick={next}>Next question <ArrowRight className="size-4" /></Button>}
            {checked && index === passage.traps.length - 1 && <span className="text-sm text-muted">Passage done. Pick another above.</span>}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

/** One choice at a time: name its trap (or say it's supported). Your weakest trap comes up first. */
function Sorter({ passages, focus, onSaved, rand }: { passages: WorkshopPassage[]; focus: CarsTrapId | null; onSaved(): void; rand?: () => number }) {
  const { repo } = useData()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deck = useMemo(() => sortDeck(passages, focus, rand), [])
  const [i, setI] = useState(0)
  const [call, setCall] = useState<Call | null>(null)
  const [score, setScore] = useState({ n: 0, right: 0 })
  const [error, setError] = useState<string | null>(null)
  const card = deck[i % deck.length]
  const truth: Call = card.choice.trap ?? 'valid'

  function pick(c: Call) {
    if (call) return
    setCall(c)
    setScore({ n: score.n + 1, right: score.right + (c === truth ? 1 : 0) })
    const data: TrapData = { itemId: card.key, passageId: card.passage.id, mode: 'sort', calls: [{ actual: card.choice.trap, called: c === 'valid' ? null : c }], source: card.passage.source }
    repo.createTraining({ kind: 'cars_trap', question_ref: card.key, data: { ...data } }).then(onSaved).catch((e: unknown) => setError(`Not saved to your log: ${e instanceof Error ? e.message : String(e)}`))
  }

  const t = card.choice.trap ? carsTrap(card.choice.trap) : null
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
      <WorkshopPassageCard passage={card.passage} />
      <Card>
        <CardHeader title="🗂️ Trap sorter" description={`${score.n ? `${score.right}/${score.n} this round · ` : ''}${focus ? `Starting with your weakest: ${carsTrap(focus).label}.` : 'Mixed traps.'}`} />
        <CardBody className="space-y-3 pt-0">
          <p className="text-sm text-muted">{card.question.stem}</p>
          <p className="rounded-xl border-2 border-dashed border-line p-4 text-ink">{card.choice.text}</p>
          <CallChips label="This choice is" value={call ?? undefined} onChange={pick} disabled={Boolean(call)} withValid />
          {call && (
            <p className={cn('rounded-lg px-3 py-2 text-sm', call === truth ? 'bg-tint-5-soft text-ink' : 'bg-tint-4-soft text-ink')}>
              {call === truth ? '🎯 Right: ' : `Not quite: it’s ${t ? `${t.emoji} ${t.label}` : '✅ supported'}. `}
              {card.choice.why}
            </p>
          )}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex justify-end border-t border-line pt-3">
            <Button onClick={() => { setI(i + 1); setCall(null) }} disabled={!call}>Next choice <ArrowRight className="size-4" /></Button>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
