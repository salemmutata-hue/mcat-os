import { useMemo, useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { spikes } from '../nerve/models'
import { DISH, DRUGS, hillock, inGap, THRESHOLD, twoPushes } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[12px] font-bold'
const Frame = ({ say, h = 320, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

// ---------- Lesson 1 ----------

const PARTS = [
  { id: 'dendrites', name: 'Dendrites', tint: 5, more: 'Branches that listen. One neuron can have thousands of contacts on them. They bring signals TOWARD the cell body.' },
  { id: 'soma', name: 'Cell body', tint: 2, more: 'Also called the soma. It holds the nucleus and organelles. Proteins are made here, and travel down the axon on motors (2A.3).' },
  { id: 'hillock', name: 'Axon hillock', tint: 6, more: 'Where the axon begins. All inputs are added up here. If the sum passes threshold, it fires.' },
  { id: 'axon', name: 'Axon', tint: 1, more: 'The one long cable, from under a millimeter to over a meter. It carries the spike AWAY from the cell body.' },
  { id: 'terminal', name: 'Terminals', tint: 7, more: 'The knobs at the end, full of vesicles with transmitter. They pass the message on.' },
]
export function PartsLab() {
  const [id, setId] = useState('dendrites')
  const p = PARTS.find((x) => x.id === id)!
  const pick = (k: string) => ({ onClick: () => setId(k), opacity: k === id ? 1 : 0.3, className: 'cursor-pointer' })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Neuron with the ${p.name.toLowerCase()} highlighted`}>
        <g {...pick('dendrites')}><path d="M104 104 Q70 80 56 30 M80 78 Q50 74 24 82 M92 130 Q50 132 18 124 M96 152 Q60 178 30 184 M66 172 Q60 200 66 226 M124 172 Q120 206 138 236 M126 96 Q130 60 118 24 M128 62 Q142 46 160 36" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-5" /></g>
        <g {...pick('axon')}><path d="M176 134 H424" strokeWidth="13" className="stroke-tint-1" />{[206, 262, 318, 374].map((x) => <rect key={x} x={x} y="118" width="46" height="32" rx="14" className="fill-tint-12-soft stroke-tint-12" strokeWidth="3" />)}</g>
        <g {...pick('terminal')}><path d="M424 134 Q450 130 470 76 M424 134 H484 M424 134 Q450 140 470 196" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-7" />{[[472, 70], [488, 134], [472, 202]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="14" className="fill-tint-7" />)}</g>
        <g {...pick('soma')}><circle cx="122" cy="134" r="46" className="fill-tint-2" /><circle cx="122" cy="134" r="18" className="fill-surface" /><circle cx="122" cy="134" r="6" className="fill-tint-2" /></g>
        <g {...pick('hillock')}><path d="M160 108 L194 127 V141 L160 160 Q172 134 160 108 Z" className="fill-tint-6" /></g>
      </svg>
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <p className={note}><strong>{p.name}:</strong> {p.more}</p>
    </div>
  )
}

const GLIA = [
  { id: 'astro', name: 'Astrocyte', tint: 5, more: 'CNS. The caretaker: feeds neurons, cleans up ions and transmitter, and helps the vessels to stay tight (blood-brain barrier).' },
  { id: 'oligo', name: 'Oligodendrocyte', tint: 6, more: 'CNS. Wraps myelin around stretches of SEVERAL axons.' },
  { id: 'micro', name: 'Microglia', tint: 7, more: 'CNS. The police and garbage service: eat germs and dead cells.' },
  { id: 'epen', name: 'Ependymal cells', tint: 1, more: 'CNS. Line the hollow spaces of the brain and make cerebrospinal fluid.' },
  { id: 'schwann', name: 'Schwann cell', tint: 4, more: 'PNS. Wraps ONE stretch of ONE axon.' },
  { id: 'sat', name: 'Satellite cells', tint: 2, more: 'PNS. Surround and support the cell bodies in ganglia.' },
]
export function GliaLab() {
  const [id, setId] = useState('astro')
  const p = GLIA.find((x) => x.id === id)!
  const pick = (k: string) => ({ onClick: () => setId(k), opacity: k === id ? 1 : 0.3, className: 'cursor-pointer' })
  const wrap = (x: number, y: number, c: string) => <rect key={`${x}${y}`} x={x} y={y - 12} width="42" height="24" rx="11" className={c} />
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={`Glial cells with the ${p.name.toLowerCase()} highlighted`}>
        <path d="M322 14 V286" strokeWidth="3" strokeDasharray="7 7" className="stroke-muted" /><text x="14" y="26" className={small}>central (CNS)</text><text x="506" y="26" textAnchor="end" className={small}>peripheral (PNS)</text>
        <path d="M80 120 H506 M150 196 H300" strokeWidth="8" className="stroke-muted" /><circle cx="70" cy="120" r="30" className="fill-muted" /><circle cx="70" cy="120" r="10" className="fill-surface" /><circle cx="128" cy="196" r="24" className="fill-muted" /><circle cx="128" cy="196" r="8" className="fill-surface" /><path d="M440 120 V206" strokeWidth="6" className="stroke-muted" /><circle cx="440" cy="222" r="24" className="fill-muted" /><circle cx="440" cy="222" r="8" className="fill-surface" />
        <g {...pick('epen')}>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={18 + i * 34} y="256" width="30" height="34" rx="5" className="fill-tint-1" /><path d={`M${26 + i * 34} 256 q-4 -8 0 -14 M${36 + i * 34} 256 q4 -8 0 -14`} fill="none" strokeWidth="3" className="stroke-tint-1" /></g>)}</g>
        <g {...pick('astro')}><path d="M30 60 L58 66 M58 66 L46 92 M58 66 L88 54 M58 66 L82 88 M58 66 L52 40" strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" /><circle cx="58" cy="66" r="13" className="fill-tint-5" /></g>
        <g {...pick('oligo')}><path d="M228 158 L208 122 M228 158 L262 122 M228 158 L214 194 M228 158 L272 194" strokeWidth="5" className="stroke-tint-6" /><circle cx="228" cy="158" r="14" className="fill-tint-6" />{[[186, 120], [244, 120], [194, 196], [252, 196]].map(([x, y]) => wrap(x, y, 'fill-tint-6'))}</g>
        <g {...pick('micro')}><path d="M160 66 q-12 -16 6 -22 q16 -12 26 4 q20 0 14 18 q2 18 -18 14 q-18 8 -28 -14 Z" className="fill-tint-7" /><path d="M160 60 l-14 -6 M206 60 l14 6 M182 80 l-4 14 M184 40 l6 -12" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /></g>
        <g {...pick('schwann')}>{[344, 392, 458].map((x) => wrap(x, 120, 'fill-tint-4'))}{[365, 413, 479].map((x) => <circle key={x} cx={x} cy="106" r="5" className="fill-ink" />)}</g>
        <g {...pick('sat')}>{[0, 45, 90, 135, 180, 225, 315].map((a) => <circle key={a} cx={440 + 34 * Math.cos((a * Math.PI) / 180)} cy={222 + 34 * Math.sin((a * Math.PI) / 180)} r="9" className="fill-tint-2" />)}</g>
      </svg>
      <Chips label="Glial cell" value={id} onChange={setId} options={GLIA.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <p className={note}><strong>{p.name}:</strong> {p.more}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function RefractoryLab() {
  const [gap, setGap] = useState(16)
  const [x, setX] = useState(1)
  const trace = useMemo(() => twoPushes(gap, x), [gap, x])
  const two = spikes(trace) > 1
  return (
    <div className="space-y-3">
      <Chart title="Voltage inside the axon" x={[0, 40]} y={[-90, 60]} xLabel="time (ms)" yLabel="voltage (mV)" series={[{ id: 'v', label: 'voltage', points: trace, tint: 7 }]} vLines={[{ at: 2, label: 'push 1', tint: 4 }, { at: 2 + gap, label: 'push 2', tint: 1 }]} />
      <Slider label="Second push comes after" value={gap} min={3} max={24} step={1} unit="ms" onChange={setGap} color={1} />
      <Slider label="Strength of the second push" value={x} min={1} max={5} step={1} unit="times" onChange={setX} color={7} />
      <p className={note}><strong>{two ? 'Two spikes.' : 'Only one spike.'}</strong> {two ? (gap < 12 && x > 1 ? 'Early, but the stronger push made it: relative refractory period.' : 'The axon has recovered.') : gap < 7 ? 'Too early for any push: absolute refractory period. The Na⁺ channels are plugged.' : 'Too weak for this moment. Push harder.'} (Hodgkin and Huxley’s equations for a cold squid axon. In you it is about ten times as fast.)</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

const Gap = ({ open }: { open?: boolean }) => <g><path d="M214 0 V34 Q90 44 92 104 Q94 142 150 142 H370 Q426 142 428 104 Q430 44 306 34 V0 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" /><path d="M60 214 H460 V280 H60 Z" className="fill-tint-5-soft" /><path d="M60 214 H460" strokeWidth="6" className="stroke-tint-5" />{[160, 260, 360].map((x) => <g key={x}><path d={open ? `M${x - 20} 200 q0 24 6 38 M${x + 20} 200 q0 24 -6 38` : `M${x - 14} 200 q8 20 8 38 M${x + 14} 200 q-8 20 -8 38`} fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-tint-2" /></g>)}<text x="452" y="182" className={small}>gap</text><text x="70" y="270" className={small}>next cell</text></g>
const Vesicle = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r="17" className="fill-surface stroke-tint-7" strokeWidth="4" />{[[-6, -4], [6, -4], [0, 6]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + b} r="4" className="fill-tint-7" />)}</g>
const Dots = ({ at }: { at: [number, number][] }) => <g className="learn-in">{at.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" className="fill-tint-7" />)}</g>

export function SynapseSteps({ step }: { step: number }) {
  const say = ['the spike arrives at the terminal', 'Ca²⁺ gates open, Ca²⁺ rushes in', 'vesicles fuse, transmitter comes out', 'it binds, and ions flow into the next cell', 'cleanup: the gap must be emptied'][step]
  return (
    <Frame say={say}>
      <Gap open={step === 3} />
      {step < 2 ? <><Vesicle x={200} y={86} /><Vesicle x={260} y={96} /><Vesicle x={320} y={84} /></> : <><Vesicle x={230} y={78} /><Vesicle x={300} y={74} /></>}
      {step === 0 && <path d="M264 8 L247 38 H259 L255 62 L275 30 H263 Z" className="learn-in fill-tint-6 stroke-ink" strokeWidth="1.5" />}
      {step <= 1 && [[104, 96], [416, 96]].map(([x, y]) => <rect key={x} x={x - 14} y={y - 14} width="28" height="28" rx="7" className="fill-tint-4" />)}
      {step === 1 && <g className="learn-in">{[[40, 96], [66, 74], [140, 96], [480, 96], [380, 100]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="14" className="fill-tint-4" /><text x={x} y={y + 4} textAnchor="middle" className={mark}>Ca</text></g>)}<path d="M58 118 H122 m-11 -8 l12 8 l-12 8 M464 118 H398 m11 -8 l-12 8 l12 8" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-4" /></g>}
      {step === 2 && <><path d="M170 142 q18 -34 36 0 M314 142 q18 -34 36 0" className="learn-in fill-surface stroke-tint-7" strokeWidth="4" /><Dots at={[[188, 138], [180, 154], [196, 160], [332, 138], [324, 156], [340, 162], [250, 170], [276, 178]]} /></>}
      {step === 3 && <><Dots at={[[160, 192], [260, 192], [360, 192], [210, 170], [310, 176]]} /><g className="learn-in">{[160, 260, 360].map((x) => <g key={x}><path d={`M${x} 206 V256 m-8 -10 l8 11 l8 -11`} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-ink" /></g>)}<text x="384" y="258" className={label}>Na⁺ in</text></g></>}
      {step === 4 && <g className="learn-in"><path d="M196 180 Q170 170 176 128 m-9 11 l9 -12 l8 13" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /><text x="66" y="172" className={small}>1 pumped back</text><path d="M262 170 l9 9 M277 170 l-9 9 M262 184 l8 -4" strokeWidth="4" className="stroke-tint-7" /><circle cx="270" cy="177" r="17" fill="none" strokeWidth="4" strokeDasharray="70 36" className="stroke-tint-2" /><text x="226" y="160" className={small}>2 cut up</text><path d="M330 178 H436 m-11 -8 l12 8 l-12 8" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /><text x="330" y="166" className={small}>3 drifts away</text></g>}
    </Frame>
  )
}

export function DrugLab() {
  const [id, setId] = useState<keyof typeof DRUGS>('none')
  const f = (t: number) => inGap(id, t)
  const text = { none: 'A short sharp signal: over after a few milliseconds.', calcium: 'The spike arrives, but no vesicle fuses. Silence.', clean: 'The transmitter stays, and so does the answer. Nerve gas does this to acetylcholine, cocaine to dopamine.', block: 'The transmitter is there but can’t bind. The arrow poison curare does this at the muscle.' }[id]
  return (
    <div className="space-y-3">
      <Chips label="What do you change?" value={id} onChange={(x) => setId(x as keyof typeof DRUGS)} options={[{ id: 'none', label: 'Nothing', color: 12 }, { id: 'calcium', label: 'Take Ca²⁺ away', color: 4 }, { id: 'clean', label: 'Block the cleanup', color: 7 }, { id: 'block', label: 'Block the receptor', color: 2 }]} />
      <Chart title="After one spike" x={[0, 20]} y={[0, 110]} xLabel="time (ms)" yLabel="percent of normal peak" series={[{ id: 'g', label: 'transmitter in the gap', points: sample(f, 0, 20), tint: 7 }, { id: 'a', label: 'open receptors', points: sample((t) => 0.9 * DRUGS[id].bind * f(t), 0, 20), tint: 2, dashed: true }]} />
      <p className={note}>{text} (A simple model with example numbers.)</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function SumLab() {
  const [n, setN] = useState(1)
  const [every, setEvery] = useState(0)
  const [inh, setInh] = useState(0)
  const r = hillock(n, every, inh)
  return (
    <div className="space-y-3">
      <Chart title="Voltage at the axon hillock" x={[0, 60]} y={[-90, 40]} xLabel="time (ms)" yLabel="voltage (mV)" series={[{ id: 'v', label: 'voltage', points: r.points, tint: r.fires === null ? 1 : 7 }]} hLines={[{ at: THRESHOLD, label: 'threshold', tint: 4 }]} />
      <Slider label="Exciting signals" value={n} min={0} max={5} step={1} onChange={setN} color={7} />
      <Slider label="Time between them" value={every} min={0} max={12} step={2} unit="ms" onChange={setEvery} color={4} />
      <Slider label="Inhibiting signals" value={inh} min={0} max={3} step={1} onChange={setInh} color={2} />
      <p className={note}><strong>{r.fires === null ? `No spike. Highest point ${r.peak.toFixed(0).replace('-', '−')} mV.` : 'It fires!'}</strong> Each exciting signal lifts by 8 mV, each inhibiting one lowers by 5 mV, and all fade away. (Example numbers. In a real neuron it often takes dozens.)</p>
    </div>
  )
}

export function DishTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. One nerve spike each. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Bath', 'Acetylcholine released (%)', 'Rise in the muscle cell (mV)', 'Duration (ms)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{DISH.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.released, s.mV, s.ms || 'none'].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
