import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { Chart, sample } from '@/features/lab/Chart'
import { BOATS, brainKetones, burn, FATS, fatSwitch, MITO } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

const go = (x: number, y: number, len: number) => `M${x} ${y} h${len} m-13 -10 l13 10 l-13 10`

export function KinkLab() {
  const [id, setId] = useState<string>('oleic')
  const f = FATS.find((x) => x.id === id)!
  const pts = () => { let x = 0, y = 0, a = 0, d = 'M0 0'; for (let i = 0; i < 17; i++) { if (f.kinks > 0 && [8, 11, 14].slice(0, f.kinks).includes(i)) a += 24; const t = (a + (i % 2 ? 24 : -24)) * Math.PI / 180; x += 14 * Math.cos(t); y += 14 * Math.sin(t); d += ` L${x.toFixed(1)} ${y.toFixed(1)}` } return d }
  return (
    <div className="space-y-3">
      <Chips label="Fatty acid" value={id} onChange={setId} options={FATS.map((x) => ({ id: x.id, label: `${x.id} ${x.code}`, color: 6 }))} />
      <svg viewBox="0 0 520 228" className={SVG} role="img" aria-label={`${f.id} acid with ${f.kinks} kinks`}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(70 ${36 + i * (24 + f.kinks * 8)})`}><circle cx="-12" cy="0" r="11" className="fill-tint-7" /><path d={pts()} fill="none" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" className="learn-move stroke-tint-6" /></g>)}<text x="430" y="60" textAnchor="middle" className={small}>melts at about</text><text x="430" y="88" textAnchor="middle" className={label}>{f.melts} °C</text></svg>
      <p className={note}>{f.note}</p>
    </div>
  )
}

export function GutSteps({ step }: { step: number }) {
  const say = ['bile breaks big drops into small ones', 'lipase cuts off fatty acids', 'inside the cell, the fat is rebuilt', 'a chylomicron leaves through the lymph'][step]
  const drop = (x: number, y: number, r: number, k: number) => <circle key={k} cx={x} cy={y} r={r} className="learn-in fill-tint-6" />
  return <Frame say={say} h={260}><rect x="216" y="20" width="110" height="188" rx="18" className="fill-tint-3-soft stroke-tint-3" strokeWidth="3" /><text x="100" y="206" textAnchor="middle" className={small}>gut</text><text x="271" y="198" textAnchor="middle" className={small}>gut cell</text><text x="430" y="206" textAnchor="middle" className={small}>lymph</text>{step === 0 && [[60, 70, 30], [130, 60, 13], [150, 100, 13], [100, 130, 13], [160, 140, 13], [60, 140, 13]].map(([x, y, r], i) => drop(x, y, r, i))}{step === 1 && [[60, 60], [130, 80], [80, 130]].map(([x, y], i) => <g key={i} className="learn-in"><rect x={x} y={y} width="26" height="12" rx="5" className="fill-tint-5" /><Line d={`M${x + 34} ${y - 6} l34 -10 M${x + 34} ${y + 20} l34 10`} c="stroke-tint-6" w={6} /></g>)}{step === 2 && <g className="learn-in"><rect x="238" y="70" width="14" height="66" rx="6" className="fill-tint-5" />{[80, 103, 126].map((y) => <Line key={y} d={`M252 ${y} h52`} c="stroke-tint-6" w={7} />)}<text x="271" y="164" textAnchor="middle" className={small}>triglyceride</text></g>}{step === 3 && <g className="learn-in"><path d="M400 24 V186 M462 24 V186" strokeWidth="5" className="stroke-tint-5" opacity=".5" /><circle cx="431" cy="96" r="24" className="fill-tint-6" /><circle cx="431" cy="96" r="29" fill="none" strokeWidth="5" strokeDasharray="9 6" className="stroke-tint-2" /><Line d={go(334, 96, 54)} c="stroke-tint-12" w={6} /></g>}</Frame>
}

export function BoatLab() {
  const [id, setId] = useState<string>('chylomicron')
  const b = BOATS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Boat" value={id} onChange={setId} options={BOATS.map((x) => ({ id: x.id, label: x.id, color: 1 }))} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${b.id} from ${b.from} to ${b.to}`}><path d="M10 112 q32 -14 64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0" fill="none" strokeWidth="6" className="stroke-tint-1" /><path d="M196 78 H324 L300 112 H220 Z" className="fill-tint-4" /><rect x="222" y="48" width="76" height="30" rx="8" className="fill-tint-6" /><text x="260" y="101" textAnchor="middle" className={mark}>{b.id}</text><text x="80" y="60" textAnchor="middle" className={small}>from</text><text x="80" y="84" textAnchor="middle" className={label}>{b.from}</text><text x="430" y={b.to.split(', ').length > 2 ? 40 : 60} textAnchor="middle" className={small}>to</text>{b.to.split(', ').map((t, i, a) => <text key={t} x="430" y={78 + i * 17 - (a.length > 2 ? 20 : 0)} textAnchor="middle" className={label}>{t}</text>)}</svg>
      <p className={note}><b>Carries {b.load}.</b> {b.note}</p>
    </div>
  )
}

export function PassSteps({ step }: { step: number }) {
  const say = ['CoA is stuck on. Costs 2 ATP', 'carnitine takes over at the gate', 'through the inner membrane', 'inside, CoA takes over again'][step]
  const x = [50, 100, 196, 330][step]
  return <Frame say={say} h={230}><rect x="236" y="14" width="26" height="170" rx="10" className="fill-tint-4" opacity=".5" /><rect x="228" y="78" width="42" height="42" rx="12" className="fill-tint-5" /><text x="90" y="178" textAnchor="middle" className={small}>cytosol</text><text x="420" y="178" textAnchor="middle" className={small}>matrix</text><g className="learn-move" style={{ transform: `translateX(${x}px)` }}><Line d="M0 99 l12 -8 l12 8 l12 -8 l12 8 l12 -8 l12 8" c="stroke-tint-6" w={6} /><rect x="74" y="82" width={step % 3 ? 74 : 46} height="30" rx="11" className={step % 3 ? 'fill-tint-3' : 'fill-tint-1'} /><text x={step % 3 ? 111 : 97} y="102" textAnchor="middle" className={mark}>{step % 3 ? 'carnitine' : 'CoA'}</text></g>{step === 1 && <text x="222" y="58" textAnchor="end" className={small}>malonyl-CoA closes this gate</text>}</Frame>
}

export function SpiralSteps({ step }: { step: number }) {
  const say = ['1. oxidation: take off 2 H, gives FADH₂', '2. add water', '3. oxidation: gives NADH', '4. CoA cuts off two carbons'][step]
  const on = (k: number) => step >= k
  const C = (x: number, t: string, hot: boolean) => <g key={x}><rect x={x - 32} y="80" width="64" height="38" rx="12" className={hot ? 'fill-tint-7' : 'fill-tint-6'} /><text x={x} y="104" textAnchor="middle" className={mark}>{t}</text></g>
  return <Frame say={say} h={240}><text x="28" y="105" className={label}>…</text>{!(step === 3) && <Line d="M60 99 H440" c="stroke-tint-12" w={4} />}{step === 0 && <Line d="M240 88 H284 M240 110 H284" c="stroke-tint-7" w={5} />}{C(90, 'CH₂', false)}{C(206, on(3) ? 'C=O' : on(2) ? 'C=O' : on(1) ? 'HC–OH' : 'CH', step < 3)}{C(318, on(3) ? 'CH₃' : on(1) ? 'CH₂' : 'CH', step === 0)}{C(400, 'C=O', false)}<circle cx="462" cy="99" r="25" className="fill-tint-1" /><text x="462" y="104" textAnchor="middle" className={mark}>CoA</text><text x="206" y="66" textAnchor="middle" className={small}>β</text><text x="318" y="66" textAnchor="middle" className={small}>α</text>{step === 3 && <g className="learn-in"><Line d="M90 99 H180 M340 99 H440" c="stroke-tint-12" w={4} />{C(90, 'CH₂', false)}{C(206, 'C=O', false)}{C(318, 'CH₃', true)}{C(400, 'C=O', true)}<circle cx="255" cy="138" r="21" className="fill-tint-1" /><text x="255" y="143" textAnchor="middle" className={mark}>CoA</text><text x="376" y="146" textAnchor="middle" className={label}>acetyl-CoA</text><text x="120" y="146" textAnchor="middle" className={small}>2 C shorter, again!</text></g>}{step === 0 && <text x="262" y="156" textAnchor="middle" className={label}>FAD → FADH₂</text>}{step === 1 && <text x="262" y="156" textAnchor="middle" className={label}>+ H₂O</text>}{step === 2 && <text x="262" y="156" textAnchor="middle" className={label}>NAD⁺ → NADH</text>}</Frame>
}

export function CountLab() {
  const [n, setN] = useState(16)
  const [d, setD] = useState('0')
  const r = burn(n, d === '1')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 120" className={SVG} role="img" aria-label={`${r.atp} ATP`}>{Array.from({ length: n }, (_, i) => { const p = Math.floor(i / 2), last = r.propionyl && i >= n - 3; return <circle key={i} cx={24 + i * 22 + (last ? Math.floor((n - 3) / 2) : p) * 4} cy="42" r="10" className={last ? 'fill-tint-7' : p % 2 ? 'fill-tint-6' : 'fill-tint-4'} /> })}<text x="260" y="98" textAnchor="middle" className={label}>{r.rounds} cuts, {r.acetyl} acetyl-CoA{r.propionyl ? ' + 1 propionyl-CoA' : ''}: {r.atp} ATP</text></svg>
      <Slider label="Carbons" value={n} min={8} max={20} step={1} onChange={setN} color={6} />
      <Chips label="Double bond" value={d} onChange={setD} options={[{ id: '0', label: 'saturated', color: 6 }, { id: '1', label: 'one double bond', color: 6 }]} />
      <p className={note}>{r.rounds} × 4 + {r.acetyl} × 10{r.propionyl ? ' + 4' : ''}{d === '1' ? ' − 1.5' : ''} − 2 = {r.atp}. The −2 is for starting. {d === '1' ? 'The double bond is already there: one FADH₂ less. ' : ''}{r.propionyl ? 'Odd: the last three carbons become succinyl-CoA (vitamin B₁₂). They CAN become glucose.' : 'One cut fewer than pieces: the last cut gives two.'}</p>
    </div>
  )
}

export function KetoneSteps({ step }: { step: number }) {
  const say = ['fasting: fat floods in, oxaloacetate goes into glucose', 'acetyl-CoA finds no partner and piles up', 'the liver joins them: ketone bodies', 'brain, heart and muscle turn them back'][step]
  return <Frame say={say} h={270}><rect x="26" y="26" width="290" height="180" rx="26" className="fill-tint-4-soft stroke-tint-4" strokeWidth="3" /><text x="60" y="52" className={small}>liver</text><circle cx="250" cy="150" r="34" fill="none" strokeWidth="7" strokeDasharray={step >= 1 ? '10 12' : undefined} className="stroke-tint-12" /><text x="250" y="155" textAnchor="middle" className={small}>cycle</text><text x="250" y="68" textAnchor="middle" className={label}>glucose ↑</text><Line d="M250 110 V84 m-9 10 l9 -10 l9 10" c="stroke-tint-1" w={5} />{Array.from({ length: [3, 12, 4, 4][step] }, (_, i) => <circle key={i} cx={60 + (i % 4) * 28} cy={90 + Math.floor(i / 4) * 28} r="11" className="learn-in fill-tint-6" />)}<text x="104" y="190" textAnchor="middle" className={small}>acetyl-CoA</text>{step >= 2 && <g className="learn-in"><Line d={go(322, 106, 56)} c="stroke-tint-5" w={6} />{[0, 1].map((i) => <g key={i}><circle cx={404 + i * 50} cy="80" r="11" className="fill-tint-5" /><circle cx={422 + i * 50} cy="80" r="11" className="fill-tint-5" /></g>)}<text x="438" y="118" textAnchor="middle" className={small}>ketone bodies</text></g>}{step === 3 && <g className="learn-in"><path d="M390 178 a26 26 0 0 1 32 -30 a30 30 0 0 1 48 4 a24 24 0 0 1 10 44 H404 a18 18 0 0 1 -14 -18 z" className="fill-tint-3" /><text x="434" y="180" textAnchor="middle" className={mark}>brain</text></g>}</Frame>
}

export function BrainFuel() {
  const [d, setD] = useState(3)
  const k = brainKetones(d)
  return (
    <div className="space-y-3">
      <Chart title="What feeds the brain" x={[0, 40]} y={[0, 100]} xLabel="days without food" yLabel="% of its energy" series={[{ id: 'g', label: 'glucose', points: sample((t) => 100 * (1 - brainKetones(t)), 0, 40), tint: 1 }, { id: 'k', label: 'ketone bodies', points: sample((t) => 100 * brainKetones(t), 0, 40), tint: 5 }]} vLines={[{ at: d, label: `day ${d}`, tint: 7 }]} />
      <Slider label="Days" value={d} min={0} max={40} step={1} onChange={setD} color={7} />
      <p className={note}>{(100 * k).toFixed(0)}% ketone bodies. {d < 2 ? 'At first it lives on glucose from the liver.' : d < 15 ? 'It is learning a new fuel. That spares muscle protein.' : 'Up to about two thirds. A last third must stay glucose.'} <span className="text-muted">Rough curve.</span></p>
    </div>
  )
}

export function BuildSteps({ step }: { step: number }) {
  const say = ['acetyl-CoA travels out as citrate', 'biotin adds CO₂: malonyl-CoA', 'joined onto the chain, CO₂ leaves again', 'NADPH, water off, NADPH: 2 C longer'][step]
  const two = (x: number, c: string, k = 0) => <g key={k}><circle cx={x} cy="96" r="13" className={c} /><circle cx={x + 24} cy="96" r="13" className={c} /></g>
  return <Frame say={say} h={230}>{step === 0 && <g><rect x="20" y="30" width="180" height="140" rx="60" className="fill-tint-4-soft stroke-tint-4" strokeWidth="3" /><text x="110" y="150" textAnchor="middle" className={small}>mitochondrion</text>{two(74, 'fill-tint-6')}<rect x="216" y="80" width="80" height="32" rx="12" className="fill-tint-5" /><text x="256" y="101" textAnchor="middle" className={mark}>citrate</text><Line d={go(310, 96, 60)} c="stroke-tint-12" w={6} />{two(400, 'fill-tint-6', 1)}<text x="412" y="136" textAnchor="middle" className={small}>cytosol</text></g>}{step === 1 && <g className="learn-in">{two(190, 'fill-tint-6')}<circle cx="238" cy="96" r="13" className="fill-tint-12" /><text x="290" y="101" className={label}>malonyl-CoA (3 C)</text><text x="214" y="58" textAnchor="middle" className={small}>+ CO₂ + ATP</text></g>}{step === 2 && <g className="learn-in">{two(150, 'fill-tint-6')}{two(198, 'fill-tint-4', 1)}<circle cx="300" cy="56" r="13" className="fill-tint-12" /><text x="322" y="61" className={label}>CO₂</text><Line d="M240 84 L284 62" c="stroke-tint-12" w={4} /><text x="186" y="140" textAnchor="middle" className={small}>4 carbons</text></g>}{step === 3 && <g className="learn-in">{Array.from({ length: 8 }, (_, i) => two(50 + i * 52, i % 2 ? 'fill-tint-6' : 'fill-tint-4', i))}<text x="260" y="146" textAnchor="middle" className={label}>7 rounds: palmitate, 16 C</text></g>}</Frame>
}

export function SwitchLab() {
  const [i, setI] = useState(20)
  const f = fatSwitch(i)
  const B = ({ y, n, v, c }: { y: number; n: string; v: number; c: string }) => <g><text x="20" y={y + 19} className={small}>{n}</text><rect x="190" y={y} width="300" height="28" rx="8" className="fill-surface" /><rect x="190" y={y} width={3 * Math.max(1, v)} height="28" rx="8" className={`learn-move ${c}`} /></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={`building ${f.building.toFixed(0)}, burning ${f.burning.toFixed(0)}`}><B y={14} n="malonyl-CoA" v={f.malonyl} c="fill-tint-2" /><B y={54} n="building fat" v={f.building} c="fill-tint-6" /><B y={94} n="burning fat" v={f.burning} c="fill-tint-7" /></svg>
      <Slider label="Insulin" value={i} min={0} max={100} step={5} onChange={setI} color={5} />
      <p className={note}>{i > 60 ? 'After a meal: much malonyl-CoA. It is the building block AND closes the carnitine gate. No fatty acid gets into the fire.' : i < 40 ? 'Fasting: little malonyl-CoA. The gate is open, fat burns.' : 'In between.'} <span className="text-muted">Model.</span></p>
    </div>
  )
}

export function AminoSteps({ step }: { step: number }) {
  const say = ['the N moves over to α-ketoglutarate', 'now glutamate carries it', 'glutamate lets it go as ammonia', 'the liver packs two N into urea'][step]
  const N = ({ x, y }: { x: number; y: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="17" className="fill-tint-1" /><text y="5" textAnchor="middle" className={mark}>N</text></g>
  return <Frame say={say} h={260}><rect x="30" y="50" width="130" height="38" rx="12" className="fill-tint-4" /><text x="95" y="74" textAnchor="middle" className={mark}>{step === 0 ? 'leucine' : 'keto acid'}</text><rect x="30" y="140" width="130" height="38" rx="12" className="fill-tint-5" /><text x="95" y="164" textAnchor="middle" className={mark}>{step === 1 ? 'glutamate' : 'α-ketoglutarate'}</text><rect x="350" y="70" width="130" height="84" rx="20" className={step === 3 ? 'fill-tint-6' : 'fill-tint-6-soft'} /><text x="415" y="142" textAnchor="middle" className={step === 3 ? mark : label}>urea</text>{step === 3 && <g className="learn-in"><circle cx="452" cy="102" r="17" className="fill-tint-1" /><text x="452" y="107" textAnchor="middle" className={mark}>N</text><text x="415" y="54" textAnchor="middle" className={small}>second N: aspartate</text></g>}<N x={[176, 176, 262, 382][step]} y={[69, 159, 120, 102][step]} />{step === 2 && <text x="262" y="160" textAnchor="middle" className={label}>NH₄⁺, toxic</text>}</Frame>
}

export function MitoTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. O₂ use of mitochondria (nmol/min). CoA and ATP are present outside in all trials. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Added', 'O₂ use'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MITO.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.o2}</td></tr>)}</tbody></table>
    </figure>
  )
}
