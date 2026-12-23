import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cellG, HALF_CELLS } from '@/features/lab/genchem/models'
import { concentrationCell, METALS, pairUp, plated, SAMPLES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'

const Frame = ({ say, h = 290, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const El = ({ x, y }: { x: number; y: number }) => <g className="learn-in"><circle cx={x} cy={y} r="9" className="fill-tint-1" /><path d={`M${x - 5} ${y} h10`} strokeWidth="2.5" className="stroke-surface" /></g>
const Ion = ({ x, y, t, c }: { x: number; y: number; t: string; c: string }) => <g className="learn-in"><circle cx={x} cy={y} r="17" className={c} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">{t}</text></g>
const Head = ({ x, y, d }: { x: number; y: number; d: 'l' | 'r' | 'u' | 'd' }) => <path transform={`translate(${x} ${y}) rotate(${{ r: 0, d: 90, l: 180, u: 270 }[d]})`} d="M-14 0 H12 M3 -7 L12 0 L3 7" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-4" />
const Beaker = ({ x, w = 150, c }: { x: number; w?: number; c: string }) => <g><rect x={x} y="140" width={w} height="106" rx="10" className={c} /><path d={`M${x} 112 V236 Q${x} 246 ${x + 10} 246 H${x + w - 10} Q${x + w} 246 ${x + w} 236 V112`} fill="none" strokeWidth="3" className="stroke-line" /></g>

// ---------- Lesson 1 ----------

export function StripSteps({ step }: { step: number }) {
  const say = ['a zinc strip in blue copper solution', 'zinc hands two electrons to a copper ion', 'zinc ions swim away, copper sticks to the strip'][step]
  return (
    <Frame say={say}>
      <Beaker x={130} w={260} c={step === 2 ? 'fill-tint-12-soft' : 'fill-tint-1-soft'} />
      <rect x="236" y="70" width="48" height="150" rx="4" className="fill-tint-12" /><text x="260" y="96" textAnchor="middle" className={mark}>Zn</text>
      {step < 2 && <><Ion x={340} y={180} t="Cu²⁺" c="fill-tint-2" /><Ion x={175} y={205} t="Cu²⁺" c="fill-tint-2" /></>}
      {step === 1 && <><El x={294} y={166} /><El x={294} y={194} /><Head x={312} y={150} d="r" /></>}
      {step === 2 && <><Ion x={175} y={180} t="Zn²⁺" c="fill-tint-12" /><Ion x={345} y={210} t="Zn²⁺" c="fill-tint-12" />{[150, 170, 190, 208].map((y, i) => <g key={y} className="learn-in"><circle cx={236} cy={y} r={8 + (i % 2) * 2} className="fill-tint-7" /><circle cx={284} cy={y + 4} r={9 - (i % 2) * 2} className="fill-tint-7" /></g>)}<text x="412" y="180" className={small}>copper</text><path d="M406 176 L300 176" strokeWidth="2" className="stroke-line" /></>}
    </Frame>
  )
}

// ---------- Lesson 2 ----------

export function GalvanicSteps({ step }: { step: number }) {
  const say = ['the same reaction, but in two jars', 'anode: zinc is oxidized and leaves its electrons', 'cathode: copper ions take them and become metal', 'the salt bridge keeps both sides neutral'][step]
  return (
    <Frame say={say} h={300}>
      <Beaker x={60} c="fill-tint-12-soft" /><Beaker x={310} c="fill-tint-1-soft" />
      <path d="M150 60 V40 H370 V60" fill="none" strokeWidth="4" className="stroke-ink" />
      <circle cx="260" cy="40" r="22" className="fill-tint-6" /><text x="260" y="46" textAnchor="middle" className={mark}>1.1 V</text>
      <path d="M180 196 V128 Q180 110 198 110 H322 Q340 110 340 128 V196" fill="none" strokeWidth="22" className="stroke-tint-5-soft" />
      <rect x="86" y="84" width="34" height="140" rx="4" className="fill-tint-12" /><text x="103" y="110" textAnchor="middle" className={mark}>Zn</text><path d="M103 84 V60 H150 V40" fill="none" strokeWidth="4" className="stroke-ink" />
      <rect x="400" y="84" width="34" height="140" rx="4" className="fill-tint-7" /><text x="417" y="110" textAnchor="middle" className={mark}>Cu</text><path d="M417 84 V60 H370 V40" fill="none" strokeWidth="4" className="stroke-ink" />
      <text x="40" y="30" className="fill-tint-1 text-[15px] font-bold">anode −</text><text x="480" y="30" textAnchor="end" className="fill-tint-7 text-[15px] font-bold">cathode +</text>
      {step === 1 && <><Ion x={160} y={224} t="Zn²⁺" c="fill-tint-12" /><Head x={128} y={210} d="r" /><El x={103} y={72} /><El x={128} y={60} /><Head x={200} y={22} d="r" /></>}
      {step === 2 && <><Ion x={358} y={224} t="Cu²⁺" c="fill-tint-2" /><Head x={386} y={208} d="r" /><El x={417} y={72} /><El x={392} y={60} /><Head x={320} y={22} d="r" /></>}
      {step === 3 && <><g className="learn-in"><circle cx="215" cy="110" r="14" className="fill-tint-5" /><text x="215" y="115" textAnchor="middle" className="fill-surface text-[11px] font-bold">NO₃⁻</text><circle cx="305" cy="110" r="14" className="fill-tint-4" /><text x="305" y="115" textAnchor="middle" className="fill-surface text-[12px] font-bold">K⁺</text></g><Head x={215} y={84} d="l" /><Head x={305} y={84} d="r" /></>}
    </Frame>
  )
}

// ---------- Lesson 3 ----------

export function LadderLab() {
  const [a, setA] = useState('Zn')
  const [b, setB] = useState('Cu')
  const y = (e: number) => 40 + ((1.6 - e) / 4.1) * 330
  const c = pairUp(a, b)
  const same = a === b
  const opts = HALF_CELLS.map((x) => ({ id: x.id, label: x.metal, color: 2 }))
  const spread: Record<string, number> = { Pb: 4, Ni: 9, Fe: 9 }
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 400" className={SVG} role="img" aria-label={same ? 'Choose two different metals' : `${c.anode.metal} is the anode, ${c.cathode.metal} the cathode, ${c.e0.toFixed(2)} volts`}>
        <path d="M150 30 V376" strokeWidth="4" className="stroke-line" />
        <text x="24" y="30" className={small}>holds electrons</text><text x="24" y="388" className={small}>gives electrons</text>
        {HALF_CELLS.map((x) => { const on = x.id === a || x.id === b; const ty = y(x.e0) + (spread[x.id] ?? 0); return <g key={x.id}><path d={`M142 ${y(x.e0)} H158`} strokeWidth="4" className={on ? 'stroke-tint-7' : 'stroke-muted'} /><text x="168" y={ty + 5} className={on ? 'fill-ink text-[15px] font-bold' : 'fill-muted text-[13px]'}>{x.ion} / {x.metal}</text><text x="134" y={ty + 5} textAnchor="end" className={on ? 'fill-ink text-[14px] font-bold' : 'fill-muted text-[12px]'}>{x.e0 > 0 ? '+' : ''}{x.e0.toFixed(2).replace('-', '−')}</text></g> })}
        {!same && <g className="learn-in"><path d={`M290 ${y(c.anode.e0)} V${y(c.cathode.e0) + 4} m-9 12 l9 -13 l9 13`} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-4" /><text x="312" y={(y(c.anode.e0) + y(c.cathode.e0)) / 2 - 4} className="fill-ink text-[19px] font-bold">{c.e0.toFixed(2)} V</text><text x="312" y={(y(c.anode.e0) + y(c.cathode.e0)) / 2 + 16} className={small}>{c.n} electrons climb the ladder</text></g>}
      </svg>
      <Chips label="First half-cell" value={a} onChange={setA} options={opts} />
      <Chips label="Second half-cell" value={b} onChange={setB} options={opts} />
      <p className={note}>{same ? 'Twice the same: no voltage under standard conditions.' : <><strong>{c.anode.metal}</strong> is lower, so it is the anode and gets oxidized. <strong>{c.cathode.ion}</strong> is higher, so it is reduced. ΔG° = {cellG(c.n, c.e0).toFixed(0).replace('-', '−')} kJ/mol.</>}</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function ConcLab() {
  const [l, setL] = useState(-2)
  const [r, setR] = useState(0)
  const mv = concentrationCell(10 ** l, 10 ** r, 2)
  const left = l < r
  const M = (x: number) => `${10 ** x} M`
  const dots = (x0: number, lg: number) => Array.from({ length: Math.round((lg + 4) * 5) + 1 }, (_, i) => <circle key={i} cx={x0 + 16 + ((i * 47) % 118)} cy={156 + ((i * 29) % 78)} r="6" className="fill-tint-2" />)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`Copper in both jars, ${mv.toFixed(0)} millivolts`}>
        <Beaker x={60} c="fill-tint-1-soft" /><Beaker x={310} c="fill-tint-1-soft" />{dots(60, l)}{dots(310, r)}
        <path d="M103 84 V40 H417 V84" fill="none" strokeWidth="4" className="stroke-ink" /><path d="M186 190 V120 H334 V190" fill="none" strokeWidth="16" strokeLinejoin="round" className="stroke-tint-5-soft" />
        {[86, 400].map((x) => <g key={x}><rect x={x} y="84" width="34" height="140" rx="4" className="fill-tint-7" /><text x={x + 17} y="108" textAnchor="middle" className={mark}>Cu</text></g>)}
        <rect x="215" y="20" width="90" height="40" rx="20" className="fill-tint-6" /><text x="260" y="46" textAnchor="middle" className="fill-surface text-[17px] font-bold">{mv.toFixed(0)} mV</text>
        {l !== r && <><Head x={left ? 160 : 170} y={24} d={left ? 'r' : 'l'} /><Head x={left ? 350 : 360} y={24} d={left ? 'r' : 'l'} /><text x="94" y="76" textAnchor="end" className={label}>{left ? 'anode' : 'cathode'}</text><text x="428" y="76" className={label}>{left ? 'cathode' : 'anode'}</text></>}
      </svg>
      <Slider label={`Left Cu²⁺, ${M(l)}`} value={l} min={-4} max={0} step={1} onChange={setL} color={2} hint="powers of ten" />
      <Slider label={`Right Cu²⁺, ${M(r)}`} value={r} min={-4} max={0} step={1} onChange={setR} color={2} hint="powers of ten" />
      <p className={note}>{l === r ? 'Equal on both sides: nothing drives the electrons. This is how the cell ends.' : `The ${left ? 'left' : 'right'} side is dilute. There copper dissolves (anode), until both sides are equal. Each factor of ten gives about 30 mV.`}</p>
    </div>
  )
}

export function SampleTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Voltage against a jar with 1.0 M Cu²⁺, 25 °C. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Sample', 'Cu²⁺ (M)', 'Voltage (mV)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{SAMPLES.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.c, concentrationCell(1, s.c, 2).toFixed(0)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}<tr><td className="px-1 py-1.5">Mine water</td><td className="px-1 py-1.5">?</td><td className="px-1 py-1.5">118</td></tr></tbody></table>
    </figure>
  )
}

// ---------- Lesson 5 ----------

export function ElectrolysisSteps({ step }: { step: number }) {
  const say = ['molten salt: ions, but nothing happens by itself', 'the battery pulls electrons off one side and pushes them to the other', 'cathode: Na⁺ gets an electron and becomes sodium', 'anode: Cl⁻ loses an electron, chlorine gas rises'][step]
  return (
    <Frame say={say} h={300}>
      <Beaker x={110} w={300} c="fill-tint-4-soft" />
      {[160, 330].map((x) => <rect key={x} x={x} y="84" width="28" height="140" rx="4" className="fill-tint-12" />)}
      <path d="M174 84 V40 H344 V84" fill="none" strokeWidth="4" className="stroke-ink" />
      <rect x="236" y="20" width="48" height="40" className="fill-surface-2" /><path d="M250 22 V58" strokeWidth="5" className="stroke-tint-7" /><path d="M270 30 V50" strokeWidth="9" className="stroke-tint-1" /><text x="238" y="18" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">+</text><text x="284" y="18" textAnchor="middle" className="fill-tint-1 text-[17px] font-bold">−</text>
      {step > 0 && <><text x="150" y="100" textAnchor="end" className="fill-tint-7 text-[15px] font-bold">anode +</text><text x="370" y="100" className="fill-tint-1 text-[15px] font-bold">cathode −</text><Head x={208} y={40} d="r" /><Head x={312} y={40} d="r" /><El x={174} y={62} /><El x={344} y={62} /></>}
      {step !== 2 && <><Ion x={225} y={170} t="Na⁺" c="fill-tint-2" /><Ion x={290} y={215} t="Na⁺" c="fill-tint-2" /></>}{step !== 3 && <><Ion x={285} y={165} t="Cl⁻" c="fill-tint-5" /><Ion x={220} y={220} t="Cl⁻" c="fill-tint-5" /></>}
      {step === 2 && <><Ion x={300} y={200} t="Na⁺" c="fill-tint-2" /><Head x={312} y={222} d="r" /><Ion x={376} y={160} t="Na" c="fill-tint-12" /><Ion x={376} y={200} t="Na" c="fill-tint-12" /></>}
      {step === 3 && <><Ion x={212} y={200} t="Cl⁻" c="fill-tint-5" /><Head x={206} y={222} d="l" />{[[142, 200], [134, 165], [145, 130]].map(([x, y]) => <g key={y} className="learn-in"><circle cx={x} cy={y} r="13" fill="none" strokeWidth="3" className="stroke-tint-5" /><text x={x} y={y + 4} textAnchor="middle" className="fill-ink text-[11px] font-bold">Cl₂</text></g>)}</>}
    </Frame>
  )
}

export function FaradayLab() {
  const [id, setId] = useState<string>('Cu')
  const [I, setI] = useState(5)
  const [t, setT] = useState(30)
  const m = METALS.find((x) => x.id === id)!
  const g = plated(I, t * 60, m.n, m.M)
  return (
    <div className="space-y-3">
      <Chips label="Metal" value={id} onChange={setId} options={METALS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chart title="Metal on the cathode" x={[0, 120]} y={[0, Math.max(10, plated(I, 7200, m.n, m.M) * 1.1)]} xLabel="time (min)" yLabel="mass (g)" series={[{ id: 'm', label: 'mass', points: sample((x) => plated(I, x * 60, m.n, m.M), 0, 120), tint: m.tint }]} markers={[{ x: t, y: g, tint: 3, label: `${g.toFixed(1)} g` }]} />
      <Slider label="Current" value={I} min={1} max={10} step={1} unit="A" onChange={setI} color={4} />
      <Slider label="Time" value={t} min={0} max={120} step={5} unit="min" onChange={setT} color={2} />
      <p className={note}>{(I * t * 60).toLocaleString('en-US')} C ÷ 96,500 = {((I * t * 60) / 96485).toFixed(3)} mol of electrons. Divided by {m.n} per ion: <strong>{((I * t * 60) / 96485 / m.n).toFixed(3)} mol</strong> of metal.</p>
    </div>
  )
}

// ---------- Lesson 6 ----------

export function LeadSteps({ step }: { step: number }) {
  const say = ['charged: lead, lead dioxide and strong acid', 'discharging: both plates turn into lead sulfate', 'charging: a current from outside turns it all back'][step]
  const mid = step === 1
  return (
    <Frame say={say} h={300}>
      <Beaker x={110} w={300} c={mid ? 'fill-tint-1-soft' : 'fill-tint-6-soft'} />
      <rect x="150" y="84" width="40" height="145" rx="4" className="fill-tint-12" /><rect x="330" y="84" width="40" height="145" rx="4" className="fill-tint-4" />
      <text x="170" y="112" textAnchor="middle" className={mark}>Pb</text><text x="350" y="112" textAnchor="middle" className="fill-surface text-[13px] font-bold">PbO₂</text>
      {mid && <g className="learn-in"><rect x="190" y="140" width="14" height="89" className="fill-ink" opacity=".55" /><rect x="316" y="140" width="14" height="89" className="fill-ink" opacity=".55" /><text x="260" y="168" textAnchor="middle" className={label}>PbSO₄</text><text x="260" y="186" textAnchor="middle" className={small}>on both plates</text></g>}
      <text x="260" y="226" textAnchor="middle" className={small}>{mid ? 'acid gets weaker' : 'H₂SO₄'}</text>
      <path d="M170 84 V42 H350 V84" fill="none" strokeWidth="4" className="stroke-ink" />
      {step === 1 && <><circle cx="260" cy="42" r="20" className="fill-tint-6" /><path d="M246 28 L274 56 M246 56 L274 28" strokeWidth="3" className="stroke-surface" /><Head x={210} y={24} d="r" /><Head x={312} y={24} d="r" /></>}
      {step === 2 && <><rect x="222" y="22" width="76" height="40" rx="12" className="fill-tint-5" /><text x="260" y="47" textAnchor="middle" className={mark}>charger</text><Head x={200} y={24} d="l" /><Head x={326} y={24} d="l" /></>}
      <text x="140" y="80" textAnchor="end" className={label}>{step === 1 ? 'anode −' : step === 2 ? 'cathode −' : '−'}</text><text x="380" y="80" className={label}>{step === 1 ? 'cathode +' : step === 2 ? 'anode +' : '+'}</text>
    </Frame>
  )
}
