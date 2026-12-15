import { ArrowLeftRight, ExternalLink, Maximize2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { BESIDE_PLACES, clampRatio, labelFor, MSG_OPEN, MSG_WHERE, openInNewWindow, safePath, SIDE_BY_SIDE_MIN, type SplitSide, type SplitState } from './split'

const NAMES: Record<SplitSide, string> = { left: 'First side', right: 'Second side' }

/**
 * Two pages of the app side by side (stacked on narrow screens), with a
 * divider you drag to resize. Each side keeps its own place as you move
 * around in it.
 */
export function SplitScreen({ state, onChange, onClose }: { state: SplitState; onChange(s: SplitState): void; onClose(keep: SplitSide): void }) {
  const box = useRef<HTMLDivElement>(null)
  const frames = { left: useRef<HTMLIFrameElement>(null), right: useRef<HTMLIFrameElement>(null) }
  // What each frame loads. Only changes when we send it somewhere; moving around inside a side updates `state` without reloading.
  const [src, setSrc] = useState({ left: state.left, right: state.right, n: 0 })
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.innerWidth >= SIDE_BY_SIDE_MIN)
  const [dragging, setDragging] = useState(false)
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= SIDE_BY_SIDE_MIN)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Messages from the sides: "I'm now at …" and "open this beside me".
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin || !e.data || typeof e.data !== 'object') return
      const from: SplitSide | null = e.source === frames.left.current?.contentWindow ? 'left' : e.source === frames.right.current?.contentWindow ? 'right' : null
      if (!from) return
      const url = safePath(String(e.data.url ?? ''))
      if (!url) return
      if (e.data.type === MSG_WHERE) {
        if (latest.current[from] !== url) {
          latest.current = { ...latest.current, [from]: url }
          onChange(latest.current)
        }
      } else if (e.data.type === MSG_OPEN) {
        const other: SplitSide = from === 'left' ? 'right' : 'left'
        go(other, url)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onChange])

  function go(side: SplitSide, url: string) {
    latest.current = { ...latest.current, [side]: url }
    onChange(latest.current)
    setSrc((s) => ({ ...s, [side]: url, n: s.n + 1 }))
  }

  function swap() {
    const s = latest.current
    latest.current = { ...s, left: s.right, right: s.left }
    onChange(latest.current)
    setSrc((x) => ({ left: s.right, right: s.left, n: x.n + 1 }))
  }

  function startDrag(e: React.PointerEvent) {
    e.preventDefault()
    const el = box.current
    if (!el) return
    setDragging(true)
    const rect = el.getBoundingClientRect()
    const move = (ev: PointerEvent) => {
      const r = wide ? (ev.clientX - rect.left) / rect.width : (ev.clientY - rect.top) / rect.height
      latest.current = { ...latest.current, ratio: clampRatio(r) }
      onChange(latest.current)
    }
    const up = () => {
      setDragging(false)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }

  function nudge(e: React.KeyboardEvent) {
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -0.05 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 0.05 : 0
    if (!step) return
    e.preventDefault()
    onChange({ ...state, ratio: clampRatio(state.ratio + step) })
  }

  const pane = (side: SplitSide, tintCls: string) => (
    <section
      aria-label={NAMES[side]}
      className="flex min-h-0 min-w-0 flex-col overflow-hidden"
      style={wide ? { width: `calc(${(side === 'left' ? state.ratio : 1 - state.ratio) * 100}% - 6px)` } : { height: `calc(${(side === 'left' ? state.ratio : 1 - state.ratio) * 100}% - 6px)` }}
    >
      <div className={cn('flex h-9 shrink-0 items-center gap-1 border-b border-line px-1.5', tintCls)}>
        <select
          aria-label={`Show on the ${NAMES[side].toLowerCase()}`}
          className="h-7 min-w-0 flex-1 truncate rounded-md border border-line bg-surface px-1.5 text-xs text-ink"
          value=""
          onChange={(e) => e.target.value && go(side, e.target.value)}
        >
          <option value="">{labelFor(state[side])}</option>
          {BESIDE_PLACES.map((p) => <option key={p.to} value={p.to}>{p.emoji} {p.label}</option>)}
          <option value="/beside">✨ More choices…</option>
        </select>
        <IconBtn label={`Open the ${NAMES[side].toLowerCase()} in its own window`} onClick={() => openInNewWindow(state[side])}><ExternalLink className="size-4" /></IconBtn>
        <IconBtn label={`Full screen: keep only the ${NAMES[side].toLowerCase()}`} onClick={() => onClose(side)}><Maximize2 className="size-4" /></IconBtn>
      </div>
      <iframe
        key={`${side}-${src.n}`}
        ref={frames[side]}
        src={src[side]}
        title={`${NAMES[side]}: ${labelFor(state[side])}`}
        className={cn('min-h-0 w-full flex-1 border-0 bg-bg', dragging && 'pointer-events-none')}
        allow="fullscreen; autoplay; encrypted-media; clipboard-write; microphone"
      />
    </section>
  )

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-bg" role="region" aria-label="Side by side">
      <div ref={box} className={cn('flex min-h-0 flex-1', wide ? 'flex-row' : 'flex-col')}>
        {pane('left', 'bg-tint-1-soft')}
        <div
          role="separator"
          aria-orientation={wide ? 'vertical' : 'horizontal'}
          aria-label="Drag to resize the two sides"
          aria-valuenow={Math.round(state.ratio * 100)}
          aria-valuemin={25}
          aria-valuemax={75}
          tabIndex={0}
          onPointerDown={startDrag}
          onKeyDown={nudge}
          className={cn('group relative flex shrink-0 touch-none items-center justify-center bg-line/60 hover:bg-primary/30 focus-visible:bg-primary/40 focus-visible:outline-none', wide ? 'w-3 cursor-col-resize flex-col' : 'h-3 cursor-row-resize flex-row', dragging && 'bg-primary/40')}
        >
          <span className={cn('rounded-full bg-muted/70', wide ? 'h-10 w-1' : 'h-1 w-10')} aria-hidden />
        </div>
        {pane('right', 'bg-tint-3-soft')}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-line bg-surface/95 p-1 shadow-lg backdrop-blur">
          <IconBtn label="Swap sides" onClick={swap}><ArrowLeftRight className="size-4" /></IconBtn>
          <button type="button" onClick={() => onClose('left')} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-ink hover:bg-surface-2">
            <X className="size-4" /> Close split
          </button>
        </div>
      </div>
    </div>
  )
}

function IconBtn({ label, onClick, children }: { label: string; onClick(): void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-surface hover:text-ink">
      {children}
    </button>
  )
}

