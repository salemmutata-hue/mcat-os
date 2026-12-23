import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { COUNTS, flask, OXYGEN, survivors, swim, type Swimmer } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Rod = ({ x, y, r = 0, c = 'fill-tint-5', w = 26 }: { x: number; y: number; r?: number; c?: string; w?: number }) => <rect x={-w / 2} y="-6" width={w} height="12" rx="6" transform={`translate(${x} ${y}) rotate(${r})`} className={c} />
const HOURS = 30

export function FissionSteps({ step }: { step: number }) {
  const say = ['one ring of DNA, one starting point', 'the ring is copied in both directions', 'the cell stretches, the rings drift apart', 'membrane and wall grow inward', 'two identical cells, about 20 minutes'][step]
  const w = [150, 170, 240, 260, 130][step]
  const ring = (x: number) => <circle cx={x} cy="110" r="22" fill="none" strokeWidth="6" className="learn-move stroke-tint-7" />
  return <Frame say={say} h={240}>{step < 4 ? <rect x={260 - w / 2} y="66" width={w} height="88" rx="44" className="learn-move fill-tint-5-soft stroke-tint-5" strokeWidth="8" /> : [185, 335].map((x) => <rect key={x} x={x - 65} y="66" width="130" height="88" rx="44" className="learn-in fill-tint-5-soft stroke-tint-5" strokeWidth="8" />)}{step === 0 && ring(260)}{step === 1 && <><path d="M238 110 a22 22 0 1 1 44 0 a22 22 0 1 1 -44 0 M260 88 q-26 22 0 44" fill="none" strokeWidth="6" className="stroke-tint-7" /><circle cx="260" cy="88" r="6" className="fill-tint-6" /></>}{(step === 2 || step === 3) && <>{ring(200)}{ring(320)}</>}{step === 3 && <Line d="M260 68 v26 M260 152 v-26" c="stroke-tint-5" w={9} />}{step === 4 && <>{ring(185)}{ring(335)}</>}</Frame>
}

export function CurveLab() {
  const [lag, setLag] = useState(3)
  const [gen, setGen] = useState(0.5)
  const [t, setT] = useState(6)
  const [axis, setAxis] = useState('log')
  const X = (h: number) => 50 + (h / HOURS) * 440
  const Y = (n: number) => (axis === 'log' ? 186 - ((Math.log10(Math.max(n, 100)) - 2) / 7.4) * 160 : 186 - (n / 1e9) * 145)
  const f = flask(t, lag, gen)
  const text = { lag: 'Settling in: building enzymes, no dividing yet.', log: 'Full speed: every generation doubles.', stationary: 'Food is short, waste piles up: as many die as are born.', death: 'More die than are born.' }[f.phase]
  return (
    <div className="space-y-3">
      <Chips label="Vertical axis" value={axis} onChange={setAxis} options={[{ id: 'log', label: 'log axis', color: 1 }, { id: 'plain', label: 'plain axis', color: 4 }]} />
      <svg viewBox="0 0 520 224" className={SVG} role="img" aria-label={`${f.phase} phase, ${f.n.toExponential(1)} cells`}><path d="M50 18 V186 H494" fill="none" strokeWidth="3" className="stroke-ink" />{(axis === 'log' ? [3, 5, 7, 9] : [0.5, 1]).map((k) => { const n = axis === 'log' ? 10 ** k : k * 1e9; return <text key={k} x="44" y={Y(n) + 4} textAnchor="end" className={small}>{axis === 'log' ? `10${{ 3: '³', 5: '⁵', 7: '⁷', 9: '⁹' }[k as 3 | 5 | 7 | 9]}` : k === 1 ? '10⁹' : '½'}</text> })}<path d={Array.from({ length: 301 }, (_, i) => { const h = (i / 300) * HOURS; return `${i ? 'L' : 'M'}${X(h).toFixed(1)} ${Y(flask(h, lag, gen).n).toFixed(1)}` }).join(' ')} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-5" /><circle cx={X(t)} cy={Y(f.n)} r="9" className="fill-tint-7" />{[0, 10, 20, 30].map((h) => <text key={h} x={X(h)} y="206" textAnchor="middle" className={small}>{h} h</text>)}</svg>
      <Slider label="Time" value={t} min={0} max={HOURS} step={0.5} unit="h" onChange={setT} color={7} />
      <Slider label="Lag phase" value={lag} min={0} max={6} step={0.5} unit="h" onChange={setLag} color={1} />
      <Slider label="Generation time" value={gen} min={0.3} max={1} step={0.1} unit="h" onChange={setGen} color={5} />
      <p className={note}><b>{f.phase[0].toUpperCase() + f.phase.slice(1)} phase.</b> {text} <span className="text-muted">A model with sharp corners; real curves are rounded.</span></p>
    </div>
  )
}

export function OxygenLab() {
  const [id, setId] = useState<string>(OXYGEN[0].id)
  const o = OXYGEN.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Bacterium" value={id} onChange={setId} options={OXYGEN.map((x, i) => ({ id: x.id, label: x.id, color: [1, 5, 6, 7][i] }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={o.text}><path d="M200 20 V206 Q200 240 260 240 Q320 240 320 206 V20" className="fill-tint-1-soft stroke-tint-12" strokeWidth="6" />{Array.from({ length: 54 }, (_, i) => { const row = Math.floor(i / 6), y = row / 8; return ((i * 7) % 10) / 10 < o.at(y) ? <Rod key={`${id}${i}`} x={218 + (i % 6) * 17} y={48 + row * 21} r={(i * 47) % 180} w={15} /> : null })}<Line d="M170 44 V200 m-9 -12 l9 12 l9 -12" c="stroke-tint-1" w={5} /><text x="150" y="60" textAnchor="end" className={small}>much O₂</text><text x="150" y="196" textAnchor="end" className={small}>no O₂</text></svg>
      <p className={note}><b>{o.id[0].toUpperCase() + o.id.slice(1)}.</b> {o.text}</p>
    </div>
  )
}

export function SwimLab() {
  const [k, setK] = useState<Swimmer>('normal')
  const [n, setN] = useState(20)
  const path = swim(k, n), [x, y] = path[path.length - 1]
  return (
    <div className="space-y-3">
      <Chips label="Swimmer" value={k} onChange={(v) => setK(v as Swimmer)} options={[{ id: 'normal', label: 'healthy', color: 5 }, { id: 'blind', label: 'can’t smell', color: 6 }, { id: 'stuck', label: 'broken flagella', color: 7 }]} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`path after ${n} moves`}>{[150, 110, 70].map((r, i) => <circle key={r} cx="490" cy="100" r={r} className="fill-tint-4" opacity={0.12 + i * 0.08} />)}<text x="488" y="105" textAnchor="middle" className={label}>🍬</text><path d={`M${path.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')}`} fill="none" strokeWidth="3" strokeLinejoin="round" className="stroke-tint-5" opacity=".6" /><Rod x={x} y={y} c="fill-tint-7" /></svg>
      <Slider label="Moves" value={n} min={0} max={90} step={1} onChange={setN} color={5} />
      <p className={note}>{k === 'normal' ? 'When it gets better, it runs on for longer. When it gets worse, it soon tumbles. So chance becomes a direction.' : k === 'blind' ? 'It runs and tumbles all the same, but without a goal.' : 'It smells the food and stays where it is. Sensing alone doesn’t move anything.'} <span className="text-muted">A simulation.</span></p>
    </div>
  )
}

export function ResistLab() {
  const [d, setD] = useState(0)
  const s = survivors(d), e = s.easy ? Math.ceil(Math.log10(s.easy) * 3) : 0, t = s.tough ? Math.max(1, Math.ceil(Math.log10(s.tough) * 3)) : 0
  const back = s.easy + s.tough ? s.share : null
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${s.share.toFixed(0)} percent resistant`}>{Array.from({ length: e }, (_, i) => <Rod key={i} x={44 + (i % 6) * 38} y={36 + Math.floor(i / 6) * 32} r={(i * 53) % 60 - 30} c="fill-tint-1" />)}{Array.from({ length: t }, (_, i) => <Rod key={i} x={310 + (i % 5) * 40} y={36 + Math.floor(i / 5) * 32} r={(i * 53) % 60 - 30} c="fill-tint-7" />)}<path d="M276 20 V164" strokeWidth="3" strokeDasharray="6 7" className="stroke-tint-12" /><text x="140" y="180" textAnchor="middle" className={small}>ordinary cells</text><text x="390" y="180" textAnchor="middle" className={small}>a few tough ones</text></svg>
      <Slider label="Days of antibiotic, then stop" value={d} min={0} max={8} step={1} onChange={setD} color={7} />
      <p className={note}>{back === null ? 'None left. Nothing to grow back.' : d === 0 ? 'Without the drug, the tough ones are lost in the crowd.' : <>If you stop here, the survivors regrow, and <b>{back < 1 ? 'less than 1' : `about ${Math.round(back)}`}%</b> are now tough.</>} <span className="text-muted">Rods show powers of ten, not single cells. An invented model: how long a real course must be, the doctor decides.</span></p>
    </div>
  )
}

export function CountTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Living cells per mL. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Minutes', 'Culture A', 'Culture B'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{COUNTS.map((s) => <tr key={s.min} className="border-b border-line/60">{[s.min, s.a, s.b].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
