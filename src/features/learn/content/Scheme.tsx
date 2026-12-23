/** Draws small reaction schemes: labelled atoms, bonds and curved electron arrows. Used by the organic chemistry lessons. */

const FILL: Record<number, string> = { 0: 'fill-ink', 1: 'fill-tint-1', 2: 'fill-tint-2', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7', 12: 'fill-tint-12' }
const STROKE: Record<number, string> = { 0: 'stroke-ink', 1: 'stroke-tint-1', 2: 'stroke-tint-2', 3: 'stroke-tint-3', 4: 'stroke-tint-4', 5: 'stroke-tint-5', 6: 'stroke-tint-6', 7: 'stroke-tint-7', 12: 'stroke-tint-12' }

export interface Frame {
  /** Shown below the drawing and read out by screen readers. */
  say: string
  /** x, y, label and tint (0 is the text color). An empty label is a plain corner of the chain. */
  atoms: [number, number, string, number?][]
  /** Two atom positions, the bond order (1 to 3, 0.5 for a dashed half bond, 1.5 for a shared one) and tint. */
  bonds: [number, number, number?, number?][]
  /** SVG paths that show where a pair of electrons goes. */
  arrows?: string[]
  /** Small notes: x, y, text. */
  notes?: [number, number, string][]
}

export function Scheme({ frame, height = 226, id }: { frame: Frame; height?: number; id: string }) {
  const { atoms, bonds, arrows = [], notes = [], say } = frame
  return (
    <svg viewBox={`0 0 520 ${height}`} className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={say}>
      <defs><marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" className="fill-tint-4" /></marker></defs>
      {bonds.map(([a, b, order = 1, c = 0]) => {
        const [x1, y1] = atoms[a]
        const [x2, y2] = atoms[b]
        const len = Math.hypot(x2 - x1, y2 - y1)
        const [nx, ny] = [-(y2 - y1) / len, (x2 - x1) / len]
        return (order <= 1 ? [0] : order <= 2 ? [-3.5, 3.5] : [-6, 0, 6]).map((o) => <line key={`${a}-${b}-${o}`} x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o} className={STROKE[c]} strokeWidth={order <= 1 ? 4 : 3} strokeDasharray={order < 1 || (order === 1.5 && o > 0) ? '7 8' : undefined} strokeLinecap="round" />)
      })}
      {atoms.map(([x, y, t, c = 0], i) => t && <g key={i}><rect x={x - 5 - t.length * 4.3} y={y - 13} width={10 + t.length * 8.6} height="26" rx="10" className="fill-surface-2" /><text x={x} y={y + 6} textAnchor="middle" className={`${FILL[c]} text-[17px] font-bold`}>{t}</text></g>)}
      {arrows.map((d) => <path key={d} d={d} fill="none" className="stroke-tint-4 learn-in" strokeWidth="3.5" strokeLinecap="round" markerEnd={`url(#${id})`} />)}
      {notes.map(([x, y, t], i) => <text key={i} x={x} y={y} textAnchor="middle" className="fill-muted text-[13px]">{t}</text>)}
      <text x="260" y={height - 12} textAnchor="middle" className="fill-ink text-[15px] font-semibold">{say}</text>
    </svg>
  )
}
