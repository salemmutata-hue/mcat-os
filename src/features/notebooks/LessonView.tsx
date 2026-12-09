import { ArrowDown, ArrowRight, Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui'
import type { Citation, Lesson, LessonStep, LessonVisual } from '@/data/types'
import { cn } from '@/lib/cn'
import { Markdown } from './Markdown'
import { MathText, TeX } from './MathText'
import { Quiz } from './Quiz'
import { SourceChips } from './SourceChips'
import { tint } from './tints'

/**
 * "Teach me" as an interactive lesson: one small step at a time, each with a
 * picture (a flow, a cycle, a side-by-side comparison or a formula) and a
 * quick multiple-choice check, then the key takeaways and a self-test.
 */
export function LessonView({ lesson, citations, onCite }: { lesson: Lesson; citations: Citation[]; onCite: (c: Citation) => void }) {
  const [at, setAt] = useState(0)
  const [picks, setPicks] = useState<Map<number, number>>(new Map())
  const steps = lesson.steps
  const done = at >= steps.length
  const checks = steps.filter((s) => s.check).length
  const firstTry = steps.filter((s, i) => s.check && picks.get(i) === s.check.answer).length

  return (
    <div className="space-y-4">
      {lesson.hook.text && at === 0 && (
        <p className="flex items-start gap-2 rounded-xl bg-accent-soft px-3 py-2 text-sm text-ink">
          <span className="text-xl" aria-hidden>{lesson.hook.emoji}</span>
          <span className="pt-0.5"><MathText text={lesson.hook.text} /></span>
        </p>
      )}

      <nav aria-label="Lesson steps" className="flex items-center gap-1.5">
        {steps.map((s, i) => (
          <button
            key={i}
            onClick={() => setAt(i)}
            aria-label={`Step ${i + 1}: ${s.heading}`}
            aria-current={i === at ? 'step' : undefined}
            className={cn('h-2 flex-1 rounded-full transition-colors', i === at ? tint(i).bg : i < at ? cn(tint(i).bg, 'opacity-40') : 'bg-line')}
          />
        ))}
        <button
          onClick={() => setAt(steps.length)}
          aria-label="Takeaways and self-test"
          aria-current={done ? 'step' : undefined}
          className={cn('h-2 w-6 rounded-full', done ? 'bg-primary' : 'bg-line')}
        />
      </nav>

      {done ? (
        <section aria-label="Key takeaways" className="space-y-4">
          <div className="rounded-xl border-2 border-primary bg-primary-soft p-3">
            <h3 className="font-serif text-lg font-semibold text-primary">🏁 Key takeaways</h3>
            <ul className="mt-2 space-y-1.5">
              {lesson.summary.map((x, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> <span><MathText text={x} /></span>
                </li>
              ))}
            </ul>
            {checks > 0 && <p className="mt-2 text-sm text-ink" role="status">You got {firstTry} of {checks} step checks right first time.</p>}
          </div>
          <Quiz items={lesson.quiz} citations={citations} onCite={onCite} title="Test yourself" />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setAt(steps.length - 1)}><ChevronLeft className="size-4" aria-hidden /> Back</Button>
            <Button variant="ghost" size="sm" onClick={() => { setPicks(new Map()); setAt(0) }}><RotateCcw className="size-4" aria-hidden /> Start again</Button>
          </div>
        </section>
      ) : (
        <StepCard
          key={at}
          step={steps[at]}
          index={at}
          total={steps.length}
          pick={picks.get(at) ?? null}
          onPick={(c) => setPicks((m) => (m.has(at) ? m : new Map(m).set(at, c)))}
          citations={citations}
          onCite={onCite}
          onBack={at > 0 ? () => setAt(at - 1) : undefined}
          onNext={() => setAt(at + 1)}
        />
      )}
    </div>
  )
}

function StepCard(p: {
  step: LessonStep
  index: number
  total: number
  pick: number | null
  onPick: (choice: number) => void
  citations: Citation[]
  onCite: (c: Citation) => void
  onBack?: () => void
  onNext: () => void
}) {
  const t = tint(p.index)
  const { step } = p
  return (
    <section aria-label={`Step ${p.index + 1} of ${p.total}: ${step.heading}`} className="space-y-3">
      <div className={cn('rounded-xl border-l-4 p-3', t.soft, t.border)}>
        <p className="text-xs font-medium text-muted">Step {p.index + 1} of {p.total}</p>
        <h3 className={cn('mt-0.5 flex items-center gap-2 font-serif text-lg font-semibold', t.ink)}>
          <span className="text-2xl" aria-hidden>{step.emoji}</span> <MathText text={step.heading} />
        </h3>
        <div className="mt-1.5"><Markdown text={step.text} /></div>
        <SourceChips className="mt-1.5" sources={step.sources} citations={p.citations} onCite={p.onCite} />
      </div>

      <Visual visual={step.visual} />

      {step.check && <StepCheck check={step.check} pick={p.pick} onPick={p.onPick} />}

      <div className="flex items-center gap-2">
        {p.onBack && <Button variant="secondary" size="sm" onClick={p.onBack}><ChevronLeft className="size-4" aria-hidden /> Back</Button>}
        <Button size="sm" className="ml-auto" onClick={p.onNext}>
          {p.index + 1 < p.total ? 'Next step' : 'Finish'} <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </section>
  )
}

function StepCheck({ check, pick, onPick }: { check: NonNullable<LessonStep['check']>; pick: number | null; onPick: (c: number) => void }) {
  const answered = pick !== null
  return (
    <section aria-label="Quick check" className="rounded-xl border border-line bg-surface p-3">
      <p className="text-sm font-semibold text-ink">🤔 Quick check</p>
      <p className="mt-1 text-sm text-ink"><MathText text={check.question} /></p>
      <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
        {check.choices.map((c, i) => {
          const right = answered && i === check.answer
          const wrong = answered && i === pick && i !== check.answer
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => onPick(i)}
              aria-pressed={pick === i}
              className={cn(
                'flex items-start gap-2 rounded-lg border-2 px-2.5 py-2 text-left text-sm text-ink transition-colors',
                right ? 'border-primary bg-primary-soft' : wrong ? 'border-danger bg-danger-soft' : answered ? 'border-line opacity-60' : 'border-line hover:border-primary',
              )}
            >
              <span className="font-bold text-muted">{'ABCD'[i]}</span>
              <span className="flex-1"><MathText text={c} /></span>
              {right && <Check className="size-4 shrink-0 text-primary" aria-label="Correct answer" />}
              {wrong && <X className="size-4 shrink-0 text-danger" aria-label="Your answer" />}
            </button>
          )
        })}
      </div>
      {answered && (
        <p className="mt-2 text-sm text-ink" role="status">
          <span className="font-semibold">{pick === check.answer ? '✅ Nice! ' : `❌ Not quite: it's ${'ABCD'[check.answer]}. `}</span>
          <MathText text={check.explanation} />
        </p>
      )}
    </section>
  )
}

/** The picture for a step. Tap a box in a flow or cycle to see what it means. */
export function Visual({ visual }: { visual: LessonVisual }) {
  const [open, setOpen] = useState<number | null>(null)
  if (visual.type === 'none') return null
  const title = visual.title ? <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{visual.title}</p> : null

  if (visual.type === 'formula') {
    return (
      <figure className="rounded-xl border border-line bg-surface-2 p-3">
        {title}
        <div className="text-center text-lg text-ink"><TeX tex={visual.tex} display /></div>
        {visual.parts.length > 0 && (
          <dl className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {visual.parts.map((pt, i) => (
              <div key={i} className={cn('flex items-baseline gap-2 rounded-lg px-2 py-1', tint(i).soft)}>
                <dt className={cn('shrink-0 font-semibold', tint(i).ink)}><TeX tex={pt.symbol} /></dt>
                <dd className="text-sm text-ink"><MathText text={pt.meaning} /></dd>
              </div>
            ))}
          </dl>
        )}
      </figure>
    )
  }

  if (visual.type === 'compare') {
    return (
      <figure className="overflow-x-auto rounded-xl border border-line bg-surface-2 p-3">
        {title}
        <table className="w-full border-separate border-spacing-1 text-sm">
          <thead>
            <tr>
              <th className="w-1/4" />
              <th className={cn('rounded-md px-2 py-1 text-left', tint(0).soft, tint(0).ink)}><MathText text={visual.left_title} /></th>
              <th className={cn('rounded-md px-2 py-1 text-left', tint(2).soft, tint(2).ink)}><MathText text={visual.right_title} /></th>
            </tr>
          </thead>
          <tbody>
            {visual.rows.map((r, i) => (
              <tr key={i}>
                <th scope="row" className="px-1 text-left align-top font-semibold text-ink"><MathText text={r.label} /></th>
                <td className="rounded-md bg-surface px-2 py-1 align-top text-ink"><MathText text={r.left} /></td>
                <td className="rounded-md bg-surface px-2 py-1 align-top text-ink"><MathText text={r.right} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
    )
  }

  const items = visual.items
  const detail = open !== null ? items[open] : null
  const box = (i: number) => (
    <button
      key={i}
      onClick={() => setOpen(open === i ? null : i)}
      aria-expanded={open === i}
      className={cn('rounded-xl border-2 px-2.5 py-1.5 text-center text-sm font-medium text-ink shadow-sm', tint(i).soft, open === i ? 'border-primary' : tint(i).border)}
    >
      <MathText text={items[i].label} />
    </button>
  )
  return (
    <figure className="rounded-xl border border-line bg-surface-2 p-3">
      {title}
      {visual.type === 'flow' ? (
        <ol className="flex flex-col items-stretch gap-1 sm:flex-row sm:flex-wrap sm:items-center" aria-label={visual.title || 'Steps in order'}>
          {items.map((_, i) => (
            <li key={i} className="flex flex-col items-center gap-1 sm:flex-row">
              {box(i)}
              {i < items.length - 1 && (
                <>
                  <ArrowDown className="size-4 text-muted sm:hidden" aria-hidden />
                  <ArrowRight className="hidden size-4 text-muted sm:block" aria-hidden />
                </>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <Cycle count={items.length} render={box} label={visual.title || 'A cycle'} />
      )}
      {detail ? (
        <p className="mt-2 rounded-lg bg-surface px-2 py-1.5 text-sm text-ink" role="status">
          <span className="font-semibold"><MathText text={detail.label} />: </span>
          <MathText text={detail.detail || 'No more detail for this one.'} />
        </p>
      ) : (
        <p className="mt-2 text-xs text-muted">Tap a box to see what it means.</p>
      )}
    </figure>
  )
}

/** Boxes placed around a circle with arrows going round, like the citric acid cycle. */
function Cycle({ count, render, label }: { count: number; render: (i: number) => React.ReactNode; label: string }) {
  const r = 38 // % of the box
  const pos = (i: number) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) }
  }
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm" role="list" aria-label={label}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <marker id="cycle-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--app-muted)" />
          </marker>
        </defs>
        {Array.from({ length: count }, (_, i) => {
          // An arc between neighbours, stopping short of each box.
          const a1 = ((i + 0.28) / count) * Math.PI * 2 - Math.PI / 2
          const a2 = ((i + 0.72) / count) * Math.PI * 2 - Math.PI / 2
          return (
            <path
              key={i}
              d={`M${50 + r * Math.cos(a1)} ${50 + r * Math.sin(a1)} A${r} ${r} 0 0 1 ${50 + r * Math.cos(a2)} ${50 + r * Math.sin(a2)}`}
              fill="none"
              stroke="var(--app-muted)"
              strokeWidth={0.8}
              markerEnd="url(#cycle-arrow)"
            />
          )
        })}
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const p = pos(i)
        return (
          <div key={i} role="listitem" className="absolute max-w-[42%] -translate-x-1/2 -translate-y-1/2" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            {render(i)}
          </div>
        )
      })}
    </div>
  )
}
