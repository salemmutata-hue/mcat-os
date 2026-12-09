import { ArrowDown, Repeat2 } from 'lucide-react'
import { useState } from 'react'
import type { Citation, StudyGuide } from '@/data/types'
import { cn } from '@/lib/cn'
import { Quiz } from './Quiz'
import { SourceChips } from './SourceChips'
import { tint } from './tints'
import { mathToText } from '@/lib/math'
import { MathText } from './MathText'

/** A colourful study guide: idea cards, flip-cards for terms, step-by-step processes, and a self-test. */
export function StudyGuideView({ guide, citations, onCite }: { guide: StudyGuide; citations: Citation[]; onCite: (c: Citation) => void }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set())
  const allFlipped = guide.terms.length > 0 && flipped.size === guide.terms.length
  const flip = (i: number) => setFlipped((s) => {
    const next = new Set(s)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    return next
  })

  return (
    <div className="space-y-6">
      {guide.ideas.length > 0 && (
        <section aria-label="Key ideas" className="space-y-2">
          <h3 className="font-serif text-base font-semibold text-ink">✨ Key ideas</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {guide.ideas.map((idea, i) => {
              const t = tint(i)
              return (
                <article key={i} className={cn('rounded-xl border-t-4 p-3', t.soft, t.border)}>
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <span className="text-xl" aria-hidden>{idea.emoji}</span>
                    <span className={t.ink}><MathText text={idea.heading} /></span>
                  </p>
                  <p className="mt-1 text-sm text-ink"><MathText text={idea.text} /></p>
                  <SourceChips className="mt-1.5" sources={idea.sources} citations={citations} onCite={onCite} />
                </article>
              )
            })}
          </div>
        </section>
      )}

      {guide.terms.length > 0 && (
        <section aria-label="Key terms" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-base font-semibold text-ink">🃏 Key terms</h3>
            <button
              className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
              onClick={() => setFlipped(allFlipped ? new Set() : new Set(guide.terms.map((_, i) => i)))}
            >
              <Repeat2 className="size-3.5" aria-hidden /> {allFlipped ? 'Hide all definitions' : 'Show all definitions'}
            </button>
          </div>
          <p className="text-xs text-muted">Say the definition to yourself, then tap the card to check.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {guide.terms.map((term, i) => {
              const t = tint(i)
              const back = flipped.has(i)
              return (
                <button
                  key={i}
                  onClick={() => flip(i)}
                  aria-pressed={back}
                  aria-label={back ? `${mathToText(term.term)}: ${mathToText(term.definition)}` : `${mathToText(term.term)}, tap to see the definition`}
                  className={cn(
                    'flex min-h-24 flex-col justify-between rounded-xl border-2 p-3 text-left transition-colors',
                    t.border,
                    back ? 'bg-surface' : t.soft,
                  )}
                >
                  {back ? (
                    <>
                      <span className="text-xs font-semibold text-muted"><MathText text={term.term} /></span>
                      <span className="mt-1 text-sm text-ink"><MathText text={term.definition} /></span>
                      <SourceChips className="mt-1" sources={term.sources} citations={citations} onCite={onCite} />
                    </>
                  ) : (
                    <>
                      <span className={cn('text-base font-bold', t.ink)}><MathText text={term.term} /></span>
                      <span className="mt-2 text-[11px] text-muted">Tap to flip</span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      )}

      {guide.processes.map((p, pi) => (
        <section key={pi} aria-label={p.name} className="space-y-2">
          <h3 className="font-serif text-base font-semibold text-ink">🔁 <MathText text={p.name} /></h3>
          <ol className="space-y-1">
            {p.steps.map((step, i) => {
              const t = tint(pi + i)
              return (
                <li key={i}>
                  <div className={cn('flex items-start gap-3 rounded-lg p-2', t.soft)}>
                    <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold text-primary-ink', t.bg)}>{i + 1}</span>
                    <span className="pt-1 text-sm text-ink"><MathText text={step} /></span>
                  </div>
                  {i < p.steps.length - 1 && <ArrowDown className="mx-auto my-0.5 size-4 text-muted" aria-hidden />}
                </li>
              )
            })}
          </ol>
          <SourceChips sources={p.sources} citations={citations} onCite={onCite} />
        </section>
      ))}

      <Quiz items={guide.quiz} citations={citations} onCite={onCite} title="Self-test" />
    </div>
  )
}
