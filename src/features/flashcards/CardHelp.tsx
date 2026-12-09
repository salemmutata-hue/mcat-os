import { Bot, Lightbulb, Plus } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard } from '@/data/types'
import { MathText } from '@/features/notebooks/MathText'
import { cardPreview } from './cardMedia'
import { extraWithHelp, HELP_LABEL as LABEL, type HelpMode as Mode } from './trends'

/** Ask the AI to explain a card or write a mnemonic, then add it to the card's Extra note. */
export function CardHelp({ card, onSaved }: { card: Flashcard; onSaved?(c: Flashcard): void }) {
  const { repo, invalidate } = useData()
  const [mode, setMode] = useState<Mode | null>(null)
  const [text, setText] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function ask(m: Mode) {
    setMode(m)
    setText(null)
    setSaved(false)
    setBusy(true)
    setError(null)
    try {
      const r = await repo.cardHelp({ mode: m, front: cardPreview(card.front), back: cardPreview(card.back), lapses: card.lapses })
      setText(r.text)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The AI could not answer.')
    } finally {
      setBusy(false)
    }
  }

  async function add() {
    if (!text || !mode) return
    setBusy(true)
    setError(null)
    try {
      const updated = await repo.updateFlashcard(card.id, { extra: extraWithHelp(card.extra, mode, text) })
      setSaved(true)
      onSaved?.(updated)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add it to the card.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => void ask('explain')} disabled={busy} loading={busy && mode === 'explain' && !text}>
          <Bot className="size-4" /> Explain it
        </Button>
        <Button size="sm" variant="secondary" onClick={() => void ask('mnemonic')} disabled={busy} loading={busy && mode === 'mnemonic' && !text}>
          <Lightbulb className="size-4" /> Make a mnemonic
        </Button>
      </div>
      {text && mode && (
        <div className="rounded-xl border border-tint-2/40 bg-tint-2-soft p-3 text-sm">
          <p className="mb-1 text-xs font-semibold text-tint-2">{mode === 'mnemonic' ? '💡' : '🤖'} {LABEL[mode]} · written by AI from general knowledge, not your books</p>
          <div className="whitespace-pre-wrap text-ink"><MathText text={text} /></div>
          <div className="mt-2 flex flex-wrap gap-2">
            {saved ? (
              <span className="text-xs font-medium text-primary">Added to the card's Extra note.</span>
            ) : (
              <Button size="sm" onClick={() => void add()} disabled={busy}><Plus className="size-4" /> Add to card</Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => void ask(mode)} disabled={busy}>Try again</Button>
          </div>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  )
}
