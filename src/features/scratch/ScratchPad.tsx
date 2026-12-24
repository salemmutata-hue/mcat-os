import { Eraser, Maximize2, Minimize2, PenLine, Save, Trash2, Undo2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '@/data/DataProvider'
import type { CanvasStroke } from '@/data/types'
import { strokePath } from '@/features/canvas/strokePath'
import { cn } from '@/lib/cn'
import { INKS, inkCss, loadScratch, PAD_H, PAD_W, saveScratch, strokesHit, toCanvasContent, toPad } from './scratch'

type Mode = 'closed' | 'small' | 'big'
const MODE_KEY = 'mcat-os:scratch-mode'
const newId = () => Math.random().toString(36).slice(2, 10)

/** A floating ✏️ button on every page that opens rough paper for finger, mouse or Apple Pencil. */
export function ScratchPad() {
  const { repo } = useData()
  const [mode, setModeState] = useState<Mode>(() => (localStorage.getItem(MODE_KEY) as Mode) || 'closed')
  const [strokes, setStrokes] = useState<CanvasStroke[]>(() => loadScratch().strokes)
  const [history, setHistory] = useState<CanvasStroke[][]>([])
  const [live, setLive] = useState<CanvasStroke | null>(null)
  const [ink, setInk] = useState<string>('ink')
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen')
  const [confirmClear, setConfirmClear] = useState(false)
  const [saved, setSaved] = useState<{ id: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const penSeen = useRef(false)

  const setMode = (m: Mode) => { setModeState(m); localStorage.setItem(MODE_KEY, m) }
  useEffect(() => saveScratch({ v: 1, strokes }), [strokes])

  const commit = (next: CanvasStroke[]) => { setHistory((h) => [...h.slice(-49), strokes]); setStrokes(next) }
  const at = (e: React.PointerEvent) => toPad(e.clientX, e.clientY, svg.current!.getBoundingClientRect())
  // Once a pen has touched the pad, fingers no longer draw (palm rejection).
  const ignore = (e: React.PointerEvent) => { if (e.pointerType === 'pen') penSeen.current = true; return e.pointerType === 'touch' && penSeen.current }

  function down(e: React.PointerEvent) {
    if (ignore(e)) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = at(e)
    if (tool === 'eraser') {
      const hit = strokesHit(strokes, x, y, 18)
      commit(hit.size ? strokes.filter((s) => !hit.has(s.id)) : strokes)
      return
    }
    setLive({ id: newId(), tool: 'pen', color: ink, size: 6, points: [x, y, e.pressure || 0.5] })
  }
  function move(e: React.PointerEvent) {
    if (ignore(e) || !(e.buttons & 1)) return
    const [x, y] = at(e)
    if (tool === 'eraser') {
      const hit = strokesHit(strokes, x, y, 18)
      if (hit.size) setStrokes(strokes.filter((s) => !hit.has(s.id)))
      return
    }
    setLive((l) => (l ? { ...l, points: [...l.points, x, y, e.pressure || 0.5] } : l))
  }
  function up() {
    if (live && live.points.length >= 3) commit([...strokes, live])
    setLive(null)
  }

  async function saveNote() {
    setSaving(true)
    setError(null)
    try {
      const n = await repo.createCanvasNote({
        title: `Scratch · ${new Date().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}`,
        layout: 'landscape',
        paper: 'blank',
        content: toCanvasContent(strokes),
      })
      setSaved({ id: n.id })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the note.')
    } finally {
      setSaving(false)
    }
  }

  if (mode === 'closed') {
    return (
      <button type="button" onClick={() => setMode('small')} aria-label="Open the scratch pad" title="Scratch pad"
        className="fixed top-1/2 right-0 z-40 flex h-12 w-9 -translate-y-1/2 items-center justify-center rounded-l-xl max-sm:h-14 max-sm:w-5 max-sm:rounded-l-lg max-sm:text-xs bg-accent text-lg shadow-lg transition-all hover:w-11 print:hidden">
        ✏️{strokes.length > 0 && <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full bg-tint-3 ring-2 ring-surface" aria-hidden />}
      </button>
    )
  }

  const big = mode === 'big'
  const tb = 'rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink'
  return (
    <section role="dialog" aria-label="Scratch pad"
      className={cn('fixed z-40 flex flex-col rounded-2xl border border-line bg-surface shadow-2xl print:hidden',
        big ? 'inset-2 sm:inset-6' : 'right-3 bottom-3 w-[min(92vw,26rem)]')}>
      <header className="flex flex-wrap items-center gap-1 border-b border-line px-2 py-1.5">
        <span className="mr-1 text-sm font-semibold text-ink">✏️ Scratch pad</span>
        <button type="button" className={cn(tb, tool === 'pen' && 'bg-primary-soft text-primary')} aria-pressed={tool === 'pen'} aria-label="Pen" onClick={() => setTool('pen')}><PenLine className="size-4" /></button>
        <button type="button" className={cn(tb, tool === 'eraser' && 'bg-primary-soft text-primary')} aria-pressed={tool === 'eraser'} aria-label="Eraser" onClick={() => setTool('eraser')}><Eraser className="size-4" /></button>
        <span className="mx-0.5 flex gap-1">
          {INKS.map((i) => (
            <button key={i.id} type="button" aria-label={`${i.name} ink`} aria-pressed={ink === i.id} onClick={() => { setInk(i.id); setTool('pen') }}
              className={cn('size-5 rounded-full', ink === i.id && tool === 'pen' && 'ring-2 ring-primary ring-offset-1 ring-offset-surface')} style={{ background: i.css }} />
          ))}
        </span>
        <button type="button" className={tb} aria-label="Undo" disabled={!history.length} onClick={() => { setStrokes(history.at(-1)!); setHistory((h) => h.slice(0, -1)) }}><Undo2 className="size-4" /></button>
        <span className="ml-auto flex items-center gap-0.5">
          <button type="button" className={tb} aria-label={big ? 'Make smaller' : 'Make bigger'} onClick={() => setMode(big ? 'small' : 'big')}>{big ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}</button>
          <button type="button" className={tb} aria-label="Minimize the scratch pad" title="Minimize (your sheet is kept)" onClick={() => setMode('closed')}><X className="size-4" /></button>
        </span>
      </header>
      <div className={cn('relative min-h-0 bg-bg', big && 'flex flex-1 items-center justify-center p-2')}>
        <svg ref={svg} viewBox={`0 0 ${PAD_W} ${PAD_H}`} aria-label="Drawing area"
          className={cn('block touch-none select-none bg-surface', big ? 'max-h-full max-w-full rounded-lg border border-line' : 'w-full')}
          style={big ? { aspectRatio: `${PAD_W} / ${PAD_H}`, height: '100%' } : { aspectRatio: `${PAD_W} / ${PAD_H}` }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {[...strokes, ...(live ? [live] : [])].map((s) => <path key={s.id} d={strokePath(s, false)} fill={inkCss(s.color)} />)}
        </svg>
        {strokes.length === 0 && !live && <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">Rough paper: write with a finger, mouse or Pencil.</p>}
      </div>
      <footer className="flex flex-wrap items-center gap-2 border-t border-line px-2 py-1.5 text-xs">
        {confirmClear ? (
          <>
            <button type="button" className="rounded px-2 py-1 font-medium text-danger hover:bg-danger-soft" onClick={() => { commit([]); setConfirmClear(false); setSaved(null) }}>Clear the sheet</button>
            <button type="button" className="rounded px-2 py-1 text-muted hover:bg-surface-2" onClick={() => setConfirmClear(false)}>Keep it</button>
          </>
        ) : (
          <button type="button" className="inline-flex items-center gap-1 rounded px-2 py-1 text-muted hover:bg-surface-2 hover:text-ink" disabled={!strokes.length} onClick={() => setConfirmClear(true)}><Trash2 className="size-3.5" /> New sheet</button>
        )}
        <span className="ml-auto flex items-center gap-2">
          {saved && <Link to={`/notes/handwritten/${saved.id}`} className="text-primary hover:underline" onClick={() => setMode('closed')}>Saved · open note</Link>}
          {error && <span className="text-danger">{error}</span>}
          <button type="button" className="inline-flex items-center gap-1 rounded-md bg-primary px-2 py-1 font-medium text-primary-ink disabled:opacity-50" disabled={!strokes.length || saving} onClick={() => void saveNote()}><Save className="size-3.5" /> {saving ? 'Saving…' : 'Save as a note'}</button>
        </span>
      </footer>
    </section>
  )
}
