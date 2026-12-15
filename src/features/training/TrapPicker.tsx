import { useState } from 'react'
import { Alert } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { TRAPS, trapInfo, type TrapId } from './distractors'

/** After a miss: one tap names the trap behind the choice you picked, so repeat traps show up on Question Training. */
export function TrapPicker({ questionId, attemptId, choice, answer, code }: { questionId: string; attemptId: string | null; choice: number; answer: number; code: string | null }) {
  const { repo } = useData()
  const [saved, setSaved] = useState<TrapId | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function pick(trap: TrapId) {
    setBusy(true)
    setError(null)
    try {
      await repo.createTraining({ kind: 'distractor', attempt_id: attemptId, question_ref: questionId, data: { mode: 'fell', choice, answer, trap, code } })
      setSaved(trap)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  if (saved) {
    const t = trapInfo(saved)
    return <p className={cn('rounded-lg px-3 py-2 text-sm', t.tint)}>{t.emoji} Logged as <strong>{t.label}</strong>. Next time: {t.defense}</p>
  }
  return (
    <details className="rounded-lg border border-line p-3">
      <summary className="cursor-pointer text-sm font-medium text-ink">🪤 What trap got you? (one tap, optional)</summary>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Trap">
        {TRAPS.map((t) => (
          <button key={t.id} type="button" disabled={busy} title={t.looks} onClick={() => void pick(t.id)} className={cn('rounded-full px-3 py-1 text-sm', t.tint)}>
            {t.emoji} {t.label}
          </button>
        ))}
      </div>
      {error && <Alert tone="error" className="mt-2">Couldn't save the trap: {error}</Alert>}
    </details>
  )
}
