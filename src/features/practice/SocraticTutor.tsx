import { Compass, Send } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, MicButton, Textarea } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { useData } from '@/data/DataProvider'
import type { PracticeQuestion, SocraticMessage } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { appendSpeech } from '@/lib/dictation'

/** Student replies before the tutor wraps up (mirrors SOCRATIC_TURNS in the ai function). */
export const SOCRATIC_TURNS = 3

/**
 * After a miss: instead of handing over the explanation, the AI asks two or
 * three leading questions until you find the mistake yourself. The answer
 * stays hidden until the tutor is done or you choose to see it.
 */
export function SocraticTutor({ question, why, attemptId, onReveal }: {
  question: Pick<PracticeQuestion, 'passage' | 'stem' | 'options' | 'answer' | 'selected' | 'explanation'>
  why: string
  attemptId: string | null
  onReveal(): void
}) {
  const { repo } = useData()
  const [started, setStarted] = useState(false)
  const [history, setHistory] = useState<SocraticMessage[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<{ found: boolean } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const replies = history.filter((h) => h.role === 'student').length

  async function ask(next: SocraticMessage[]) {
    setBusy(true)
    setError(null)
    try {
      const { turn } = await withAiRetry(() => repo.socratic({
        passage: question.passage, stem: question.stem, options: question.options, answer: question.answer,
        selected: question.selected, explanation: question.explanation, why, history: next,
      }))
      const all = [...next, { role: 'tutor' as const, text: turn.message }]
      setHistory(all)
      if (turn.done) {
        setDone({ found: turn.found })
        // Keep what the tutor helped you see with the attempt, so Exam Review shows it later.
        if (attemptId) {
          const studentSaid = next.filter((h) => h.role === 'student').map((h) => h.text).join(' / ')
          await repo.updateAttempt(attemptId, {
            what_learned: `Found with the tutor: ${turn.message}${studentSaid ? `\n(My replies: ${studentSaid})` : ''}`.slice(0, 10000),
            needs_review: true,
          }).catch(() => undefined)
        }
      }
    } catch (e) {
      setHistory(next)
      setError(e instanceof Error ? e.message : 'The tutor could not answer.')
    } finally {
      setBusy(false)
    }
  }

  function send() {
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    void ask([...history, { role: 'student', text: text.slice(0, 1500) }])
  }

  if (!started) {
    return (
      <div className="space-y-3 rounded-xl bg-tint-2-soft p-4">
        <p className="font-semibold text-ink">❌ Not quite. Want to find the mistake yourself?</p>
        <p className="text-sm text-ink">The tutor asks two or three short questions instead of giving you the answer. Finding it yourself is what makes it stick.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => { setStarted(true); void ask([]) }}><Compass className="size-4" /> Find my mistake</Button>
          <Button variant="ghost" onClick={onReveal}>Just show me the answer</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-tint-2/40 bg-tint-2-soft/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">🧭 Find my mistake</p>
        <div className="flex gap-1" aria-label={`Reply ${Math.min(replies + 1, SOCRATIC_TURNS)} of ${SOCRATIC_TURNS}`}>
          {Array.from({ length: SOCRATIC_TURNS }, (_, i) => <span key={i} className={cn('size-2.5 rounded-full', i < replies ? 'bg-tint-2' : 'bg-surface ring-1 ring-line')} />)}
        </div>
      </div>
      <ol className="space-y-2" aria-live="polite">
        {history.map((h, i) => (
          <li key={i} className={cn('flex', h.role === 'student' && 'justify-end')}>
            <div className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-sm text-ink', h.role === 'tutor' ? 'rounded-tl-sm bg-surface shadow-sm' : 'rounded-tr-sm bg-primary-soft')}>
              {h.role === 'tutor' && <span aria-hidden className="mr-1">🧭</span>}
              <MathText text={h.text} />
            </div>
          </li>
        ))}
        {busy && <li className="text-xs text-muted" role="status">The tutor is thinking…</li>}
      </ol>
      {error && (
        <Alert tone="error">
          {error}{' '}
          <button type="button" className="font-medium underline" onClick={() => void ask(history)}>Try again</button>
        </Alert>
      )}
      {done ? (
        <div className="space-y-2">
          <p className={cn('text-sm font-semibold', done.found ? 'text-primary' : 'text-ink')}>{done.found ? '🎉 You found it yourself.' : '👍 Now you know where it went wrong.'}</p>
          <Button onClick={onReveal}>See the full explanation</Button>
        </div>
      ) : history.length > 0 && history[history.length - 1].role === 'tutor' && (
        <div className="space-y-2">
          <div className="flex items-start gap-2">
            <Textarea aria-label="Your reply" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Think it through and answer the tutor…"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
            <MicButton label="Say your reply" onText={(t) => setDraft((p) => appendSpeech(p, t).slice(0, 1500))} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={send} disabled={!draft.trim() || busy}><Send className="size-4" /> Reply</Button>
            <Button size="sm" variant="ghost" onClick={onReveal}>Show me the answer</Button>
          </div>
        </div>
      )}
    </div>
  )
}
