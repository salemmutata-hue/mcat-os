import { Palette } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, COLORS, ICONS, setLook, useLook, type LookKind } from '@/lib/personalize'

/** A small "🎨" button that opens color and icon choices for one thing. */
export function LookPicker({ kind, id, label, className }: { kind: LookKind; id: string; label: string; className?: string }) {
  const { repo } = useData()
  const look = useLook(kind, id)
  const [open, setOpen] = useState(false)
  const [custom, setCustom] = useState('')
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
        <div role="dialog" aria-label={`Color and icon for ${label}`} className="absolute right-0 z-30 mt-1 w-60 rounded-xl border border-line bg-surface p-3 shadow-lg">
          <p className="mb-1.5 text-xs font-semibold text-muted">Color</p>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {COLORS.map((c) => (
              <button key={c} type="button" aria-label={COLOR_CLASS[c].name} aria-pressed={look.color === c} onClick={() => setLook(repo, kind, id, { color: c })}
                className={cn('size-6 rounded-full', COLOR_CLASS[c].dot, look.color === c && 'ring-2 ring-ink ring-offset-2 ring-offset-surface')} />
            ))}
          </div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Icon</p>
          <div className="mb-2 grid grid-cols-8 gap-1">
            {ICONS.map((i) => (
              <button key={i} type="button" aria-label={`Icon ${i}`} aria-pressed={look.icon === i} onClick={() => setLook(repo, kind, id, { icon: i })}
                className={cn('rounded-md text-base leading-7 hover:bg-surface-2', look.icon === i && 'bg-primary-soft')}>{i}</button>
            ))}
          </div>
          <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); const v = [...custom.trim()].slice(0, 2).join(''); if (v) { setLook(repo, kind, id, { icon: v }); setCustom('') } }}>
            <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Any emoji" aria-label="Your own emoji" className="min-w-0 flex-1 rounded-md border border-line bg-surface px-2 py-1 text-sm text-ink" />
            <button type="submit" className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-primary-ink">Use</button>
          </form>
          <button type="button" onClick={() => setLook(repo, kind, id, null)} className="mt-2 text-xs text-muted underline hover:text-ink">Back to default</button>
        </div>
      )}
    </div>
  )
}

/** The chosen icon, or nothing. */
export function LookIcon({ kind, id, className }: { kind: LookKind; id: string; className?: string }) {
  const look = useLook(kind, id)
  return look.icon ? <span className={className} aria-hidden>{look.icon}</span> : null
}
