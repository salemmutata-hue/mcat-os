import { Palette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, COLORS, firstEmoji, ICON_GROUPS, setLook, useLook, type LookKind } from '@/lib/personalize'

/** A small "🎨" button that opens color and icon choices for one thing. */
export function LookPicker({ kind, id, label, className }: { kind: LookKind; id: string; label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  return (
    <div ref={box} className={cn('relative inline-block', className)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Color and icon for ${label}`} title="Color and icon" className="rounded p-1 text-muted hover:bg-surface-2 hover:text-ink">
        <Palette className="size-3.5" />
      </button>
      {open && (
        <div role="dialog" aria-label={`Color and icon for ${label}`} className="absolute right-0 z-30 mt-1 w-72 rounded-xl border border-line bg-surface p-3 shadow-lg">
          <LookPanel kind={kind} id={id} />
        </div>
      )}
    </div>
  )
}

/** Color and icon choices for one thing, shown inline (notebook settings) or in the 🎨 pop-up. */
export function LookPanel({ kind, id }: { kind: LookKind; id: string }) {
  const { repo } = useData()
  const look = useLook(kind, id)
  const [custom, setCustom] = useState('')
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-muted">Color</p>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {COLORS.map((c) => (
          <button key={c} type="button" aria-label={COLOR_CLASS[c].name} title={COLOR_CLASS[c].name} aria-pressed={look.color === c} onClick={() => setLook(repo, kind, id, { color: c })}
            className={cn('size-7 rounded-full', COLOR_CLASS[c].dot, look.color === c && 'ring-2 ring-ink ring-offset-2 ring-offset-surface')} />
        ))}
      </div>
      <p className="mb-1 text-xs font-semibold text-muted">Icon</p>
      <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
        {ICON_GROUPS.map((g) => (
          <div key={g.label}>
            <p className="mb-0.5 text-[11px] text-muted">{g.label}</p>
            <div className="grid grid-cols-8 gap-1">
              {g.icons.map((i) => (
                <button key={i} type="button" aria-label={`Icon ${i}`} aria-pressed={look.icon === i} onClick={() => setLook(repo, kind, id, { icon: i })}
                  className={cn('rounded-md text-lg leading-8 hover:bg-surface-2', look.icon === i && 'bg-primary-soft ring-1 ring-primary')}>{i}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <form className="mt-2 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); const v = firstEmoji(custom); if (v) { setLook(repo, kind, id, { icon: v }); setCustom('') } }}>
        <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Any emoji from your keyboard" aria-label="Your own emoji" className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2 py-1 text-sm text-ink" />
        <button type="submit" className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-ink">Use</button>
      </form>
      <button type="button" onClick={() => setLook(repo, kind, id, null)} className="mt-2 text-xs text-muted underline hover:text-ink">Back to default</button>
    </div>
  )
}

/** The chosen icon, or nothing. */
export function LookIcon({ kind, id, className }: { kind: LookKind; id: string; className?: string }) {
  const look = useLook(kind, id)
  return look.icon ? <span className={className} aria-hidden>{look.icon}</span> : null
}
