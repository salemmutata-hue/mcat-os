import { useMemo, useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { coulomb, DROPS, fieldAt, fieldLines, onLine, shift, speedAfter, type Dot } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

function Charge({ x, y, plus, r = 11, move }: { x: number; y: number; plus?: boolean; r?: number; move?: boolean }) {
  return (
    <g className={move ? 'learn-move' : undefined} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle r={r} className={plus ? 'fill-tint-7' : 'fill-tint-1'} />
      <path d={plus ? `M${-r * 0.5} 0 H${r * 0.5} M0 ${-r * 0.5} V${r * 0.5}` : `M${-r * 0.5} 0 H${r * 0.5}`} strokeWidth={r * 0.24} strokeLinecap="round" className="stroke-surface" />
    </g>
  )
}
function Arrow({ x1, y1, x2, y2, c, w = 5 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return <path transform={`translate(${x1} ${y1}) rotate(${a})`} d={`M0 0 H${L} M${L - 11} -8 L${L} 0 L${L - 11} 8`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
}

// ---------- Lesson 1 ----------

/** Four plus charges stay in each object; electrons may move from hair to balloon. */
export function RubSteps({ step }: { step: number }) {
  const say = ['both neutral: as many plus as minus', 'rubbing: electrons move to the balloon', 'balloon minus, hair plus', 'near a wall: the charges in the wall shift, and it sticks'][step]
  const moved = step === 1 ? 1 : step >= 2 ? 2 : 0
  const bx = step === 3 ? 330 : step === 1 ? 250 : 300
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={say}>
      {step < 3 && <g><rect x="40" y="60" width="140" height="120" rx="50" className="fill-tint-4-soft" /><text x="110" y="200" textAnchor="middle" className={small}>hair</text>{[0, 1, 2, 3].map((i) => <Charge key={i} x={70 + i * 27} y={98} plus />)}{[0, 1, 2, 3].map((i) => i < 4 - moved && <Charge key={i} x={70 + i * 27} y={142} />)}</g>}
      <g className="learn-move" style={{ transform: `translate(${bx}px, 0)` }}><ellipse cx="60" cy="115" rx="72" ry="62" className="fill-tint-3-soft" /><path d="M60 177 q-6 12 4 20" fill="none" strokeWidth="3" className="stroke-tint-3" />{[0, 1, 2].map((i) => <Charge key={i} x={28 + i * 30} y={96} plus />)}{Array.from({ length: 3 + moved }, (_, i) => <Charge key={i} x={16 + i * 22} y={136} />)}</g>
      {step === 3 && <g className="learn-in"><rect x="470" y="30" width="50" height="170" className="fill-tint-12-soft" />{[0, 1, 2].map((i) => <g key={i}><Charge x={480} y={70 + i * 46} plus r={9} /><Charge x={507} y={70 + i * 46} r={9} /></g>)}<text x="180" y="110" textAnchor="middle" className={small}>plus is nearer, so the pull wins</text></g>}
      <text x="260" y="236" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

// ---------- Lesson 2 ----------

export function InductionSteps({ step }: { step: number }) {
  const say = ['two metal balls touch: neutral', 'a minus rod comes near: electrons flee to the right', 'the balls are separated while the rod is still there', 'rod away: one ball is plus, one is minus'][step]
  const gap = step >= 2 ? 50 : 0
  const el = step === 0 ? [[205, 136], [235, 136], [289, 136], [319, 136]] : step === 3 ? [[220, 136], [285 + gap, 132], [304 + gap, 143], [323 + gap, 132]] : [[205, 136], [328 + gap, 124], [290 + gap, 140], [313 + gap, 145]]
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={say}>
      <circle cx="220" cy="120" r="42" className="fill-tint-12-soft stroke-tint-12" strokeWidth="2" />
      <circle cx="304" cy="120" r="42" className="learn-move fill-tint-12-soft stroke-tint-12" strokeWidth="2" style={{ transform: `translate(${gap}px, 0)` }} />
      {[205, 235].map((x) => <Charge key={x} x={x} y={104} plus />)}{[289, 319].map((x) => <Charge key={x} x={x + gap} y={98} plus move />)}
      {el.map(([x, y], i) => <Charge key={i} x={x} y={y} move />)}
      {(step === 1 || step === 2) && <g className="learn-in"><rect x="20" y="102" width="130" height="36" rx="18" className="fill-tint-1-soft" />{[0, 1, 2, 3].map((i) => <Charge key={i} x={42 + i * 29} y={120} />)}</g>}
      {step === 3 && <g className="learn-in"><text x="220" y="185" textAnchor="middle" className={label}>plus</text><text x="354" y="185" textAnchor="middle" className={label}>minus</text></g>}
      <text x="260" y="226" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

export function MetalSteps({ step }: { step: number }) {
  const say = ['extra charge pushes itself to the outside', 'inside the metal the field is zero', 'at a tip the charges crowd: strong field'][step]
  const pts: [number, number][] = step < 2 ? Array.from({ length: 12 }, (_, i) => [260 + 60 * Math.cos((i * Math.PI) / 6), 105 + 60 * Math.sin((i * Math.PI) / 6)]) : [[170, 105], [178, 70], [178, 140], [215, 52], [215, 158], [275, 66], [275, 144], [322, 88], [322, 122], [345, 97], [345, 113], [362, 105]]
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={say}>
      {step < 2 ? <circle cx="260" cy="105" r="60" className="fill-tint-12-soft" /> : <path d="M362 105 Q300 60 235 48 Q170 50 170 105 Q170 160 235 162 Q300 150 362 105 Z" className="learn-in fill-tint-12-soft" />}
      {pts.map(([x, y], i) => <Charge key={i} x={x} y={y} r={9} move />)}
      {step === 1 && <g className="learn-in">{[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3 + 0.26; const p = (r: number) => [260 + r * Math.cos(a), 105 + r * Math.sin(a)]; const [x1, y1] = p(104); const [x2, y2] = p(72); return <Arrow key={i} x1={x1} y1={y1} x2={x2} y2={y2} c="stroke-tint-4" w={4} /> })}<text x="260" y="112" textAnchor="middle" className="fill-ink text-[18px] font-bold">E = 0</text></g>}
      {step === 2 && <g className="learn-in">{[-1, 0, 1].map((i) => <Arrow key={i} x1={440} y1={105 + i * 34} x2={382} y2={105 + i * 10} c="stroke-tint-4" w={4} />)}</g>}
      <text x="260" y="228" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

export function CoulombLab() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(-2)
  const [r, setR] = useState(30)
  const F = coulomb(a * 1e-6, b * 1e-6, r / 100)
  const len = Math.min(95, 26 * Math.sqrt(F))
  const half = 25 + r * 2
  const x1 = 260 - half
  const x2 = 260 + half
  const pull = a * b < 0
  const say = F === 0 ? 'no force' : pull ? 'they pull each other' : 'they push each other away'
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`Two charges, ${say}`}>
        <line x1={x1} x2={x2} y1="95" y2="95" strokeWidth="2" strokeDasharray="4 6" className="stroke-line" />
        {[[x1, a, pull ? 1 : -1], [x2, b, pull ? -1 : 1]].map(([x, q, dir], i) => <g key={i}><Arrow x1={x + dir * 24} y1={i ? 80 : 110} x2={x + dir * (24 + len)} y2={i ? 80 : 110} c="stroke-tint-4" />{q ? <Charge x={x} y={95} plus={q > 0} r={12 + Math.abs(q) * 1.6} /> : <circle cx={x} cy="95" r="12" className="fill-tint-12" />}</g>)}
        <text x="260" y="38" textAnchor="middle" className="fill-ink text-[20px] font-bold">{F < 1 ? F.toFixed(2) : F.toFixed(1)} N</text>
        <text x="260" y="176" textAnchor="middle" className={label}>{say}</text>
      </svg>
      <Slider label="Left charge" value={a} min={-4} max={4} step={1} unit="µC" onChange={setA} color={7} />
      <Slider label="Right charge" value={b} min={-4} max={4} step={1} unit="µC" onChange={setB} color={1} />
      <Slider label="Distance" value={r} min={10} max={60} step={5} unit="cm" onChange={setR} color={5} />
      <p className={note}>Both arrows always have the same length, even when the charges are different. The distance counts twice: double it, and a quarter is left.</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

const MAPS: Record<string, { name: string; dots: Dot[]; say: string }> = {
  plus: { name: 'One plus', dots: [{ q: 1, x: 260, y: 150 }], say: 'Lines run outward in all directions. Close by they are dense: a strong field.' },
  minus: { name: 'One minus', dots: [{ q: -1, x: 260, y: 150 }], say: 'Lines run inward.' },
  pair: { name: 'Plus and minus', dots: [{ q: 1, x: 185, y: 150 }, { q: -1, x: 335, y: 150 }], say: 'A dipole. Lines leave the plus and end on the minus.' },
  twins: { name: 'Two plus', dots: [{ q: 1, x: 185, y: 150 }, { q: 1, x: 335, y: 150 }], say: 'Exactly in the middle the two pushes cancel: the field is zero there.' },
  uneven: { name: '+2 and −1', dots: [{ q: 2, x: 185, y: 150 }, { q: -1, x: 335, y: 150 }], say: 'Twice as many lines leave the +2. Only half of them end on the −1.' },
}
export function FieldLab() {
  const [id, setId] = useState('pair')
  const [t, setT] = useState('plus')
  const [x, setX] = useState(260)
  const [y, setY] = useState(80)
  const m = MAPS[id]
  const lines = useMemo(() => fieldLines(m.dots, 520, 300), [m])
  const f = fieldAt(m.dots, x, y)
  const s = t === 'plus' ? 1 : -1
  const len = f.size > 1e-7 ? Math.min(80, 16 + f.size * 4e5) : 0
  return (
    <div className="space-y-3">
      <Chips label="Charges" value={id} onChange={setId} options={Object.entries(MAPS).map(([k, v]) => ({ id: k, label: v.name, color: 7 }))} />
      <svg viewBox="0 0 520 300" className={cn(SVG, 'cursor-crosshair')} role="img" aria-label={`Field lines: ${m.name}. ${m.say}`} onClick={(ev) => { const b = ev.currentTarget.getBoundingClientRect(); setX(Math.round(((ev.clientX - b.left) / b.width) * 520)); setY(Math.round(((ev.clientY - b.top) / b.height) * 300)) }}>
        {lines.map((l, i) => { const k = Math.min(l.length - 2, id === 'minus' ? l.length - 12 : 12); const [ax, ay] = l[k]; const [bx, by] = l[k + 1]; return <g key={i}><path d={`M${l.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}`} fill="none" strokeWidth="2" className="stroke-tint-6" /><path transform={`translate(${ax} ${ay}) rotate(${(Math.atan2(by - ay, bx - ax) * 180) / Math.PI})`} d="M-6 -5 L2 0 L-6 5" fill="none" strokeWidth="2.5" className="stroke-tint-6" /></g> })}
        {m.dots.map((d, i) => <Charge key={i} x={d.x} y={d.y} plus={d.q > 0} r={d.q === 2 ? 20 : 16} />)}
        {len > 0 && <Arrow x1={x} y1={y} x2={x + (s * len * f.ex) / f.size} y2={y + (s * len * f.ey) / f.size} c="stroke-tint-4" w={6} />}
        <Charge x={x} y={y} plus={t === 'plus'} r={8} />
      </svg>
      <Chips label="Test charge" value={t} onChange={setT} options={[{ id: 'plus', label: 'Plus test charge', color: 7 }, { id: 'minus', label: 'Minus test charge', color: 1 }]} />
      <Slider label="Left to right" value={x} min={20} max={500} step={5} onChange={setX} color={4} />
      <Slider label="Top to bottom" value={y} min={20} max={280} step={5} onChange={setY} color={4} />
      <p className={note}>{m.say} The orange arrow is the force: {t === 'plus' ? 'along the lines for a plus charge.' : 'against the lines for a minus charge.'} Very strong forces are drawn shorter than they are.</p>
    </div>
  )
}

// ---------- Lesson 5 ----------

export function PlateSteps({ step }: { step: number }) {
  const say = ['between the plates: the same field everywhere', 'a plus ion falls to the minus plate, an electron to the plus plate', 'a dipole is only turned, not pulled away'][step]
  return (
    <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={say}>
      <rect x="70" y="30" width="380" height="24" rx="8" className="fill-tint-7-soft" /><rect x="70" y="190" width="380" height="24" rx="8" className="fill-tint-1-soft" />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><Charge x={94 + i * 41.5} y={42} plus r={8} /><Charge x={94 + i * 41.5} y={202} r={8} /></g>)}
      {[0, 1, 2, 3, 4, 5].map((i) => <g key={i} opacity={step ? 0.35 : 1}><Arrow x1={100 + i * 64} y1={62} x2={100 + i * 64} y2={180} c="stroke-tint-6" w={3} /></g>)}
      {step === 1 && <g className="learn-in"><Charge x={196} y={105} plus r={15} /><Arrow x1={196} y1={124} x2={196} y2={172} c="stroke-tint-4" /><Charge x={324} y={140} r={15} /><Arrow x1={324} y1={121} x2={324} y2={73} c="stroke-tint-4" /></g>}
      {step === 2 && <g className="learn-in"><g transform="translate(164 122) rotate(-60)"><rect x="-40" y="-15" width="80" height="30" rx="15" className="fill-tint-5-soft" /></g><Charge x={176} y={101} plus /><Charge x={152} y={143} /><Arrow x1={194} y1={101} x2={194} y2={145} c="stroke-tint-4" /><Arrow x1={134} y1={143} x2={134} y2={99} c="stroke-tint-4" /><path d="M236 122 h50 m-12 -9 l12 9 l-12 9" fill="none" strokeWidth="4" className="stroke-ink" /><rect x="331" y="80" width="30" height="80" rx="15" className="fill-tint-5-soft" /><Charge x={346} y={99} /><Charge x={346} y={141} plus /></g>}
      <text x="260" y="246" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

export function DropTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Shift of a droplet at the end of the plates. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Droplet', 'Charge (pC)', 'Voltage (V)', 'Shift (mm)', 'Toward'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{DROPS.map((d) => <tr key={d.id} className="border-b border-line/60">{[d.id, d.q > 0 ? `+${d.q}` : String(d.q).replace('-', '−'), d.volts, shift(d.q, d.volts).toFixed(2), d.to].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 6 ----------

export function LineLab() {
  const [kind, setKind] = useState('opposite')
  const [show, setShow] = useState('V')
  const [x, setX] = useState(3)
  const q2 = kind === 'same' ? 1 : -1
  const p = onLine(1, q2, x)
  const val = (at: number) => (show === 'V' ? onLine(1, q2, at).V : onLine(1, q2, at).E)
  const lim = show === 'V' ? 1100 : 100
  return (
    <div className="space-y-3">
      <Chips label="Right charge" value={kind} onChange={setKind} options={[{ id: 'opposite', label: '+1 and −1 nC', color: 1 }, { id: 'same', label: '+1 and +1 nC', color: 7 }]} />
      <Chips label="Show" value={show} onChange={setShow} options={[{ id: 'V', label: 'Potential V', color: 2 }, { id: 'E', label: 'Field E', color: 4 }]} />
      <Chart title={show === 'V' ? 'Potential between the charges' : 'Field between the charges'} x={[0, 10]} y={[-lim, lim]} xLabel="cm from the left charge" yLabel={show === 'V' ? 'V (volts)' : 'E (kN/C), plus = to the right'} series={[{ id: 's', label: show === 'V' ? 'V' : 'E', points: sample(val, 1, 9), tint: show === 'V' ? 2 : 4 }]} markers={[{ x, y: val(x), tint: 3, label: show === 'V' ? `${Math.round(p.V)} V` : `${p.E.toFixed(1)}` }]} />
      <Slider label="Position" value={x} min={1} max={9} step={0.5} unit="cm" onChange={setX} color={3} />
      <p className={note}>At {x} cm: V = {Math.round(p.V)} V and E = {(p.E + 0).toFixed(1)} kN/C. {x === 5 ? (kind === 'same' ? 'In the middle the field is zero, but the potential is not.' : 'In the middle the potential is zero, but the field is not.') : 'Try the middle, 5 cm, for both pairs.'}</p>
    </div>
  )
}

export function FallLab() {
  const [who, setWho] = useState<'electron' | 'proton'>('electron')
  const [v, setV] = useState(100)
  const speed = speedAfter(v, who)
  const e = who === 'electron'
  const exp = Math.floor(Math.log10(speed))
  return (
    <div className="space-y-3">
      <Chips label="Particle" value={who} onChange={(x) => setWho(x as 'electron' | 'proton')} options={[{ id: 'electron', label: 'Electron', color: 1 }, { id: 'proton', label: 'Proton', color: 7 }]} />
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`The ${who} speeds up toward the ${e ? 'high' : 'low'} potential`}>
        <path d="M50 40 L470 130 L470 150 L50 150 Z" className="fill-tint-2-soft" /><path d="M50 40 L470 130" strokeWidth="4" className="stroke-tint-2" />
        <text x="62" y="28" className={small}>+{v} V</text><text x="462" y="118" textAnchor="end" className={small}>0 V</text>
        <Charge x={e ? 400 : 120} y={e ? 95 : 35} plus={!e} r={14} />
        <Arrow x1={e ? 378 : 142} y1={e ? 90 : 40} x2={e ? 300 : 220} y2={e ? 73 : 57} c="stroke-tint-4" />
        <text x="260" y="172" textAnchor="middle" className={label}>{e ? 'the electron goes UP the voltage hill' : 'the proton rolls DOWN the voltage hill'}</text>
      </svg>
      <Slider label="Voltage" value={v} min={10} max={1000} step={10} unit="V" onChange={setV} color={2} />
      <p className={note}>Energy gained: <strong>{v} eV</strong>, for both. Speed from rest: <strong>{(speed / 10 ** exp).toFixed(1)} × 10{String(exp).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])} m/s</strong>. Both lose potential energy. The electron is lighter, so it is much faster.</p>
    </div>
  )
}

export function EquiSteps({ step }: { step: number }) {
  const say = ['rings of equal potential around a plus charge', 'along a ring: no work', 'from ring to ring: work is done'][step]
  return (
    <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={say}>
      {[[36, '900 V'], [72, '450 V'], [108, '300 V']].map(([r, t]) => <g key={t}><circle cx="260" cy="135" r={r} fill="none" strokeWidth="3" strokeDasharray="7 6" className="stroke-tint-2" /><text x="260" y={135 - Number(r) - 5} textAnchor="middle" className={small}>{t}</text></g>)}
      {[30, 150, 210, 330].map((a) => { const c = Math.cos((a * Math.PI) / 180); const s = Math.sin((a * Math.PI) / 180); return <Arrow key={a} x1={260 + 22 * c} y1={135 + 22 * s} x2={260 + 122 * c} y2={135 + 122 * s} c="stroke-tint-6" w={2.5} /> })}
      <Charge x={260} y={135} plus r={17} />
      {step === 1 && <g className="learn-in"><path d="M332 135 A72 72 0 0 1 260 207" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-5" /><Charge x={332} y={135} plus r={9} /></g>}
      {step === 2 && <g className="learn-in"><Arrow x1={380} y1={135} x2={306} y2={135} c="stroke-tint-4" w={7} /><Charge x={390} y={135} plus r={9} /><text x="410" y="140" className={small}>you push</text></g>}
      <text x="260" y="278" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}
