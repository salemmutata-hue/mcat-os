import { useMemo, useState, type ReactNode } from 'react'
import { nernstIon } from '@/features/lab/bio/models'
import { Chart } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { hodgkinHuxley, NERVES, speed, spikes } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Ion = ({ x, y, t, c }: { x: number; y: number; t: string; c: string }) => <g className="learn-in"><circle cx={x} cy={y} r="14" className={c} /><text x={x} y={y + 4} textAnchor="middle" className="fill-surface text-[12px] font-bold">{t}</text></g>
const Down = ({ x, y, up, c }: { x: number; y: number; up?: boolean; c: string }) => <path transform={`translate(${x} ${y}) rotate(${up ? 180 : 0})`} d="M0 -26 V24 M-9 13 L0 25 L9 13" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />
const Bolt = ({ x, y }: { x: number; y: number }) => <path transform={`translate(${x} ${y})`} d="M4 -24 L-13 4 H-2 L-5 24 L13 -6 H2 Z" className="learn-in fill-tint-6 stroke-ink" strokeWidth="1.5" />

// ---------- Lesson 1 ----------

export function NeuronSteps({ step }: { step: number }) {
  const say = ['dendrites and cell body: they listen', 'axon hillock: it decides', 'axon: it carries the signal', 'axon terminals: they pass it on'][step]
  const on = (i: number, t: string) => (step === i ? t : 'fill-muted')
  const st = (i: number, t: string) => (step === i ? t : 'stroke-muted')
  return (
    <Frame say={say}>
      <path d="M90 120 L40 70 M66 96 L30 104 M90 130 L34 160 M95 140 L60 200 M76 170 L92 208 M100 100 L96 50" fill="none" strokeWidth="9" strokeLinecap="round" className={st(0, 'stroke-tint-2')} />
      <path d="M155 125 H420" strokeWidth="12" className={st(2, 'stroke-tint-1')} />
      <path d="M418 125 L468 80 M418 125 L480 125 M418 125 L468 172" fill="none" strokeWidth="8" strokeLinecap="round" className={st(3, 'stroke-tint-7')} />{[[468, 80], [480, 125], [468, 172]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="11" className={on(3, 'fill-tint-7')} />)}
      <circle cx="112" cy="125" r="42" className={on(0, 'fill-tint-2')} /><circle cx="112" cy="125" r="15" className="fill-surface" />
      <path d="M144 98 L182 119 V131 L144 152 Z" className={on(1, 'fill-tint-6')} />
      {step === 1 && <Bolt x={196} y={80} />}{step === 2 && [230, 300, 370].map((x) => <path key={x} d={`M${x} 90 h34 m-10 -8 l10 8 l-10 8`} fill="none" strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-1" />)}
    </Frame>
  )
}

export function BalanceLab() {
  const [ion, setIon] = useState('K')
  const [k, setK] = useState(4)
  const [na, setNa] = useState(145)
  const isK = ion === 'K'
  const [out, inn] = isK ? [k, 140] : [na, 12]
  const raw = nernstIon(1, out, inn)
  const e = Math.abs(raw) < 0.5 ? 0 : raw
  const count = (c: number) => Math.max(1, Math.round(c / 8))
  const dots = (c: number, y0: number) => Array.from({ length: count(c) }, (_, i) => <circle key={i} cx={30 + ((i * 97) % 331)} cy={y0 + ((i * 37) % 61)} r="7" className={isK ? 'fill-tint-2' : 'fill-tint-4'} />)
  return (
    <div className="space-y-3">
      <Chips label="Ion" value={ion} onChange={setIon} options={[{ id: 'K', label: 'Potassium K⁺', color: 2 }, { id: 'Na', label: 'Sodium Na⁺', color: 4 }]} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Balance voltage ${e.toFixed(0)} millivolts`}>
        <rect x="0" y="108" width="390" height="24" className="fill-tint-12-soft" /><path d="M0 108 H390 M0 132 H390" strokeWidth="4" className="stroke-tint-12" />
        {dots(out, 22)}{dots(inn, 150)}
        <text x="10" y="102" className={small}>outside {out} mM</text><text x="10" y="236" className={small}>inside {inn} mM</text>
        <rect x="404" y="20" width="100" height="200" rx="18" className="fill-surface" /><path d="M454 36 V204" strokeWidth="3" className="stroke-line" /><path d="M440 120 H468" strokeWidth="3" className="stroke-muted" /><text x="474" y="125" className={small}>0</text>
        <circle cx="454" cy={120 - e * 0.75} r="10" className="learn-move fill-tint-7" /><text x="454" y={e < 0 ? 64 : 186} textAnchor="middle" className="fill-ink text-[17px] font-bold">{e > 0 ? '+' : ''}{e.toFixed(0).replace('-', '−')} mV</text>
      </svg>
      {isK ? <Slider label="K⁺ outside" value={k} min={2} max={140} step={1} unit="mM" onChange={setK} color={2} /> : <Slider label="Na⁺ outside" value={na} min={12} max={150} step={1} unit="mM" onChange={setNa} color={4} />}
      <p className={note}>{Math.abs(e) < 1 ? 'Equal on both sides: no voltage. Just like the concentration cell.' : isK ? 'K⁺ wants to leave. At this voltage the inside is negative enough to hold it back.' : 'Na⁺ wants to come in. Only a positive inside could stop it.'}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const TRACE = 'M404 150 H424 L432 138 L442 62 Q445 54 448 62 L460 158 Q466 170 474 160 L484 150 H504'
const DOT = [[414, 150], [434, 125], [445, 57], [454, 110], [466, 165]]

export function SpikeSteps({ step }: { step: number }) {
  const say = ['rest: both gates are closed', 'threshold: Na⁺ gates open, Na⁺ rushes in', 'peak: Na⁺ gates are blocked, K⁺ gates open', 'K⁺ flows out: the inside gets negative again', 'a little too far, then back to rest'][step]
  const naOpen = step === 1
  const kOpen = step >= 2
  const gate = (x: number, open: boolean, c: string, t: string) => <g><rect x={x - 34} y="100" width="24" height="56" rx="8" className={c} /><rect x={x + 10} y="100" width="24" height="56" rx="8" className={c} />{!open && <rect x={x - 12} y="122" width="24" height="12" className="fill-ink" />}<text x={x} y="92" textAnchor="middle" className={label}>{t}</text></g>
  return (
    <Frame say={say}>
      <rect x="0" y="108" width="390" height="40" className="fill-tint-12-soft" /><path d="M0 108 H390 M0 148 H390" strokeWidth="4" className="stroke-tint-12" />
      <text x="12" y="24" className={small}>outside</text><text x="12" y="222" className={small}>inside</text>
      {gate(120, naOpen || step === 2, 'fill-tint-4', 'Na⁺ gate')}{gate(280, kOpen, 'fill-tint-2', 'K⁺ gate')}
      {(step === 2 || step === 3) && <g className="learn-in"><circle cx="120" cy="164" r="15" className="fill-tint-7" /><path d="M120 178 V192" strokeWidth="4" className="stroke-tint-7" /><text x="142" y="186" className={small}>plug</text></g>}
      {[[40, 60], [170, 50], [215, 34]].map(([x, y]) => <Ion key={x} x={x} y={y} t="Na" c="fill-tint-4" />)}{[[60, 186], [215, 196], [340, 186]].map(([x, y]) => <Ion key={x} x={x} y={y} t="K" c="fill-tint-2" />)}
      {naOpen && <><Down x={120} y={128} c="stroke-ink" /><Ion x={120} y={178} t="Na" c="fill-tint-4" /></>}
      {step === 3 && <><Down x={280} y={128} up c="stroke-ink" /><Ion x={318} y={60} t="K" c="fill-tint-2" /></>}{step === 2 && <Down x={280} y={128} up c="stroke-ink" />}
      <rect x="398" y="20" width="112" height="196" rx="16" className="fill-surface" /><path d={TRACE} fill="none" strokeWidth="3" className="stroke-muted" /><circle cx={DOT[step][0]} cy={DOT[step][1]} r="8" className="learn-move fill-tint-7" />
      <text x="454" y="204" textAnchor="middle" className="fill-ink text-[16px] font-bold">{['−70', '−55', '+35', '0', '−80'][step]} mV</text>
    </Frame>
  )
}

export function FireLab() {
  const [I, setI] = useState(0)
  const trace = useMemo(() => hodgkinHuxley(I), [I])
  const n = spikes(trace)
  return (
    <div className="space-y-3">
      <Chart title="Voltage inside the axon" x={[0, 60]} y={[-90, 60]} xLabel="time (ms)" yLabel="voltage (mV)" series={[{ id: 'v', label: 'voltage', points: trace, tint: 7 }]} hLines={[{ at: -55, label: 'about threshold', tint: 4 }]} />
      <Slider label="Strength of the stimulus" value={I} min={0} max={30} step={1} unit="µA/cm²" onChange={setI} color={4} />
      <p className={note}><strong>{n === 0 ? 'No spike.' : n === 1 ? 'One spike.' : `${n} spikes.`}</strong> {n === 0 ? 'Too weak: the voltage only wobbles.' : n === 1 ? 'Threshold passed: a full spike at once.' : 'Stronger means more often, not higher.'} Calculated with the equations of Hodgkin and Huxley (1952) for a squid axon, which rests at −65 mV.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

const Axon = ({ y = 120 }: { y?: number }) => <><rect x="10" y={y - 13} width="500" height="26" className="fill-tint-1-soft" /><path d={`M10 ${y - 13} H510 M10 ${y + 13} H510`} strokeWidth="3" className="stroke-tint-1" /></>
const Wraps = ({ y = 120 }: { y?: number }) => <>{[40, 160, 280, 400].map((x) => <g key={x}><rect x={x} y={y - 34} width="96" height="21" rx="10" className="fill-tint-6" /><rect x={x} y={y + 13} width="96" height="21" rx="10" className="fill-tint-6" /><path d={`M${x + 10} ${y - 23} h76 M${x + 10} ${y + 24} h76`} strokeWidth="2" className="stroke-surface" /></g>)}</>

export function JumpSteps({ step }: { step: number }) {
  const say = ['myelin wraps with bare gaps: the nodes of Ranvier', 'a spike at the first node: Na⁺ rushes in', 'the voltage spreads fast under the wrap, hardly any leaks', 'next node: threshold, a new full spike', 'and on. Behind it the gates are still blocked'][step]
  const node = [28, 148, 268, 388]
  const at = [-1, 1, 1, 2, 3][step]
  return (
    <Frame say={say} h={240}>
      <Axon /><Wraps />
      {node.slice(1).map((x) => <g key={x}><rect x={x - 9} y="103" width="5" height="9" className="fill-tint-4" /><rect x={x + 4} y="103" width="5" height="9" className="fill-tint-4" /></g>)}
      {step === 0 && node.slice(1).map((x) => <path key={x} d={`M${x} 52 V92 m-7 -9 l7 10 l7 -10`} fill="none" strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-7" />)}
      {at > 0 && <><Bolt x={node[at]} y={58} /><Down x={node[at]} y={118} c="stroke-tint-4" /></>}
      {step === 2 && <path d="M162 120 H252 m-13 -8 l13 8 l-13 8" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-7" />}
      {step >= 3 && <g className="learn-in"><rect x={node[at - 1] - 12} y="100" width="24" height="14" rx="5" className="fill-tint-7" /><text x={node[at - 1]} y="76" textAnchor="middle" className={small}>blocked</text></g>}
      <text x="88" y="180" textAnchor="middle" className={small}>Schwann cell</text>
    </Frame>
  )
}

export function RaceLab() {
  const [d, setD] = useState(10)
  const [t, setT] = useState(5)
  const row = (y: number, my: boolean) => { const v = speed(d, my); const m = Math.min(1, (v * t) / 1000); return <g><rect x="20" y={y - 7} width="480" height="14" rx="7" className="fill-tint-1-soft" />{my && Array.from({ length: 12 }, (_, i) => <rect key={i} x={24 + i * 40} y={y - 14} width="32" height="28" rx="9" className="fill-tint-6" opacity=".7" />)}<Bolt x={20 + 480 * m} y={y} /><text x="20" y={y - 28} className={label}>{my ? 'wrapped' : 'bare'}: {v.toFixed(v < 10 ? 1 : 0)} m/s</text><text x="500" y={y - 28} textAnchor="end" className={small}>{m >= 1 ? `arrived after ${(1000 / v).toFixed(0)} ms` : `${(m * 100).toFixed(m < 0.1 ? 1 : 0)} cm`}</text></g> }
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`After ${t} milliseconds on a one meter axon`}>{row(65, true)}{row(155, false)}<text x="20" y="200" className={small}>toe</text><text x="500" y="200" textAnchor="end" className={small}>spinal cord, 1 m</text></svg>
      <Slider label="Time" value={t} min={0} max={720} step={5} unit="ms" onChange={setT} color={2} />
      <Slider label="Thickness of the axon" value={d} min={2} max={20} step={1} unit="µm" onChange={setD} color={1} />
      <p className={note}>To be as fast without myelin, the bare axon would have to be <strong>{((speed(d, true) ** 2) / 1000).toFixed(1)} mm</strong> thick. Speeds are rules of thumb: bare with the square root of the thickness, wrapped about 6 m/s per µm.</p>
    </div>
  )
}

export function NerveTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Signal in a wrapped nerve, measured 10 cm from the stimulus. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Nerve', 'Travel time (ms)', 'Height of the spike (mV)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{NERVES.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.ms ?? 'none', s.mV].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
