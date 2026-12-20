import { Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { useData } from '@/data/DataProvider'
import { CARS_THEMES } from '@/features/exam/exam'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { carsBankIds, groupBankPassages } from './cars'
import { layeredSegments } from './evidence'
import { roundFromAi, saveRound } from './workshop'
import type { WorkshopPassage } from './workshopContent'

/** Chips to pick a passage: AI-made rounds (yours) and the built-in ones. */
export function PassagePicker({ passages, current, onPick, count }: { passages: WorkshopPassage[]; current: string; onPick(id: string): void; count(p: WorkshopPassage): string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Passage">
      {passages.map((p) => (
        <button key={p.id} type="button" role="radio" aria-checked={p.id === current} onClick={() => onPick(p.id)}
          className={cn('rounded-xl border px-3 py-1.5 text-left text-sm', p.id === current ? 'border-primary bg-primary-soft font-medium text-ink' : 'border-line text-muted hover:bg-surface-2 hover:text-ink')}>
          <span aria-hidden>{p.source === 'ai' ? '✨ ' : p.kind === 'humanities' ? '🎭 ' : '🌍 '}</span>{p.title}
          <span className="ml-1.5 text-xs text-muted">{count(p)}</span>
        </button>
      ))}
    </div>
  )
}

/** The passage, with lines to underline (e.g. the line that decides an answer). */
export function WorkshopPassageCard({ passage, marks = [] }: { passage: WorkshopPassage; marks?: string[] }) {
  return (
    <Card className="lg:sticky lg:top-4 lg:max-h-[80vh] lg:overflow-y-auto">
      <CardBody className="pt-5">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Passage</p>
        <h2 className="mb-2 font-semibold text-ink">{passage.title}</h2>
        <div className="whitespace-pre-wrap text-sm leading-relaxed text-ink">
          {layeredSegments(passage.text, [marks]).map((s, i) => (s.layers.length ? <mark key={i} className="rounded bg-tint-5-soft px-0.5 text-ink ring-1 ring-tint-5"><MathText text={s.text} /></mark> : <span key={i}><MathText text={s.text} /></span>))}
        </div>
        <p className="mt-3 text-[11px] text-muted">
          {passage.source === 'ai' ? 'Questions written by AI for this passage. Check them against the passage.' : 'Written for MCAT OS: original practice, not AAMC or publisher material.'}
        </p>
      </CardBody>
    </Card>
  )
}

/** Makes a new AI round: from a passage in your question files, or a new AI-written passage. Saved on this device. */
export function RoundMaker({ onMade }: { onMade(p: WorkshopPassage): void }) {
  const { repo } = useData()
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const ready = repo.kind === 'supabase'

  async function make(from: 'files' | 'ai') {
    setError(null)
    setStep(from === 'files' ? 'Finding a passage in your files…' : 'Writing a passage…')
    try {
      let passage: string | undefined
      if (from === 'files') {
        const [summaries, resources] = await Promise.all([repo.listBankSummaries(), repo.listResources()])
        const ids = carsBankIds(summaries, resources)
        if (!ids.length) throw new Error('No CARS passages found in your question files. Import CARS files in the Question Bank, or use an AI-written passage.')
        const all = groupBankPassages(await repo.getBankQuestions(ids))
        if (!all.length) throw new Error('Your CARS questions have no passage text to work from.')
        passage = all[Math.floor(Math.random() * all.length)].passage.slice(0, 8000)
        setStep('Writing scenarios and trap choices for it…')
      }
      const theme = CARS_THEMES[Math.floor(Math.random() * CARS_THEMES.length)]
      const r = await withAiRetry(() => repo.makeCarsDrill(passage ? { passage } : { theme }), { onStep: setStep })
      const round = roundFromAi({ passage_title: r.passage_title ?? (from === 'files' ? 'Passage from your files' : null), passage: r.passage, chair: r.chair, traps: r.traps }, `ai-${Date.now().toString(36)}`)
      if (!round) throw new Error('The AI’s answer had no usable questions. Try again.')
      saveRound(round)
      onMade(round)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => void make('files')} disabled={!ready || Boolean(step)} loading={step !== null}>
          <Sparkles className="size-4" /> New round from my files
        </Button>
        <Button size="sm" variant="ghost" onClick={() => void make('ai')} disabled={!ready || Boolean(step)}>
          ✨ New AI-written passage
        </Button>
        <span className="text-xs text-muted">{ready ? 'Uses a little AI credit; kept on this device.' : 'AI rounds need the synced version (Supabase). The built-in passages work here.'}</span>
      </div>
      {step && <p className="text-sm text-muted" role="status">{step}</p>}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
