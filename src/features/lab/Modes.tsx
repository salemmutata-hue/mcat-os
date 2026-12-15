import { ArrowRight, Check, Eye, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/ui'
import { confetti } from '@/features/fun/confetti'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { tint } from './tints'
import { closeEnough, fmt, type ChallengeItem, type LabModule, type PredictItem, type Rng } from './types'

type OnAnswer = (right: boolean) => Promise<{ streak: number } | void> | void

const OPTION_TINTS = [1, 5, 3, 6, 4]

function cheer(streak: number | undefined) {
  if (streak && streak > 0 && streak % 5 === 0) confetti(60)
}

/** Pick an option, then see the answer the model gives and why. */
function OptionList({ options, answer, picked, onPick }: { options: string[]; answer: number; picked: number | null; onPick: (i: number) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((o, i) => {
        const done = picked !== null
        const right = i === answer
        return (
          <button
            key={o}
            type="button"
            disabled={done}
            onClick={() => onPick(i)}
            className={cn(
              'flex min-h-12 items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm font-medium transition',
              !done && cn('border-transparent hover:-translate-y-0.5 hover:shadow-sm', tint(OPTION_TINTS[i % 5]).soft, 'text-ink'),
              done && right && 'border-tint-2 bg-tint-2-soft text-ink',
              done && !right && i === picked && 'border-danger/50 bg-danger-soft text-ink',
              done && !right && i !== picked && 'border-line bg-surface text-muted opacity-70',
            )}
          >
            <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white dark:text-bg dark:text-bg', done ? (right ? 'bg-tint-2' : i === picked ? 'bg-danger' : 'bg-surface-2 text-muted') : tint(OPTION_TINTS[i % 5]).bg)}>
              {done && right ? <Check className="h-3.5 w-3.5" /> : done && i === picked ? <X className="h-3.5 w-3.5" /> : String.fromCharCode(65 + i)}
            </span>
            <MathText text={o} />
          </button>
        )
      })}
    </div>
  )
}

export function PredictMode({ mod, rng, onAnswer }: { mod: LabModule; rng: Rng; onAnswer: OnAnswer }) {
  const [item, setItem] = useState<PredictItem>(() => mod.predict(rng))
  const [picked, setPicked] = useState<number | null>(null)
  const next = () => {
    setItem(mod.predict(rng))
    setPicked(null)
  }
  async function pick(i: number) {
    setPicked(i)
    const r = await onAnswer(i === item.answer)
    cheer(r ? r.streak : undefined)
  }
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-surface-2 p-4">
        <div className="text-xs font-semibold tracking-wide text-muted uppercase">🔮 Predict first</div>
        <p className="mt-1 text-sm text-ink">
          <MathText text={item.setup} />
        </p>
        <p className="mt-2 font-semibold text-ink">
          <MathText text={item.question} />
        </p>
      </div>
      <OptionList options={item.options} answer={item.answer} picked={picked} onPick={pick} />
      {picked !== null && (
        <div className="space-y-3" aria-live="polite">
          <div className={cn('rounded-xl p-3 text-sm', picked === item.answer ? 'bg-tint-2-soft' : 'bg-danger-soft')}>
            <span className="font-semibold text-ink">{picked === item.answer ? '✅ Your prediction was right.' : '❌ Not quite.'}</span> <MathText text={item.why} />
          </div>
          {item.reveal && (
            <div className="rounded-xl border border-line p-3">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                <Eye className="h-3.5 w-3.5" /> What actually happens
              </div>
              {item.reveal()}
            </div>
          )}
          <Button onClick={next}>
            Next prediction <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

export function ChallengeMode({ mod, rng, onAnswer }: { mod: LabModule; rng: Rng; onAnswer: OnAnswer }) {
  const [item, setItem] = useState<ChallengeItem>(() => mod.challenge(rng))
  const [text, setText] = useState('')
  const [picked, setPicked] = useState<number | null>(null)
  const [result, setResult] = useState<boolean | null>(null)
  const next = () => {
    setItem(mod.challenge(rng))
    setText('')
    setPicked(null)
    setResult(null)
  }
  async function settle(right: boolean) {
    setResult(right)
    const r = await onAnswer(right)
    cheer(r ? r.streak : undefined)
  }
  function submit(e: FormEvent) {
    e.preventDefault()
    if (item.kind !== 'number' || result !== null) return
    const n = Number(text.replace(/,/g, '').replace(/[−–]/g, '-').trim())
    if (!text.trim() || !Number.isFinite(n)) return
    void settle(closeEnough(n, item.answer, item.tolerance))
  }
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-surface-2 p-4">
        <div className="text-xs font-semibold tracking-wide text-muted uppercase">🏆 Application challenge</div>
        <p className="mt-1 font-medium text-ink">
          <MathText text={item.prompt} />
        </p>
      </div>
      {item.visual?.()}
      {item.kind === 'number' ? (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="text-sm font-medium text-ink">Your answer{item.unit ? ` (${item.unit})` : ''}</span>
            <Input inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} disabled={result !== null} className="mt-1 w-40 font-mono" aria-label="Your answer" />
          </label>
          {result === null && (
            <Button type="submit" disabled={!text.trim() || !Number.isFinite(Number(text.replace(/,/g, '').replace(/[−–]/g, '-').trim()))}>
              Check
            </Button>
          )}
        </form>
      ) : (
        <OptionList
          options={item.options}
          answer={item.answer}
          picked={picked}
          onPick={(i) => {
            setPicked(i)
            void settle(i === item.answer)
          }}
        />
      )}
      {result !== null && (
        <div className="space-y-3" aria-live="polite">
          <div className={cn('rounded-xl p-3 text-sm', result ? 'bg-tint-2-soft' : 'bg-danger-soft')}>
            <div className="font-semibold text-ink">
              {result ? '✅ Correct!' : '❌ Not this time.'}
              {item.kind === 'number' && (
                <>
                  {' '}
                  Answer: {fmt(item.answer)}
                  {item.unit ? ` ${item.unit}` : ''} (within {Math.round(item.tolerance * 1000) / 10}% counts).
                </>
              )}
            </div>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-ink">
              {item.steps.map((s, i) => (
                <li key={i}>
                  <MathText text={s} />
                </li>
              ))}
            </ol>
          </div>
          <Button onClick={next}>
            New challenge <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
