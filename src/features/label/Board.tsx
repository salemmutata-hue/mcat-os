import { Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Input } from '@/components/ui'
import { shuffle } from '@/features/confusions/confusions'
import { confetti } from '@/features/fun/confetti'
import { cn } from '@/lib/cn'
import { boxOf, readName, tooBroad, type Diagram, type Part } from './diagrams'
import { DiagramFrame, DiagramView, type SpotState } from './DiagramView'

export type Mode = 'drag' | 'type'

interface Props {
  diagram: Diagram
  mode: Mode
  /** The labels to put in; the others are shown. */
  asked: Part[]
  /** Called once per label: right means right on the first try. */
  onAnswer: (p: Part, right: boolean) => void
  onDone: () => void
  onAgain: () => void
  onMissed: (parts: Part[]) => void
  onQuit: () => void
}

/** How far from a spot or its blank a dropped label still lands, in drawing units. */
const REACH = 34
/** Wrong tries before the right name is filled in. */
const TRIES = 2

interface Say { tone: 'good' | 'bad' | 'info'; text: string }

/** One round on a blank diagram. */
export function Board({ diagram, mode, asked, onAnswer, onDone, onAgain, onMissed, onQuit }: Props) {
  const [filled, setFilled] = useState<Record<string, 'right' | 'missed'>>({})
  const [wrong, setWrong] = useState<Record<string, number>>({})
  const [sel, setSel] = useState<string | null>(mode === 'type' ? asked[0].id : null)
  const [held, setHeld] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [hinted, setHinted] = useState<string | null>(null)
  const [say, setSay] = useState<Say | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const [tray] = useState(() => shuffle([...asked.map((p) => p.name), ...diagram.extras]))
  const [ghost, setGhost] = useState<{ name: string; x: number; y: number } | null>(null)
  const grab = useRef<{ name: string; x: number; y: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const svg = useRef<SVGSVGElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const top = useRef<HTMLDivElement>(null)

  const askedIds = new Set(asked.map((p) => p.id))
  const left = asked.filter((p) => !filled[p.id])
  const done = left.length === 0
  const selected = left.find((p) => p.id === sel)
  const missed = asked.filter((p) => wrong[p.id])
  const number = (p: Part) => diagram.parts.indexOf(p) + 1

  useEffect(() => {
    if (!shake) return
    const id = setTimeout(() => setShake(null), 400)
    return () => clearTimeout(id)
  }, [shake])

  /** Fills a blank in and moves on; the last one ends the round. */
  function fill(p: Part, how: 'right' | 'missed') {
    const rest = left.filter((o) => o !== p)
    setFilled((f) => ({ ...f, [p.id]: how }))
    setHeld(null)
    setTyped('')
    // Typing goes on with the next blank by number, then starts over.
    setSel(mode === 'type' && rest.length ? (rest.find((o) => number(o) > number(p)) ?? rest[0]).id : null)
    if (rest.length) return
    onDone()
    if (how === 'right' && !missed.length) confetti(90)
    top.current?.scrollIntoView?.({ block: 'start' })
  }

  function miss(p: Part, text: string) {
    const n = (wrong[p.id] ?? 0) + 1
    if (n === 1) onAnswer(p, false)
    setWrong({ ...wrong, [p.id]: n })
    setHeld(null)
    if (n >= TRIES) {
      setSay({ tone: 'bad', text: `${text} It’s ${p.name}: ${lower(p.clue)}.` })
      fill(p, 'missed')
    } else {
      setShake(p.id)
      setSay({ tone: 'bad', text: `${text} One more try. Clue: ${lower(p.clue)}.` })
    }
  }

  /** `given` is null for a name that belongs nowhere here. */
  function answer(p: Part, given: Part | null, words: string) {
    if (given === p) {
      if (!wrong[p.id]) onAnswer(p, true)
      setSay({ tone: 'good', text: `${p.name}: ${lower(p.clue)}.` })
      fill(p, wrong[p.id] ? 'missed' : 'right')
    } else if (tooBroad(p, given)) {
      setSay({ tone: 'info', text: `True, blank ${number(p)} lies in the ${lower(given!.name)}. But it has a more exact name.` })
      setHeld(null)
      setTyped('')
    } else miss(p, `Blank ${number(p)} is not ${given?.name ?? words}.`)
  }
  const place = (p: Part, name: string) => answer(p, diagram.parts.find((o) => o.name === name) ?? null, name)

  function pickBlank(p: Part) {
    if (mode === 'drag' && held) return place(p, held)
    setSel(p.id)
    setSay(null)
    if (mode === 'type') input.current?.focus()
  }

  function pickName(name: string) {
    if (dragged.current) {
      dragged.current = false
      return
    }
    if (selected) place(selected, name)
    else setHeld(held === name ? null : name)
  }

  function enter() {
    if (!selected || !typed.trim()) return
    const given = readName(diagram, typed)
    answer(selected, given, `“${typed.trim()}”`)
  }

  /** The open blank nearest to where a label was let go. */
  function under(x: number, y: number): Part | null {
    const box = svg.current?.getBoundingClientRect()
    if (!box?.width) return null
    const k = 400 / box.width
    const [px, py] = [(x - box.left) * k, (y - box.top) * k]
    const far = (p: Part) => {
      const b = boxOf(p.blank, null)
      const toBox = Math.hypot(Math.max(b.x - px, 0, px - b.x - b.w), Math.max(b.y - py, 0, py - b.y - b.h))
      return Math.min(toBox, Math.hypot(px - p.at[0], py - p.at[1]))
    }
    const best = [...left].sort((a, b) => far(a) - far(b))[0]
    return best && far(best) <= REACH ? best : null
  }

  const drag = {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>, name: string) => {
      dragged.current = false
      grab.current = { name, x: e.clientX, y: e.clientY, moved: false }
      e.currentTarget.setPointerCapture?.(e.pointerId)
    },
    onPointerMove: (e: React.PointerEvent) => {
      const g = grab.current
      if (!g || (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7)) return
      g.moved = true
      setGhost({ name: g.name, x: e.clientX, y: e.clientY })
      setSel(under(e.clientX, e.clientY)?.id ?? null)
    },
    onPointerUp: (e: React.PointerEvent) => {
      const g = grab.current
      grab.current = null
      setGhost(null)
      if (!g?.moved) return
      // The click that follows a drag is not a tap.
      dragged.current = true
      setTimeout(() => (dragged.current = false))
      const p = under(e.clientX, e.clientY)
      setSel(null)
      if (p) place(p, g.name)
    },
    onPointerCancel: () => {
      grab.current = null
      setGhost(null)
      setSel(null)
    },
  }

  const state = (p: Part): SpotState => (askedIds.has(p.id) ? (filled[p.id] ?? 'blank') : 'given')
  const used = new Set(asked.filter((p) => filled[p.id]).map((p) => p.name))
  const target = selected ?? (mode === 'type' ? left[0] : undefined)

  return (
    <div ref={top} className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink" role="status">{done ? 'All filled in' : `${asked.length - left.length} of ${asked.length} filled in`}{missed.length > 0 && <span className="text-danger"> · {missed.length} missed</span>}</p>
        <button type="button" onClick={onQuit} className="min-h-11 text-sm font-medium text-muted hover:text-ink">{done ? 'Close' : 'Stop'}</button>
      </div>

      {done && (
        <div className="space-y-3 rounded-2xl border-2 border-line bg-surface p-4">
          <p className="font-serif text-2xl font-semibold text-ink">{asked.length - missed.length} of {asked.length} right on the first try{!missed.length && ' 🎉'}</p>
          {missed.length > 0 && (
            <>
              <p className="text-sm text-muted">These come back in your daily review on Flashcards, starting tomorrow.</p>
              <ul className="space-y-1.5">
                {missed.map((p) => <li key={p.id} className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-ink"><strong>{number(p)}. {p.name}</strong>: {lower(p.clue)}</li>)}
              </ul>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            {missed.length > 0 && <Button onClick={() => onMissed(missed)}>🎯 Only the ones I missed</Button>}
            <Button variant={missed.length ? 'secondary' : 'primary'} onClick={onAgain}><RotateCcw className="size-4" /> Clear and try again</Button>
          </div>
        </div>
      )}

      <div className={cn('gap-4', !done && mode === 'drag' && 'lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start')}>
        <div className="space-y-3">
          {!done && mode === 'type' && target && (
            <form onSubmit={(e) => { e.preventDefault(); enter() }} className="flex items-center gap-2">
              <label htmlFor="label-name" className="shrink-0 text-sm font-bold text-ink">Blank {number(target)}</label>
              <Input ref={input} id="label-name" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="What is it?" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} className="min-w-0 flex-1" />
              <Button type="submit" disabled={!typed.trim()}>Check</Button>
            </form>
          )}
          <DiagramFrame diagram={diagram}>
            <DiagramView svgRef={svg} diagram={diagram} state={state} selected={done ? null : (target?.id ?? null)} shake={shake} onPick={done ? undefined : pickBlank} />
          </DiagramFrame>
        </div>

        {!done && (
          <div className="mt-3 space-y-3 lg:mt-0">
            <div aria-live="polite" className={cn('rounded-xl px-3 py-2 text-sm text-ink', !say ? 'bg-surface-2 text-muted' : say.tone === 'good' ? 'bg-tint-5-soft' : say.tone === 'bad' ? 'bg-danger-soft' : 'bg-accent-soft')}>
              {say ? `${say.tone === 'good' ? '✓ ' : ''}${say.text}` : mode === 'type' ? 'Tap a blank to jump to it. Small spelling slips are fine.' : selected ? `Now tap the name for blank ${number(selected)}.` : held ? `Now tap the blank for ${held}.` : `Drag a name onto its blank, or tap one and then the other.${diagram.extras.length ? ` ${diagram.extras.length} names don’t belong.` : ''}`}
            </div>
            {mode === 'drag' && (
              <ul aria-label="Names" className="flex flex-wrap gap-1.5 pr-5 sm:gap-2 sm:pr-0">
                {tray.filter((n) => !used.has(n)).map((name) => (
                  <li key={name}>
                    <button type="button" aria-pressed={held === name} onClick={() => pickName(name)} onPointerDown={(e) => drag.onPointerDown(e, name)} onPointerMove={drag.onPointerMove} onPointerUp={drag.onPointerUp} onPointerCancel={drag.onPointerCancel} className={cn('min-h-11 cursor-grab touch-none rounded-xl border-2 px-2.5 text-[13px] sm:px-3 sm:text-sm font-semibold text-ink shadow-sm select-none', held === name ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:border-primary', ghost?.name === name && 'opacity-30')}>{name}</button>
                  </li>
                ))}
              </ul>
            )}
            {target && (
              <div className="flex flex-wrap items-center gap-2">
                {hinted === target.id ? <p className="text-sm text-ink">💡 {target.clue}</p> : <Button variant="ghost" onClick={() => setHinted(target.id)}><Lightbulb className="size-4" /> Clue</Button>}
                <Button variant="ghost" onClick={() => {
                  if (!wrong[target.id]) onAnswer(target, false)
                  setWrong({ ...wrong, [target.id]: TRIES })
                  setSay({ tone: 'bad', text: `Blank ${number(target)} is ${target.name}: ${lower(target.clue)}.` })
                  fill(target, 'missed')
                }}>I don’t know</Button>
              </div>
            )}
          </div>
        )}
      </div>

      {ghost && <div aria-hidden className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-[130%] rounded-xl border-2 border-primary bg-primary-soft px-3 py-2 text-sm font-semibold text-ink shadow-lg" style={{ left: ghost.x, top: ghost.y }}>{ghost.name}</div>}
    </div>
  )
}

/** The first letter small, unless the word is an abbreviation or a name such as "Ca²⁺", "ADH" or "Schwann". */
function lower(s: string): string {
  return /^[A-Z][a-z]+\b/.test(s) && !/^(Broca|Wernicke|Bowman|Eustachian|Schwann|Golgi|Ca\b)/.test(s) ? s[0].toLowerCase() + s.slice(1) : s
}
