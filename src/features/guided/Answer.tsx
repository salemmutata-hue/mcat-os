import { Check, X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/ui'
import { Rich } from '@/features/learn/Rich'
import { shuffledOrder } from '@/features/learn/QuestionCard'
import { cn } from '@/lib/cn'
import { judge } from './check'
import type { Ask } from './types'

/** Tries on one blank before "show me" is offered. */
const TRIES = 2

/** Tap the right option. Wrong ones explain themselves, and you try again. */
function Pick({ ask, onDone }: { ask: Extract<Ask, { kind: 'pick' }>; onDone: () => void }) {
  const [order] = useState(() => shuffledOrder(ask.options.length))
  const [tried, setTried] = useState<number[]>([])
  const right = tried.includes(0)
  return (
    <div className="space-y-3">
      <p className="font-semibold text-ink"><Rich text={ask.q} /></p>
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Choices">
        {order.map((i) => {
          const seen = tried.includes(i)
          return (
            <button key={i} type="button" disabled={right || seen} onClick={() => { setTried((t) => [...t, i]); if (i === 0) onDone() }}
              className={cn('min-h-12 rounded-2xl border-2 px-3 py-2 text-left text-sm font-medium text-ink transition', !seen && 'border-line bg-surface', !seen && !right && 'hover:-translate-y-0.5 hover:border-primary hover:shadow-md', seen && (i === 0 ? 'border-tint-5 bg-tint-5-soft' : 'border-danger/60 bg-danger-soft'))}>
              <span className="flex items-center gap-2">
                {seen && (i === 0 ? <Check className="size-4 shrink-0 text-tint-5" aria-label="Right" /> : <X className="size-4 shrink-0 text-danger" aria-label="Not this one" />)}
                <span><Rich text={ask.options[i]} /></span>
              </span>
              {seen && <span className="mt-1 block text-xs font-normal text-muted"><Rich text={ask.why[i]} /></span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function AnswerInput({ ask, value, onChange, id }: { ask: Exclude<Ask, { kind: 'pick' }>; value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={ask.kind === 'text' ? `like ${ask.example}` : 'Your answer'} className="min-h-12 text-lg" />
      {ask.kind === 'number' && ask.unit && <span className="shrink-0 font-semibold text-muted">{ask.unit}</span>}
    </div>
  )
}

/** Type the missing piece. After two wrong tries you may see it. */
function Typed({ ask, hint, onDone }: { ask: Exclude<Ask, { kind: 'pick' }>; hint: string; onDone: () => void }) {
  const id = useId()
  const [value, setValue] = useState('')
  const [misses, setMisses] = useState(0)
  const [say, setSay] = useState<string | null>(null)
  function submit(e: FormEvent) {
    e.preventDefault()
    const v = judge(ask, value)
    if (v.ok) return onDone()
    if (!v.unreadable) setMisses((m) => m + 1)
    setSay(v.unreadable ? v.say : `Not yet. ${v.say ?? hint}`)
  }
  return (
    <form onSubmit={submit} className="space-y-2">
      <label htmlFor={id} className="block font-semibold text-ink"><Rich text={ask.q} /></label>
      <div className="flex flex-wrap items-center gap-2">
        <AnswerInput ask={ask} value={value} onChange={setValue} id={id} />
        <Button type="submit" disabled={!value.trim()} className="min-h-12 rounded-full px-6">Check</Button>
        {misses >= TRIES && <Button type="button" variant="ghost" className="min-h-12" onClick={onDone}>Show me</Button>}
      </div>
      <p aria-live="polite" className={cn('text-sm', say && 'rounded-xl bg-tint-6-soft p-3 text-ink')}>{say && <Rich text={say} />}</p>
    </form>
  )
}

/** One blank to fill in. `onDone` runs when it is right, or when you asked to see it. */
export function Blank({ ask, hint, onDone }: { ask: Ask; hint: string; onDone: () => void }) {
  return ask.kind === 'pick' ? <Pick ask={ask} onDone={onDone} /> : <Typed ask={ask} hint={hint} onDone={onDone} />
}
