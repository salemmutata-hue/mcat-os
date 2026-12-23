import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { airO2, chest, co2, collapse, GAS, JOBS, pH, PLACES, spiro, SPIRO } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const JobLab = () => <SortLab label="Job" cards={JOBS} options={['Nose', 'Larynx', 'Trachea and bronchi', 'Bronchioles', 'Alveoli']} />

const LUNG = 'M0 0 C-34 -40 -84 10 -92 78 C-96 116 -70 122 -44 108 C-20 98 -4 96 0 80 Z'
export function AirSteps({ step }: { step: number }) {
  const say = ['nose: filter, warm, moisten', 'pharynx and larynx: the crossroads', 'trachea and bronchi: held open by cartilage', 'bronchioles: muscle instead of cartilage', 'alveoli: here the gas is traded'][step]
  const [x, y] = [[300, 32], [262, 74], [260, 120], [182, 190], [150, 222]][step]
  return (
    <Frame say={say} h={332}>
      <path d="M230 12 Q306 4 312 34 L300 48 H276 V84 H246 V44 Q226 40 230 12 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" />
      <g transform="translate(244 134)"><path d={LUNG} transform="scale(1.35)" className="fill-tint-3-soft stroke-tint-3" strokeWidth="3" /></g><g transform="translate(276 134) scale(-1 1)"><path d={LUNG} transform="scale(1.35)" className="fill-tint-3-soft stroke-tint-3" strokeWidth="3" /></g>
      <path d="M260 84 V146 M260 146 L196 178 M260 146 L324 178" fill="none" strokeWidth="16" strokeLinecap="round" className="stroke-tint-1" /><path d="M250 92 H270 M250 106 H270 M250 120 H270 M250 134 H270" strokeWidth="3" className="stroke-surface" />
      <path d="M196 178 L160 178 M196 178 L178 212 M178 212 L154 216 M324 178 L360 178 M324 178 L342 212 M342 212 L366 216" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-1" />
      {[[152, 176], [146, 220], [172, 226], [368, 176], [374, 220], [348, 226]].map(([a, b]) => <g key={`${a}`}>{[[0, 0], [-9, 5], [7, 7], [-2, 11]].map(([u, v]) => <circle key={u} cx={a + u} cy={b + v} r="7" className="fill-tint-7-soft stroke-tint-7" strokeWidth="2" />)}</g>)}
      <circle r="13" fill="none" strokeWidth="5" style={{ transform: `translate(${x}px, ${y}px)` }} className="learn-move stroke-ink" />
      <text x="410" y="60" className={small}>{step < 4 ? 'only passes' : 'trades gas'}</text><text x="410" y="42" className={label}>{step < 4 ? 'conducting' : 'respiratory'}</text><text x="410" y="78" className={small}>{step < 4 ? 'air along' : ''}</text>
    </Frame>
  )
}

export function ChestLab() {
  const [d, setD] = useState(0)
  const c = chest(d), y = 178 + d * 12, w = 60 + d * 4
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`lung volume ${c.volume} liters`}>
        <path d={`M150 30 Q${70 - d * 5} 60 ${70 - d * 5} 226 M150 30 Q${230 + d * 5} 60 ${230 + d * 5} 226`} fill="none" strokeWidth="8" strokeLinecap="round" className="learn-move stroke-tint-12" /><path d="M150 6 V60" strokeWidth="16" className="stroke-tint-1" />
        <ellipse cx={118 - d} cy={114 + d * 4} rx={w / 2 - 2} ry={52 + d * 5} className="learn-move fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><ellipse cx={182 + d} cy={114 + d * 4} rx={w / 2 - 2} ry={52 + d * 5} className="learn-move fill-tint-3-soft stroke-tint-3" strokeWidth="4" />
        <path d={`M${74 - d * 5} 226 Q150 ${y - 26 + d * 14} ${226 + d * 5} 226`} fill="none" strokeWidth="10" strokeLinecap="round" className="learn-move stroke-tint-7" /><text x="150" y="250" textAnchor="middle" className={small}>diaphragm</text>
        {d > 0 && <path d="M150 -2 V30 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="4" className="learn-in stroke-surface" />}
        {([['lung volume', `${c.volume} L`, c.volume * 30], ['pressure in the alveoli', `${c.alveolar} mm Hg`, 60 + c.alveolar * 20], ['pleural pressure', `${c.pleural} mm Hg`, 100 + c.pleural * 10]] as const).map(([t, v, b], i) => <g key={t}><text x="290" y={48 + i * 66} className={small}>{t}</text><text x="290" y={70 + i * 66} className="fill-ink text-[18px] font-bold">{v}</text><rect x="290" y={78 + i * 66} width={Math.max(8, b * 1.5)} height="12" rx="6" className={`learn-move ${['fill-tint-3', 'fill-tint-1', 'fill-tint-5'][i]}`} /></g>)}
      </svg>
      <Slider label="Diaphragm pulled down" value={d} min={0} max={4} step={1} unit=" cm" onChange={setD} color={7} />
      <p className={note}>{d === 0 ? 'At rest: pressure inside and outside equal, no air flows. Only the pleural gap is below: it holds the lung open.' : 'More room, lower pressure (Boyle, 4B.3). Outside is now higher, so air flows IN until it’s equal.'} You don’t pull in air. You make room, and the air comes by itself. <span className="text-muted">Snapshot in the middle of the breath.</span></p>
    </div>
  )
}

export function BubbleLab() {
  const [s, setS] = useState('no')
  const y = s === 'yes', a = collapse(50, y), b = collapse(100, y)
  return (
    <div className="space-y-3">
      <Chips label="Surfactant" value={s} onChange={setS} options={[{ id: 'no', label: 'only water inside', color: 1 }, { id: 'yes', label: 'with surfactant', color: 5 }]} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`small ${a}, large ${b}`}>
        <path d="M200 62 V30 H340 V52" fill="none" strokeWidth="12" className="stroke-tint-12" /><circle cx="200" cy="104" r={y ? 38 : 24} strokeWidth={y ? 5 : 9} className="learn-move fill-tint-3-soft stroke-tint-1" /><circle cx="340" cy="110" r={y ? 58 : 68} strokeWidth={y ? 5 : 9} className="learn-move fill-tint-3-soft stroke-tint-1" />
        {y && [0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} cx={200 + 31 * Math.cos(k * 0.785)} cy={104 + 31 * Math.sin(k * 0.785)} r="4" className="learn-in fill-tint-6" />)}{y && Array.from({ length: 10 }, (_, k) => <circle key={k} cx={340 + 51 * Math.cos(k * 0.628)} cy={110 + 51 * Math.sin(k * 0.628)} r="4" className="learn-in fill-tint-6" />)}
        {!y && <path d="M216 18 H322 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth="4" className="learn-in stroke-tint-7" />}
        <text x="88" y="98" textAnchor="middle" className={small}>small: {a}</text><text x="88" y="116" textAnchor="middle" className={small}>cm H₂O</text><text x="458" y="98" textAnchor="middle" className={small}>large: {b}</text><text x="458" y="116" textAnchor="middle" className={small}>cm H₂O</text>
      </svg>
      <p className={note}>{y ? 'Surfactant loosens the water film, most of all in small bubbles, where it’s packed closest. Pressures become equal, all stay open.' : 'The small bubble presses harder (P = 2T/r) and empties into the large one. It collapses.'} <b>Type II cells</b> make it only from about week 24 to 35 of pregnancy. That’s why very early babies struggle to breathe.</p>
    </div>
  )
}

export function SpiroLab() {
  const [k, setK] = useState('tv')
  const S = { tv: ['tidal volume', SPIRO.tv, 'One normal breath.'], irv: ['inspiratory reserve', SPIRO.irv, 'What fits on top after a normal breath in.'], erv: ['expiratory reserve', SPIRO.erv, 'What you can still push out after a normal breath out.'], rv: ['residual', SPIRO.rv, 'What always stays. Otherwise the alveoli would stick shut. Total capacity = vital + residual = 5.9 L.'], vc: ['vital capacity', 4.7, 'Everything you can move: 0.5 + 3.0 + 1.2.'] } as Record<string, [string, number, string]>
  const L = { tv: [2.4, 2.9], irv: [2.9, 5.9], erv: [1.2, 2.4], rv: [0, 1.2], vc: [1.2, 5.9] }[k]!
  return (
    <div className="space-y-3">
      <Chart title="Three quiet breaths, then everything in and everything out" xLabel="seconds" yLabel="liters in the lungs" x={[0, 24]} y={[0, 6.5]} hLines={L.map((at) => ({ at, tint: 7 }))} series={[{ id: 's', label: 'lung volume', tint: 1, points: sample(spiro, 0, 24, 240) }]} />
      <Chips label="Volume" value={k} onChange={setK} options={Object.keys(S).map((i, n) => ({ id: i, label: S[i][0], color: [1, 5, 4, 12, 2][n] }))} />
      <p className={note}><b>{S[k][0]}: about {S[k][1]} L.</b> {S[k][2]} <span className="text-muted">Typical example values; body size changes them.</span></p>
    </div>
  )
}

export function SwapLab() {
  const [p, setP] = useState<string>('lung')
  const [km, setKm] = useState(0)
  const P = PLACES.find((x) => x.id === p)!, o = p === 'lung' ? Math.max(41, Math.round((100 * airO2(km)) / airO2(0))) : 100, n = Math.max(1, Math.round((o - P.bo2) / 12))
  return (
    <div className="space-y-3">
      <Chips label="Where?" value={p} onChange={setP} options={[{ id: 'lung', label: 'in the lung', color: 3 }, { id: 'muscle', label: 'in the muscle', color: 7 }]} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`oxygen ${o} to ${P.bo2}`}>
        <rect x="16" y="26" width="220" height="180" rx="22" className={p === 'lung' ? 'fill-tint-3-soft' : 'fill-tint-7-soft'} /><rect x="284" y="26" width="220" height="180" rx="22" className={p === 'lung' ? 'fill-tint-1-soft' : 'fill-tint-4-soft'} /><rect x="252" y="26" width="16" height="180" rx="8" className="fill-tint-12" opacity=".5" />
        <text x="126" y="50" textAnchor="middle" className={label}>{P.a}</text><text x="394" y="50" textAnchor="middle" className={label}>{P.b}</text>
        <text x="100" y="102" textAnchor="middle" className="fill-ink text-[20px] font-bold">O₂ {o}</text><text x="420" y="102" textAnchor="middle" className="fill-ink text-[20px] font-bold">O₂ {P.bo2}</text><path d="M160 96 H356 m-14 -11 l14 11 l-14 11" fill="none" strokeWidth={2 + n * 1.6} className="learn-move stroke-tint-7" />
        <text x="100" y="172" textAnchor="middle" className="fill-ink text-[20px] font-bold">CO₂ {P.ac}</text><text x="420" y="172" textAnchor="middle" className="fill-ink text-[20px] font-bold">CO₂ {P.bc}</text><path d="M356 166 H164 m12 -9 l-12 9 l12 9" fill="none" strokeWidth="4" className="stroke-tint-5" />
      </svg>
      {p === 'lung' && <Slider label="Altitude" value={km} min={0} max={6} step={0.5} unit=" km" onChange={setKm} color={1} />}
      <p className={note}>Each gas runs down its <b>own</b> gradient. CO₂ needs only 5 mm Hg, because it dissolves about 20 times better. {km > 0 && p === 'lung' ? `At ${km} km the air still has 21% O₂, but less pressure. The push gets weaker.` : 'After about a quarter of a second the blood is full.'} <span className="text-muted">Numbers in mm Hg, typical at rest; altitude simplified.</span></p>
    </div>
  )
}

export function VentLab() {
  const [v, setV] = useState(1)
  const c = Math.round(co2(v)), h = pH(v)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`CO2 ${c}, pH ${h.toFixed(2)}`}>
        <text x="260" y="34" textAnchor="middle" className="fill-ink text-[17px] font-bold">CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻</text>
        {v !== 1 && <path d={v < 1 ? 'M170 52 H350 m-14 -9 l14 9 l-14 9' : 'M350 52 H170 m14 -9 l-14 9 l14 9'} fill="none" strokeWidth="6" className="learn-in stroke-tint-7" />}
        <text x="40" y="96" className={small}>CO₂ in the blood</text><rect x="40" y="104" width="180" height="20" rx="10" className="fill-tint-12-soft" /><rect x="40" y="104" width={Math.min(180, c * 2.2)} height="20" rx="10" className="learn-move fill-tint-5" /><text x="40" y="150" className={label}>{c} mm Hg</text>
        <text x="290" y="96" className={small}>pH of the blood</text><rect x="290" y="104" width="200" height="20" rx="10" className="fill-tint-7-soft" /><rect x="374" y="104" width="25" height="20" className="fill-tint-5" /><path d={`M${290 + ((Math.min(7.8, Math.max(7, h)) - 7) / 0.8) * 200} 98 V130`} strokeWidth="6" strokeLinecap="round" className="learn-move stroke-ink" /><text x="290" y="150" className={label}>{h.toFixed(2)}</text><text x="386" y="174" textAnchor="middle" className={small}>normal 7.35 to 7.45</text>
      </svg>
      <Slider label="Breathing, compared with normal" value={v} min={0.5} max={2} step={0.1} unit="×" onChange={setV} color={5} />
      <p className={note}>{h < 7.35 ? 'Too little: CO₂ builds up, more H⁺: respiratory acidosis. The brainstem calls for more breath.' : h > 7.45 ? 'Too much: CO₂ is gone, H⁺ falls: respiratory alkalosis. Dizziness, tingling fingers.' : v === 1 ? 'Balance.' : 'Still in the normal range.'} <span className="text-muted">Model with bicarbonate fixed at 24 mM.</span></p>
    </div>
  )
}

export function DriveSteps({ step }: { step: number }) {
  const say = ['CO₂ rises in the blood', 'it slips into the brain fluid and becomes H⁺', 'the medulla notices', 'phrenic nerve: diaphragm, pull harder!', 'CO₂ is breathed out: back to normal'][step]
  return (
    <Frame say={say} h={280}>
      <ellipse cx="120" cy="86" rx="82" ry="58" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><path d="M150 134 q10 30 2 62" strokeWidth="26" strokeLinecap="round" fill="none" className={step === 2 ? 'stroke-tint-7' : 'stroke-tint-3'} /><text x="184" y="176" className={small}>medulla</text>
      <path d="M150 196 C160 240 270 236 330 196" fill="none" strokeWidth={step === 3 ? 7 : 3} strokeDasharray={step === 3 ? undefined : '6 6'} className={step === 3 ? 'learn-in stroke-tint-6' : 'stroke-tint-12'} />
      <ellipse cx="370" cy="106" rx="36" ry={step >= 3 ? 72 : 58} className="learn-move fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><ellipse cx="450" cy="106" rx="36" ry={step >= 3 ? 72 : 58} className="learn-move fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><path d={step >= 3 ? 'M326 194 Q410 184 494 194' : 'M326 194 Q410 132 494 194'} fill="none" strokeWidth="9" className="learn-move stroke-tint-7" />
      {Array.from({ length: step === 4 ? 3 : 9 }, (_, i) => <g key={i} className="learn-in"><circle cx={234 + ((i * 29) % 80)} cy={52 + ((i * 41) % 76)} r="8" className="fill-tint-5" /></g>)}<text x="270" y="36" textAnchor="middle" className={small}>blood: CO₂</text>
      {step >= 1 && step < 4 && [[166, 122], [150, 110], [176, 104]].map(([x, y]) => <g key={x} className="learn-in"><circle cx={x} cy={y} r="11" className="fill-tint-7" /><text x={x} y={y + 4} textAnchor="middle" className="fill-surface text-[11px] font-bold">H⁺</text></g>)}
    </Frame>
  )
}

export function GasTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean of ten people at rest. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Gas breathed', 'O₂ %', 'CO₂ %', 'Air moved (L/min)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{GAS.map((g) => <tr key={g.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{g.id}</th><td className="px-1 py-1.5">{g.o2}</td><td className="px-1 py-1.5">{g.co2}</td><td className="px-1 py-1.5">{g.v}</td></tr>)}</tbody></table>
    </figure>
  )
}
