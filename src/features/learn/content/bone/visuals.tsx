import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { calcitonin, CELLS, DISH, JOBS, JOINTS, mass, PARTS, pth, TISSUES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const JobLab = () => <SortLab label="Job" cards={JOBS} options={['Protection', 'Support', 'Movement', 'Making blood', 'Storage']} />
export const TissueLab = () => <SortLab label="Tissue" cards={TISSUES} options={['Tendon', 'Ligament', 'Hyaline cartilage', 'Elastic cartilage', 'Fibrous cartilage']} />
export const CellLab = () => <SortLab label="Cell" cards={CELLS} options={['Osteoblast', 'Osteoclast', 'Osteocyte', 'Chondrocyte']} />

export function LongBoneLab() {
  const [k, setK] = useState<string>('epiphysis')
  const p = PARTS.find((x) => x.id === k)!, o = (i: string) => (k === i ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <Chips label="Part" value={k} onChange={setK} options={PARTS.map((x, i) => ({ id: x.id, label: x.id, color: [4, 5, 2, 1, 6, 3][i] }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${p.id}: ${p.say}`}>
        <path d="M150 66 H370 V126 H150 Z" className="fill-tint-1" opacity={o('diaphysis')} /><path d="M118 48 Q134 62 150 66 V126 Q134 130 118 144 Z M402 48 Q386 62 370 66 V126 Q386 130 402 144 Z" className="fill-tint-2" opacity={o('metaphysis')} />
        <path d="M104 40 Q60 18 36 48 Q22 72 40 96 Q22 122 38 146 Q62 174 104 152 Z M416 40 Q460 18 484 48 Q498 72 480 96 Q498 122 482 146 Q458 174 416 152 Z" className="fill-tint-4" opacity={o('epiphysis')} />{[[62, 60], [84, 78], [58, 118], [80, 134], [458, 60], [436, 78], [462, 118], [440, 134]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" className="fill-surface" opacity={o('epiphysis')} />)}
        <path d="M111 40 V152 M409 40 V152" strokeWidth="11" className="stroke-tint-5" opacity={o('growth plate')} /><rect x="156" y="82" width="208" height="28" rx="14" className="fill-tint-6" opacity={o('marrow cavity')} />
        <path d="M122 40 Q138 56 152 57 H368 Q382 56 398 40 M122 152 Q138 136 152 135 H368 Q382 136 398 152" fill="none" strokeWidth="6" className="stroke-tint-3" opacity={o('periosteum')} />
      </svg>
      <p className={note}><b>{p.id}:</b> {p.say}</p>
    </div>
  )
}

export function JointLab() {
  const [k, setK] = useState('2'), [a, setA] = useState(40)
  const j = JOINTS[+k], d = (a / 100) * j.move
  return (
    <div className="space-y-3">
      <Chips label="Joint" value={k} onChange={setK} options={JOINTS.map((x, i) => ({ id: String(i), label: x.id, color: [12, 6, 5, 1][i] }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`${j.kind}, ${Math.round(d)} degrees`}>
        <text x="16" y="30" className="fill-ink text-[17px] font-bold">{j.kind}</text>
        {k === '0' && <><path d="M120 60 H400 V210 H120 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="6" /><path d="M260 60 l-16 15 l30 15 l-32 15 l34 15 l-34 15 l32 15 l-30 15 l16 15 v30" fill="none" strokeWidth="7" className="stroke-tint-12" /></>}
        {k === '1' && <><rect x="190" y="164" width="140" height="66" rx="14" className="fill-tint-4" /><rect x="196" y="138" width="128" height="26" rx="13" className="fill-tint-5" /><g style={{ transformBox: 'view-box', transformOrigin: '260px 150px', transform: `rotate(${d}deg)` }} className="learn-move"><rect x="190" y="72" width="140" height="66" rx="14" className="fill-tint-4" /></g><text x="344" y="156" className={small}>disc</text></>}
        {k === '2' && <><Line d="M180 14 V108" c="stroke-tint-4" w={34} /><circle cx="180" cy="122" r="32" className="fill-tint-4" /><path d="M150 132 A32 32 0 0 0 210 132" fill="none" strokeWidth="9" className="stroke-tint-5" /><g style={{ transformBox: 'view-box', transformOrigin: '180px 122px', transform: `rotate(${-d}deg)` }} className="learn-move"><path d="M148 166 H212 L198 190 V252 H162 V190 Z" className="fill-tint-4" /><path d="M148 166 Q180 176 212 166" fill="none" strokeWidth="9" className="stroke-tint-5" /></g><ellipse cx="180" cy="142" rx="54" ry="44" fill="none" strokeWidth="5" strokeDasharray="7 6" className="stroke-tint-1" /><text x="246" y="246" className={small}>capsule with synovial fluid</text></>}
        {k === '3' && <><path d="M190 40 Q260 20 330 40 L316 112 A56 56 0 0 0 204 112 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="5" /><path d="M214 112 A46 46 0 0 1 306 112" fill="none" strokeWidth="9" className="stroke-tint-5" /><g style={{ transformBox: 'view-box', transformOrigin: '260px 112px', transform: `rotate(${-d}deg)` }} className="learn-move"><circle cx="260" cy="112" r="38" className="fill-tint-4" /><Line d="M260 130 V236" c="stroke-tint-4" w={30} /></g><text x="16" y="246" className={small}>ball in a socket</text></>}
      </svg>
      {j.move > 0 && <Slider label="Bend" value={a} min={0} max={100} step={5} unit="%" onChange={setA} color={5} />}
      <p className={note}>{j.say}</p>
    </div>
  )
}

export function OsteonLab() {
  const [t, setT] = useState('0')
  const say = ['Haversian canal: vessels and nerves run here. Cross canals (Volkmann’s) link one osteon to the next.', 'Lamellae: rings of collagen and mineral, fibers twisted from ring to ring.', 'Lacunae: caves, an osteocyte in each.', 'Canaliculi: tiny canals. Through them the walled-in cells pass food and news.'][+t]
  const o = (i: number) => (+t === i ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <Chips label="Part" value={t} onChange={setT} options={['canal', 'rings', 'caves', 'tiny canals'].map((x, i) => ({ id: String(i), label: x, color: [7, 1, 2, 5][i] }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={say}>
        {[116, 92, 68, 44].map((r) => <circle key={r} cx="260" cy="130" r={r} fill="none" strokeWidth="9" className="stroke-tint-1" opacity={o(1)} />)}
        {Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return <path key={i} d={`M${260 + 24 * Math.cos(a)} ${130 + 24 * Math.sin(a)} L${260 + 112 * Math.cos(a)} ${130 + 112 * Math.sin(a)}`} strokeWidth="3" className="stroke-tint-5" opacity={o(3)} /> })}
        {[56, 80, 104].flatMap((r, q) => Array.from({ length: 6 + q * 2 }, (_, i) => { const a = (i * 2 * Math.PI) / (6 + q * 2) + q * 0.3; return <ellipse key={`${r}${i}`} cx={260 + r * Math.cos(a)} cy={130 + r * Math.sin(a)} rx="8" ry="6" className="fill-tint-2" opacity={o(2)} /> }))}
        <circle cx="260" cy="130" r="24" className="fill-surface" /><circle cx="253" cy="126" r="9" className="fill-tint-7" opacity={o(0)} /><circle cx="270" cy="134" r="8" className="fill-tint-1" opacity={o(0)} />
      </svg>
      <p className={note}>{say} All together: an <b>osteon</b>, the building block of compact bone.</p>
    </div>
  )
}

export function BankLab() {
  const [c, setC] = useState(8)
  const p = pth(c), k = calcitonin(c), low = c < 8.5, high = c > 10.5
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={low ? 'PTH, calcium into the blood' : high ? 'calcitonin, calcium into the bone' : 'balance'}>
        <rect y="92" width="520" height="54" className="fill-tint-7-soft" /><text x="14" y="125" className={label}>blood</text>{Array.from({ length: Math.round((c - 5) * 3) }, (_, i) => <circle key={i} cx={90 + ((i * 47) % 400)} cy={106 + ((i * 13) % 30)} r="6" className="learn-in fill-tint-4" />)}
        {([[90, 'bone', 'fill-tint-12'], [260, 'kidney', 'fill-tint-6'], [430, 'gut', 'fill-tint-5']] as const).map(([x, t, f], i) => <g key={t}><rect x={x - 62} y="190" width="124" height="40" rx="14" className={f} /><text x={x} y="215" textAnchor="middle" className="fill-surface text-[15px] font-bold">{t}</text>{(low || (high && i < 2)) && <path key={String(low)} d={low ? `M${x} 186 V154 m-8 9 l8 -9 l8 9` : `M${x} 152 V184 m-8 -9 l8 9 l8 -9`} fill="none" strokeWidth="6" className="learn-in stroke-tint-4" />}</g>)}
        {([['PTH', p, 'fill-tint-2'], ['calcitonin', k, 'fill-tint-1']] as const).map(([t, v, f], i) => <g key={t}><text x={i ? 372 : 120} y="26" textAnchor="middle" className={label}>{t}</text><rect x={i ? 282 : 30} y="36" width="180" height="16" rx="8" className="fill-tint-12-soft" /><rect x={i ? 282 : 30} y="36" width={180 * v} height="16" rx="8" className={`learn-move ${f}`} /></g>)}
      </svg>
      <Slider label="Calcium in the blood" value={c} min={6} max={13} step={0.5} unit=" mg/dL" onChange={setC} color={4} />
      <p className={note}>{low ? <><b>Too little.</b> PTH from the parathyroids: osteoclasts release calcium, the kidney holds on to it (and lets phosphate go) and activates <b>vitamin D</b>, and with that the gut takes in more.</> : high ? <><b>Too much.</b> Calcitonin from the thyroid “tones it down”: osteoclasts rest, the kidney lets more go. In adults it’s a weak player.</> : 'About 8.5 to 10.5: all quiet.'} <span className="text-muted">Hormone bars: typical shape.</span></p>
    </div>
  )
}

export function MassLab() {
  const [a, setA] = useState(30)
  return (
    <div className="space-y-3">
      <Chart title="Your bone account" xLabel="age" yLabel="bone mass (% of peak)" x={[0, 90]} y={[0, 110]} vLines={[{ at: a }]} series={[{ id: '0', label: 'slow loss', tint: 1, points: sample((x) => mass(x, false), 0, 90, 180) }, { id: '1', label: 'estrogen falls at 50', tint: 3, points: sample((x) => mass(x, true), 0, 90, 180) }]} />
      <Slider label="Age" value={a} min={5} max={90} step={5} onChange={setA} color={3} />
      <p className={note}>{a < 25 ? 'Osteoblasts are ahead: deposits. Running, jumping, calcium and vitamin D count now.' : a <= 35 ? 'The peak. Building and breaking down are even; about a tenth of the skeleton is renewed each year.' : a <= 50 ? 'Slowly osteoclasts get ahead.' : 'Estrogen held osteoclasts back. When it falls, bone is lost faster: osteoporosis threatens.'} <span className="text-muted">A typical shape, not measured values.</span></p>
    </div>
  )
}

export function DishTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Osteoclasts per dish after a week. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Dish', 'Cells', 'Added', 'Osteoclasts'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{DISH.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.cells}</td><td className="px-1 py-1.5">{t.add}</td><td className="px-1 py-1.5">{t.n}</td></tr>)}</tbody></table>
    </figure>
  )
}
