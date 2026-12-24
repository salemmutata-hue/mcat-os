import { useId, useMemo } from 'react'
import { TeX } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { spotOf } from '@/features/label/diagrams'
import { SpotDrawing } from '@/features/label/DiagramView'
import { isDrawn } from './drawn'
import { imageOf, parseSetup, type Setup } from './optics'
import { parseSmiles, type Atom } from './smiles'

const S = 34
const COLOR: Record<string, string> = { O: 'fill-tint-7', N: 'fill-tint-1', S: 'fill-tint-6', P: 'fill-tint-4', F: 'fill-tint-5', Cl: 'fill-tint-5', Br: 'fill-tint-5', I: 'fill-tint-5' }
const labelColor = (a: Atom) => COLOR[a.label] ?? (a.label.length > 3 ? COLOR[a.label[0]] : null) ?? (a.label.startsWith('R') || a.label === 'Ts' ? 'fill-tint-3' : 'fill-ink')

/** A skeletal drawing. With a leading "!" the side chain of an amino acid is coloured. */
export function MoleculeDrawing({ code, big }: { code: string; big: boolean }) {
  const side = code.startsWith('!')
  const smiles = side ? code.slice(1) : code
  const { atoms, bonds } = useMemo(() => parseSmiles(smiles), [smiles])
  const inSide = (i: number) => side && i >= 2 && i <= atoms.length - 4
  const xs = atoms.map((a) => a.x * S)
  const ys = atoms.map((a) => a.y * S)
  const [left, top] = [Math.min(...xs) - 36, Math.min(...ys) - 20]
  const [w, h] = [Math.max(...atoms.map((a) => a.x * S + (a.label.length > 3 ? 62 : 36))) - left, Math.max(...ys) + 20 - top]
  const scale = big ? 1.35 : 0.9
  return (
    <svg viewBox={`${left} ${top} ${w} ${h}`} style={{ width: w * scale }} className="h-auto max-w-full" role="img" aria-label={`Structure ${smiles}`}>
      {bonds.map((b) => {
        const [p, q] = [atoms[b.a], atoms[b.b]]
        const [x1, y1, x2, y2] = [p.x * S, p.y * S, q.x * S, q.y * S]
        const [ux, uy] = [(x2 - x1) / S, (y2 - y1) / S]
        const [nx, ny] = [-uy, ux]
        const cut1 = p.charge ? 15 : p.label ? 10 : 0
        const cut2 = q.charge ? 15 : q.label ? 10 : 0
        const inward = b.center ? Math.sign((b.center[0] * S - x1) * nx + (b.center[1] * S - y1) * ny) : 0
        // [sideways shift, extra shortening at both ends]
        const lines = b.order === 1 ? [[0, 0]] : b.order === 3 ? [[-5, 0], [0, 0], [5, 0]] : inward ? [[0, 0], [5.5 * inward, 4]] : [[-3, 0], [3, 0]]
        return lines.map(([o, cut]) => (
          <line key={`${b.a}-${b.b}-${o}`} x1={x1 + nx * o + ux * Math.max(cut1, cut)} y1={y1 + ny * o + uy * Math.max(cut1, cut)} x2={x2 + nx * o - ux * Math.max(cut2, cut)} y2={y2 + ny * o - uy * Math.max(cut2, cut)} className={inSide(b.a) || inSide(b.b) ? 'stroke-tint-1' : 'stroke-ink'} strokeWidth="2.2" strokeLinecap="round" />
        ))
      })}
      {atoms.map((a, i) => {
        if (!a.label && !a.charge) return null
        const [x, y] = [a.x * S, a.y * S + 5.5]
        // Hydrogens go on the side without bonds.
        const around = bonds.flatMap((b) => (b.a === i ? [atoms[b.b]] : b.b === i ? [atoms[b.a]] : []))
        const pull = around.reduce((s, n) => s + n.x - a.x, 0)
        // A single H between a left and a right bond goes above or below.
        const between = a.h === 1 && !a.charge && around.some((n) => n.x - a.x > 0.3) && around.some((n) => n.x - a.x < -0.3)
        const up = around.reduce((s, n) => s + n.y - a.y, 0) > 0
        const half = a.label.length * 5 + 1
        const cls = cn(inSide(i) && a.label === 'C' ? 'fill-tint-1' : labelColor(a), 'text-[16px] font-bold')
        const hs = a.h > 0 && <>H{a.h > 1 && <tspan dy="4" className="text-[11px]">{a.h}</tspan>}</>
        const charge = a.charge && <tspan dy={a.h > 1 && pull <= 0.1 ? -11 : -7} className="text-[13px]">{a.charge}</tspan>
        return (
          <g key={i} className={cls}>
            {/* SCoA and OPO₃²⁻ start at the atom that holds the bond. */}
            <text x={a.label.length > 3 ? x - 6 : x} y={y} textAnchor={a.label.length > 3 ? 'start' : 'middle'}>{a.label}</text>
            {between ? <text x={x} y={y + (up ? -14 : 14)} textAnchor="middle">H</text> : pull > 0.1 ? (
              <>
                {hs && <text x={x - half} y={y} textAnchor="end">{hs}</text>}
                {charge && <text x={x + half} y={y}>{charge}</text>}
              </>
            ) : (hs || charge) && <text x={x + half} y={y}>{hs}{charge}</text>}
          </g>
        )
      })}
    </svg>
  )
}

const DEVICE_NAME: Record<Setup['device'], string> = { 'convex-lens': 'lens thick in the middle', 'concave-lens': 'lens thin in the middle', 'concave-mirror': 'mirror curved toward the object', 'convex-mirror': 'mirror bulging toward the object' }

/** Light comes from the left. F marks the focal point, 2F twice as far (the center of a mirror). */
export function OpticsDrawing({ code, big }: { code: string; big: boolean }) {
  const id = useId()
  const { device, distance, showImage } = parseSetup(code)
  const lens = device.endsWith('lens')
  const U = 46
  const cx = 190
  const cy = 70
  const H = 34
  const img = distance === null ? null : imageOf({ device, distance })
  const side = lens ? 1 : -1
  const shape = {
    'convex-lens': `M${cx} ${cy - 52} Q${cx + 20} ${cy} ${cx} ${cy + 52} Q${cx - 20} ${cy} ${cx} ${cy - 52} Z`,
    'concave-lens': `M${cx - 11} ${cy - 52} H${cx + 11} Q${cx - 5} ${cy} ${cx + 11} ${cy + 52} H${cx - 11} Q${cx + 5} ${cy} ${cx - 11} ${cy - 52} Z`,
    'concave-mirror': `M${cx - 14} ${cy - 52} Q${cx + 14} ${cy} ${cx - 14} ${cy + 52}`,
    'convex-mirror': `M${cx + 14} ${cy - 52} Q${cx - 14} ${cy} ${cx + 14} ${cy + 52}`,
  }[device]
  const arrow = (x: number, tall: number, cls: string, dashed: boolean) => (
    <g className={cls}>
      <line x1={x} y1={cy} x2={x} y2={cy - tall} strokeWidth="4" strokeDasharray={dashed ? '5 4' : undefined} />
      <path d={`M${x - 6} ${cy - tall + Math.sign(tall) * 8} L${x} ${cy - tall} L${x + 6} ${cy - tall + Math.sign(tall) * 8}`} fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
  const F = lens ? [-2, -1, 1, 2] : device === 'concave-mirror' ? [-2, -1] : [1, 2]
  const say = `Light from the left meets a ${DEVICE_NAME[device]}${distance === null ? '' : `; the object stands ${distance} focal lengths away`}`
  return (
    <svg viewBox="0 0 380 150" className={cn('h-auto w-full', big ? 'max-w-lg' : 'max-w-48')} role="img" aria-label={say}>
      <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" className="fill-tint-6" /></marker></defs>
      <line x1="10" y1={cy} x2="370" y2={cy} className="stroke-muted" strokeWidth="1.5" strokeDasharray="4 5" />
      {distance === null ? [-26, 0, 26].map((o) => <line key={o} x1="30" y1={cy + o} x2="130" y2={cy + o} className="stroke-tint-6" strokeWidth="2.5" markerEnd={`url(#${id})`} />) : F.map((k) => (
        <g key={k}>
          <circle cx={cx + k * U} cy={cy} r="3.5" className="fill-ink" />
          <text x={cx + k * U} y={cy + 20} textAnchor="middle" className="fill-ink text-[13px] font-semibold">{Math.abs(k) === 2 ? '2F' : 'F'}</text>
        </g>
      ))}
      <path d={shape} className={lens ? 'fill-tint-1-soft stroke-tint-1' : 'fill-none stroke-tint-1'} strokeWidth={lens ? 2.5 : 5} />
      {distance !== null && arrow(cx - distance * U, H, 'stroke-tint-4', false)}
      {showImage && img && arrow(cx + side * img.at * U, H * img.size, 'stroke-tint-3', img.at < 0)}
    </svg>
  )
}

/**
 * Shows one side of a card. Plain text stays text and $ starts a formula.
 * Otherwise parts are joined by " + ": ~ starts a molecule, @ an optics
 * drawing, # a spot in a blank diagram, a number in front is a coefficient, and {…} at the end holds the reagents or conditions.
 */
export function Content({ text, big = false }: { text: string; big?: boolean }) {
  if (!isDrawn(text)) return <>{text}</>
  if (text.startsWith('#')) {
    const [diagram, part] = spotOf(text)
    return <SpotDrawing diagram={diagram} part={part} className={cn('font-sans', big ? 'w-[min(24rem,78vw)]' : 'w-40')} />
  }
  // A formula may hold its own " + " and braces, so it is never split.
  if (text.startsWith('$')) return <span className={cn('block max-w-full overflow-x-auto font-sans', big ? 'text-2xl sm:text-3xl' : 'text-sm')}><TeX tex={text.slice(1)} /></span>
  const m = /^(.*?)(?: \{(.+)\})?$/.exec(text)!
  return (
    <span className={cn('flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 font-sans', big ? 'text-xl' : 'text-sm')}>
      {m[1].split(' + ').map((part, i) => {
        const p = /^(?:(\d) )?([~@])(.*)$/.exec(part)
        return (
          <span key={i} className="flex max-w-full items-center gap-1.5">
            {i > 0 && <span className="text-muted">+</span>}
            {p?.[1]}
            {!p ? part : p[2] === '~' ? <MoleculeDrawing code={p[3]} big={big} /> : <OpticsDrawing code={p[3]} big={big} />}
          </span>
        )
      })}
      {m[2] && <span className={cn('rounded-full bg-surface-2 px-2.5 py-0.5 font-semibold text-ink', big ? 'text-base' : 'text-xs')}>{m[2]}</span>}
    </span>
  )
}
