import { Brain, Check, ChevronDown, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData } from '@/data/DataProvider'
import type { Flashcard } from '@/data/types'
import { cn } from '@/lib/cn'
import { plainStory } from './psychSocStories'
import { missingTermCards, PSYCH_SOC_TERMS, TERM_DECK, termCoverage, termRef } from './psychSocTerms'

/**
 * The Psych/Soc term starter deck: pick AAMC areas 6A–10A and add their key
 * terms as cards. Terms you already have are skipped, so adding again is safe.
 */
export function PsychSocTerms({ cards }: { cards: Flashcard[] }) {
  const { repo, invalidate } = useData()
  const coverage = termCoverage(cards)
  const open = coverage.filter((a) => a.have < a.total).map((a) => a.code)
  const [picked, setPicked] = useState<string[] | null>(null)
  const chosen = (picked ?? open).filter((c) => open.includes(c))
  const [peek, setPeek] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const toAdd = missingTermCards(chosen, cards)
  const total = coverage.reduce((n, a) => n + a.total, 0)
  const have = coverage.reduce((n, a) => n + a.have, 0)
  const refs = new Set(cards.map((c) => c.source_ref))

  function toggle(code: string) {
    setSaved(null)
    setPicked(chosen.includes(code) ? chosen.filter((c) => c !== code) : [...chosen, code])
  }

  async function add() {
    setBusy(true)
    setError(null)
    setSaved(null)
    try {
      const rows = await repo.createFlashcards(toAdd)
      setSaved(`Added ${rows.length} card${rows.length === 1 ? '' : 's'} under "${TERM_DECK}". Study them from your decks.`)
      setPicked(null)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the cards.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card id="psych-soc-terms" className="scroll-mt-4">
      <CardHeader title="Psych/Soc term cards" icon={<Brain className="size-4" />} description={`${have}/${total} key terms in your cards, by AAMC area.`} />
      <CardBody className="space-y-3 pt-0">
        <p className="text-sm text-muted">
          Short definitions of the terms the AAMC outline lists for Psych/Soc, one deck per area, each with an everyday story (practice spotting them in <Link to="/spot" className="font-medium text-primary hover:underline">Spot the Concept</Link>). They're general knowledge written for MCAT OS, not from your books, and each card says so. Check them against your Psych/Soc book.
        </p>
        <ul className="space-y-1.5">
          {coverage.map((a) => {
            const done = a.have === a.total
            const on = chosen.includes(a.code)
            return (
              <li key={a.code} className="rounded-lg border border-line">
                <div className="flex items-center gap-2 p-2">
                  <button
                    type="button"
                    aria-pressed={on}
                    aria-label={`${done ? 'All added' : 'Add'} ${a.code} ${categoryTitle(a.code)}`}
                    disabled={done}
                    onClick={() => toggle(a.code)}
                    className={cn('flex size-5 shrink-0 items-center justify-center rounded border', done ? 'border-primary/40 bg-primary-soft text-primary' : on ? 'border-primary bg-primary text-primary-ink' : 'border-line')}
                  >
                    {(on || done) && <Check className="size-3" />}
                  </button>
                  <button type="button" onClick={() => setPeek(peek === a.code ? null : a.code)} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-sm" aria-expanded={peek === a.code}>
                    <span className="min-w-0 flex-1">
                      <span className="font-semibold text-ink">{a.code}</span> <span className="text-ink">{categoryTitle(a.code)}</span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">{a.have}/{a.total}</span>
                    {peek === a.code ? <ChevronDown className="size-4 shrink-0 text-muted" /> : <ChevronRight className="size-4 shrink-0 text-muted" />}
                  </button>
                </div>
                {peek === a.code && (
                  <ul className="space-y-1 border-t border-line p-2 text-sm">
                    {PSYCH_SOC_TERMS[a.code].map((t) => (
                      <li key={t.id} className="flex gap-1.5">
                        <span className={cn('mt-0.5 shrink-0 text-xs', refs.has(termRef(a.code, t.id)) ? 'text-primary' : 'text-muted')}>{refs.has(termRef(a.code, t.id)) ? '✓' : '•'}</span>
                        <span className="min-w-0">
                          <span className="font-medium text-ink">{t.term}</span> <span className="text-muted">· {t.definition}</span>
                          {t.story && <span className="mt-0.5 block text-xs italic text-muted">🧍 {plainStory(t.story)}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
        {error && <Alert tone="error">{error}</Alert>}
        {saved && <Alert tone="success">{saved}</Alert>}
        {open.length === 0 ? (
          <p className="text-sm text-muted">You have every term card. Edit any card to match your book's wording.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => void add()} loading={busy} disabled={busy || !toAdd.length}>
              Add {toAdd.length} card{toAdd.length === 1 ? '' : 's'}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setPicked(chosen.length === open.length ? [] : open)}>
              {chosen.length === open.length ? 'Pick none' : 'Pick all'}
            </Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
