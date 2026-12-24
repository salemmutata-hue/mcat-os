import { cn } from '@/lib/cn'
import { ART } from './art'
import { boxOf, linesOf, type Diagram, type Part } from './diagrams'

export type SpotState = 'blank' | 'right' | 'missed' | 'given'

interface Props {
  diagram: Diagram
  /** How each blank looks. Left out: no blanks at all, just the drawing. */
  state?: (p: Part) => SpotState
  selected?: string | null
  /** The blank that just got a wrong label. */
  shake?: string | null
  onPick?: (p: Part) => void
  className?: string
  svgRef?: React.Ref<SVGSVGElement>
}

const LOOK: Record<SpotState, { box: string; line: string }> = {
  blank: { box: 'fill-surface stroke-muted', line: 'stroke-ink' },
  given: { box: 'fill-surface stroke-line', line: 'stroke-muted' },
  right: { box: 'fill-tint-5-soft stroke-tint-5', line: 'stroke-tint-5' },
  missed: { box: 'fill-danger-soft stroke-danger', line: 'stroke-danger' },
}

/** A drawing with its numbered blanks; a filled one shows its name. */
export function DiagramView({ diagram, state, selected, shake, onPick, className, svgRef }: Props) {
  const spots = state ? diagram.parts.map((part, i) => {
    const s = state(part)
    const lines = s === 'blank' ? null : linesOf(part.name)
    return { part, n: i + 1, s, lines, box: boxOf(part.blank, lines), on: selected === part.id }
  }) : []
  return (
    <svg ref={svgRef} viewBox={`0 0 400 ${diagram.height}`} role={onPick ? 'group' : 'img'} aria-label={`${diagram.title}: ${diagram.about}`} className={cn('block h-auto w-full select-none', className)}>
      {ART[diagram.id]()}
      {spots.map(({ part, s, box, on }) => {
        const [x, y] = part.at
        // The line starts at the edge of the label that faces the spot.
        const sx = Math.min(Math.max(x, box.x), box.x + box.w)
        const sy = Math.min(Math.max(y, box.y), box.y + box.h)
        return (
          <g key={part.id} aria-hidden>
            <path d={`M${sx} ${sy} L${x} ${y}`} className="stroke-surface" strokeWidth="4.5" strokeOpacity="0.8" />
            <path d={`M${sx} ${sy} L${x} ${y}`} className={on ? 'stroke-primary' : LOOK[s].line} strokeWidth={on ? 3 : 1.6} />
            <circle cx={x} cy={y} r={on ? 6 : 4} className={cn('stroke-surface', on ? 'fill-primary' : 'fill-ink')} strokeWidth="1.5" />
          </g>
        )
      })}
      {spots.map(({ part, n, s, lines, box, on }) => (
        <g
          key={part.id}
          {...(onPick && s === 'blank' ? { role: 'button', tabIndex: 0, 'aria-label': `Blank ${n}`, 'aria-pressed': on, onClick: () => onPick(part), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(part) } } } : {})}
          className={cn(onPick && s === 'blank' && 'cursor-pointer outline-none focus-visible:[&>rect]:stroke-primary', shake === part.id && 'animate-[wiggle_0.3s]')}
        >
          {/* A finger needs more room than the blank shows. */}
          {onPick && s === 'blank' && <rect x={box.x - 6} y={box.y - 10} width={box.w + 12} height={box.h + 20} fill="transparent" />}
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="9" className={on ? 'fill-primary stroke-primary' : LOOK[s].box} strokeWidth="2" strokeDasharray={s === 'blank' && !on ? '4 3' : undefined} />
          {lines ? (
            <text x={box.x + box.w / 2} y={box.y + box.h / 2 + 4 - (lines.length - 1) * 6.5} textAnchor="middle" className="fill-ink text-[12px] font-semibold">
              {lines.map((l, i) => <tspan key={l} x={box.x + box.w / 2} dy={i ? 13 : 0}>{l}</tspan>)}
            </text>
          ) : (
            <text x={box.x + box.w / 2} y={box.y + 16.5} textAnchor="middle" className={cn('text-[13px] font-bold', on ? 'fill-primary-ink' : 'fill-ink')}>{onPick ? n : '?'}</text>
          )}
        </g>
      ))}
    </svg>
  )
}

/** The frame around a diagram, narrow enough that a tall one fits on the screen. */
export function DiagramFrame({ diagram, children }: { diagram: Diagram; children: React.ReactNode }) {
  return <div className="mx-auto w-full rounded-2xl border-2 border-line bg-surface p-1 sm:p-3" style={{ maxWidth: `max(20rem, min(42rem, ${Math.round((78 * 400) / diagram.height)}vh))` }}>{children}</div>
}

/** One spot of a diagram, for a review card: only the asked blank shows. */
export function SpotDrawing({ diagram, part, className }: { diagram: Diagram; part: Part; className?: string }) {
  return <DiagramView diagram={{ ...diagram, parts: [part] }} state={() => 'blank'} selected={part.id} className={className} />
}
