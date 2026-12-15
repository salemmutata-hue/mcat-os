import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, MicButton, Textarea } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { useData } from '@/data/DataProvider'
import type { Citation, ClassMessage, Notebook, RecallCheck, StudentLevel, StudentMove, TeachSource } from '@/data/types'
import { gatherSources, type SourceRange } from '@/features/notebooks/sources'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { RecallResult } from './ExplainBack'
import { CLASS_TURNS, classTranscript, ladderFor, LEVELS, markLadder, MOVES } from './personas'
import { explainBack, newTutorNotebook } from './tutor'

const LEVEL_KEY = 'mcat-os:teach-level'

/**
 * Teach Me, Professor Salem: the roles flip. You teach a topic and an AI
 * student (a 10-year-old, an undergrad or an MCAT examiner) asks clarifying
 * questions, pushes back on gaps and asks for examples. At the end, the report
 * card is the Explain it back check of everything you taught, against your own
 * read pages.
 */
export function TeachMe({ notebook, ranges, readable, onCite, sleep }: {
  notebook: Notebook | null
  ranges: SourceRange[]
  readable: boolean
  onCite: (c: Citation) => void
  sleep?: (ms: number) => Promise<void>
}) {
  const { repo, invalidate } = useData()
  const [level, setLevel] = useState<StudentLevel>(() => (LEVELS.find((l) => l.id === localStorage.getItem(LEVEL_KEY))?.id ?? 'kid'))
  const [topic, setTopic] = useState('')
  const [draft, setDraft] = useState('')
  const [history, setHistory] = useState<ClassMessage[]>([])
  const [moves, setMoves] = useState<StudentMove[]>([])
  const [clarity, setClarity] = useState<number | null>(null)
  const [sources, setSources] = useState<TeachSource[] | null>(null)
  const [done, setDone] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<{ recall: RecallCheck; citations: Citation[]; notCovered: string } | null>(null)
  const [, setLadderTick] = useState(0)
  const end = useRef<HTMLDivElement>(null)

  const l = LEVELS.find((x) => x.id === level)!
  const t = tint(l.tint)
  const started = history.length > 0
  const taught = history.filter((h) => h.role === 'teacher').length
  const left = Math.max(0, CLASS_TURNS - taught)

  const ladder = ladderFor(topic)
  useEffect(() => {
    if (history.length) end.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [history.length, done])

  function pickLevel(id: StudentLevel) {
    setLevel(id)
    localStorage.setItem(LEVEL_KEY, id)
  }

  async function teach() {
    const text = draft.trim()
    if (!topic.trim()) return setError('Name the topic you are teaching.')
    if (text.length < (started ? 2 : 20)) return setError(started ? 'Write or say your answer first.' : 'Start with a few sentences of explanation.')
    setError(null)
    const next = [...history, { role: 'teacher' as const, text }]
    setHistory(next)
    setDraft('')
    setStep('The student is thinking…')
    try {
      let refs = sources
      if (refs === null) {
        refs = []
        if (readable) {
          setStep('Opening your books (only the student peeks)…')
          refs = (await gatherSources(repo, ranges, `${topic} ${text.slice(0, 300)}`).catch(() => ({ sources: [] as TeachSource[] }))).sources.slice(0, 8)
        }
        setSources(refs)
      }
      setStep(`${l.student} is thinking…`)
      const { turn } = await withAiRetry(() => repo.student({ topic: topic.trim(), level, history: next, sources: refs! }), { sleep, onStep: setStep })
      const after = [...next, { role: 'student' as const, text: turn.message }]
      setHistory(after)
      setMoves((m) => [...m, turn.move])
      if (turn.clarity != null) setClarity(turn.clarity)
      if (turn.done) await finish(after)
    } catch (e) {
      // Put the explanation back so nothing typed is lost.
      setHistory(history)
      setDraft(text)
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  async function finish(all: ClassMessage[]) {
    setDone(true)
    markLadder(topic, level)
    setLadderTick((n) => n + 1)
    try {
      setStep('Saving the class to your tutor chat…')
      const nb = notebook ?? (await repo.createNotebook(newTutorNotebook()))
      await repo.createNotebookItem({ notebook_id: nb.id, kind: 'question', body: `🎓 Teach Me, Professor Salem (to ${l.who}): ${topic.trim()}`.slice(0, 100000) })
      await repo.createNotebookItem({ notebook_id: nb.id, kind: 'answer', body: classTranscript(level, all).slice(0, 100000), data: { teach_me: { level, clarity } } })
      invalidate()
    } catch (e) {
      setError(`The class finished but could not be saved: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  async function reportCard() {
    setError(null)
    setStep('Starting…')
    try {
      const nb = notebook ?? (await repo.createNotebook(newTutorNotebook()))
      const said = history.filter((h) => h.role === 'teacher').map((h) => h.text).join('\n\n').slice(0, 4000)
      setReport(await explainBack(repo, { notebook: nb, topic, explanation: said, ranges }, setStep, sleep))
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  function reset(keepTopic: boolean, nextLevel?: StudentLevel) {
    setHistory([])
    setMoves([])
    setClarity(null)
    setDone(false)
    setReport(null)
    setError(null)
    setDraft('')
    if (!keepTopic) {
      setTopic('')
      setSources(null)
    }
    if (nextLevel) pickLevel(nextLevel)
  }

  const nextLevel = LEVELS.find((x) => !ladder.includes(x.id) && x.id !== level)

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="🎓 Teach Me, Professor Salem"
          description="You're the professor now. Pick a student, teach them a topic out loud or typed, and they'll ask questions, push back on gaps and beg for examples. If you can teach it, you know it."
        />
        <CardBody className="space-y-4 pt-0">
          <div role="radiogroup" aria-label="Who are you teaching?" className="grid gap-2 sm:grid-cols-3">
            {LEVELS.map((x) => {
              const xt = tint(x.tint)
              const on = level === x.id
              return (
                <button
                  key={x.id} type="button" role="radio" aria-checked={on} disabled={started && !done}
                  onClick={() => pickLevel(x.id)}
                  className={cn('relative flex items-start gap-3 rounded-2xl border-2 p-3 text-left transition disabled:opacity-60', on ? cn(xt.soft, xt.border) : 'border-line bg-surface hover:border-primary/40')}
                >
                  <span aria-hidden className={cn('grid size-12 shrink-0 place-items-center rounded-full text-2xl', on ? 'bg-surface' : xt.soft)}>{x.emoji}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-ink">{x.student}</span>
                    <span className="block text-xs font-medium text-muted">{x.who}</span>
                    <span className="mt-1 block text-xs text-muted">{x.blurb}</span>
                  </span>
                  {ladder.includes(x.id) && <span className="absolute right-2 top-2 text-xs" title="You taught this level">✅</span>}
                </button>
              )
            })}
          </div>
          <Field label="Topic you're teaching" hint={topic.trim() ? `Levels taught for this topic: ${ladder.length}/3${ladder.length === 3 ? ' 🏆 all three!' : ''}` : 'Teach the same topic at all three levels to really own it.'}>
            {(id) => <Input id={id} value={topic} maxLength={200} disabled={started && !done} placeholder="e.g. How the sodium-potassium pump works" onChange={(e) => setTopic(e.target.value)} />}
          </Field>
          {!readable && <Alert tone="info">No read books in this scope, so the student will judge your teaching with general MCAT knowledge, and the report card (which checks against your pages) won't be available.</Alert>}
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <div className={cn('flex flex-wrap items-center gap-3 border-b border-line px-4 py-3', t.soft)}>
          <span aria-hidden className="grid size-11 place-items-center rounded-full bg-surface text-2xl shadow-sm">{l.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">{l.student} <span className="font-normal text-muted">· {l.who}</span></p>
            <p className="text-xs text-muted">{done ? 'Class dismissed 🔔' : started ? `${left} more explanation${left === 1 ? '' : 's'} before class ends` : 'Waiting for the professor…'}</p>
          </div>
          <div className="w-full sm:w-auto sm:text-right">
            <div className="flex gap-0.5 sm:justify-end" role="img" aria-label={clarity == null ? 'Clarity: not rated yet' : `Clarity so far: ${clarity} of 4 (AI's sense)`}>
              {[1, 2, 3, 4].map((i) => (
                <span key={i} aria-hidden className={cn('text-lg transition', clarity != null && i <= clarity ? '' : 'opacity-25 grayscale')}>💡</span>
              ))}
            </div>
            <p className="text-[11px] text-muted">How clear it is to {l.student} (AI's sense)</p>
          </div>
        </div>
        <CardBody className="space-y-3">
          {!started && (
            <p className="rounded-xl border-2 border-dashed border-line p-4 text-center text-sm text-muted">
              <span className="block text-3xl" aria-hidden>🧑‍🏫</span>
              The chalkboard is yours. Close your books and start explaining. {l.student} will jump in with questions.
            </p>
          )}
          <ol className="space-y-3" aria-label="Class">
            {history.map((h, i) => {
              const move = h.role === 'student' ? moves[Math.floor(i / 2)] : undefined
              return h.role === 'teacher' ? (
                <li key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm text-primary-ink whitespace-pre-wrap">
                  <span className="sr-only">You: </span>{h.text}
                </li>
              ) : (
                <li key={i} className="flex max-w-[90%] items-start gap-2">
                  <span aria-hidden className={cn('grid size-8 shrink-0 place-items-center rounded-full text-lg', t.soft)}>{l.emoji}</span>
                  <div className={cn('rounded-2xl rounded-bl-sm border-2 bg-surface px-4 py-2 text-sm text-ink', t.border)}>
                    {move && <span className={cn('mb-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold', t.soft, t.ink)}>{MOVES[move].emoji} {MOVES[move].label}</span>}
                    <p className="whitespace-pre-wrap"><span className="sr-only">{l.student}: </span>{h.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
          <div ref={end} />

          {error && <Alert tone="error">{error}</Alert>}

          {!done ? (
            <div className="space-y-2">
              <Textarea
                aria-label={started ? `Answer ${l.student}` : 'Your explanation'}
                value={draft} maxLength={3000} className="min-h-28"
                placeholder={started ? `Answer ${l.student}…` : `Teach ${l.student} about your topic, like it's their first time…`}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="flex flex-wrap items-center gap-2">
                <MicButton onText={(x) => setDraft((d) => (d ? `${d} ${x}` : x))} label="Say it out loud" />
                <Button onClick={() => void teach()} loading={step !== null} disabled={step !== null || !draft.trim() || !topic.trim()}>
                  {started ? 'Answer' : 'Start class'}
                </Button>
                {started && step === null && <Button variant="ghost" onClick={() => void finish(history)}>End class now</Button>}
                {step && <span className="text-sm text-muted">{step}</span>}
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border-2 border-dashed border-line p-4">
              <p className="text-sm font-semibold text-ink">🔔 Class dismissed. Saved in your tutor chat.</p>
              <div className="flex flex-wrap gap-2" aria-label="Levels taught">
                {LEVELS.map((x) => (
                  <span key={x.id} className={cn('rounded-full px-3 py-1 text-xs font-semibold', ladder.includes(x.id) ? cn(tint(x.tint).soft, tint(x.tint).ink) : 'bg-surface-2 text-muted')}>
                    {ladder.includes(x.id) ? '✅' : '○'} {x.emoji} {x.who}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!report && <Button onClick={() => void reportCard()} loading={step !== null} disabled={step !== null || !readable}>📋 Get my report card</Button>}
                {nextLevel && <Button variant="secondary" onClick={() => reset(true, nextLevel.id)}>{nextLevel.emoji} Now teach it to {nextLevel.who}</Button>}
                <Button variant="ghost" onClick={() => reset(false)}>New topic</Button>
                {step && <span className="text-sm text-muted">{step}</span>}
              </div>
              {report && (
                <div className="rounded-xl bg-surface p-3">
                  <h3 className="mb-2 font-semibold text-ink">📋 Report card <span className="text-xs font-normal text-muted">(everything you taught, checked against your own pages)</span></h3>
                  <RecallResult result={report} onCite={onCite} />
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
