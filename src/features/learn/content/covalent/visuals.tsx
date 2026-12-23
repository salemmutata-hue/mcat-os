import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { rank, type Group } from '@/features/lab/orgo/models'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { BONDS, butane, ezOf, formalCharge, GLUCOSE_ROTATION, LEWIS, observed, POLAR, poseOf, RESONANCE, type Mol } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const EL: Record<string, number> = { H: 1, C: 12, N: 2, O: 7, F: 8, B: 5, Br: 4, Cl: 8 }
const sign = (n: number) => (n === 0 ? '0' : `${n > 0 ? '+' : '−'}${Math.abs(n)}`)

/** Sticks, lone-pair dots and formal charges, all drawn from the data. */
function Molecule({ m, charges = false }: { m: Mol; charges?: boolean }) {
  return (
    <g>
      {m.bonds.map(([i, j, n]) => {
        const a = m.atoms[i]
        const b = m.atoms[j]
        const len = Math.hypot(b.x - a.x, b.y - a.y)
        const nx = (-(b.y - a.y) / len) * 8
        const ny = ((b.x - a.x) / len) * 8
        return Array.from({ length: n }, (_, k) => { const o = k - (n - 1) / 2; return <line key={`${i}${j}${k}`} x1={a.x + nx * o} y1={a.y + ny * o} x2={b.x + nx * o} y2={b.y + ny * o} className="stroke-ink" strokeWidth="4" /> })
      })}
      {m.atoms.map((a, i) => {
        const q = formalCharge(m, i)
        return (
          <g key={i}>
            <circle cx={a.x} cy={a.y} r={a.el === 'H' ? 15 : 20} className={tint(EL[a.el]).fill} />
            <text x={a.x} y={a.y + 6} textAnchor="middle" className="fill-surface text-[17px] font-bold">{a.el}</text>
            {(a.lp ?? []).map((d) => { const r = (d * Math.PI) / 180; const x = a.x + 29 * Math.cos(r); const y = a.y - 29 * Math.sin(r); return <g key={d}><circle cx={x - 5 * Math.sin(r)} cy={y - 5 * Math.cos(r)} r="3.4" className="fill-tint-4" /><circle cx={x + 5 * Math.sin(r)} cy={y + 5 * Math.cos(r)} r="3.4" className="fill-tint-4" /></g> })}
            {charges && q !== 0 && <g><circle cx={a.x + 17} cy={a.y - 17} r="12" className="fill-surface stroke-ink" strokeWidth="1.5" /><text x={a.x + 17} y={a.y - 12} textAnchor="middle" className="fill-ink text-[13px] font-bold">{sign(q)}</text></g>}
          </g>
        )
      })}
    </g>
  )
}

// ---------- Lesson 1 ----------

export function LewisExplorer() {
  const [id, setId] = useState('water')
  const m = LEWIS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Lewis structure of ${m.name}`}><Molecule m={m} charges /></svg>
      <Chips label="Molecule" value={id} onChange={setId} options={LEWIS.map((x) => ({ id: x.id, label: x.name, color: 4 }))} />
      <ul className="grid gap-1 rounded-2xl bg-surface-2 p-3 text-sm text-ink sm:grid-cols-2">
        {m.atoms.map((a, i) => ({ a, i })).filter(({ a }) => a.el !== 'H').map(({ a, i }) => { const q = formalCharge(m, i); const sticks = m.bonds.reduce((s, [p, r, n]) => s + (p === i || r === i ? n : 0), 0); const dots = 2 * (a.lp?.length ?? 0); return <li key={i} className="tabular-nums"><strong>{a.el}</strong>: {q + dots + sticks} − {dots} dots − {sticks} sticks = <strong>{sign(q)}</strong></li> })}
      </ul>
      <p className={note}>{m.note}</p>
    </div>
  )
}

export function LewisSteps({ step }: { step: number }) {
  const O = (x: number, dots: number[]) => ({ el: 'O', x, y: 100, lp: dots })
  const C = { el: 'C', x: 260, y: 100 }
  const frames: Mol[] = [
    { id: '0', name: '', charge: 0, note: '', atoms: [{ el: 'O', x: 140, y: 100 }, C, { el: 'O', x: 380, y: 100 }], bonds: [] },
    { id: '1', name: '', charge: 0, note: '', atoms: [{ el: 'O', x: 140, y: 100 }, C, { el: 'O', x: 380, y: 100 }], bonds: [[0, 1, 1], [1, 2, 1]] },
    { id: '2', name: '', charge: 0, note: '', atoms: [O(140, [90, 180, 270]), C, O(380, [90, 0, 270])], bonds: [[0, 1, 1], [1, 2, 1]] },
    { id: '3', name: '', charge: 0, note: '', atoms: [O(140, [120, 240]), C, O(380, [60, 300])], bonds: [[0, 1, 2], [1, 2, 2]] },
  ]
  return (
    <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="Drawing carbon dioxide step by step">
      <Molecule m={frames[step]} />
      <text x="260" y="34" textAnchor="middle" className={label}>{['16 electrons to place', '16 − 4 = 12 left', '0 left, but carbon has only 4', 'everyone has 8'][step]}</text>
      <text x="260" y="168" textAnchor="middle" className={small}>{['C brings 4, each O brings 6', 'one stick = 2 electrons', 'outer atoms are filled first', 'two lone pairs became bonds'][step]}</text>
    </svg>
  )
}

// 2-Butanol drawn in three ways.
const chainX = [110, 210, 310, 410]
const BUTANOL: Mol = {
  id: 'butanol', name: '2-butanol', charge: 0, note: '',
  atoms: [...chainX.map((x) => ({ el: 'C', x, y: 120 })), { el: 'O', x: 210, y: 62, lp: [180, 0] }, { el: 'H', x: 210, y: 16 }, { el: 'H', x: 50, y: 120 }, { el: 'H', x: 470, y: 120 }, ...[110, 310, 410].map((x) => ({ el: 'H', x, y: 68 })), ...chainX.map((x) => ({ el: 'H', x, y: 172 }))],
  bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [1, 4, 1], [4, 5, 1], [0, 6, 1], [3, 7, 1], [0, 8, 1], [2, 9, 1], [3, 10, 1], [0, 11, 1], [1, 12, 1], [2, 13, 1], [3, 14, 1]],
}
export function ThreeDrawings({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['2-Butanol with every atom and bond', '2-Butanol as a condensed formula', '2-Butanol as a line drawing'][step]}>
      {step === 0 && <Molecule m={BUTANOL} />}
      {step === 1 && <text x="260" y="112" textAnchor="middle" className="fill-ink text-[30px] font-bold learn-in">CH₃CH(OH)CH₂CH₃</text>}
      {step === 2 && <g className="learn-in"><path d="M130 140 L216 90 L302 140 L388 90" fill="none" className="stroke-ink" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /><line x1="216" x2="216" y1="90" y2="46" className="stroke-ink" strokeWidth="5" /><text x="216" y="36" textAnchor="middle" className="fill-tint-7 text-[22px] font-bold">OH</text>{[[130, 140, 'CH₃', 0, 28], [216, 90, 'CH', 0, 30], [302, 140, 'CH₂', 0, 28], [388, 90, 'CH₃', 0, -16]].map(([x, y, t, dx, dy]) => <g key={x as number}><circle cx={x as number} cy={y as number} r="6" className="fill-tint-4" /><text x={(x as number) + (dx as number)} y={(y as number) + (dy as number)} textAnchor="middle" className="fill-tint-4 text-[14px] font-bold">{t}</text></g>)}</g>}
      <text x="260" y="216" textAnchor="middle" className={label}>{['full: every atom, bond and lone pair', 'condensed: a branch goes in brackets', 'line: each corner and end is a carbon'][step]}</text>
    </svg>
  )
}
export function PentanoneLine() {
  return <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label="Line drawing: a zigzag with five carbons and a double-bonded O on the second"><path d="M100 128 L180 82 L260 128 L340 82 L420 128" fill="none" className="stroke-ink" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /><line x1="175" x2="175" y1="82" y2="44" className="stroke-ink" strokeWidth="4" /><line x1="185" x2="185" y1="82" y2="44" className="stroke-ink" strokeWidth="4" /><text x="180" y="36" textAnchor="middle" className="fill-tint-7 text-[22px] font-bold">O</text></svg>
}

export function LewisAcid({ step }: { step: number }) {
  const joined = step > 0
  const dx = joined ? 0 : -46
  const m: Mol = { id: 'n', name: '', charge: 0, note: '', atoms: [{ el: 'N', x: 210 + dx, y: 100, lp: joined ? undefined : [0] }, { el: 'H', x: 150 + dx, y: 52 }, { el: 'H', x: 130 + dx, y: 100 }, { el: 'H', x: 150 + dx, y: 148 }], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }
  const b: Mol = { id: 'b', name: '', charge: 0, note: '', atoms: [{ el: 'B', x: 310 - dx, y: 100 }, { el: 'F', x: 370 - dx, y: 52 }, { el: 'F', x: 390 - dx, y: 100 }, { el: 'F', x: 370 - dx, y: 148 }], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] }
  return (
    <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label="Ammonia shares its lone pair with boron trifluoride">
      {joined && <line x1="210" x2="310" y1="100" y2="100" className="stroke-tint-4 learn-in" strokeWidth="6" />}
      <Molecule m={m} /><Molecule m={b} />
      <text x={150 + dx} y="26" textAnchor="middle" className={small}>{joined ? '' : 'Lewis base: has a pair'}</text><text x={370 - dx} y="26" textAnchor="middle" className={small}>{joined ? '' : 'Lewis acid: needs a pair'}</text>
      <text x="260" y="186" textAnchor="middle" className={label}>{joined ? 'both electrons came from nitrogen: now N is +1 and B is −1' : 'boron has only 6 electrons'}</text>
    </svg>
  )
}

// ---------- Lesson 2 ----------

export function ResonanceExplorer() {
  const [id, setId] = useState('carbonate')
  const [k, setK] = useState(0)
  const r = RESONANCE.find((x) => x.id === id)!
  const f = r.forms[k]
  return (
    <div className="space-y-3">
      <Chips label="Molecule" value={id} onChange={(v) => { setId(v); setK(0) }} options={RESONANCE.map((x) => ({ id: x.id, label: x.name, color: 5 }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${r.name}, form ${k + 1}: ${f.rating}`}><Molecule m={f} charges /><text x="20" y="28" className={label}>form {k + 1} of {r.forms.length}</text><text x="20" y="48" className="fill-tint-4 text-[14px] font-bold">{f.rating}</text></svg>
      <Chips label="Form" value={String(k)} onChange={(v) => setK(Number(v))} options={r.forms.map((_, i) => ({ id: String(i), label: `Form ${i + 1}`, color: 4 }))} />
      <p className="text-sm text-ink">{f.note}</p>
      <p className={note}><strong>The real molecule:</strong> {r.blend}</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function PolarExplorer() {
  const [id, setId] = useState('h2o')
  const m = POLAR.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${m.name}: dipole moment ${m.debye} debye`}>
        <Molecule m={m} />
        {m.pulls.map(([i, j]) => { const a = m.atoms[i]; const b = m.atoms[j]; const t = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI; const L = Math.hypot(b.x - a.x, b.y - a.y); return <g key={`${i}${j}`} transform={`translate(${a.x} ${a.y}) rotate(${t}) translate(0 20)`}><path d={`M${L * 0.25} 0 H${L * 0.75} m-9 -6 l9 6 l-9 6`} fill="none" className="stroke-tint-5" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></g> })}
        {m.net && <path d="M470 170 V70 m-11 14 l11 -14 l11 14" fill="none" className="stroke-tint-4 learn-in" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />}
        <text x="470" y="200" textAnchor="middle" className={label}>{m.debye} D</text>
        <text x="20" y="28" className={m.net ? 'fill-tint-4 text-[15px] font-bold' : label}>{m.net ? 'polar' : 'nonpolar'}</text>
      </svg>
      <Chips label="Molecule" value={id} onChange={setId} options={POLAR.map((x) => ({ id: x.id, label: x.name, color: 5 }))} />
      <p className={note}>{m.note} Small arrows: each polar bond. Big arrow: the sum. Arrows point to the negative end.</p>
    </div>
  )
}

// ---------- Lesson 5 ----------

function Lobes({ x, className, tilt = 0 }: { x: number; className: string; tilt?: number }) {
  return <g transform={`rotate(${tilt} ${x} 110)`}><ellipse cx={x} cy="72" rx="17" ry="34" className={className} opacity="0.55" /><ellipse cx={x} cy="148" rx="17" ry="34" className={className} opacity="0.55" /></g>
}
export function SigmaPiSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 236" className={SVG} role="img" aria-label={['A sigma bond', 'p orbitals side by side', 'A pi bond with a sigma bond', 'A triple bond'][step]}>
      <ellipse cx="260" cy="110" rx="60" ry="17" className="fill-tint-5" opacity="0.6" />
      {step >= 1 && <><Lobes x={196} className="fill-tint-4" /><Lobes x={324} className="fill-tint-4" /></>}
      {step >= 2 && <g className="learn-in"><path d="M206 50 Q260 22 314 50" fill="none" className="stroke-tint-4" strokeWidth="13" opacity="0.6" strokeLinecap="round" /><path d="M206 170 Q260 198 314 170" fill="none" className="stroke-tint-4" strokeWidth="13" opacity="0.6" strokeLinecap="round" /></g>}
      {step === 3 && <g className="learn-in"><path d="M200 92 Q260 66 320 92" fill="none" className="stroke-tint-2" strokeWidth="11" opacity="0.7" strokeLinecap="round" /><path d="M200 128 Q260 154 320 128" fill="none" className="stroke-tint-2" strokeWidth="11" opacity="0.7" strokeLinecap="round" /></g>}
      {[196, 324].map((x) => <circle key={x} cx={x} cy="110" r="12" className="fill-tint-12" />)}
      <text x="260" y="224" textAnchor="middle" className={label}>{['σ: head to head, on the line', 'p orbitals stand upright', 'π: above and below the line', 'triple: one σ and two π'][step]}</text>
    </svg>
  )
}

const HYB = [
  { name: 'sp³', used: 4, angle: '109.5°', shape: 'tetrahedral', s: '25%', eg: 'CH₄', dirs: [90, 200, 250, 340] },
  { name: 'sp²', used: 3, angle: '120°', shape: 'trigonal planar', s: '33%', eg: 'C₂H₄', dirs: [90, 210, 330] },
  { name: 'sp', used: 2, angle: '180°', shape: 'linear', s: '50%', eg: 'C₂H₂', dirs: [0, 180] },
]
export function HybridSteps({ step }: { step: number }) {
  const v = HYB[step]
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={`${v.name}: ${v.used} equal orbitals, ${v.angle}`}>
      <text x="24" y="34" className={label}>mix 1 s + {v.used - 1} p</text>
      {['s', 'p', 'p', 'p'].map((o, i) => <g key={i}><rect x={24 + i * 54} y="48" width="44" height="44" rx="10" className={i < v.used ? 'fill-tint-5' : 'fill-tint-4'} opacity={i < v.used ? 0.9 : 0.9} /><text x={46 + i * 54} y="76" textAnchor="middle" className="fill-surface text-[17px] font-bold">{o}</text></g>)}
      <path d="M130 102 V122 m-7 -8 l7 8 l7 -8" fill="none" className="stroke-ink" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      {Array.from({ length: 4 }, (_, i) => <g key={i} className="learn-in"><rect x={24 + i * 54} y="132" width="44" height="44" rx="10" className={i < v.used ? 'fill-tint-3' : 'fill-tint-4'} /><text x={46 + i * 54} y="160" textAnchor="middle" className="fill-surface text-[14px] font-bold">{i < v.used ? v.name : 'p'}</text></g>)}
      <text x="24" y="206" className={small}>{4 - v.used === 0 ? 'nothing left for π bonds' : `${4 - v.used} p left for ${4 - v.used} π bond${4 - v.used > 1 ? 's' : ''}`}</text>
      {v.dirs.map((d) => <ellipse key={d} cx={400 + 36} cy="104" rx="36" ry="15" transform={`rotate(${-d} 400 104)`} className="fill-tint-3" opacity="0.6" />)}
      <circle cx="400" cy="104" r="11" className="fill-tint-12" />
      <text x="400" y="204" textAnchor="middle" className={label}>{v.shape}, {v.angle}</text>
      <text x="500" y="30" textAnchor="end" className={small}>{v.s} s, like {v.eg}</text>
    </svg>
  )
}

export function BondBars() {
  const [kind, setKind] = useState('C–C')
  const [n, setN] = useState(1)
  const b = BONDS[kind][n - 1]
  const gap = b.pm * 1.6
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${kind} with order ${n}: ${b.pm} picometers, ${b.kj} kilojoules per mole`}>
        {Array.from({ length: n }, (_, i) => <line key={i} x1={260 - gap / 2} x2={260 + gap / 2} y1={62 + (i - (n - 1) / 2) * 12} y2={62 + (i - (n - 1) / 2) * 12} className="stroke-ink" strokeWidth="5" />)}
        {[-1, 1].map((s, i) => <g key={s} className="learn-move"><circle cx={260 + (s * gap) / 2} cy="62" r="26" className={tint(EL[kind[i ? 2 : 0]]).fill} /><text x={260 + (s * gap) / 2} y="69" textAnchor="middle" className="fill-surface text-[19px] font-bold">{kind[i ? 2 : 0]}</text></g>)}
        <text x="24" y="134" className={small}>length</text><rect x="90" y="120" width={(b.pm / 160) * 290} height="20" rx="10" className="fill-tint-1 transition-all duration-500" /><text x="500" y="136" textAnchor="end" className={label}>{b.pm} pm</text>
        <text x="24" y="172" className={small}>energy</text><rect x="90" y="158" width={(b.kj / 960) * 290} height="20" rx="10" className="fill-tint-7 transition-all duration-500" /><text x="500" y="174" textAnchor="end" className={label}>{b.kj} kJ/mol</text>
      </svg>
      <Chips label="Atoms" value={kind} onChange={setKind} options={Object.keys(BONDS).map((k) => ({ id: k, label: `${k[0]} and ${k[2]}`, color: 1 }))} />
      <Chips label="Bond" value={String(n)} onChange={(v) => setN(Number(v))} options={['single', 'double', 'triple'].map((t, i) => ({ id: String(i + 1), label: t, color: 7 }))} />
      <p className={note}>{n === 1 ? 'A single bond can spin like a wheel on an axle.' : 'A π bond locks it: turning would pull the side-by-side p orbitals apart.'} {kind === 'C–C' ? 'The second bond adds 267 kJ, less than the 347 of the first: one π is weaker than one σ.' : kind === 'N–N' ? 'Nitrogen is the odd one out: its single bond is weak, because the lone pairs of the two small atoms repel each other. That makes N₂ so stable by comparison.' : ''} Average values.</p>
    </div>
  )
}

// ---------- Lesson 6 ----------

export function ButaneSpinner() {
  const [d, setD] = useState(60)
  const spoke = (deg: number, r0: number, r1: number) => { const a = (deg * Math.PI) / 180; return { x1: 130 + r0 * Math.sin(a), y1: 116 - r0 * Math.cos(a), x2: 130 + r1 * Math.sin(a), y2: 116 - r1 * Math.cos(a) } }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <svg viewBox="0 0 260 232" className="mx-auto block w-full max-w-xs rounded-3xl bg-surface-2" role="img" aria-label={`Newman projection of butane at ${d} degrees, ${poseOf(d)}`}>
        {[0, 120, 240].map((o) => { const s = spoke(d + o, 40, 74); return <g key={o}><line {...s} className="stroke-tint-1" strokeWidth="5" /><circle cx={s.x2} cy={s.y2} r={o ? 11 : 20} className="fill-tint-1" /><text x={s.x2} y={s.y2 + 5} textAnchor="middle" className="fill-surface text-[12px] font-bold">{o ? 'H' : 'CH₃'}</text></g> })}
        <circle cx="130" cy="116" r="40" className="fill-surface stroke-tint-1" strokeWidth="5" />
        {[0, 120, 240].map((o) => { const s = spoke(o, 0, 88); return <g key={o}><line {...s} className="stroke-tint-4" strokeWidth="5" /><circle cx={s.x2} cy={s.y2} r={o ? 11 : 20} className="fill-tint-4" /><text x={s.x2} y={s.y2 + 5} textAnchor="middle" className="fill-surface text-[12px] font-bold">{o ? 'H' : 'CH₃'}</text></g> })}
      </svg>
      <div className="space-y-2">
        <Chart title="Energy of butane against the angle between its end methyl groups" x={[0, 360]} y={[0, 22]} xLabel="Angle between the CH₃ groups (°)" yLabel="Energy (kJ/mol)" series={[{ id: 'e', label: 'Energy', points: sample(butane, 0, 360, 120), tint: 4 }]} markers={[{ x: d, y: butane(d), tint: 1 }]} onDrag={(v) => setD(Math.round(Math.min(360, Math.max(0, v))))} />
        <Slider label="Turn the back carbon" value={d} min={0} max={360} step={5} unit="°" onChange={setD} color={1} />
        <p className={note}><strong>{butane(d).toFixed(0)} kJ/mol</strong> above the best pose. {poseOf(d)}.</p>
      </div>
    </div>
  )
}

export function IsomerTree({ step }: { step: number }) {
  const rows: [string, string, number][] = [['Connected differently?', 'constitutional isomers', 5], ['Just a turned single bond?', 'conformers (one molecule)', 6], ['Mirror images that don’t match?', 'enantiomers', 4], ['Not mirror images?', 'diastereomers', 2]]
  return (
    <svg viewBox="0 0 520 244" className={SVG} role="img" aria-label="A decision tree for isomers">
      <text x="260" y="26" textAnchor="middle" className={label}>Same formula, but not the same drawing</text>
      {rows.map(([q, a, t], i) => i <= step && (
        <g key={q} className="learn-in">
          {i > 0 && <path d={`M34 ${i * 52 + 22} V${i * 52 + 44} m-6 -7 l6 7 l6 -7`} fill="none" className="stroke-muted" strokeWidth="3" strokeLinecap="round" />}
          <text x="50" y={i * 52 + 68} className="fill-ink text-[14px] font-semibold">{q}</text>
          <rect x="278" y={i * 52 + 44} width="230" height="38" rx="12" className={tint(t).fill} /><text x="393" y={i * 52 + 68} textAnchor="middle" className="fill-surface text-[12.5px] font-bold">{a}</text>
        </g>
      ))}
    </svg>
  )
}

// ---------- Lesson 7 ----------

export function MirrorHands({ step }: { step: number }) {
  // Br on top, Cl and F below, H straight behind the carbon. The mirror image swaps Cl and F.
  const G: [string, number, number, number][] = [['Br', 0, -66, 4], ['Cl', -60, 34, 8], ['F', 60, 34, 5]]
  const one = (cx: number, flip: number, far: boolean) => (
    <g className="learn-in">
      {!far && <><circle cx={cx} cy="110" r="25" className="fill-tint-1" opacity="0.4" /><text x={cx + 30} y="96" className={small}>H</text></>}
      {G.filter(([g]) => !far || g !== 'Br').map(([g, x, y, t]) => { const k = far ? 1.75 : 1; const X = cx + flip * x * k; const Y = 110 + y * k; return <g key={g}><line x1={far ? cx + flip * x * 1.3 : cx} y1={far ? 110 + y * 1.3 : 110} x2={X} y2={Y} className="stroke-ink" strokeWidth={far ? 2.5 : 5} strokeDasharray={far ? '4 4' : undefined} /><circle cx={X} cy={Y} r="18" className={tint(t).fill} /><text x={X} y={Y + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">{g}</text></g> })}
      {!far && <><circle cx={cx} cy="110" r="14" className="fill-tint-12" /><text x={cx} y="115" textAnchor="middle" className="fill-surface text-[14px] font-bold">C</text></>}
    </g>
  )
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['A carbon with four different groups', 'It and its mirror image', 'Laid on top of each other they do not match'][step]}>
      {step < 2 && one(140, 1, false)}
      {step === 1 && one(380, -1, false)}
      {step === 1 && <line x1="260" x2="260" y1="26" y2="180" className="stroke-tint-1 learn-in" strokeWidth="4" strokeDasharray="9 7" />}
      {step === 2 && <>{one(260, 1, false)}{one(260, -1, true)}<text x="292" y="50" className="fill-tint-5 text-[15px] font-bold">Br, C and H match</text><text x="396" y="140" className="fill-tint-7 text-[15px] font-bold">Cl meets F</text><text x="124" y="140" textAnchor="end" className="fill-tint-7 text-[15px] font-bold">F meets Cl</text></>}
      <text x="260" y="214" textAnchor="middle" className={label}>{['four different groups = a chiral center', 'its mirror image', 'two match, the other two are swapped'][step]}</text>
    </svg>
  )
}

export function RSSteps({ step }: { step: number }) {
  // The lowest group (H) points away behind the page.
  const pts: [string, number, number, number][] = [['OH', 260, 42, 1], ['COOH', 330, 144, 2], ['CH₃', 190, 144, 3]]
  return (
    <svg viewBox="0 0 520 214" className={SVG} role="img" aria-label="Naming R lactic acid: OH, then COOH, then CH3 runs clockwise with H in the back">
      <circle cx="260" cy="106" r="24" className="fill-tint-1" opacity="0.35" /><text x="232" y="92" textAnchor="end" className={small}>{step >= 1 ? 'H, number 4, in the back' : 'H'}</text>
      {pts.map(([g, x, y, n]) => <g key={g}><line x1="260" y1="106" x2={x} y2={y} className="stroke-ink" strokeWidth="5" /><circle cx={x} cy={y} r="25" className={['', 'fill-tint-7', 'fill-tint-4', 'fill-tint-5'][n]} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">{g}</text>{step >= 0 && <text x={x + (n === 3 ? -40 : 40)} y={y + 8} textAnchor="middle" className="fill-ink text-[22px] font-bold">{n}</text>}</g>)}
      <circle cx="260" cy="106" r="12" className="fill-tint-12" />
      {step === 2 && <path d="M300 48 A72 72 0 0 1 340 108 m-12 -10 l12 10 l8 -14 M304 164 A72 72 0 0 1 220 166 m15 -5 l-15 5 l7 13" fill="none" className="stroke-tint-2 learn-in" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
      <text x="260" y="206" textAnchor="middle" className={label}>{['rank by atomic number', 'lowest one away from you', 'clockwise, like turning right: R'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 8 ----------

export function Polarimeter() {
  const [c, setC] = useState(0.2)
  const [l, setL] = useState(1)
  const [share, setShare] = useState(100)
  const a = observed(GLUCOSE_ROTATION, c, l, share / 100)
  const line = (cx: number, deg: number, cls: string) => <g transform={`rotate(${deg} ${cx} 96)`}><line x1={cx} x2={cx} y1="66" y2="126" className={cls} strokeWidth="6" strokeLinecap="round" /></g>
  const long = 90 + l * 45
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`Light is turned by ${a.toFixed(1)} degrees`}>
        <text x="24" y="106" className="text-[28px]">💡</text>
        <circle cx="100" cy="96" r="36" className="fill-surface stroke-tint-12" strokeWidth="4" />{line(100, 0, 'stroke-tint-6')}
        <rect x="160" y="70" width={long} height="52" rx="14" className="fill-tint-1 transition-all duration-500" opacity={0.2 + c} />
        <circle cx="430" cy="96" r="46" className="fill-surface stroke-tint-12" strokeWidth="4" /><line x1="430" x2="430" y1="56" y2="136" className="stroke-muted" strokeDasharray="4 4" />{line(430, a, 'stroke-tint-4 transition-all duration-500')}
        <text x="100" y="164" textAnchor="middle" className={small}>before</text><text x={160 + long / 2} y="164" textAnchor="middle" className={small}>sugar solution</text><text x="430" y="172" textAnchor="middle" className={label}>{a > 0.05 ? '+' : ''}{a.toFixed(1).replace('-', '−')}°</text>
      </svg>
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="D-glucose in the mix" value={share} min={0} max={100} step={5} unit="%" onChange={setShare} color={4} hint="the rest is its mirror image, L-glucose" />
        <Slider label="Concentration" value={c} min={0.05} max={0.5} step={0.05} unit="g/mL" onChange={setC} color={1} />
        <Slider label="Tube length" value={l} min={0.5} max={2} step={0.5} unit="dm" onChange={setL} color={5} />
      </div>
      <p className={note}>{share === 50 ? 'Half and half: a racemic mixture. Every turn to the right is cancelled by one to the left.' : `Specific rotation of D-glucose: +${GLUCOSE_ROTATION}. Double the concentration or the length and the reading doubles, but the specific rotation stays the same.`}</p>
    </div>
  )
}

const ALKENES: { id: string; name: string; g: [Group, Group, Group, Group] }[] = [
  { id: 'butene', name: '2-Butene', g: ['CH₃', 'H', 'CH₃', 'H'] },
  { id: 'halo', name: 'With Br and Cl', g: ['Br', 'Cl', 'CH₃', 'H'] },
  { id: 'pentene', name: '3-Methyl-2-pentene', g: ['CH₃', 'CH₂CH₃', 'CH₃', 'H'] },
  { id: 'propene', name: 'Propene', g: ['CH₃', 'H', 'H', 'H'] },
]
export function EZExplorer() {
  const [id, setId] = useState('butene')
  const [flip, setFlip] = useState(false)
  const g = ALKENES.find((x) => x.id === id)!.g
  const [lt, lb] = g
  const [rt, rb] = flip ? [g[3], g[2]] : [g[2], g[3]]
  const ez = ezOf(lt, lb, rt, rb)
  const spot = (t: Group, other: Group, x: number, y: number) => { const high = rank(t) < rank(other); return <g key={`${x}${y}`}><line x1={x < 260 ? 210 : 310} y1="110" x2={x} y2={y} className="stroke-ink" strokeWidth="5" /><rect x={x - 34} y={y - 18} width="68" height="36" rx="18" className={high ? 'fill-tint-4' : 'fill-tint-12'} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">{t}</text></g> }
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Left ${lt} over ${lb}, right ${rt} over ${rb}: ${ez ?? 'no E or Z'}`}>
        <line x1="210" x2="310" y1="104" y2="104" className="stroke-ink" strokeWidth="5" /><line x1="210" x2="310" y1="116" y2="116" className="stroke-ink" strokeWidth="5" />
        {spot(lt, lb, 130, 46)}{spot(lb, lt, 130, 174)}{spot(rt, rb, 390, 46)}{spot(rb, rt, 390, 174)}
        <text x="260" y="80" textAnchor="middle" className="fill-tint-4 text-[28px] font-bold">{ez ?? 'none'}</text>
      </svg>
      <Chips label="Alkene" value={id} onChange={(v) => { setId(v); setFlip(false) }} options={ALKENES.map((x) => ({ id: x.id, label: x.name, color: 5 }))} />
      <button type="button" onClick={() => setFlip(!flip)} className="min-h-11 rounded-full bg-tint-4 px-5 font-semibold text-white dark:text-bg">Swap the two groups on the right</button>
      <p className={note}>{ez === null ? 'One end carries two equal groups, so swapping changes nothing. No E or Z.' : ez === 'Z' ? 'The two higher priority groups (orange) are on the same side: Z, “zusammen”, together.' : 'The two higher priority groups (orange) are on opposite sides: E, “entgegen”, opposite.'}</p>
    </div>
  )
}

const ROWS = [['Pure S form', '0.10', '+5.5°'], ['Batch from the reactor', '0.10', '0.0°'], ['Batch after 4 hours with the enzyme', '0.10', '+2.2°']]
export function RotationTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Rotation in a 1.0 dm tube. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Sample of compound P', 'g/mL', 'Rotation'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
