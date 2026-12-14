import { useState } from 'react'
import type { MnemonicPart } from '@/data/types'
import { cn } from '@/lib/cn'
import { TILE_TINTS } from './mnemonics'

/**
 * A mnemonic's pieces as colourful tiles. Each tile shows its cue; tap it to
 * flip and see what it stands for. `revealAll` flips every tile.
 */
export function MnemonicTiles({ parts, revealAll = false, onReveal }: { parts: MnemonicPart[]; revealAll?: boolean; onReveal?(count: number): void }) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  if (!parts.length) return <p className="text-xs text-muted">No pieces written out yet.</p>

  function toggle(i: number) {
    const next = new Set(open)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setOpen(next)
    onReveal?.(next.size)
  }

  return (
    <ol className="flex flex-wrap gap-2" aria-label="Tap a piece to see what it stands for">
      {parts.map((p, i) => {
        const shown = revealAll || open.has(i)
        return (
          <li key={i} className="min-w-0 max-w-full">
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-pressed={shown}
              aria-label={shown ? `${p.cue}: ${p.meaning || 'no meaning written'}` : `${p.cue}: tap to reveal`}
              className={cn(
                'flex min-h-14 max-w-full flex-col items-start rounded-xl border px-3 py-2 text-left transition-all duration-200 focus:ring-2 focus:ring-primary/30 focus:outline-none',
                TILE_TINTS[i % TILE_TINTS.length],
                shown ? 'shadow-sm' : 'hover:-translate-y-0.5 hover:shadow-sm',
              )}
            >
              <span className="text-lg leading-tight font-bold break-words">{p.cue || '·'}</span>
              {shown ? (
                <span className="mt-0.5 text-xs leading-snug font-medium break-words text-ink">{p.meaning || <em className="text-muted">not written yet</em>}</span>
              ) : (
                <span className="mt-0.5 text-[11px] opacity-70">tap</span>
              )}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
