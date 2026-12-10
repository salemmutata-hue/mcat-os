import { useEffect, useMemo, useRef, useState } from 'react'
import type { BookMark, BookStroke } from '@/data/types'
import { cn } from '@/lib/cn'
import { strokePath, hasPressure } from '@/features/canvas/strokePath'
import { drawPage, type PdfBook } from './pdfDoc'
import { addPoint, eraseAt, safeColor } from './marks'

export type ReaderTool = 'select' | 'pen' | 'marker' | 'eraser' | 'note'

/** Ink strokes, drawn in a 1000-wide box so stored fractions scale with the page. */
function Strokes({ strokes }: { strokes: BookStroke[] }) {
  return (
    <>
      {strokes.map((s, i) => {
        const d = strokePath({ points: s.points.map((v, j) => (j % 3 === 2 ? v : v * 1000)), size: s.size * 1000, tool: s.tool === 'marker' ? 'highlighter' : 'pen' }, hasPressure(s.points))
        return d ? <path key={i} d={d} fill={safeColor(s.color, '#1f2933')} opacity={s.tool === 'marker' ? 0.4 : 1} /> : null
      })}
    </>
  )
}

/**
 * One page of the book: the drawn page, your highlights under the invisible
 * text (so words stay selectable), your ink on top and pinned notes. Pages
 * far from the screen are not drawn, to keep big books light on iPad.
 */
export function PageView({
  book,
  n,
  width,
  aspect,
  marks,
  tool,
  penColor,
  penSize,
  markerColor,
  pencilOnly,
  activeId,
  onAspect,
  onInk,
  onPin,
  onPick,
}: {
  book: PdfBook
  n: number
  width: number
  /** Height ÷ width, from the page itself once drawn (page 1's until then). */
  aspect: number
  marks: BookMark[]
  tool: ReaderTool
  penColor: string
  penSize: number
  markerColor: string
  pencilOnly: boolean
  activeId: string | null
  onAspect(n: number, aspect: number): void
  onInk(page: number, strokes: BookStroke[]): void
  onPin(page: number, x: number, y: number): void
  onPick(mark: BookMark): void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [near, setNear] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [live, setLive] = useState<BookStroke | null>(null)
  const liveRef = useRef<BookStroke | null>(null)
  const height = Math.round(width * aspect)

  const ink = marks.find((m) => m.kind === 'ink')
  const strokes = useMemo(() => ink?.data.strokes ?? [], [ink])
  const strokesRef = useRef(strokes)
  useEffect(() => {
    strokesRef.current = strokes
  }, [strokes])
  const drawing = tool === 'pen' || tool === 'marker' || tool === 'eraser' || tool === 'note'

  // Draw only pages near the screen.
  useEffect(() => {
    const el = wrap.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const io = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), { rootMargin: '1500px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const c = canvas.current
    const t = text.current
    if (!near || !c || !t) return
    let stop: (() => void) | null = null
    let alive = true
    setError(null)
    book
      .getPage(n)
      .then((page) => {
        if (!alive) return
        const base = page.getViewport({ scale: 1 })
        const a = base.height / base.width
        if (Math.abs(a - aspect) > 0.002) onAspect(n, a)
        const job = drawPage(page, c, t, width)
        stop = job.cancel
        return job.done
      })
      .catch((e) => alive && setError(e instanceof Error ? e.message : 'This page could not be drawn.'))
    return () => {
      alive = false
      stop?.()
      // Free the memory of pages that scrolled away.
      c.width = 0
      c.height = 0
      t.replaceChildren()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, book, n, width])

  // Stop the Pencil from scrolling the page while fingers still scroll.
  useEffect(() => {
    const el = svg.current
    if (!el || !drawing) return
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0] as Touch & { touchType?: string }
      if (!pencilOnly || t?.touchType === 'stylus') e.preventDefault()
    }
    el.addEventListener('touchstart', onTouch, { passive: false })
    el.addEventListener('touchmove', onTouch, { passive: false })
    return () => {
      el.removeEventListener('touchstart', onTouch)
      el.removeEventListener('touchmove', onTouch)
    }
  }, [drawing, pencilOnly])

  function local(e: React.PointerEvent) {
    const r = svg.current!.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width, fy: (e.clientY - r.top) / r.height }
  }
  const ignored = (e: React.PointerEvent) => pencilOnly && e.pointerType !== 'pen'

  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (ignored(e) || e.button > 0) return
    const p = local(e)
    if (tool === 'note') {
      onPin(n, p.x, p.fy)
      return
    }
    svg.current!.setPointerCapture?.(e.pointerId)
    if (tool === 'eraser') {
      erase(p.x, p.y)
      liveRef.current = { points: [], size: 0, color: '', tool: 'pen' }
      return
    }
    const s: BookStroke = { points: addPoint([], p.x, p.y, e.pressure), size: tool === 'marker' ? penSize * 2.5 : penSize, color: tool === 'marker' ? markerColor : penColor, tool: tool === 'marker' ? 'marker' : 'pen' }
    liveRef.current = s
    setLive(s)
  }

  function move(e: React.PointerEvent<SVGSVGElement>) {
    const s = liveRef.current
    if (!s || ignored(e)) return
    const p = local(e)
    if (tool === 'eraser') return erase(p.x, p.y)
    const points = addPoint(s.points, p.x, p.y, e.pressure)
    if (points === s.points) return
    const next = { ...s, points }
    liveRef.current = next
    setLive(next)
  }

  function up() {
    const s = liveRef.current
    liveRef.current = null
    setLive(null)
    if (!s || tool === 'eraser' || s.points.length < 3) return
    onInk(n, [...strokesRef.current, s])
  }

  function erase(x: number, y: number) {
    const left = eraseAt(strokesRef.current, x, y, 0.012)
    if (left.length !== strokesRef.current.length) {
      strokesRef.current = left
      onInk(n, left)
    }
  }

  return (
    <div
      ref={wrap}
      data-page={n}
      className="relative mx-auto bg-white shadow-md ring-1 ring-line"
      style={{ width, height }}
      aria-label={`Page ${n}`}
      role="group"
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      {/* Highlights sit under the words, so the words stay selectable. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {marks.filter((m) => m.kind === 'highlight').map((m) =>
          (m.data.rects ?? []).map(([x, y, w, h], i) => (
            <div
              key={`${m.id}-${i}`}
              className={cn('absolute rounded-[2px] mix-blend-multiply', activeId === m.id && 'outline-2 outline-offset-1 outline-primary')}
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`, background: safeColor(m.color), opacity: 0.5 }}
            />
          )),
        )}
      </div>
      <div ref={text} className={cn('reader-text', tool !== 'select' && 'pointer-events-none')} style={{ zIndex: 2 }} />
      <svg
        ref={svg}
        viewBox={`0 0 1000 ${1000 * aspect}`}
        preserveAspectRatio="none"
        className={cn('absolute inset-0 size-full', drawing ? (tool === 'note' ? 'cursor-copy' : 'cursor-crosshair') : 'pointer-events-none')}
        style={{ zIndex: 3, touchAction: drawing && !pencilOnly ? 'none' : 'pan-x pan-y pinch-zoom' }}
        onPointerDown={drawing ? down : undefined}
        onPointerMove={drawing ? move : undefined}
        onPointerUp={drawing ? up : undefined}
        onPointerCancel={drawing ? up : undefined}
        aria-hidden
      >
        <Strokes strokes={live ? [...strokes, live] : strokes} />
      </svg>
      {marks.filter((m) => m.kind === 'note').map((m) => (
        <button
          key={m.id}
          type="button"
          onClick={() => onPick(m)}
          className={cn('absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white text-sm shadow-md', activeId === m.id && 'ring-2 ring-primary')}
          style={{ left: `${(m.data.x ?? 0) * 100}%`, top: `${(m.data.y ?? 0) * 100}%`, background: safeColor(m.color), zIndex: 4 }}
          aria-label={`Note on page ${n}: ${m.note || 'empty'}`}
          title={m.note ?? ''}
        >
          📝
        </button>
      ))}
      {error && <p className="absolute inset-x-4 top-4 rounded bg-danger-soft p-2 text-sm text-danger" style={{ zIndex: 5 }}>Page {n}: {error}</p>}
    </div>
  )
}
