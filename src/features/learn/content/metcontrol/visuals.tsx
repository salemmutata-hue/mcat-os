import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CASCADE, doubling, fbpase, flow, LIVER, pfk } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

const Bar = ({ y, v, c, n }: { y: number; v: number; c: string; n: string }) => <g><text x="20" y={y + 19} className={small}>{n}</text><rect x="180" y={y} width="300" height="28" rx="8" className="fill-surface" /><rect x="180" y={y} width={3 * Math.max(1, v)} height="28" rx="8" className={`learn-move ${c}`} /><text x="490" y={y + 19} textAnchor="end" className={label}>{v.toFixed(0)}%</text></g>

export function PipeLab() {
  const [w, setW] = useState([10, 1, 8])
  const [i, setI] = useState('1')
  const k = +i, set = (v: number) => setW(w.map((x, j) => (j === k ? v : x))), F = flow(w)
  return (
    <div className="space-y-3">
      <Chips label="Pipe" value={i} onChange={setI} options={['0', '1', '2'].map((id, n) => ({ id, label: `enzyme ${n + 1}`, color: 7 }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`flow ${F.toFixed(0)}`}><path d="M20 76 H500" strokeWidth={6 + F / 12} className="learn-move stroke-tint-1" opacity=".5" />{w.map((x, n) => <g key={n}><rect x={54 + n * 156} y={76 - 6 - x * 4} width="104" height={12 + x * 8} rx="6" className={`learn-move ${n === k ? 'fill-tint-7' : 'fill-tint-12'}`} opacity=".8" /></g>)}<text x="260" y="158" textAnchor="middle" className={label}>flow: {F.toFixed(0)}</text></svg>
      <Slider label={`Amount of enzyme ${k + 1}`} value={w[k]} min={1} max={10} step={1} onChange={set} color={7} />
      <p className={note}>If you double enzyme 1, 2 or 3, the flow rises by {doubling(w, 0).toFixed(0)}%, {doubling(w, 1).toFixed(0)}% or {doubling(w, 2).toFixed(0)}%. The narrowest place has the most say, but rarely all of it. <span className="text-muted">Simple model.</span></p>
    </div>
  )
}

export function ValveLab() {
  const [s, setS] = useState({ atp: 60, amp: 10, f26: 30, citrate: 30 })
  const p = pfk(s), f = fbpase(s), up = (k: keyof typeof s) => (v: number) => setS({ ...s, [k]: v })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 100" className={SVG} role="img" aria-label="speed of both enzymes"><Bar y={16} v={p} c="fill-tint-5" n="PFK-1 (glycolysis)" /><Bar y={56} v={f} c="fill-tint-4" n="FBPase (backward)" /></svg>
      <Slider label="ATP" value={s.atp} min={0} max={100} step={10} onChange={up('atp')} color={6} />
      <Slider label="AMP" value={s.amp} min={0} max={100} step={10} onChange={up('amp')} color={7} />
      <Slider label="Fructose 2,6-bisphosphate" value={s.f26} min={0} max={100} step={10} onChange={up('f26')} color={2} />
      <Slider label="Citrate" value={s.citrate} min={0} max={100} step={10} onChange={up('citrate')} color={4} />
      <p className={note}>{s.f26 >= 70 && p > 60 ? 'Insulin’s signal. The liver burns sugar even though ATP is plentiful, to turn it into fat.' : p > 60 ? 'Glycolysis runs, the way back is closed.' : f > 60 ? 'The way back is open, glycolysis is braked.' : 'Neither runs at full speed.'} <span className="text-muted">Model with made-up units.</span></p>
    </div>
  )
}

export function TwoHeadSteps({ step }: { step: number }) {
  const say = ['one enzyme with two heads', 'insulin: phosphate off, the MAKING head works', 'glucagon: phosphate on, the BREAKING head works'][step]
  const on = 'fill-tint-5', off = 'fill-tint-12'
  return <Frame say={say} h={260}><rect x="240" y="98" width="40" height="20" className="fill-tint-12" /><rect x="150" y="72" width="104" height="72" rx="30" className={step === 1 ? on : off} /><rect x="266" y="72" width="104" height="72" rx="30" className={step === 2 ? 'fill-tint-7' : off} /><text x="202" y="113" textAnchor="middle" className={mark}>makes</text><text x="318" y="113" textAnchor="middle" className={mark}>breaks</text>{step === 2 && <g className="learn-in"><circle cx="260" cy="64" r="16" className="fill-tint-6" /><text x="260" y="69" textAnchor="middle" className={mark}>P</text></g>}<text x="260" y="180" textAnchor="middle" className={label}>fructose 2,6-bisphosphate: {['some', 'much', 'little'][step]}</text>{step > 0 && <text x="260" y="208" textAnchor="middle" className={small}>{step === 1 ? 'PFK-1 on: glycolysis' : 'PFK-1 off, bisphosphatase on: gluconeogenesis'}</text>}{step > 0 && <text x="260" y="38" textAnchor="middle" className={label}>{step === 1 ? 'INSULIN' : 'GLUCAGON'}</text>}</Frame>
}

const dots = (step: number) => { const a: { x: number; y: number; c: string }[] = []; for (let i = 0; i < 12; i++) a.push({ x: 40 + i * 32, y: 170, c: 'fill-tint-1' }); return step < 0 ? [] : a }
export function CutSteps({ step }: { step: number }) {
  const say = ['phosphorylase cuts from the ends, with phosphate', 'four before a branch it has to stop', 'the debrancher moves three over', 'and cuts the last one off with water', 'glucose 1-P becomes glucose 6-P'][step]
  const br = step === 0 ? 7 : step === 1 ? 4 : step === 2 ? 1 : 0
  return <Frame say={say} h={260}>{dots(step).map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="14" className={d.c} />)}{step >= 2 && [0, 1, 2].map((i) => <circle key={i} cx={40 + (12 + i) * 32} cy={170} r="14" className="learn-in fill-tint-2" />)}{Array.from({ length: br }, (_, i) => <circle key={i} cx={136 + i * 30} cy={134 - i * 13} r="14" className={i === 0 ? 'fill-tint-4' : 'fill-tint-2'} />)}{step === 0 && <g className="learn-in">{[0, 1, 2].map((i) => <g key={i}><circle cx={396 + i * 40} cy={66 - i * 14} r="12" className="fill-tint-2" /><circle cx={408 + i * 40} cy={56 - i * 14} r="8" className="fill-tint-6" /></g>)}<text x="430" y="98" textAnchor="middle" className={small}>glucose 1-P</text></g>}{step === 3 && <g className="learn-in"><circle cx="136" cy="92" r="14" className="fill-tint-4" /><text x="166" y="97" className={label}>free glucose (1 in 10)</text></g>}{step === 4 && <g className="learn-in"><circle cx="180" cy="80" r="16" className="fill-tint-2" /><circle cx="162" cy="70" r="10" className="fill-tint-6" /><path d="M210 80 H296 m-13 -10 l13 10 l-13 10" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-12" /><circle cx="330" cy="80" r="16" className="fill-tint-2" /><circle cx="348" cy="66" r="10" className="fill-tint-6" /></g>}</Frame>
}

export function AlarmSteps({ step }: { step: number }) {
  const s = CASCADE[step]
  return <Frame say={`${s.id}: about ${s.n.toLocaleString('en-US')}`} h={290}>{CASCADE.slice(0, step + 1).map((x, i) => { const w = 96 + i * 69; return <g key={x.id} className={i === step ? 'learn-in' : ''}><rect x={260 - w / 2} y={16 + i * 39} width={w} height="30" rx="10" className={['fill-tint-7', 'fill-tint-6', 'fill-tint-2', 'fill-tint-2', 'fill-tint-4', 'fill-tint-5'][i]} /><text x="260" y={36 + i * 39} textAnchor="middle" className={mark}>{x.id}</text></g> })}</Frame>
}

export function SwitchLab() {
  const [h, setH] = useState('glucagon')
  const p = h !== 'insulin', muscle = h === 'epinephrine'
  const Sw = ({ x, n, on }: { x: number; n: string; on: boolean }) => <g><rect x={x} y="60" width="190" height="56" rx="18" className={`learn-move ${on ? 'fill-tint-5' : 'fill-tint-12'}`} /><text x={x + 95} y="84" textAnchor="middle" className={mark}>{n}</text><text x={x + 95} y="104" textAnchor="middle" className={mark}>{on ? 'ON' : 'off'}</text>{p && <g className="learn-in"><circle cx={x + 95} cy="46" r="16" className="fill-tint-6" /><text x={x + 95} y="51" textAnchor="middle" className={mark}>P</text></g>}</g>
  return (
    <div className="space-y-3">
      <Chips label="Hormone" value={h} onChange={setH} options={[{ id: 'glucagon', label: 'glucagon (hungry)', color: 4 }, { id: 'epinephrine', label: 'epinephrine (fright)', color: 7 }, { id: 'insulin', label: 'insulin (fed)', color: 5 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={p ? 'glycogen is broken down' : 'glycogen is built'}><Sw x={50} n="phosphorylase" on={p} /><Sw x={280} n="glycogen synthase" on={!p} /><text x="260" y="152" textAnchor="middle" className={label}>{p ? 'glycogen → glucose' : 'glucose → glycogen'}</text></svg>
      <p className={note}>{p ? `cAMP rises, protein kinase A puts phosphates on BOTH. ${muscle ? 'In muscle and liver.' : 'In the liver. Muscle has no glucagon receptors.'}` : 'Phosphatases take the phosphates off BOTH.'} The same phosphate switches one on and the other off. So they never run against each other.</p>
    </div>
  )
}

export function LiverTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Liver cells, % of the highest value. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Added', 'Phosphorylase', 'Synthase', 'Fructose 2,6-bisP'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{LIVER.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.phos, s.syn, s.f26].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
