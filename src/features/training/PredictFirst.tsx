import { Eye, Sparkles } from 'lucide-react'
import { Button, MicButton, Textarea } from '@/components/ui'
import { cn } from '@/lib/cn'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

/** Choices stay hidden while you write your own answer, calculation or reasoning. */
export function PredictBox({ value, onChange, onReveal }: { value: string; onChange(v: string): void; onReveal(): void }) {
  return (
    <div className="space-y-3 rounded-xl border-2 border-dashed border-tint-2 bg-tint-2-soft p-4">
      <p className="flex items-center gap-2 font-semibold text-tint-2"><Sparkles className="size-4" /> Predict first: the choices are hidden</p>
      <p className="text-sm text-ink">Write your own answer before you look: a direction (increases/decreases), a number, a mechanism or the key idea.</p>
      <div className="flex items-start gap-2">
        <Textarea aria-label="Your prediction" rows={3} maxLength={1000} value={value} onChange={(e) => onChange(e.target.value)} placeholder="e.g. Km goes up, Vmax unchanged → competitive inhibitor" className="flex-1" />
        <MicButton onText={(t) => onChange(value ? `${value} ${t}` : t)} label="Speak your prediction" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={onReveal} disabled={!value.trim()}><Eye className="size-4" /> Reveal the choices</Button>
        <Button variant="ghost" onClick={onReveal}>I can't predict this one</Button>
      </div>
    </div>
  )
}

/** After the reveal: your prediction, and which choice (if any) it matches. */
export function PredictMatch({ prediction, options, matched, onMatch, locked }: { prediction: string; options: number; matched: number | null | undefined; onMatch(m: number | null): void; locked: boolean }) {
  return (
    <div className="space-y-2 rounded-xl bg-tint-2-soft p-3 text-sm">
      <p className="text-ink"><span className="font-semibold text-tint-2">Your prediction:</span> {prediction.trim() || <em className="text-muted">none</em>}</p>
      {prediction.trim() && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Which choice matches your prediction?">
          <span className="text-muted">Matches:</span>
          {Array.from({ length: options }, (_, i) => (
            <button key={i} type="button" disabled={locked} aria-pressed={matched === i} onClick={() => onMatch(i)}
              className={cn('size-8 rounded-full border text-sm font-semibold', matched === i ? 'border-transparent bg-tint-2 text-surface' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
              {LETTERS[i]}
            </button>
          ))}
          <button type="button" disabled={locked} aria-pressed={matched === null} onClick={() => onMatch(null)}
            className={cn('rounded-full border px-3 py-1 text-sm', matched === null ? 'border-transparent bg-tint-2 font-semibold text-surface' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
            None of them
          </button>
        </div>
      )}
    </div>
  )
}
