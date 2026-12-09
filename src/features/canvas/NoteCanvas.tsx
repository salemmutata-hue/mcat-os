import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CanvasContent, CanvasImage, CanvasLayout, CanvasLink, CanvasPaper, CanvasStroke, CanvasText } from '@/data/types'
import { newId } from '@/lib/id'
import { erase, eraseParts, LINK_ICONS, LINK_TINTS, linkSize, MAX_ZOOM, MIN_ZOOM, packPoints, pageOrigins, type View } from './model'
import { hasPressure, strokePath } from './strokePath'

export type Tool = 'pen' | 'highlighter' | 'eraser' | 'text' | 'link' | 'select' | 'hand'

export type { View } from './model'

interface Props {
  layout: CanvasLayout
  paper: CanvasPaper
  content: CanvasContent
  /** Called with new content. `live` is true while a move or typing is still going on (no undo step yet). */
  onChange: (next: CanvasContent, live?: boolean) => void
  tool: Tool
  color: string
  size: number
  /** When true, only the Apple Pencil draws; fingers (and a mouse) scroll and zoom. */
  pencilOnly: boolean
  /** 'stroke' removes whole strokes; 'partial' rubs out only what the eraser touches. */
  eraserMode?: 'stroke' | 'partial'
  imageUrls: Map<string, string>
  view: View
  onView: (v: View) => void
  selected: string | null
  onSelect: (id: string | null) => void
  /** Link tool: the person tapped an empty spot to place a chip there. */
  onPlaceLink?: (x: number, y: number) => void
  /** Link tool: the person tapped an existing chip to change it. */
  onEditLink?: (link: CanvasLink) => void
  /** A chip was tapped (finger, scroll tool, text tool or keyboard): open what it points to. */
  onOpenLink?: (link: CanvasLink) => void
}

const ERASER_RADIUS = 10

/**
 * The drawing surface: an SVG with paper, pictures, pen strokes and text boxes.
 * Pens use Pointer Events, so Apple Pencil pressure on iPad gives thicker or
 * thinner lines; fingers can scroll and pinch-zoom instead of drawing.
 */
export function NoteCanvas(p: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [live, setLive] = useState<CanvasStroke | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [erasing, setErasing] = useState<Set<string>>(new Set())
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number; w: number; h: number; resize: boolean } | null>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ kind: 'pan' | 'pinch'; start: View; sx: number; sy: number; dist?: number; cx?: number; cy?: number } | null>(null)
  const drawing = useRef<number | null>(null)
  const drawingPen = useRef(false)
  const tap = useRef<{ pointerId: number; id: string; x: number; y: number } | null>(null)
  const [box, setBox] = useState({ w: 800, h: 600 })

  useLayoutEffect(() => {
    const el = svgRef.current
    if (!el) return
    const measure = () => setBox({ w: el.clientWidth || 800, h: el.clientHeight || 600 })
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [])

  const toWorld = useCallback(
    (clientX: number, clientY: number) => {
      const r = svgRef.current?.getBoundingClientRect()
      return { x: (clientX - (r?.left ?? 0) - p.view.x) / p.view.zoom, y: (clientY - (r?.top ?? 0) - p.view.y) / p.view.zoom }
    },
    [p.view],
  )

  const zoomAt = useCallback(
    (sx: number, sy: number, zoom: number, from: View = p.view) => {
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))
      const wx = (sx - from.x) / from.zoom
      const wy = (sy - from.y) / from.zoom
      p.onView({ x: sx - wx * z, y: sy - wy * z, zoom: z })
    },
    [p],
  )

  // Wheel: scroll to pan, ctrl/⌘ + wheel (or trackpad pinch) to zoom. Registered natively so it can prevent page scroll.
  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey) zoomAt(e.clientX - r.left, e.clientY - r.top, p.view.zoom * Math.exp(-e.deltaY * 0.01))
      else p.onView({ ...p.view, x: p.view.x - e.deltaX, y: p.view.y - e.deltaY })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [p, zoomAt])

  const elementAt = (target: EventTarget | null) => (target as Element | null)?.closest?.('[data-el]')?.getAttribute('data-el') ?? null
  const links = p.content.links ?? []
  const linkAt = (target: EventTarget | null) => {
    const id = (target as Element | null)?.closest?.('[data-link]')?.getAttribute('data-link')
    return id ? (links.find((l) => l.id === id) ?? null) : null
  }

  function startGesture() {
    const pts = [...pointers.current.values()]
    if (pts.length >= 2) {
      const [a, b] = pts
      gesture.current = { kind: 'pinch', start: p.view, sx: 0, sy: 0, dist: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }
    } else if (pts.length === 1) {
      gesture.current = { kind: 'pan', start: p.view, sx: pts[0].x, sy: pts[0].y }
    }
  }

  function onPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    const r = svgRef.current!.getBoundingClientRect()
    const local = { x: e.clientX - r.left, y: e.clientY - r.top }
    const isPen = e.pointerType === 'pen'
    // Palm rejection: while the Pencil is writing, ignore any other touch.
    if (drawing.current !== null && drawingPen.current && !isPen) return
    // "Pencil only" is strict: anything that is not the Pencil scrolls and zooms.
    const notPencil = p.pencilOnly && !isPen
    const fingerNavigates = notPencil || (e.pointerType === 'touch' && (p.tool === 'hand' || p.tool === 'select'))
    const chip = linkAt(e.target)
    if (fingerNavigates || p.tool === 'hand' || e.button === 1) {
      // A short tap on a chip opens it; a drag still scrolls.
      tap.current = chip && pointers.current.size === 0 ? { pointerId: e.pointerId, id: chip.id, x: local.x, y: local.y } : null
      pointers.current.set(e.pointerId, local)
      svgRef.current!.setPointerCapture?.(e.pointerId)
      if (drawing.current !== null) {
        // A second finger arrived: cancel the stroke and zoom instead.
        drawing.current = null
        setLive(null)
      }
      startGesture()
      return
    }
    if (drawing.current !== null || drag) return
    const w = toWorld(e.clientX, e.clientY)
    if (editing && p.tool !== 'text') setEditing(null)
    drawingPen.current = isPen

    if (p.tool === 'pen' || p.tool === 'highlighter') {
      drawing.current = e.pointerId
      svgRef.current!.setPointerCapture?.(e.pointerId)
      setLive({ id: newId(), tool: p.tool, color: p.color, size: p.size, points: [w.x, w.y, e.pressure || 0.5] })
    } else if (p.tool === 'eraser') {
      drawing.current = e.pointerId
      svgRef.current!.setPointerCapture?.(e.pointerId)
      if (p.eraserMode === 'partial') {
        const strokes = eraseParts(p.content.strokes, w.x, w.y, ERASER_RADIUS / p.view.zoom, newId)
        if (strokes !== p.content.strokes) p.onChange({ ...p.content, strokes }, true)
      } else {
        setErasing(erase(p.content.strokes, w.x, w.y, ERASER_RADIUS / p.view.zoom))
      }
    } else if (p.tool === 'link') {
      e.preventDefault()
      if (chip) p.onEditLink?.(chip)
      else p.onPlaceLink?.(w.x, w.y)
    } else if (p.tool === 'text') {
      if (chip) {
        p.onOpenLink?.(chip)
        return
      }
      const hit = elementAt(e.target)
      if (hit && p.content.texts.some((t) => t.id === hit)) {
        setEditing(hit)
        return
      }
      e.preventDefault()
      const t: CanvasText = { id: newId(), x: w.x, y: w.y - 12, w: 320, text: '', size: 20, color: p.color }
      p.onChange({ ...p.content, texts: [...p.content.texts, t] })
      setEditing(t.id)
    } else if (p.tool === 'select') {
      const hit = elementAt(e.target)
      const handle = (e.target as Element).getAttribute?.('data-handle') === 'resize'
      p.onSelect(hit)
      if (!hit) return
      const img = p.content.images.find((i) => i.id === hit)
      const txt = p.content.texts.find((t) => t.id === hit)
      const lnk = links.find((l) => l.id === hit)
      const el = img ?? txt ?? lnk
      if (!el) return
      svgRef.current!.setPointerCapture?.(e.pointerId)
      drawing.current = e.pointerId
      setDrag({ id: hit, dx: w.x - el.x, dy: w.y - el.y, w: img?.w ?? txt?.w ?? 0, h: img?.h ?? 0, resize: handle && Boolean(img) })
    }
  }

  function onPointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (pointers.current.has(e.pointerId)) {
      const r = svgRef.current!.getBoundingClientRect()
      pointers.current.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top })
      const g = gesture.current
      const pts = [...pointers.current.values()]
      if (g?.kind === 'pinch' && pts.length >= 2) {
        const [a, b] = pts
        const dist = Math.hypot(a.x - b.x, a.y - b.y)
        const cx = (a.x + b.x) / 2
        const cy = (a.y + b.y) / 2
        const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, g.start.zoom * (dist / (g.dist || dist))))
        const wx = (g.cx! - g.start.x) / g.start.zoom
        const wy = (g.cy! - g.start.y) / g.start.zoom
        p.onView({ x: cx - wx * z, y: cy - wy * z, zoom: z })
      } else if (g?.kind === 'pan' && pts.length === 1) {
        p.onView({ ...g.start, x: g.start.x + pts[0].x - g.sx, y: g.start.y + pts[0].y - g.sy })
      }
      return
    }
    if (drawing.current !== e.pointerId) return
    const events = (e.nativeEvent as PointerEvent).getCoalescedEvents?.() ?? []
    const list = events.length ? events : [e.nativeEvent]
    if (live) {
      const pts = [...live.points]
      for (const ev of list) {
        const w = toWorld(ev.clientX, ev.clientY)
        pts.push(w.x, w.y, ev.pressure || 0.5)
      }
      setLive({ ...live, points: pts })
    } else if (p.tool === 'eraser' && p.eraserMode === 'partial') {
      let strokes = p.content.strokes
      for (const ev of list) {
        const w = toWorld(ev.clientX, ev.clientY)
        strokes = eraseParts(strokes, w.x, w.y, ERASER_RADIUS / p.view.zoom, newId)
      }
      if (strokes !== p.content.strokes) p.onChange({ ...p.content, strokes }, true)
    } else if (p.tool === 'eraser') {
      const next = new Set(erasing)
      for (const ev of list) {
        const w = toWorld(ev.clientX, ev.clientY)
        erase(p.content.strokes, w.x, w.y, ERASER_RADIUS / p.view.zoom).forEach((id) => next.add(id))
      }
      if (next.size !== erasing.size) setErasing(next)
    } else if (drag) {
      const w = toWorld(e.clientX, e.clientY)
      const move = <T extends CanvasImage | CanvasText>(el: T): T => {
        if (el.id !== drag.id) return el
        if (drag.resize && 'h' in el) {
          const width = Math.max(40, w.x - el.x)
          return { ...el, w: width, h: width * (drag.h / drag.w) }
        }
        return { ...el, x: w.x - drag.dx, y: w.y - drag.dy }
      }
      // Moves are shown live and saved once on release.
      const moveLink = (l: CanvasLink): CanvasLink => (l.id === drag.id ? { ...l, x: w.x - drag.dx, y: w.y - drag.dy } : l)
      p.onChange({ ...p.content, images: p.content.images.map(move), texts: p.content.texts.map(move), links: links.map(moveLink) }, true)
    }
  }

  function onPointerUp(e: React.PointerEvent<SVGSVGElement>) {
    if (pointers.current.has(e.pointerId)) {
      const t = tap.current
      if (t && t.pointerId === e.pointerId && e.type === 'pointerup') {
        const r = svgRef.current!.getBoundingClientRect()
        const moved = Math.hypot(e.clientX - r.left - t.x, e.clientY - r.top - t.y)
        const chip = links.find((l) => l.id === t.id)
        if (moved < 8 && chip) p.onOpenLink?.(chip)
      }
      tap.current = null
      pointers.current.delete(e.pointerId)
      startGesture()
      if (pointers.current.size === 0) gesture.current = null
      return
    }
    if (drawing.current !== e.pointerId) return
    drawing.current = null
    drawingPen.current = false
    if (live) {
      p.onChange({ ...p.content, strokes: [...p.content.strokes, { ...live, points: packPoints(live.points) }] })
      setLive(null)
    } else if (p.tool === 'eraser' && p.eraserMode === 'partial') {
      // Commit the rub-out as one undo step.
      p.onChange(p.content)
    } else if (p.tool === 'eraser') {
      if (erasing.size) p.onChange({ ...p.content, strokes: p.content.strokes.filter((s) => !erasing.has(s.id)) })
      setErasing(new Set())
    } else if (drag) {
      setDrag(null)
      p.onChange(p.content)
    }
  }

  function updateText(id: string, text: string) {
    p.onChange({ ...p.content, texts: p.content.texts.map((t) => (t.id === id ? { ...t, text } : t)) }, true)
  }

  function finishText(id: string) {
    setEditing(null)
    const t = p.content.texts.find((x) => x.id === id)
    if (t && !t.text.trim()) p.onChange({ ...p.content, texts: p.content.texts.filter((x) => x.id !== id) })
    else p.onChange(p.content)
  }

  // Visible world rectangle (for the endless paper pattern).
  const vis = { x: -p.view.x / p.view.zoom, y: -p.view.y / p.view.zoom, w: box.w / p.view.zoom, h: box.h / p.view.zoom }
  const origins = pageOrigins(p.content.pages)
  const pattern = p.paper === 'blank' ? null : `url(#paper-${p.paper})`
  const cursor = p.tool === 'hand' ? 'grab' : p.tool === 'text' ? 'text' : p.tool === 'select' ? 'default' : p.tool === 'link' ? 'copy' : 'crosshair'

  return (
    <svg
      ref={svgRef}
      className="h-full w-full select-none"
      style={{ touchAction: 'none', cursor, background: 'var(--app-desk)' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="application"
      aria-label="Note canvas"
    >
      <defs>
        <pattern id="paper-lined" width="32" height="32" patternUnits="userSpaceOnUse">
          <line x1="0" y1="31.5" x2="32" y2="31.5" stroke="var(--app-paper-line)" strokeWidth="1" />
        </pattern>
        <pattern id="paper-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="var(--app-paper-line)" strokeWidth="0.8" />
        </pattern>
        <pattern id="paper-dotted" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="1.2" fill="var(--app-paper-line)" />
        </pattern>
      </defs>
      <g transform={`translate(${p.view.x} ${p.view.y}) scale(${p.view.zoom})`}>
        {p.layout === 'infinite' ? (
          <>
            <rect x={vis.x} y={vis.y} width={vis.w} height={vis.h} fill="var(--app-paper)" />
            {pattern && <rect x={vis.x} y={vis.y} width={vis.w} height={vis.h} fill={pattern} />}
          </>
        ) : (
          p.content.pages.map((page, i) => (
            <g key={i} transform={`translate(${origins[i].x} ${origins[i].y})`}>
              <rect width={page.w} height={page.h} fill="var(--app-paper)" stroke="var(--app-line)" strokeWidth={1 / p.view.zoom} />
              {page.bg && p.imageUrls.get(page.bg) && <image href={p.imageUrls.get(page.bg)} width={page.w} height={page.h} preserveAspectRatio="none" />}
              {pattern && !page.bg && <rect width={page.w} height={page.h} fill={pattern} />}
            </g>
          ))
        )}

        {p.content.images.map((img) => (
          <g key={img.id} data-el={img.id}>
            {p.imageUrls.get(img.src) ? (
              <image href={p.imageUrls.get(img.src)} x={img.x} y={img.y} width={img.w} height={img.h} preserveAspectRatio="xMidYMid meet" />
            ) : (
              <rect x={img.x} y={img.y} width={img.w} height={img.h} fill="var(--app-surface-2)" />
            )}
            {p.selected === img.id && (
              <>
                <rect x={img.x} y={img.y} width={img.w} height={img.h} fill="none" stroke="var(--app-primary)" strokeWidth={2 / p.view.zoom} strokeDasharray={`${6 / p.view.zoom}`} />
                <rect data-handle="resize" x={img.x + img.w - 8 / p.view.zoom} y={img.y + img.h - 8 / p.view.zoom} width={16 / p.view.zoom} height={16 / p.view.zoom} fill="var(--app-primary)" style={{ cursor: 'nwse-resize' }} />
              </>
            )}
          </g>
        ))}

        {p.content.strokes.map((s) => (
          <path
            key={s.id}
            d={strokePath(s, hasPressure(s.points))}
            fill={s.color}
            opacity={erasing.has(s.id) ? 0.2 : s.tool === 'highlighter' ? 0.4 : 1}
            style={s.tool === 'highlighter' ? { mixBlendMode: 'multiply' } : undefined}
          />
        ))}
        {live && <path d={strokePath(live, hasPressure(live.points))} fill={live.color} opacity={live.tool === 'highlighter' ? 0.4 : 1} />}

        {p.content.texts.map((t) => (
          <foreignObject key={t.id} data-el={t.id} x={t.x} y={t.y} width={t.w} height={Math.max(40, (t.text.split('\n').length + 1) * t.size * 1.35)} overflow="visible">
            {editing === t.id ? (
              <textarea
                autoFocus
                value={t.text}
                aria-label="Note text"
                onChange={(e) => updateText(t.id, e.target.value)}
                onBlur={() => finishText(t.id)}
                onPointerDown={(e) => e.stopPropagation()}
                style={{ fontSize: t.size, color: t.color, lineHeight: 1.35, width: '100%', height: '100%', background: 'transparent', border: '1px dashed var(--app-primary)', outline: 'none', resize: 'none', fontFamily: 'var(--font-sans)', padding: 2 }}
              />
            ) : (
              <div
                style={{ fontSize: t.size, color: t.color, lineHeight: 1.35, whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', padding: 3, outline: p.selected === t.id ? '2px dashed var(--app-primary)' : undefined }}
                onDoubleClick={() => setEditing(t.id)}
              >
                {t.text}
              </div>
            )}
          </foreignObject>
        ))}

        {links.map((l) => {
          const { w, h } = linkSize(l.label)
          const n = LINK_TINTS[l.target.kind]
          return (
            <g
              key={l.id}
              data-el={l.id}
              data-link={l.id}
              role="link"
              tabIndex={0}
              aria-label={`Open link: ${l.label}`}
              style={{ cursor: p.tool === 'pen' || p.tool === 'highlighter' || p.tool === 'eraser' ? undefined : 'pointer' }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  p.onOpenLink?.(l)
                }
              }}
            >
              <title>{l.label}</title>
              <rect
                x={l.x}
                y={l.y}
                width={w}
                height={h}
                rx={h / 2}
                fill={`var(--app-tint-${n}-soft)`}
                stroke={p.selected === l.id ? 'var(--app-primary)' : `var(--app-tint-${n})`}
                strokeWidth={p.selected === l.id ? 2.5 : 1.5}
                strokeDasharray={p.selected === l.id ? '5 3' : undefined}
              />
              <text x={l.x + 10} y={l.y + h / 2 + 5} fontSize={14} fontFamily="var(--font-sans)" fill="var(--app-ink)">
                <tspan>{LINK_ICONS[l.target.kind]} </tspan>
                <tspan fontWeight={600} fill={`var(--app-tint-${n})`}>{l.label.length > 44 ? `${l.label.slice(0, 43)}…` : l.label}</tspan>
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}
