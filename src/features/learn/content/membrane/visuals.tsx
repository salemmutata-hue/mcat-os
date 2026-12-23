import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { looseness, moveCost, PERMEABILITY, TAILS, UPTAKE } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
/** A phospholipid with its head at (x, y); `turn` in degrees, 0 = tails down. */
const Lipid = ({ x, y, turn = 0, s = 1, kink = false, dim = false }: { x: number; y: number; turn?: number; s?: number; kink?: boolean; dim?: boolean }) => <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`} opacity={dim ? 0.35 : 1}><path d={kink ? 'M-4 8 V44 M4 8 V24 L13 42' : 'M-4 8 V46 M4 8 V46'} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-6" /><circle r="10" className="fill-tint-1" /></g>
const Sheet = ({ x0 = 10, x1 = 510, y = 90, skip = [], dim }: { x0?: number; x1?: number; y?: number; skip?: [number, number][]; dim?: boolean }) => <>{Array.from({ length: Math.floor((x1 - x0) / 22) + 1 }, (_, i) => x0 + i * 22).filter((x) => !skip.some(([a, b]) => x > a && x < b)).map((x) => <g key={x}><Lipid x={x} y={y} s={0.9} dim={dim} /><Lipid x={x} y={y + 96} turn={180} s={0.9} dim={dim} /></g>)}</>
const Arr = ({ d, c = 'stroke-ink' }: { d: string; c?: string }) => <><defs><marker id={`mem-${c}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M1 1 L8 5 L1 9" fill="none" strokeWidth="2" strokeLinecap="round" className={c} /></marker></defs><path d={d} fill="none" strokeWidth="5" strokeLinecap="round" className={`learn-in ${c}`} markerEnd={`url(#mem-${c})`} /></>
const Dot = ({ x, y, t, c, r = 14 }: { x: number; y: number; t: string; c: string; r?: number }) => <g className="learn-in"><circle cx={x} cy={y} r={r} className={c} /><text x={x} y={y + 4} textAnchor="middle" className="fill-surface text-[12px] font-bold">{t}</text></g>

// ---------- Lesson 1 ----------

export function BilayerSteps({ step }: { step: number }) {
  const say = ['one phospholipid: a head and two tails', 'in water the tails crowd together', 'two layers, tails inside: a bilayer', 'it closes to a ball, so no edge is left'][step]
  return (
    <Frame say={say} h={280}>
      {step === 0 && <g className="learn-in"><Lipid x={200} y={70} s={2.6} kink /><text x="250" y="66" className={label}>head: phosphate, charged</text><text x="250" y="86" className={small}>loves water</text><text x="250" y="156" className={label}>two fatty acid tails</text><text x="250" y="176" className={small}>avoid water</text></g>}
      {step === 1 && <g className="learn-in">{[0, 1, 2, 3, 4].map((k) => <g key={k}><Lipid x={95 + k * 26} y={84 + (k % 2) * 6} /><Lipid x={95 + k * 26} y={184 - (k % 2) * 6} turn={180} /></g>)}{[[330, 60, 20], [380, 170, 120], [450, 90, 230], [300, 190, 300]].map(([x, y, a]) => <Lipid key={x} x={x} y={y} turn={a} />)}</g>}
      {step === 2 && <g className="learn-in"><Sheet y={78} /><text x="260" y="40" textAnchor="middle" className={small}>water</text><text x="260" y="222" textAnchor="middle" className={small}>water</text></g>}
      {step === 3 && <g className="learn-in">{Array.from({ length: 30 }, (_, i) => i * 12).map((a) => <Lipid key={a} x={260 + 112 * Math.sin((a * Math.PI) / 180)} y={128 - 112 * Math.cos((a * Math.PI) / 180)} turn={a} s={0.6} />)}{Array.from({ length: 15 }, (_, i) => i * 24).map((a) => <Lipid key={a} x={260 + 50 * Math.sin((a * Math.PI) / 180)} y={128 - 50 * Math.cos((a * Math.PI) / 180)} turn={a + 180} s={0.6} />)}<text x="260" y="133" textAnchor="middle" className={small}>water</text></g>}
    </Frame>
  )
}

const PARTS = [
  { id: 'lipid', label: 'Phospholipid', color: 1, text: 'The wall itself. Two layers, tails inside. Each lipid slides sideways all the time.' },
  { id: 'chol', label: 'Cholesterol', color: 4, text: 'Sits between the tails. Keeps the membrane from getting too stiff or too runny.' },
  { id: 'integral', label: 'Integral protein', color: 7, text: 'Sits deep in the fat, most often all the way through. The part in the fat is greasy. Only a detergent gets it out.' },
  { id: 'peripheral', label: 'Peripheral protein', color: 5, text: 'Only attached to the surface. Salt or another pH washes it off.' },
  { id: 'sugar', label: 'Sugar chain', color: 2, text: 'Always on the OUTSIDE. The name tag by which cells know each other, as with blood groups.' },
]
export function MosaicLab() {
  const [id, setId] = useState('lipid')
  const p = PARTS.find((x) => x.id === id)!
  const o = (k: string) => (id === k ? 1 : 0.35)
  return (
    <div className="space-y-3">
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map(({ id, label, color }) => ({ id, label, color }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Membrane with ${p.label} highlighted`}>
        <text x="12" y="22" className={small}>outside</text><text x="12" y="250" className={small}>inside</text>
        <Sheet y={92} skip={[[168, 262], [360, 430]]} dim={id !== 'lipid'} />
        {[[87, 104], [307, 104], [462, 104], [131, 146], [330, 146]].map(([x, y]) => <g key={x} opacity={o('chol')}><rect x={x} y={y} width="14" height="30" rx="7" className="fill-tint-4 stroke-surface" strokeWidth="1.5" /></g>)}
        <g opacity={o('integral')}><path d="M182 80 Q215 60 248 80 V200 Q215 218 182 200 Z" className="fill-tint-7" /><path d="M374 80 Q395 64 418 80 V200 Q395 218 374 200 Z" className="fill-tint-7" /></g>
        <g opacity={o('peripheral')}><ellipse cx="290" cy="212" rx="34" ry="17" className="fill-tint-5" /><ellipse cx="110" cy="68" rx="28" ry="14" className="fill-tint-5" /></g>
        <g opacity={o('sugar')}>{[[214, 60], [200, 44], [228, 44], [214, 28], [394, 62], [394, 44], [410, 30], [378, 30]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y - 9} l8 5 v9 l-8 5 l-8 -5 v-9 Z`} className="fill-tint-2" />)}</g>
      </svg>
      <p className={note}><strong>{p.label}:</strong> {p.text}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function FluidLab() {
  const [tail, setTail] = useState('sat')
  const [ch, setCh] = useState('no')
  const [T, setT] = useState(37)
  const f = looseness(T, TAILS.find((x) => x.id === tail)!.tm, ch === 'yes')
  const say = f < (ch === 'yes' ? -0.45 : -0.1) ? 'stiff: nothing can move' : f > 0.6 ? 'very runny: it leaks' : 'fluid but firm'
  const gap = 24 + 9 * Math.max(-0.6, f)
  const n = Math.floor(470 / gap)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
        {Array.from({ length: n + 1 }, (_, i) => { const x = 260 + (i - n / 2) * gap; const w = Math.sin(i * 2.4) * 16 * Math.max(0, f + 0.25); return <g key={i}><Lipid x={x} y={46 + w * 0.3} turn={w} s={0.95} kink={tail === 'unsat'} /><Lipid x={x} y={152 - w * 0.3} turn={180 - w} s={0.95} kink={tail === 'unsat'} />{ch === 'yes' && i % 3 === 1 && <><rect x={x + gap / 2 - 5} y="58" width="10" height="28" rx="5" className="fill-tint-4" /><rect x={x + gap / 2 - 5} y="112" width="10" height="28" rx="5" className="fill-tint-4" /></>}</g> })}
        <text x="260" y="204" textAnchor="middle" className={label}>{say}</text>
      </svg>
      <Chips label="Tails" value={tail} onChange={setTail} options={TAILS.map((x) => ({ id: x.id, label: x.label, color: 6 }))} />
      <Chips label="Cholesterol" value={ch} onChange={setCh} options={[{ id: 'no', label: 'Without cholesterol', color: 1 }, { id: 'yes', label: 'With cholesterol', color: 4 }]} />
      <Slider label="Temperature" value={T} min={-10} max={80} step={1} unit="°C" onChange={setT} color={7} />
      <p className={note}>Pure membranes with straight 16-carbon tails melt at 41 °C, those with kinked 18-carbon tails at −17 °C. The drawing shows the trend, not a measurement.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function ReceptorSteps({ step }: { step: number }) {
  const say = ['a gate: the signal opens a channel', 'a messenger: the G protein runs off and passes it on', 'an enzyme: two halves meet and switch each other on'][step]
  const Sig = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y - 11} l11 11 l-11 11 l-11 -11 Z`} className="learn-in fill-tint-4" />
  return (
    <Frame say={say}>
      <Sheet y={82} skip={step === 2 ? [[150, 206], [300, 356]] : [[208, 312]]} dim /><text x="12" y="22" className={small}>outside</text><text x="12" y="226" className={small}>inside</text>
      {step === 0 && <><rect x="216" y="66" width="28" height="128" rx="12" className="fill-tint-7" /><rect x="276" y="66" width="28" height="128" rx="12" className="fill-tint-7" /><Sig x={230} y={56} />{[36, 130, 208].map((y) => <Dot key={y} x={260} y={y} t="Na" c="fill-tint-2" r={12} />)}</>}
      {step === 1 && <><path d="M218 180 V80 Q225 66 232 80 V180 Q239 194 246 180 V80 Q253 66 260 80 V180 Q267 194 274 180 V80 Q281 66 288 80 V180 Q295 194 302 180 V80" fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-tint-7" /><Sig x={260} y={50} /><g className="learn-in"><circle cx="350" cy="208" r="20" className="fill-tint-5" /><text x="350" y="213" textAnchor="middle" className="fill-surface text-[13px] font-bold">Gα</text><ellipse cx="256" cy="212" rx="26" ry="14" className="fill-tint-12" /><text x="256" y="217" textAnchor="middle" className="fill-surface text-[12px] font-bold">βγ</text></g><Arr d="M376 208 H440" /><text x="450" y="204" className={small}>enzyme</text></>}
      {step === 2 && <>{[178, 328].map((x) => <g key={x}><rect x={x - 11} y="62" width="22" height="140" rx="10" className="fill-tint-7" /><rect x={x - 22} y="184" width="44" height="34" rx="10" className="fill-tint-7" /><Dot x={x} y={202} t="P" c="fill-tint-6" r={11} /></g>)}<Sig x={178} y={48} /><Sig x={328} y={48} /><Arr d="M196 158 H226" /><Arr d="M310 158 H280" /></>}
    </Frame>
  )
}

// ---------- Lesson 4 ----------

export function WallLab() {
  const [id, setId] = useState('O2')
  const p = PERMEABILITY.find((x) => x.id === id)!
  const through = p.log > 0 ? 9 : p.log > -3 ? 6 : p.log > -7 ? 2 : p.log > -10 ? 1 : 0
  const c = { O2: 'fill-tint-7', H2O: 'fill-tint-1', urea: 'fill-tint-5', glucose: 'fill-tint-4', Na: 'fill-tint-2' }[p.id]
  const r = { O2: 9, H2O: 8, urea: 11, glucose: 16, Na: 10 }[p.id]
  return (
    <div className="space-y-3">
      <Chips label="Who wants to pass?" value={id} onChange={setId} options={PERMEABILITY.map((x) => ({ id: x.id, label: x.name, color: 1 }))} />
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label={`${p.name}: ${p.why}`}>
        <Sheet y={88} dim />
        {Array.from({ length: 10 }, (_, i) => { const below = i < through; return <circle key={i} cx={40 + i * 48} cy={below ? 222 + (i % 3) * 13 : 26 + (i % 3) * 15} r={r} className={`learn-move ${c}`} /> })}
      </svg>
      <div className="space-y-1.5">{PERMEABILITY.map((x) => <div key={x.id} className="flex items-center gap-2 text-xs"><span className="w-14 shrink-0 text-ink">{x.name}</span><span className="h-3 flex-1 rounded-full bg-surface-2"><span className={`block h-3 rounded-full ${x.id === id ? 'bg-tint-7' : 'bg-tint-12'}`} style={{ width: `${((x.log + 14) / 15) * 100}%` }} /></span><span className="w-16 shrink-0 text-right text-muted">10{x.log < 0 ? '⁻' : ''}{String(Math.abs(x.log)).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])} cm/s</span></div>)}</div>
      <p className={note}>{p.why} The bars are rough values for a bare lipid layer, and each step is a factor of <strong>ten</strong>.</p>
    </div>
  )
}

const SOLUTES = [
  { id: 'glucose', label: 'Glucose', z: 0, color: 4 },
  { id: 'Na', label: 'Na⁺', z: 1, color: 2 },
  { id: 'Cl', label: 'Cl⁻', z: -1, color: 5 },
]
export function CostLab() {
  const [id, setId] = useState('glucose')
  const [out, setOut] = useState(100)
  const [inn, setIn] = useState(10)
  const s = SOLUTES.find((x) => x.id === id)!
  const chem = moveCost(0, out, inn, 0)
  const g = moveCost(s.z, out, inn, -70)
  const bar = (v: number, y: number, t: string, c: string) => <g><text x="20" y={y + 5} className={small}>{t}</text><rect x={v < 0 ? 310 + v * 10 : 310} y={y - 10} width={Math.max(2, Math.abs(v) * 10)} height="20" rx="5" className={`learn-move ${c}`} /><text x="504" y={y + 5} textAnchor="end" className={label}>{v.toFixed(1).replace('-', '−')}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="Substance" value={id} onChange={setId} options={SOLUTES.map(({ id, label, color }) => ({ id, label, color }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Moving in costs ${g.toFixed(1)} kilojoules per mole`}><path d="M310 16 V122" strokeWidth="2" className="stroke-line" />{bar(chem, 34, 'crowding', 'fill-tint-1')}{bar(s.z * 96485 * -0.07 / 1000, 70, 'charge', 'fill-tint-2')}{bar(g, 106, 'together, kJ/mol', 'fill-tint-7')}<text x="260" y="152" textAnchor="middle" className={label}>{Math.abs(g) < 0.3 ? 'balance: no net movement' : g < 0 ? 'goes IN by itself' : 'going in must be paid for'}</text></svg>
      <Slider label="Outside" value={out} min={5} max={150} step={5} unit="mM" onChange={setOut} color={1} />
      <Slider label="Inside" value={inn} min={5} max={150} step={5} unit="mM" onChange={setIn} color={4} />
      <p className={note}>The inside of the cell is at −70 mV. Glucose doesn’t notice that. Na⁺ is pulled in by it, Cl⁻ is pushed out.</p>
    </div>
  )
}

// ---------- Lesson 5 ----------

export function PumpSteps({ step }: { step: number }) {
  const say = ['open to the inside: three Na⁺ sit down', 'ATP leaves a phosphate: the pump flips, Na⁺ gets out', 'two K⁺ from outside take the empty seats', 'the phosphate falls off, it flips back, K⁺ is inside'][step]
  const up = step === 1 || step === 2
  return (
    <Frame say={say}>
      <Sheet y={82} skip={[[186, 334]]} dim /><text x="12" y="22" className={small}>outside</text><text x="12" y="230" className={small}>inside</text>
      <path d={up ? 'M196 60 H232 L252 176 H268 L288 60 H324 V206 H196 Z' : 'M196 60 H324 V206 H288 L268 90 H252 L232 206 H196 Z'} strokeLinejoin="round" className="learn-in fill-tint-7" />
      {step === 0 && [[260, 196], [247, 168], [273, 168]].map(([x, y]) => <Dot key={x} x={x} y={y} t="Na" c="fill-tint-2" r={12} />)}
      {step === 1 && <>{[[222, 34], [260, 22], [298, 34]].map(([x, y]) => <Dot key={x} x={x} y={y} t="Na" c="fill-tint-2" r={12} />)}<Arr d="M260 130 V52" /></>}
      {step === 2 && [[250, 84], [271, 108]].map(([x, y]) => <Dot key={x} x={x} y={y} t="K" c="fill-tint-5" r={12} />)}
      {step === 3 && <>{[[240, 226], [280, 226]].map(([x, y]) => <Dot key={x} x={x} y={y} t="K" c="fill-tint-5" r={12} />)}<Arr d="M260 130 V200" /></>}
      {up && <Dot x={214} y={190} t="P" c="fill-tint-6" r={13} />}{step === 1 && <text x="150" y="226" className={small}>ATP → ADP</text>}
    </Frame>
  )
}

export function CoSteps({ step }: { step: number }) {
  const say = ['the pump has made a hill of Na⁺ outside', 'symport: Na⁺ rolls in and takes glucose along', 'antiport: Na⁺ rolls in, Ca²⁺ is thrown out'][step]
  return (
    <Frame say={say}>
      <Sheet y={82} skip={[[206, 316]]} dim /><rect x="214" y="68" width="34" height="126" rx="15" className="fill-tint-5" /><rect x="274" y="68" width="34" height="126" rx="15" className="fill-tint-5" />
      {[[40, 30], [90, 48], [140, 26], [380, 30], [430, 50], [480, 28]].map(([x, y]) => <Dot key={x} x={x} y={y} t="Na" c="fill-tint-2" r={12} />)}<Dot x={90} y={214} t="Na" c="fill-tint-2" r={12} />
      {step > 0 && <><Dot x={252} y={44} t="Na" c="fill-tint-2" r={12} /><Arr d="M253 66 V200" c="stroke-tint-2" /></>}
      {step === 1 && <><Dot x={280} y={44} t="Glc" c="fill-tint-4" r={14} /><Arr d="M270 66 V200" c="stroke-tint-4" />{[380, 430, 470].map((x) => <Dot key={x} x={x} y={216} t="Glc" c="fill-tint-4" r={14} />)}</>}
      {step === 2 && <><Dot x={280} y={224} t="Ca" c="fill-tint-7" r={13} /><Arr d="M270 202 V68" c="stroke-tint-7" /></>}
    </Frame>
  )
}

export function UptakeTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Glucose inside the vesicles after 30 s, 1 mM glucose outside. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Trial', 'At the start', 'Glucose (nmol/mg)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{UPTAKE.map((s, i) => <tr key={s.id} className="border-b border-line/60">{[i + 1, s.id, s.glucose].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 6 ----------

export function OsmosisSteps({ step }: { step: number }) {
  const say = ['sugar on the right, too large for the holes', 'water moves to the side with more particles', 'the extra height pushes back: osmotic pressure'][step]
  const [l, r] = [[90, 90], [112, 68], [134, 46]][step]
  return (
    <Frame say={say}>
      <path d={`M110 ${l} V214 H410 V${r} H280 V160 H240 V${l} Z`} className="fill-tint-1-soft learn-move" /><rect x="240" y="20" width="40" height="140" className="fill-surface-2" />
      <path d="M110 20 V214 H410 V20 M240 20 V160 H280 V20" fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-line" /><path d="M260 162 V212" strokeWidth="6" strokeDasharray="7 7" className="stroke-tint-7" />
      {[[310, 110], [340, 150], [380, 120], [300, 190], [350, 196], [390, 180], [325, 170], [365, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" className="fill-tint-4" />)}
      {step === 1 && <Arr d="M200 188 H318" c="stroke-tint-1" />}{step === 2 && <><path d="M424 46 V134 M416 46 H432 M416 134 H432" strokeWidth="3" className="learn-in stroke-ink" /><path d="M250 134 H416" strokeWidth="1.5" strokeDasharray="4 5" className="stroke-muted" /><text x="438" y="96" className={label}>π</text></>}
    </Frame>
  )
}

// ---------- Lesson 7 ----------

export function VesicleSteps({ step }: { step: number }) {
  const say = ['the cargo binds to its receptors', 'the membrane dents, a clathrin cage pulls', 'a bubble pinches off: endocytosis', 'the other way: a bubble opens to the outside, exocytosis'][step]
  const m = (d: string) => <path d={d} fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-tint-1" />
  const cargo = (pts: number[][]) => pts.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="9" className="learn-in fill-tint-4" />)
  const rec = (pts: number[][]) => pts.map(([x, y, a]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${a})`} d="M0 6 V-6 M-9 -15 L0 -6 L9 -15" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-7" />)
  return (
    <Frame say={say} h={280}>
      <text x="12" y="22" className={small}>outside</text><text x="12" y="240" className={small}>inside</text>
      {step === 0 && <>{m('M10 100 H510')}{rec([[200, 92, 0], [240, 92, 0], [280, 92, 0], [320, 92, 0]])}{cargo([[200, 68], [240, 68], [280, 68], [320, 68], [130, 40], [400, 44]])}</>}
      {step === 1 && <>{m('M10 100 H190 Q206 100 206 118 Q206 176 260 176 Q314 176 314 118 Q314 100 330 100 H510')}<path d="M192 120 Q192 192 260 192 Q328 192 328 120" fill="none" strokeWidth="6" strokeDasharray="10 5" className="learn-in stroke-tint-5" /><text x="340" y="180" className={small}>clathrin</text>{rec([[214, 128, 90], [260, 168, 0], [306, 128, -90]])}{cargo([[238, 128], [260, 144], [282, 128]])}</>}
      {step === 2 && <>{m('M10 90 H510')}<circle cx="260" cy="180" r="40" fill="none" strokeWidth="12" className="learn-in stroke-tint-1" />{rec([[260, 214, 0], [226, 180, 90], [294, 180, -90]])}{cargo([[260, 190], [248, 172], [272, 172]])}</>}
      {step === 3 && <>{m('M10 100 H196 Q210 100 206 116 Q196 172 260 172 Q324 172 314 116 Q310 100 324 100 H510')}{cargo([[260, 146], [240, 118], [282, 112], [262, 76], [230, 50], [292, 40]])}<Arr d="M330 60 V24" /></>}
    </Frame>
  )
}

const JOINTS = [
  { id: 'tight', label: 'Tight', color: 7, text: 'A belt around the top of the cell. It seals the gap, so nothing leaks through BETWEEN the cells, and it keeps the proteins of the top and the bottom apart. Gut, blood-brain barrier.' },
  { id: 'adherens', label: 'Adherens', color: 4, text: 'Cadherins hold hands. Inside they are tied to actin.' },
  { id: 'desmosome', label: 'Desmosome', color: 5, text: 'A spot weld. Cadherins outside, keratin ropes (intermediate filaments) inside. Skin and heart, where it is pulled.' },
  { id: 'gap', label: 'Gap', color: 2, text: 'Little tubes from cell to cell, made of connexins. Ions and small molecules pass, proteins don’t. This is how the heart beats in step.' },
  { id: 'hemi', label: 'Hemidesmosome', color: 12, text: 'Half a desmosome: integrins hold the cell to the layer BELOW it, not to its neighbor.' },
]
export function JunctionLab() {
  const [id, setId] = useState('tight')
  const j = JOINTS.find((x) => x.id === id)!
  const o = (k: string) => (id === k ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <Chips label="Junction" value={id} onChange={setId} options={JOINTS.map(({ id, label, color }) => ({ id, label, color }))} />
      <svg viewBox="0 0 520 320" className={SVG} role="img" aria-label={`${j.label} junction highlighted`}>
        {[40, 194, 348].map((x) => <g key={x}><path d={`M${x} 56 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 q8 -26 16 0 V270 H${x} Z`} strokeWidth="3" className="fill-tint-1-soft stroke-tint-1" /><circle cx={x + 64} cy="190" r="24" className="fill-tint-1" opacity=".5" /></g>)}
        <text x="260" y="22" textAnchor="middle" className={small}>top: the inside of the gut</text><rect x="20" y="284" width="480" height="10" rx="5" className="fill-tint-6" /><text x="260" y="312" textAnchor="middle" className={small}>basal lamina</text>
        {[168, 322].map((x) => <g key={x}>
          <g opacity={o('tight')}><rect x={x} y="60" width="26" height="8" className="fill-tint-7" /><rect x={x} y="73" width="26" height="8" className="fill-tint-7" /></g>
          <g opacity={o('adherens')}><path d={`M${x} 104 h26`} strokeWidth="6" strokeDasharray="5 3" className="stroke-tint-4" /><path d={`M${x - 26} 98 h24 M${x - 26} 110 h24 M${x + 28} 98 h24 M${x + 28} 110 h24`} strokeWidth="2.5" className="stroke-tint-4" /></g>
          <g opacity={o('desmosome')}><rect x={x - 7} y="126" width="8" height="28" rx="4" className="fill-tint-5" /><rect x={x + 25} y="126" width="8" height="28" rx="4" className="fill-tint-5" /><path d={`M${x} 134 h26 M${x} 146 h26`} strokeWidth="4" className="stroke-tint-5" /><path d={`M${x - 7} 132 q-24 8 0 16 M${x + 33} 132 q24 8 0 16`} fill="none" strokeWidth="3" className="stroke-tint-5" /></g>
          <g opacity={o('gap')}>{[224, 238, 252].map((y) => <g key={y}><rect x={x - 4} y={y - 5} width="34" height="4" className="fill-tint-2" /><rect x={x - 4} y={y + 2} width="34" height="4" className="fill-tint-2" /></g>)}</g>
        </g>)}
        <g opacity={o('hemi')}>{[70, 136, 224, 290, 378, 444].map((x) => <g key={x}><rect x={x - 14} y="262" width="28" height="8" rx="4" className="fill-tint-12" /><path d={`M${x - 6} 270 v14 M${x + 6} 270 v14`} strokeWidth="4" className="stroke-tint-12" /></g>)}</g>
      </svg>
      <p className={note}><strong>{j.label}:</strong> {j.text}</p>
    </div>
  )
}
