import { CalendarPlus, Flame, Lightbulb } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Flashcard, FlashcardReview } from '@/data/types'
import { cardPreview } from './cardMedia'
import { CardHelp } from './CardHelp'
import { hardGroups, LEECH_LAPSES, planForGroup, RECENT_AGAINS, type HardGroup } from './trends'

/** Cards you keep missing, grouped by topic, with AI help and a study plan. */
export function HardCards({ cards, reviews }: { cards: Flashcard[]; reviews: FlashcardReview[] }) {
  const groups = hardGroups(cards, reviews)
  const [open, setOpen] = useState<string | null>(null)
  return (
    <Card>
      <CardHeader title="Cards you keep missing" icon={<Flame className="size-4" />} description={`Forgotten ${LEECH_LAPSES}+ times, or Again ${RECENT_AGAINS}+ times in the last 30 days, grouped by AAMC area or deck.`} />
      <CardBody className="space-y-3 pt-0">
        {groups.length === 0 ? (
          <p className="text-sm text-muted">No cards you keep missing. When some show up, they appear here with a plan to fix them.</p>
        ) : (
          <ul className="space-y-2">
            {groups.slice(0, 8).map((g, i) => (
              <Group key={g.key} group={g} first={i === 0} open={open === g.key} onToggle={() => setOpen(open === g.key ? null : g.key)} />
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function Group({ group: g, first, open, onToggle }: { group: HardGroup; first: boolean; open: boolean; onToggle(): void }) {
  const { repo, invalidate } = useData()
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [helpFor, setHelpFor] = useState<string | null>(null)

  async function plan() {
    setBusy(true)
    setError(null)
    try {
      for (const t of planForGroup(g)) await repo.createTask(t)
      setAdded(true)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the tasks.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="rounded-xl border border-line">
      <div className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
        <button type="button" onClick={onToggle} aria-expanded={open} className="min-w-0 flex-1 text-left">
          <span className="block text-sm font-semibold text-ink">{g.label}</span>
          <span className="text-xs text-muted">{g.cards.length} card{g.cards.length === 1 ? '' : 's'} · forgotten {g.lapses}× in all{g.againsRecent ? ` · Again ${g.againsRecent}× this month` : ''}</span>
          {first && <span className="mt-1 block text-xs text-accent">This is what you miss most. Review the idea first, then drill these cards.</span>}
        </button>
        {added ? (
          <Badge tone="primary">Added to your planner</Badge>
        ) : (
          <Button size="sm" variant="secondary" onClick={() => void plan()} loading={busy} disabled={busy}>
            <CalendarPlus className="size-4" /> Add review to my plan
          </Button>
        )}
      </div>
      {error && <Alert tone="error" className="mx-3 mb-3">{error}</Alert>}
      {open && (
        <ul className="divide-y divide-line border-t border-line">
          {g.cards.slice(0, 30).map((c) => (
            <li key={c.id} className="space-y-2 px-3 py-2">
              <div className="flex items-start gap-2">
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm text-ink">{cardPreview(c.front)}</span>
                  <span className="text-xs text-muted">forgotten {c.lapses}×{c.extra ? ' · has an Extra note' : ''}</span>
                </span>
                <Button size="sm" variant="ghost" onClick={() => setHelpFor(helpFor === c.id ? null : c.id)} aria-expanded={helpFor === c.id}>
                  <Lightbulb className="size-4" /> AI help
                </Button>
              </div>
              {helpFor === c.id && <CardHelp card={c} />}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
