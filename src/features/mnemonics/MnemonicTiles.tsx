import { useState } from 'react'
import type { MnemonicPart } from '@/data/types'
import { cn } from '@/lib/cn'
import { tileRows, tintIndex, TILE_TINTS } from './mnemonics'

/**
 * A mnemonic's pieces as colourful tiles. Each tile shows its cue; tap it to
 * flip and see what it stands for. `revealAll` flips every tile.
 *
 * Acronyms made of words ("SNOW DROP") are laid out one word per row, so
 * they read across and line up down the columns. Pieces in the same colour
 * group (e.g. S and D) share a colour.
 */
export function MnemonicTiles({ parts, phrase = '', revealAll = false, onReveal }: { parts: MnemonicPart[]; phrase?: string; revealAll?: boolean; onReveal?(count: number): void }) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  if (!parts.length) return <p className="text-xs text-muted">No pieces written out yet.</p>
  const rows = tileRows(phrase, parts)

  function toggle(i: number) {
    const next = new Set(open)
    if (next.has(i)) next.delete(i)
    else next.add(i)
    setOpen(next)
    onReveal?.(next.size)
  }

  const tile = (p: MnemonicPart, i: number) => {
    const shown = revealAll || open.has(i)
    return (
      <button
        type="button"
        onClick={() => toggle(i)}
        aria-pressed={shown}
        aria-label={shown ? `${p.cue}: ${p.meaning || 'no meaning written'}` : `${p.cue}: tap to reveal`}
        className={cn(
          'flex min-h-14 max-w-full flex-col items-start rounded-xl border px-3 py-2 text-left transition-all duration-200 focus:ring-2 focus:ring-primary/30 focus:outline-none',
          rows && 'h-full w-full px-2 sm:px-3',
          TILE_TINTS[tintIndex(parts, i)],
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
    )
  }

  if (rows) {
    const cols = Math.max(...rows)
    let start = 0
    return (
      <div className="space-y-1.5 sm:space-y-2" aria-label="Tap a piece to see what it stands for">
        {rows.map((n, r) => {
          const from = start
          start += n
          return (
            <ol key={r} className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }} aria-label={`Word ${r + 1}`}>
              {parts.slice(from, from + n).map((p, j) => <li key={from + j} className="min-w-0">{tile(p, from + j)}</li>)}
            </ol>
          )
        })}
      </div>
    )
  }

  return (
    <ol className="flex flex-wrap gap-2" aria-label="Tap a piece to see what it stands for">
      {parts.map((p, i) => <li key={i} className="min-w-0 max-w-full">{tile(p, i)}</li>)}
    </ol>
  )
}
