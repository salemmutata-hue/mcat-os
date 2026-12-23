import { ArrowLeft, ArrowRight, FlaskConical, Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { BubblePop, MatchPairs } from './Games'
import { QuestionCard } from './QuestionCard'
import { Rich } from './Rich'
import type { Slide } from './types'
import { useAutoplay } from './useAutoplay'

const KIND: Record<Slide['kind'], string> = { story: '📖 Story', teach: '🎓 Learn', animate: '🎬 Watch it', explore: '🖐️ Try it', mnemonic: '🧠 Remember it', bubbles: '🫧 Game', match: '🔗 Game', check: '✋ Quick check' }

/** Slides you have to finish before moving on (games can be skipped). */
export const needsDoing = (s: Slide) => s.kind === 'check' || s.kind === 'bubbles' || s.kind === 'match'

function Paragraphs({ text }: { text: string[] }) {
  return (
    <div className="space-y-3 text-base leading-relaxed text-ink">
      {text.map((t, i) => (
        <p key={i}>
          <Rich text={t} />
        </p>
      ))}
    </div>
  )
}

function Animated({ slide, color }: { slide: Extract<Slide, { kind: 'animate' }>; color: number }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const last = slide.steps.length - 1
  const T = tint(color)
  useAutoplay(playing, step, last, () => setStep((s) => Math.min(s + 1, last)))
  const go = (n: number) => {
    setPlaying(false)
    setStep(n)
  }
  return (
    <div className="space-y-4">
      {slide.intro && <p className="text-base text-ink"><Rich text={slide.intro} /></p>}
      <slide.visual step={step} />
      <div className={cn('min-h-24 rounded-2xl p-4', T.soft)} aria-live="polite">
        <p className="text-base leading-relaxed text-ink">
          <Rich text={slide.steps[step]} />
        </p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button variant="secondary" size="sm" disabled={step === 0} onClick={() => go(step - 1)} aria-label="Previous step">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex items-center gap-2">
          {slide.steps.map((_, i) => (
            <button key={i} type="button" aria-label={`Step ${i + 1} of ${slide.steps.length}`} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} className={cn('h-3 rounded-full transition-all', i === step ? cn('w-7', T.bg) : 'w-3 bg-line')} />
          ))}
          <Button variant="ghost" size="sm" onClick={() => { if (step === last) setStep(0); setPlaying(!(playing && step < last)) }}>
            {playing && step < last ? <Pause className="size-4" /> : <Play className="size-4" />} {playing && step < last ? 'Pause' : 'Play'}
          </Button>
        </div>
        <Button variant="secondary" size="sm" disabled={step === last} onClick={() => go(step + 1)}>
          Next step <ArrowRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}

/** Draws one slide. `onDone` fires when a check is answered or a game is won. */
export function SlideView({ slide, color, onDone }: { slide: Slide; color: number; onDone: (right?: boolean) => void }) {
  const T = tint(color)
  return (
    <div className="learn-in space-y-4">
      <div>
        <p className={cn('text-xs font-bold tracking-wide uppercase', T.text)}>{KIND[slide.kind]}</p>
        {slide.kind !== 'check' && <h2 className="mt-0.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">{slide.title}</h2>}
      </div>

      {slide.kind === 'story' && (
        <div className={cn('rounded-3xl p-5 sm:p-7', T.soft)}>
          <div className="learn-drift mb-4 text-center text-7xl" aria-hidden>{slide.emoji}</div>
          <Paragraphs text={slide.text} />
        </div>
      )}
      {slide.kind === 'teach' && (
        <>
          <Paragraphs text={slide.text} />
          {slide.visual?.()}
          {slide.remember && (
            <div className="flex gap-3 rounded-2xl border-l-4 border-tint-6 bg-tint-6-soft p-4 text-sm text-ink">
              <span aria-hidden className="text-lg">📌</span>
              <p className="font-medium"><Rich text={slide.remember} /></p>
            </div>
          )}
          {slide.deeper && (
            <details className="rounded-2xl border border-line bg-surface p-4">
              <summary className="cursor-pointer text-sm font-semibold text-ink">🔎 Go deeper: {slide.deeper.title}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted"><Rich text={slide.deeper.text} /></p>
            </details>
          )}
        </>
      )}
      {slide.kind === 'animate' && <Animated slide={slide} color={color} />}
      {slide.kind === 'explore' && (
        <>
          <p className="text-base text-ink"><Rich text={slide.text} /></p>
          {slide.visual()}
          {slide.lab && (
            <Link to={`/lab/${slide.lab.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <FlaskConical className="size-4" /> {slide.lab.label}
            </Link>
          )}
        </>
      )}
      {slide.kind === 'mnemonic' && (
        <>
          <p className={cn('rounded-3xl p-6 text-center font-serif text-2xl font-bold sm:text-3xl', T.soft, T.text)}>“{slide.phrase}”</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {slide.parts.map((p, i) => (
              <li key={p.cue} className={cn('rounded-2xl p-3 text-sm', tint([1, 3, 5, 6][i % 4]).soft)}>
                <span className={cn('block font-bold', tint([1, 3, 5, 6][i % 4]).text)}>{p.cue}</span>
                <span className="text-ink">{p.means}</span>
              </li>
            ))}
          </ul>
          {slide.note && <p className="text-xs text-muted">{slide.note}</p>}
        </>
      )}
      {slide.kind === 'bubbles' && <BubblePop rounds={slide.rounds} onDone={() => onDone()} />}
      {slide.kind === 'match' && <MatchPairs intro={slide.intro} pairs={slide.pairs} onDone={() => onDone()} />}
      {slide.kind === 'check' && <QuestionCard question={slide.question} onDone={(p) => onDone(p === slide.question.answer)} />}
    </div>
  )
}
