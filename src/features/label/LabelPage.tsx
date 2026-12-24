import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, PageHeader, Spinner } from '@/components/ui'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { dueFacts, recordAnswer, strengthOf, tallyFacts, type RecallRecord } from '@/features/quick-recall/recall'
import { useRecallRecord } from '@/features/quick-recall/useRecallRecord'
import { cn } from '@/lib/cn'
import { Board, type Mode } from './Board'
import { diagramById, DIAGRAMS, GROUPS, LABEL_FACTS, type Diagram, type Part } from './diagrams'
import { DiagramFrame, DiagramView } from './DiagramView'

/** /label — blank diagrams to label from memory. */
export function LabelPage() {
  const [params, setParams] = useSearchParams()
  const learn = useLearnRecord()
  const off = learn.rec.look === true
  const { rec, loading, error, update, flush } = useRecallRecord(off)
  const diagram = diagramById(params.get('d'))

  if (loading || !learn.ready) return learn.error ? <Alert tone="error">{learn.error}</Alert> : <Spinner label="Loading the diagrams" />

  const notes = (
    <>
      {error && <Alert tone="error">{error}</Alert>}
      {off && <Alert tone="info">“Just looking around” is on, so this visit isn’t saved. <Link to="/learn" className="font-medium underline">Turn it off in Learn</Link></Alert>}
    </>
  )
  const due = new Set(dueFacts(rec).map((f) => f.id))

  if (diagram)
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Link to="/label" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" /> All diagrams</Link>
        <PageHeader title={`${diagram.emoji} ${diagram.title}`} description={diagram.about} />
        {notes}
        <Practice key={diagram.id} diagram={diagram} rec={rec} due={diagram.parts.filter((p) => due.has(p.fact.id))} onAnswer={(p, right) => update((r) => recordAnswer(r, p.fact, right))} onDone={() => flush()} />
      </div>
    )

  const dueCount = LABEL_FACTS.filter((f) => due.has(f.id)).length
  return (
    <div className="space-y-6">
      <PageHeader title="Label from Memory" description={`${DIAGRAMS.length} blank diagrams, ${LABEL_FACTS.length} labels. Drag the names in, or type them when you want it harder. What you miss comes back in your daily review.`} />
      {notes}
      {dueCount > 0 && <Alert tone="info">{dueCount} label{dueCount === 1 ? ' is' : 's are'} due today. They wait in <Link to="/flashcards" className="font-medium underline">Flashcards</Link>, or open a diagram marked “due”.</Alert>}
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="mb-2 text-lg font-bold text-ink">{g.title}</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {DIAGRAMS.filter((d) => d.group === g.id).map((d) => {
              const t = tallyFacts(rec, d.parts.map((p) => p.fact))
              const n = d.parts.filter((p) => due.has(p.fact.id)).length
              return (
                <button key={d.id} type="button" onClick={() => { setParams({ d: d.id }); window.scrollTo?.({ top: 0 }) }} className="flex flex-col overflow-hidden rounded-2xl border-2 border-line bg-surface text-left transition hover:-translate-y-0.5 hover:shadow-md">
                  <span className="flex h-36 w-full items-center justify-center p-2" aria-hidden><DiagramView diagram={d} className="max-h-full w-auto max-w-full" /></span>
                  <span className="flex flex-1 flex-col gap-1 border-t border-line p-3">
                    <span className="font-bold text-ink">{d.title}</span>
                    <span className="mt-auto text-xs text-muted">{t.seen ? `${t.known} of ${t.total} known` : `${t.total} labels`}{n > 0 && <span className="font-semibold text-accent"> · {n} due</span>}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden><span className="block h-full rounded-full bg-tint-5" style={{ width: `${(t.known / t.total) * 100}%` }} /></span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      <p className="text-xs text-muted">A label counts as known when you got it right the last two times, here or in Flashcards. Your latest answer to each label counts as Recall in your Brain Model. The drawings are simplified and were made for MCAT OS; colors and sizes are not to scale.</p>
    </div>
  )
}

function Practice({ diagram, rec, due, onAnswer, onDone }: { diagram: Diagram; rec: RecallRecord; due: Part[]; onAnswer: (p: Part, right: boolean) => void; onDone: () => void }) {
  const [round, setRound] = useState<{ n: number; mode: Mode; asked: Part[] } | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const start = (mode: Mode, asked: Part[]) => setRound((r) => ({ n: (r?.n ?? 0) + 1, mode, asked }))

  if (round)
    return (
      <Board
        key={round.n}
        diagram={diagram}
        mode={round.mode}
        asked={round.asked}
        onAnswer={onAnswer}
        onDone={onDone}
        onAgain={() => start(round.mode, diagram.parts)}
        onMissed={(parts) => start(round.mode, parts)}
        onQuit={() => {
          onDone()
          setRound(null)
        }}
      />
    )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => start('drag', diagram.parts)}>🧲 Drag the labels</Button>
        <Button variant="secondary" onClick={() => start('type', diagram.parts)}>⌨️ Type them</Button>
        {due.length > 0 && due.length < diagram.parts.length && <Button variant="secondary" onClick={() => start('type', due)}>🎯 Only the {due.length} due</Button>}
      </div>
      <div className="gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <DiagramFrame diagram={diagram}>
          <DiagramView diagram={diagram} state={() => 'given'} selected={open} />
        </DiagramFrame>
        <section aria-labelledby="parts" className="mt-4 lg:mt-0">
          <h2 id="parts" className="mb-2 font-bold text-ink">Look it over first</h2>
          <ul className="space-y-1">
            {diagram.parts.map((p) => {
              const s = strengthOf(rec, p.fact)
              return (
                <li key={p.id}>
                  <button type="button" aria-pressed={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)} className={cn('min-h-11 w-full rounded-xl px-3 py-2 text-left text-sm', open === p.id ? 'bg-primary-soft' : 'hover:bg-surface-2')}>
                    <span className="font-semibold text-ink">{p.name}</span>
                    {s !== 'new' && <span className={cn('ml-1.5', s === 'known' ? 'text-tint-5' : 'text-danger')} role="img" aria-label={s === 'known' ? 'Known' : 'Shaky'}>{s === 'known' ? '✓' : '✗'}</span>}
                    <span className="block text-muted">{p.clue}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
