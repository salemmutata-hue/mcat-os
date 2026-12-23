import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { DAY, FLOW, PLACES, ROUTES, swelling } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const PlaceLab = () => <SortLab label="Organ" cards={PLACES} options={['Lymph node', 'Spleen', 'Thymus', 'Bone marrow', 'Tonsils']} />
export const RouteLab = () => <SortLab label="Food" cards={ROUTES} options={['Portal vein to the liver', 'Lymph (lacteal)']} />

export function DrainSteps({ step }: { step: number }) {
  const say = ['the capillary loses a little', 'lymph capillary: dead end with flaps', 'leg muscles squeeze, valves hold', 'through the lymph node: inspection', 'back into a large vein in the chest'][step]
  const [x, y] = [[150, 176], [210, 156], [252, 130], [330, 96], [452, 58]][step]
  return (
    <Frame say={say} h={280}>
      <Line d="M0 222 H200 Q300 222 360 170 Q420 110 500 60" c="stroke-tint-1" w={20} /><Line d="M0 222 H170" c="stroke-tint-7" w={20} /><text x="16" y="206" className={small}>blood capillary</text>
      <Line d="M170 170 Q230 160 262 126 T330 96 T486 62" c="stroke-tint-5" w={16} /><path d="M160 162 l14 8 l-14 8" fill="none" strokeWidth="4" className="stroke-tint-5" />
      {[[232, 146], [276, 114], [388, 82], [426, 66]].map(([a, b]) => <path key={a} d={`M${a - 6} ${b - 9} L${a + 6} ${b - 2} L${a - 2} ${b + 9}`} fill="none" strokeWidth="3.5" className="stroke-surface" />)}
      <path d="M330 66 Q366 66 366 96 Q366 128 330 126 Q340 96 330 66 Z" className="fill-tint-6 stroke-surface" strokeWidth="3" /><text x="330" y="54" textAnchor="middle" className={label}>node</text>
      {[60, 100, 140, 120, 80].map((a, i) => <circle key={i} cx={a} cy={i % 2 ? 180 : 192} r="5" className="learn-in fill-tint-4" />)}
      {step === 2 && <><ellipse cx="238" cy="96" rx="46" ry="16" transform="rotate(-38 238 96)" className="learn-in fill-tint-7" opacity=".7" /><text x="176" y="70" className={small}>muscle</text></>}
      <text x="436" y="150" className={small}>vein</text><circle r="15" fill="none" strokeWidth="6" style={{ transform: `translate(${x}px, ${y}px)` }} className="learn-move stroke-ink" />
    </Frame>
  )
}

export function BalanceLab() {
  const [h, setH] = useState(12)
  const [o, setO] = useState('100')
  const s = swelling(h, +o)
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">The drain</p>
      <Chips label="Drain" value={o} onChange={setO} options={[{ id: '100', label: 'open', color: 5 }, { id: '50', label: 'half blocked', color: 6 }, { id: '0', label: 'blocked', color: 7 }]} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${s} liters too much`}>
        <path d="M120 30 V170 Q120 190 140 190 H300 Q320 190 320 170 V30" fill="none" strokeWidth="7" className="stroke-tint-12" /><rect x="124" y={186 - 24 - s * 40} width="192" height={24 + s * 40} className="learn-move fill-tint-1" opacity=".75" />
        <Line d="M40 40 H96 Q108 40 108 60 V70" c="stroke-tint-7" w={10} /><path d="M150 14 v26 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" className="stroke-tint-7" /><text x="172" y="30" className={small}>{DAY.out} L a day out</text>
        <path d="M330 100 H372 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth="9" className="stroke-tint-1" /><text x="384" y="98" className={label}>{DAY.back} L back</text><text x="384" y="116" className={small}>into the capillary</text>
        <path d="M330 164 H372 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth={+o ? 3 + +o / 25 : 1} className={+o ? 'stroke-tint-5' : 'stroke-tint-12'} /><text x="384" y="162" className={label}>{((3 * +o) / 100).toFixed(1)} L lymph</text><text x="384" y="180" className={small}>of 3 L a day</text>
      </svg>
      <Slider label="Hours" value={h} min={0} max={24} step={2} unit=" h" onChange={setH} color={1} />
      <p className={note}>{h === 0 ? 'Nothing has gathered yet. Move the hours.' : s === 0 ? 'Whatever the capillaries leave behind, the lymph carries away. The tissue stays dry.' : <>After {h} hours there are <b>{s} L</b> too much in the tissue: <b>edema</b>.</>} The leaked proteins can get home <b>only</b> through the lymph. <span className="text-muted">Typical values. In reality swelling slows itself down.</span></p>
    </div>
  )
}

export function FlowTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Lymph flow in the lower leg (µL/min). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Situation', 'Healthy', 'Leaky valves'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{FLOW.map((f) => <tr key={f.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{f.id}</th><td className="px-1 py-1.5">{f.normal}</td><td className="px-1 py-1.5">{f.valve}</td></tr>)}</tbody></table>
    </figure>
  )
}
