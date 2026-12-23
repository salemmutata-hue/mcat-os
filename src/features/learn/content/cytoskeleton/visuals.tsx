import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { FILAMENTS, MOTORS, TRAFFIC } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Head = ({ x, y, a = 0, c = 'stroke-ink' }: { x: number; y: number; a?: number; c?: string }) => <path transform={`translate(${x} ${y}) rotate(${a})`} d="M-20 0 H16 M6 -8 L17 0 L6 8" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />
/** Hollow tube of two-colored tubulin pairs. */
const Tube = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => <g>{Array.from({ length: Math.floor((x2 - x1) / 24) }, (_, i) => x1 + i * 24).map((x) => [-13, 0, 13].map((d) => <g key={`${x}${d}`}><circle cx={x + 6} cy={y + d} r="6.5" className="fill-tint-1" /><circle cx={x + 18} cy={y + d} r="6.5" className="fill-tint-5" /></g>))}</g>

// ---------- Lesson 1 ----------

export function FilamentLab() {
  const [id, setId] = useState<string>('actin')
  const f = FILAMENTS.find((x) => x.id === id)!
  const o = (k: string) => (k === id ? 1 : 0.25)
  return (
    <div className="space-y-3">
      <Chips label="Filament" value={id} onChange={setId} options={FILAMENTS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 320" className={SVG} role="img" aria-label={`${f.name}, ${f.nm} nanometers wide`}>
        <path d="M40 160 Q30 40 170 34 Q330 20 330 160 Q330 296 180 290 Q48 290 40 160 Z" className="fill-tint-12-soft" />
        <g opacity={o('actin')}><path d="M56 160 Q48 56 172 50 Q314 38 314 160 Q314 280 182 274 Q64 274 56 160 Z" fill="none" strokeWidth="9" strokeDasharray="22 4" className="stroke-tint-7" /><path d="M70 120 L110 66 M250 60 L300 120 M298 200 L250 264 M76 206 L112 262" strokeWidth="5" className="stroke-tint-7" /></g>
        <g opacity={o('inter')}>{['M60 150 Q110 150 142 160', 'M100 60 Q130 100 158 128', 'M230 56 Q216 96 206 126', 'M312 150 Q260 150 226 160', 'M262 262 Q230 230 210 196', 'M112 264 Q130 220 156 192'].map((d) => <path key={d} d={d} fill="none" strokeWidth="6" className="stroke-tint-4" />)}<circle cx="184" cy="160" r="45" fill="none" strokeWidth="6" className="stroke-tint-4" /></g>
        <circle cx="184" cy="160" r="38" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" />
        <g opacity={o('tube')}>{[[72, 90], [130, 56], [270, 78], [302, 190], [240, 262], [80, 220]].map(([x, y]) => <path key={x} d={`M236 112 L${x} ${y}`} strokeWidth="7" className="stroke-tint-1" />)}<rect x="226" y="100" width="20" height="9" rx="3" className="fill-ink" /><rect x="244" y="106" width="9" height="20" rx="3" className="fill-ink" /></g>
        <text x="430" y="40" textAnchor="middle" className={small}>cut across</text>
        {id === 'actin' && <g className="learn-in"><circle cx="420" cy="100" r="13" className="fill-tint-7" /><circle cx="440" cy="106" r="13" className="fill-tint-7" /></g>}
        {id === 'inter' && <g className="learn-in">{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={430 + 16 * Math.cos((a * Math.PI) / 180)} cy={104 + 16 * Math.sin((a * Math.PI) / 180)} r="8" className="fill-tint-4" />)}<circle cx="430" cy="104" r="8" className="fill-tint-4" /></g>}
        {id === 'tube' && <g className="learn-in">{Array.from({ length: 13 }, (_, i) => (i * 2 * Math.PI) / 13).map((a, i) => <circle key={i} cx={430 + 44 * Math.cos(a)} cy={114 + 44 * Math.sin(a)} r="10" className="fill-tint-1" />)}</g>}
        <text x="430" y="200" textAnchor="middle" className="fill-ink text-[19px] font-bold">{f.id === 'inter' ? '8 to 12' : f.nm} nm</text>
      </svg>
      <p className={note}><strong>{f.stuff}.</strong> {f.job}</p>
    </div>
  )
}

export function ActinSteps({ step }: { step: number }) {
  const say = ['microvilli: actin bundles hold them up', 'crawling: actin grows in front and pushes', 'dividing: a ring of actin and myosin pulls tight'][step]
  return (
    <Frame say={say}>
      {step === 0 && <g className="learn-in"><path d="M90 214 V120 q0 -10 10 -10 V50 q12 -18 24 0 V110 h26 V50 q12 -18 24 0 V110 h26 V50 q12 -18 24 0 V110 h26 V50 q12 -18 24 0 V110 h26 V50 q12 -18 24 0 V110 h26 V50 q12 -18 24 0 V110 q10 0 10 10 V214 Z" className="fill-tint-7-soft stroke-tint-1" strokeWidth="4" />{[112, 162, 212, 262, 312, 362].map((x) => <path key={x} d={`M${x - 4} 56 V150 M${x + 4} 56 V150`} strokeWidth="4" className="stroke-tint-7" />)}</g>}
      {step === 1 && <g className="learn-in"><path d="M80 200 Q80 90 190 84 Q250 80 300 130 Q350 164 440 176 Q462 188 440 202 Z" className="fill-tint-7-soft stroke-tint-1" strokeWidth="5" /><circle cx="180" cy="144" r="30" className="fill-tint-2" />{[[430, 192, 320, 170], [432, 184, 330, 150], [400, 196, 300, 188]].map(([a, b, c, d]) => <path key={a} d={`M${c} ${d} L${a} ${b}`} strokeWidth="5" strokeDasharray="9 3" className="stroke-tint-7" />)}<path d="M40 210 H500" strokeWidth="5" className="stroke-line" /><Head x={474} y={160} /></g>}
      {step === 2 && <g className="learn-in"><path d="M260 82 Q230 40 160 40 Q60 40 60 124 Q60 208 160 208 Q230 208 260 166 Q290 208 360 208 Q460 208 460 124 Q460 40 360 40 Q290 40 260 82 Z" className="fill-tint-7-soft stroke-tint-1" strokeWidth="5" /><ellipse cx="260" cy="124" rx="11" ry="42" fill="none" strokeWidth="7" className="stroke-tint-7" /><circle cx="140" cy="124" r="28" className="fill-tint-2" /><circle cx="380" cy="124" r="28" className="fill-tint-2" /><Head x={260} y={44} a={90} /><Head x={260} y={204} a={270} /></g>}
    </Frame>
  )
}

// ---------- Lesson 2 ----------

export function TubeSteps({ step }: { step: number }) {
  const say = ['pairs of tubulin join at the plus end', 'new pairs carry GTP: they hold the end together', 'cap lost: the tube frays and shrinks fast'][step]
  return (
    <Frame say={say} h={240}>
      <rect x="22" y="62" width="34" height="88" rx="12" className="fill-ink" opacity=".8" /><text x="10" y="178" className={small}>center, minus</text>
      <Tube x1={62} x2={step === 2 ? 230 : 350} y={106} />
      {step < 2 && <text x="400" y="178" textAnchor="middle" className={small}>edge, plus</text>}
      {step === 0 && <><g className="learn-in"><circle cx="420" cy="78" r="8" className="fill-tint-1" /><circle cx="435" cy="78" r="8" className="fill-tint-5" /><circle cx="432" cy="130" r="8" className="fill-tint-1" /><circle cx="447" cy="130" r="8" className="fill-tint-5" /></g><Head x={388} y={106} a={180} /></>}
      {step === 1 && <g className="learn-in"><rect x="298" y="82" width="58" height="48" rx="10" fill="none" strokeWidth="5" className="stroke-tint-6" /><text x="327" y="68" textAnchor="middle" className="fill-ink text-[14px] font-bold">GTP cap</text></g>}
      {step === 2 && <g className="learn-in"><path d="M232 92 Q270 88 282 56 M232 106 H282 M232 120 Q270 124 282 156" fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray="1 14" className="stroke-tint-1" />{[[330, 60], [360, 110], [320, 150], [400, 80], [396, 146]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="7" className="fill-tint-1" /><circle cx={x + 13} cy={y} r="7" className="fill-tint-5" /></g>)}</g>}
    </Frame>
  )
}

export function MotorLab() {
  const [id, setId] = useState<'kinesin' | 'dynein'>('kinesin')
  const [t, setT] = useState(20)
  const out = MOTORS[id].dir > 0
  const d = MOTORS[id].speed * t
  const x = out ? 90 + d * 3.4 : 430 - d * 3.4
  return (
    <div className="space-y-3">
      <Chips label="Motor" value={id} onChange={(v) => setId(v as 'kinesin')} options={[{ id: 'kinesin', label: 'Kinesin', color: 4 }, { id: 'dynein', label: 'Dynein', color: 2 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${id} carries cargo toward the ${out ? 'plus' : 'minus'} end`}>
        <circle cx="26" cy="144" r="42" className="fill-tint-2-soft stroke-tint-2" strokeWidth="5" /><Tube x1={76} x2={446} y={164} /><path d="M494 60 V204" strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />
        <text x="84" y="204" className={small}>minus end</text><text x="440" y="204" textAnchor="end" className={small}>plus end</text><text x="8" y="92" className={small}>nucleus</text><text x="484" y="48" textAnchor="middle" className={small}>edge</text>
        <g className="learn-move" transform={`translate(${x} 0)`}><path d="M0 110 V128 M0 128 L-11 146 M0 128 L11 146" fill="none" strokeWidth="6" strokeLinecap="round" className={out ? 'stroke-tint-4' : 'stroke-tint-2'} /><ellipse cx="-12" cy="147" rx="7" ry="5" className={out ? 'fill-tint-4' : 'fill-tint-2'} /><ellipse cx="12" cy="147" rx="7" ry="5" className={out ? 'fill-tint-4' : 'fill-tint-2'} /><circle cy="84" r="27" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" /></g>
      </svg>
      <Slider label="Time" value={t} min={0} max={100} step={5} unit="s" onChange={setT} color={out ? 4 : 2} />
      <p className={note}>{out ? 'Kinesin walks OUT, to the plus end: fresh vesicles to the edge.' : 'Dynein walks IN, to the minus end: endosomes to the center.'} At about 1 µm per second it has come <strong>{d} µm</strong>. Every step of 8 nm costs one ATP.</p>
    </div>
  )
}

export function TrafficTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean speed of vesicles in the axon (µm/s). Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Added', 'Toward the ending', 'Toward the cell body'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{TRAFFIC.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.out.toFixed(1), s.back.toFixed(1)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 3 ----------

export function CiliumLab() {
  const [id, setId] = useState('cilium')
  const [cx, cy] = [170, 140]
  const basal = id === 'basal'
  const pos = Array.from({ length: 9 }, (_, i) => (i * 2 * Math.PI) / 9 - Math.PI / 2)
  const text = { cilium: '9 pairs around, 2 in the middle: 9 + 2. Dynein arms walk along the neighboring pair. Links turn the sliding into bending.', primary: '9 pairs, nothing in the middle: 9 + 0. It doesn’t beat. Most cells have one, as an antenna.', basal: '9 TRIPLETS, nothing in the middle. This is the root of a cilium, and a centriole is built the same way.' }[id]
  return (
    <div className="space-y-3">
      <Chips label="Cut across" value={id} onChange={setId} options={[{ id: 'cilium', label: 'Moving cilium or flagellum', color: 1 }, { id: 'primary', label: 'Primary cilium', color: 5 }, { id: 'basal', label: 'Basal body, centriole', color: 4 }]} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={text}>
        {!basal && <circle cx={cx} cy={cy} r="122" className="fill-tint-1-soft stroke-tint-12" strokeWidth="4" />}
        {pos.map((a, i) => { const x = cx + 88 * Math.cos(a); const y = cy + 88 * Math.sin(a); const deg = (a * 180) / Math.PI + 90 + (basal ? 32 : 10); return <g key={i} transform={`translate(${x} ${y}) rotate(${deg})`}>{(basal ? [-22, 0, 22] : [-11, 11]).map((d) => <circle key={d} cx={d} r="11" className="fill-surface stroke-tint-1" strokeWidth="5" />)}{id === 'cilium' && <path d="M24 -5 l13 -7 M24 6 l13 3" strokeWidth="4" strokeLinecap="round" className="stroke-tint-7" />}</g> })}
        {id === 'cilium' && <><circle cx={cx - 15} cy={cy} r="11" className="fill-surface stroke-tint-5" strokeWidth="5" /><circle cx={cx + 15} cy={cy} r="11" className="fill-surface stroke-tint-5" strokeWidth="5" />{pos.map((a) => <path key={a} d={`M${cx + 34 * Math.cos(a)} ${cy + 34 * Math.sin(a)} L${cx + 70 * Math.cos(a)} ${cy + 70 * Math.sin(a)}`} strokeWidth="2.5" className="stroke-muted" />)}</>}
        <text x="412" y="120" textAnchor="middle" className="fill-ink text-[34px] font-bold">{{ cilium: '9 + 2', primary: '9 + 0', basal: '9 × 3' }[id]}</text>{id === 'cilium' && <><path d="M340 164 h16" strokeWidth="5" className="stroke-tint-7" /><text x="364" y="169" className={small}>dynein arms</text></>}
      </svg>
      <p className={note}>{text}</p>
    </div>
  )
}

export function BendSteps({ step }: { step: number }) {
  const say = ['at rest: two pairs side by side', 'dynein walks: without links they just slide', 'with links they can’t slide, so they bend'][step]
  const d = [['M200 214 V40', 'M270 214 V40'], ['M200 214 V14', 'M270 214 V74'], ['M200 214 Q200 110 300 50', 'M270 214 Q270 138 336 98']][step]
  return (
    <Frame say={say}>
      {d.map((p, i) => <path key={p} d={p} fill="none" strokeWidth="18" strokeLinecap="round" className={i ? 'stroke-tint-5' : 'stroke-tint-1'} />)}
      {step < 2 && [90, 130, 170].map((y) => <path key={y} d={`M210 ${y} L252 ${y - 12}`} strokeWidth="6" strokeLinecap="round" className="stroke-tint-7" />)}{step === 2 && <><path d="M214 160 L264 164 M228 118 L276 132 M262 78 L304 110" strokeWidth="5" className="learn-in stroke-ink" /><text x="350" y="176" className={small}>links</text><path d="M344 172 L268 164" strokeWidth="2" className="stroke-muted" /></>}
      {step === 1 && <><Head x={166} y={60} a={270} /><Head x={306} y={110} a={90} /></>}
    </Frame>
  )
}
