import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BANDS, bands, open, SKIN, tension, THICK, THIN, WHO } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const BandLab = () => <SortLab label="Stretch" cards={BANDS} options={['Sarcomere', 'A band', 'I band', 'H zone', 'M line']} />
export const WhoLab = () => <SortLab label="Part" cards={WHO} options={['Myosin', 'Actin', 'Tropomyosin', 'Troponin', 'Myoglobin', 'SERCA']} />

export function SlideLab() {
  const [len, setLen] = useState(2.8)
  const u = 130, w = len * u, x0 = 260 - w / 2, x1 = 260 + w / 2, b = bands(len), a0 = 260 - (THICK * u) / 2, a1 = 260 + (THICK * u) / 2
  const mark = (x: number, y: number, c: string, t: string, y0: number) => x > 0.02 && <g><path d={`M${y - (x * u) / 2} ${y0} H${y + (x * u) / 2}`} strokeWidth="7" className={c} /><text x={y} y={y0 + 20} textAnchor="middle" className={label}>{t} {x.toFixed(1)}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`A ${b.A}, I ${b.I.toFixed(1)}, H ${b.H.toFixed(1)}`}>
        {[x0, x1].map((x, i) => <path key={i} d={`M${x} 20 l7 14 l-14 14 l14 14 l-14 14 l14 14 l-14 14 l7 14`} fill="none" strokeWidth="6" className="learn-move stroke-tint-2" />)}
        {[36, 68, 100].map((y) => <g key={y}><path d={`M${x0} ${y} H${x0 + THIN * u} M${x1} ${y} H${x1 - THIN * u}`} strokeWidth="5" className="stroke-tint-1" /></g>)}
        {[52, 84].map((y) => <g key={y}><path d={`M${a0} ${y} H${a1}`} strokeWidth="9" strokeLinecap="round" className="stroke-tint-7" />{[0, 1, 2, 3, 4].flatMap((i) => [a0 + 10 + i * 15, a1 - 10 - i * 15]).map((x) => <path key={x} d={`M${x} ${y - 11} V${y + 11}`} strokeWidth="4" className="stroke-tint-7" />)}</g>)}
        <path d="M260 34 V102" strokeWidth="4" className="stroke-ink" /><text x="260" y="24" textAnchor="middle" className={small}>M</text>
        {mark(b.A, 260, 'stroke-tint-7', 'A', 148)}{mark(b.H, 260, 'stroke-tint-6', 'H', 184)}<path d={`M${x0} 220 H${a0} M${a1} 220 H${x1}`} strokeWidth="7" className="stroke-tint-1" /><text x="260" y="226" textAnchor="middle" className={label}>I (both halves) {b.I.toFixed(1)}</text>
        <text x={x0} y="14" textAnchor="middle" className={small}>Z</text><text x={x1} y="14" textAnchor="middle" className={small}>Z</text>
      </svg>
      <Slider label="Sarcomere length" value={len} min={2} max={3.6} step={0.1} unit=" µm" onChange={setLen} color={2} />
      <p className={note}>{len === 2 ? 'The H zone is gone. It can still get a little shorter.' : len >= 3.5 ? 'Pulled so far apart that the filaments hardly overlap.' : 'Look: red and blue keep their length. They only slide.'} The <b>A</b> band stays, <b>H</b> and <b>I</b> get shorter. The <b>M</b> line holds the thick filaments in the middle, the <b>Z</b> lines hold the thin ones.</p>
    </div>
  )
}

export function TensionLab() {
  const [len, setLen] = useState(2.2)
  return (
    <div className="space-y-3">
      <Chart title="Best force at medium length" xLabel="sarcomere length (µm)" yLabel="force (%)" x={[1.2, 3.8]} y={[0, 110]} vLines={[{ at: len }]} series={[{ id: 't', label: 'force', tint: 7, points: sample(tension, 1.2, 3.7, 125) }]} />
      <Slider label="Length" value={len} min={1.3} max={3.6} step={0.1} unit=" µm" onChange={setLen} color={7} />
      <p className={note}>{len < 1.9 ? 'Too short: thin filaments get in each other’s way.' : len <= 2.3 ? 'Best overlap: every head finds a place.' : len < 3.5 ? 'Less overlap, fewer heads that can grab.' : 'No overlap, no force.'} The heart works a bit below its best length, so more blood means a stronger beat (Frank-Starling, 3B.2).</p>
    </div>
  )
}

export function CrossSteps({ step }: { step: number }) {
  const [hx, hy] = [[232, 118], [232, 84], [286, 84], [286, 84], [272, 124]][step], shift = step >= 2 ? 50 : 0
  const tag = ['ADP + P', 'ADP + P', 'ADP', '', 'ATP'][step]
  return (
    <Frame say={['cocked: ATP is already split, the spring is tight', 'the head binds actin', 'P leaves: POWER STROKE, actin moves', 'ADP leaves: the head is stuck (rigor)', 'NEW ATP: the head lets go'][step]} h={260}>
      <g className="learn-move" style={{ transform: `translate(${shift}px, 0)` }}>{Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-60 + i * 36} cy={i % 2 ? 58 : 50} r="19" className="fill-tint-1" />)}<circle cx="228" cy="50" r="7" className="fill-surface" /><path d="M150 14 l8 10 h-16 Z" className="fill-ink" /></g><text x="506" y="24" textAnchor="end" className={small}>actin</text>
      <path d="M0 214 H520" strokeWidth="24" className="stroke-tint-7" /><text x="506" y="196" textAnchor="end" className={small}>myosin</text><path d={`M250 206 L${hx} ${hy + 14}`} strokeWidth="12" strokeLinecap="round" className="learn-move stroke-tint-7" />
      <ellipse rx="26" ry="18" style={{ transform: `translate(${hx}px, ${hy}px)` }} className="learn-move fill-tint-4" />{tag && <g key={step} className="learn-in"><rect x={hx + 34} y={hy - 13} width={tag.length * 9 + 16} height="26" rx="13" className="fill-tint-6" /><text x={hx + 42 + tag.length * 4.5} y={hy + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">{tag}</text></g>}
    </Frame>
  )
}

export function CalciumLab() {
  const [c, setC] = useState(0.1), [m, setM] = useState('0')
  const o = open(c), sm = m === '1'
  return (
    <div className="space-y-3">
      <Chips label="Muscle" value={m} onChange={setM} options={[{ id: '0', label: 'skeletal', color: 7 }, { id: '1', label: 'smooth', color: 4 }]} />
      {sm ? (
        <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label="calcium, calmodulin, kinase, myosin">{['Ca²⁺', 'calmodulin', 'kinase (MLCK)', 'myosin + P'].map((t, i) => <g key={t} opacity={o >= 50 || i === 0 ? 1 : 0.3}><rect x={8 + i * 129} y="40" width="116" height="46" rx="14" className={['fill-tint-4', 'fill-tint-5', 'fill-tint-2', 'fill-tint-7'][i]} /><text x={66 + i * 129} y="68" textAnchor="middle" className="fill-surface text-[14px] font-bold">{t}</text>{i > 0 && <path d={`M${i * 129 - 4} 63 h11`} strokeWidth="5" className="stroke-ink" />}</g>)}<text x="260" y="118" textAnchor="middle" className={small}>{o >= 50 ? 'heads may grab' : 'too little calcium'}</text></svg>
      ) : (
        <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${o.toFixed(0)} percent of sites open`}>{Array.from({ length: 13 }, (_, i) => <g key={i}><circle cx={20 + i * 40} cy="76" r="21" className="fill-tint-1" /><circle cx={20 + i * 40} cy="66" r="6" className="fill-surface" /></g>)}<path style={{ transform: `translate(0, ${o >= 50 ? 26 : 0}px)` }} d="M0 66 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" strokeWidth="13" className="learn-move stroke-tint-6" />{[60, 220, 380].map((x) => <g key={x}><circle cx={x} cy="40" r="15" className="fill-tint-5" />{o >= 50 && <circle cx={x} cy="40" r="7" className="learn-in fill-tint-4" />}</g>)}<text x="82" y="26" className={small}>troponin</text><text x="260" y="136" textAnchor="middle" className={label}>{o.toFixed(0)}% of the sites open</text></svg>
      )}
      <Slider label="Ca²⁺ in the cell" value={c} min={0.1} max={3} step={0.1} unit=" µM" onChange={setC} color={4} />
      <p className={note}>{sm ? 'Smooth muscle has no troponin. Ca²⁺ (also from OUTSIDE) binds calmodulin, a kinase puts phosphate on MYOSIN. Slow, but it lasts.' : o >= 50 ? 'Ca²⁺ on troponin: tropomyosin (yellow) is pulled off the white docking sites.' : 'At rest Ca²⁺ sits in the SR. Tropomyosin covers the sites.'} <span className="text-muted">Typical shape.</span></p>
    </div>
  )
}

export function SkinTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Percent of the highest value. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Bath', 'Shortening', 'Stiffness'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{SKIN.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.short}</td><td className="px-1 py-1.5">{t.stiff}</td></tr>)}</tbody></table>
    </figure>
  )
}
