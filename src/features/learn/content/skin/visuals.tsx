import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { LAYERS, PARTS, ROOM, shiver, sweat, wide } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const PartLab = () => <SortLab label="Part" cards={PARTS} options={['Stratum corneum', 'Stratum basale', 'Melanocyte', 'Langerhans cell', 'Merkel cell', 'Sebaceous gland']} />

/** A block of skin. `w` vessels wide 0 to 1, `sw` sweat 0 to 1, `up` hair raised. */
function Block({ w = 0.5, sw = 0, up = false, on }: { w?: number; sw?: number; up?: boolean; on?: string }) {
  const o = (k: string) => (!on || on === k ? 1 : 0.3)
  return (
    <>
      <g opacity={o('epidermis')}><path d="M0 74 H520 V108 Q490 124 455 108 T390 108 T325 108 T260 108 T195 108 T130 108 T65 108 T0 108 Z" className="fill-tint-4" /><path d="M0 74 H520" strokeWidth="9" className="stroke-tint-12" /></g>
      <g opacity={o('dermis')}><path d="M0 108 Q32 124 65 108 T130 108 T195 108 T260 108 T325 108 T390 108 T455 108 T520 108 V220 H0 Z" className="fill-tint-3-soft" /><path d="M0 196 H520" strokeWidth={8 + w * 8} className="learn-move stroke-tint-7" />{[40, 105, 235, 300, 430, 490].map((x) => <path key={x} d={`M${x - 8} 194 V130 Q${x} 116 ${x + 8} 130 V194`} fill="none" strokeWidth={2 + w * 8} className="learn-move stroke-tint-7" />)}
        <Line d="M378 72 V150 q-14 6 -8 16 q18 6 16 -8 q-4 -12 -16 -4" c="stroke-tint-1" w={6} /><text x="398" y="176" className={small}>sweat gland</text></g>
      <g opacity={o('hypodermis')}><rect y="220" width="520" height="66" className="fill-tint-6-soft" />{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={14 + (i % 11) * 49} cy={238 + Math.floor(i / 11) * 28} r="15" className="fill-tint-6" opacity=".6" />)}</g>
      <g style={{ transformBox: 'view-box', transformOrigin: '170px 160px', transform: `rotate(${up ? 0 : 28}deg)` }} className="learn-move" opacity={o('dermis')}><path d="M170 160 V14" strokeWidth="6" strokeLinecap="round" className="stroke-ink" /><ellipse cx="170" cy="164" rx="12" ry="9" className="fill-ink" /></g><path d={`M182 164 Q200 150 ${up ? 196 : 206} 116`} fill="none" strokeWidth={up ? 9 : 5} className="learn-move stroke-tint-2" opacity={o('dermis')} />
      {sw > 0.15 && Array.from({ length: Math.ceil(sw * 5) }, (_, i) => <path key={i} d={`M${340 + i * 22} 64 q9 -12 0 -20 q-9 8 0 20`} className="learn-in fill-tint-1" />)}
    </>
  )
}

export function LayerLab() {
  const [k, setK] = useState<string>('epidermis')
  const l = LAYERS.find((x) => x.id === k)!
  return (
    <div className="space-y-3">
      <Chips label="Layer" value={k} onChange={setK} options={LAYERS.map((x, i) => ({ id: x.id, label: x.id, color: [4, 3, 6][i] }))} />
      <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={`${l.id}: ${l.say}`}><Block on={k} /></svg>
      <p className={note}><b>{l.id}:</b> {l.say}</p>
    </div>
  )
}

export function TripSteps({ step }: { step: number }) {
  const y = [222, 163, 111, 69, 26][step]
  return (
    <Frame say={['basale: a stem cell divides', 'spinosum: held by desmosomes', 'granulosum: fills with keratin, seals with fat', 'lucidum: clear, only in palms and soles', 'corneum: dead, flat, tough, then it flakes off'][step]} h={290}>
      {[[20, 44, 'corneum', 'fill-tint-12-soft'], [66, 30, 'lucidum', 'fill-tint-1-soft'], [98, 50, 'granulosum', 'fill-tint-6-soft'], [150, 50, 'spinosum', 'fill-tint-4-soft'], [202, 46, 'basale', 'fill-tint-3-soft']].map(([a, b, t, c]) => <g key={t as string}><rect y={(a as number) - 12} width="520" height={b as number} className={c as string} /><text x="508" y={(a as number) + (b as number) / 2 - 7} textAnchor="end" className={small}>{t}</text></g>)}
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x={12 + i * 44} y="204" width="38" height="28" rx="8" className="fill-tint-3" opacity=".55" />)}{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${10 + (i % 7) * 58} ${18 + Math.floor(i / 7) * 14} h48`} strokeWidth="6" strokeLinecap="round" className="stroke-tint-12" opacity=".6" />)}
      <g className="learn-move" style={{ transform: `translate(210px, ${y}px)` }}><rect x={step === 4 ? -34 : -20} y={step === 4 ? -6 : -15} width={step === 4 ? 68 : 40} height={step === 4 ? 12 : 30} rx={step === 4 ? 6 : 10} className={`learn-move ${step === 4 ? 'fill-ink' : 'fill-tint-7'}`} />{step < 3 && <circle r="7" className="fill-surface" />}</g>
    </Frame>
  )
}

export function ThermoLab() {
  const [t, setT] = useState(22)
  const w = wide(t), s = sweat(t), z = shiver(t), up = z > 0.4
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={`vessels ${Math.round(w * 100)} percent wide, sweat ${Math.round(s * 100)} percent`}><Block w={w} sw={s} up={up} /></svg>
      <Slider label="Outside" value={t} min={-5} max={42} step={1} unit=" °C" onChange={setT} color={7} />
      <p className={note}>{t >= 29 ? 'Hot: arterioles wide, blood carries heat to the skin, sweat evaporates and takes heat with it.' : t > 20 ? 'Comfortable. Fine tuning by the arterioles alone.' : up ? 'Icy: arterioles narrow, you shiver, small muscles raise the hairs. In a furry animal that traps air. In us: goose bumps.' : 'Cool: arterioles narrow, heat stays inside. That’s why fingers get pale.'} <span className="text-muted">Typical responses at rest, lightly dressed.</span></p>
    </div>
  )
}

export function RoomTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Half an hour on a bike at 38 °C. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Room', 'Sweat (L)', 'Dripped off (L)', 'Core rise (°C)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{ROOM.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.sweat}</td><td className="px-1 py-1.5">{t.drip}</td><td className="px-1 py-1.5">{t.rise}</td></tr>)}</tbody></table>
    </figure>
  )
}
