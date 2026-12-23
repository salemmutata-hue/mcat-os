import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { arrives, FIBERS, gate, MICE, spin, SPOTS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function TwoPointLab() {
  const [s, setS] = useState('forearm')
  const [g, setG] = useState(20)
  const x = SPOTS.find((i) => i.id === s)!, two = g >= x.mm
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Two pencil tips touch the</p><Chips label="Place" value={s} onChange={setS} options={SPOTS.map((i) => ({ id: i.id, label: i.id, color: 4 }))} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={two ? 'felt as two' : 'felt as one'}><rect x="40" y="104" width="250" height="44" rx="14" className="fill-tint-4" />{[-1, 1].map((k) => <path key={k} d={`M${165 + k * g * 2} 30 V84 l0 18`} strokeWidth="9" strokeLinecap="round" className="learn-move stroke-tint-1" />)}{Array.from({ length: Math.round(x.cortex / 5) }, (_, i) => <circle key={i} cx={50 + ((i * 230) / Math.round(x.cortex / 5))} cy="124" r="4" className="fill-surface" />)}<text x="165" y="174" textAnchor="middle" className={label}>{two ? 'two points!' : 'only one point'}</text><rect x="370" y={150 - x.cortex} width="80" height={x.cortex} rx="8" className="learn-move fill-tint-2" /><text x="410" y="174" textAnchor="middle" className={small}>space in the brain</text></svg>
      <Slider label="Gap" value={g} min={1} max={50} step={1} unit=" mm" onChange={setG} color={1} />
      <p className={note}>{x.id[0].toUpperCase() + x.id.slice(1)}: two from about {x.mm} mm. More sensors, more room in the cortex, finer touch. <span className="text-muted">Typical values; the space is a rough picture.</span></p>
    </div>
  )
}

export function OuchSteps({ step }: { step: number }) {
  const say = ['ouch: a Lego brick', 'the spinal cord pulls the foot away at once', 'fast fibers: sharp and clear', 'slow fibers: dull, burning, long'][step]
  return <Frame say={say} h={280}><path d={step >= 1 ? 'M70 90 L118 150 L70 178 h54' : 'M70 90 L96 160 L96 224 h54'} fill="none" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-4" /><path d="M112 240 h34 v12 h-34 Z M118 233 h8 v7 h-8 Z M132 233 h8 v7 h-8 Z" className="fill-tint-7" /><rect x="232" y="106" width="44" height="128" rx="18" className="fill-tint-6" /><text x="254" y="250" textAnchor="middle" className={small}>spinal cord</text><path d="M350 100 C340 40 420 20 460 56 C490 84 470 130 420 128 C380 130 356 124 350 100 Z" className="fill-tint-3" /><text x="410" y="154" textAnchor="middle" className={small}>brain</text>{step >= 1 && <path d="M140 170 C180 176 200 200 244 196 M244 168 C200 160 170 140 130 140" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-7" />}{step >= 2 && <path d="M254 120 C270 84 310 76 352 82" fill="none" strokeWidth="8" strokeLinecap="round" className="learn-in stroke-tint-1" />}{step >= 3 && <path d="M264 134 C290 110 320 104 354 104" fill="none" strokeWidth="4" strokeDasharray="4 8" strokeLinecap="round" className="learn-in stroke-tint-2" />}</Frame>
}

export function GateLab() {
  const [t, setT] = useState(0)
  const p = gate(80, t)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${p.toFixed(0)} percent of the pain gets through`}><path d="M40 66 H240" strokeWidth="14" strokeLinecap="round" className="stroke-tint-7" /><path d="M40 134 H240" strokeWidth={4 + t / 6} strokeLinecap="round" className="stroke-tint-5" opacity={0.2 + t / 125} /><rect x="250" y={20} width="26" height={40 + t * 0.32} rx="6" className="learn-move fill-tint-12" /><rect x="250" y={128 - t * 0.28} width="26" height={42 + t * 0.28} rx="6" className="learn-move fill-tint-12" /><path d="M290 96 H470" strokeWidth={2 + p / 6} strokeLinecap="round" className="learn-move stroke-tint-7" /><text x="140" y="46" textAnchor="middle" className={small}>pain (A-delta, C)</text><text x="140" y="166" textAnchor="middle" className={small}>touch (A-beta)</text><text x="380" y="70" textAnchor="middle" className={label}>to the brain: {p.toFixed(0)}</text><text x="263" y="184" textAnchor="middle" className={small}>gate in the spinal cord</text></svg>
      <Slider label="Rub the sore spot" value={t} min={0} max={100} step={5} unit="%" onChange={setT} color={5} />
      <p className={note}>{t > 50 ? 'Touch closes the gate. Now you know why everyone rubs a bumped elbow.' : 'The gate is open. Rub!'} <span className="text-muted">Simple model with example numbers.</span></p>
    </div>
  )
}

const TASTES = [
  { id: 'sweet', t: 'Sugar: energy.', r: 'GPCR', c: 3 }, { id: 'umami', t: 'Glutamate: protein. Broth, ripe cheese.', r: 'GPCR', c: 4 }, { id: 'bitter', t: 'Warning: may be poison. Many different receptors.', r: 'GPCR', c: 2 },
  { id: 'salty', t: 'Na⁺ flows straight in.', r: 'ion channel', c: 1 }, { id: 'sour', t: 'H⁺: acid. Unripe or spoiled?', r: 'ion channel', c: 6 },
] as const
export function WireLab() {
  const [r, setR] = useState('salty')
  const x = TASTES.find((i) => i.id === r)!
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>This cell has its line to “SWEET”. Build in a receptor for</p><Chips label="Receptor" value={r} onChange={setR} options={TASTES.map((i) => ({ id: i.id, label: i.id, color: i.c }))} /></div>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${r} on the tongue tastes sweet`}><text x="64" y="66" textAnchor="middle" className={label}>{r} food</text><path d="M34 86 H112 m-12 -10 l12 10 l-12 10" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-12" /><path d="M176 40 Q224 86 176 132 Q124 86 176 40 Z" className="fill-tint-3" /><rect x="164" y="30" width="24" height="18" rx="5" className="fill-ink" /><path d="M200 88 H360" strokeWidth="7" strokeLinecap="round" className="stroke-tint-3" /><rect x="366" y="54" width="124" height="66" rx="18" className="fill-tint-3" /><text x="428" y="92" textAnchor="middle" className={mark}>“SWEET!”</text><text x="176" y="156" textAnchor="middle" className={small}>taste cell</text></svg>
      <p className={note}>{r === 'sweet' ? 'The normal case.' : `${r[0].toUpperCase()}${r.slice(1)} food makes this cell report SWEET! The LINE decides, not the receptor.`} {x.t} Works through {x.r === 'GPCR' ? 'a GPCR' : 'an ion channel'}.</p>
    </div>
  )
}

export function NoseSteps({ step }: { step: number }) {
  const say = ['a scent dissolves in the mucus', 'it fits certain receptors (GPCRs)', 'through the bone, sorted into glomeruli', 'straight to feelings and memory'][step]
  const cells = [0, 1, 2, 0, 1, 2]
  const f = ['fill-tint-7', 'fill-tint-1', 'fill-tint-5'], st = ['stroke-tint-7', 'stroke-tint-1', 'stroke-tint-5']
  return <Frame say={say} h={290}><rect x="40" y="218" width="330" height="26" rx="10" className="fill-tint-6-soft" /><text x="410" y="236" textAnchor="middle" className={small}>mucus</text>{[90, 190, 290].map((x, i) => <circle key={x} cx={step >= 1 ? 84 + i * 150 - (i === 2 ? 150 : 0) : x} cy={step >= 1 ? 212 : 236} r="8" className="learn-move fill-tint-2" />)}{cells.map((c, i) => <g key={i} opacity={step >= 1 && c !== 0 ? 0.35 : 1}><circle cx={74 + i * 52} cy="180" r="14" className={f[c]} /><path d={`M${74 + i * 52} 194 v16 m-8 6 l8 -8 l8 8`} fill="none" strokeWidth="4" strokeLinecap="round" className={st[c]} />{step >= 2 && <path d={`M${74 + i * 52} 166 C${74 + i * 52} 130 ${120 + c * 84} 130 ${120 + c * 84} 96`} fill="none" strokeWidth="4" className={`learn-in ${st[c]}`} />}</g>)}<path d="M40 140 H370" strokeWidth="9" strokeDasharray="26 12" className="stroke-tint-12" /><text x="430" y="144" textAnchor="middle" className={small}>cribriform plate</text>{f.map((t, i) => <circle key={t} cx={120 + i * 84} cy="84" r="15" className={f[i]} opacity={step >= 2 && i === 0 ? 1 : 0.35} />)}<text x="60" y="66" textAnchor="middle" className={small}>olfactory bulb</text>{step === 3 && <g className="learn-in"><path d="M120 66 C140 20 280 30 366 60" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-7" /><rect x="372" y="34" width="130" height="60" rx="14" className="fill-tint-3" /><text x="437" y="60" textAnchor="middle" className={mark}>amygdala,</text><text x="437" y="80" textAnchor="middle" className={mark}>hippocampus</text></g>}</Frame>
}

export function SpinLab() {
  const [t, setT] = useState(6)
  const v = spin(t), turning = t >= 5 && t < 25
  return (
    <div className="space-y-3">
      <Chart title="You spin on a chair from 5 to 25 seconds" x={[0, 45]} y={[-1.1, 1.1]} xLabel="time (s)" yLabel="how it feels" series={[{ id: 's', label: 'signal of the canal', points: sample(spin, 0, 45, 300), tint: 2 }]} hLines={[{ at: 0, label: '', tint: 12 }]} vLines={[{ at: 5, label: 'start', tint: 5 }, { at: 25, label: 'stop', tint: 7 }]} markers={[{ x: t, y: v, tint: 4, label: v > 0.1 ? 'turning' : v < -0.1 ? 'turning BACK' : 'still' }]} />
      <Slider label="Time" value={t} min={0} max={45} step={1} unit=" s" onChange={setT} color={4} />
      <p className={note}>{t < 5 ? 'All at rest.' : turning ? v > 0.3 ? 'The canal turns, the fluid lags behind and bends the cupula: you feel the turn.' : 'By now the fluid is turning along. With closed eyes you’d swear you are sitting still.' : v < -0.1 ? 'You’ve stopped, but the fluid runs on! It bends the cupula the other way: dizzy.' : 'The fluid is at rest. So are you.'} <span className="text-muted">Schematic.</span></p>
    </div>
  )
}

export function StandLab() {
  const [off, setOff] = useState<string[]>([])
  const all = [{ id: 'eyes', e: '👁️' }, { id: 'inner ear', e: '👂' }, { id: 'muscles and joints', e: '🦵' }]
  const n = 3 - off.length, tilt = [80, 24, 6, 0][n]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Tap to switch one off</p><div className="flex flex-wrap gap-2">{all.map((a) => { const o = off.includes(a.id); return <button key={a.id} type="button" aria-pressed={!o} onClick={() => setOff(o ? off.filter((i) => i !== a.id) : [...off, a.id])} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${o ? 'bg-surface-2 text-muted line-through' : 'bg-tint-5 text-white dark:text-bg'}`}>{a.e} {a.id}</button> })}</div></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${n} of 3 inputs`}><path d="M60 172 H460" strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" /><g className="learn-move" style={{ transform: `translate(260px, 168px) rotate(${tilt}deg)` }}><circle cy="-128" r="18" className="fill-tint-4" /><path d="M0 -108 V-52 M0 -52 L-18 -2 M0 -52 L18 -2 M0 -92 L-34 -78 M0 -92 L34 -78" fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-tint-4" /></g></svg>
      <p className={note}>{n === 3 ? 'All three report the same: steady.' : n === 2 ? 'Two are enough to stand. It sways a bit.' : n === 1 ? 'One alone: very shaky.' : 'Without any information: down you go.'} If they contradict each other (reading in a car), you feel sick.</p>
    </div>
  )
}

export function FiberNote() {
  return <div className="space-y-2">{FIBERS.map((f, i) => <div key={f.id}><p className="text-sm font-semibold text-ink">{f.id}: {['touch, thick with much myelin', 'first, sharp pain, thin with a little', 'second, dull pain, without myelin'][i]}</p><div className="h-5 rounded-full bg-surface-2"><div className={`flex h-5 items-center rounded-full ${['bg-tint-5', 'bg-tint-1', 'bg-tint-7'][i]}`} style={{ width: `${Math.max(3, 100 * arrives(f.v))}%` }} /></div><p className="text-xs text-muted">after 1 meter: {arrives(f.v).toFixed(2)} s</p></div>)}<p className={note}>That’s why you first feel a stab, and a second later the burn. <span className="text-muted">Typical speeds.</span></p></div>
}

export function MiceTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Licks in 5 seconds. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Mice', 'Water', 'Sugar water', 'Bitter water'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MICE.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.water, s.sweet, s.bitter].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
