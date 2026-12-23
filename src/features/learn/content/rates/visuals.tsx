import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { equilibrate, kFromG, pressures, type GasState } from '@/features/lab/genchem/models'
import { ballsA, CASES, FORK, halfLife, hill, left, rate, shareF, speedUp, TRIALS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function CrashLab() {
  const [v, setV] = useState('fast')
  const [a, setA] = useState('right')
  const ok = v === 'fast' && a === 'right'
  const [go, setGo] = useState(false)
  const pick = (f: (s: string) => void) => (s: string) => { f(s); setGo(false) }
  const x = go ? (ok ? 238 : 150) : 90, tilt = a === 'right' ? 0 : 180
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><div className="space-y-1.5"><p className={q}>Speed</p><Chips label="Speed" value={v} onChange={pick(setV)} options={[{ id: 'fast', label: 'fast', color: 7 }, { id: 'slow', label: 'slow', color: 1 }]} /></div><div className="space-y-1.5"><p className={q}>Angle</p><Chips label="Angle" value={a} onChange={pick(setA)} options={[{ id: 'right', label: 'the right side first', color: 5 }, { id: 'wrong', label: 'the wrong side first', color: 12 }]} /></div></div>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label="two particles meet"><g className="learn-move" style={{ transform: `translate(${x}px, 80px)` }}><g style={{ transform: `rotate(${tilt}deg)` }}><circle r="26" className="fill-tint-2" /><circle cx="34" r="14" className="fill-tint-6" /></g></g><g className="learn-move" style={{ transform: `translate(${go ? (ok ? 306 : 390) : 430}px, 80px)` }}><circle r="30" className="fill-tint-4" /></g><text x="260" y="150" textAnchor="middle" className={label}>{go ? (ok ? 'a new bond!' : 'bounced off') : 'ready'}</text></svg>
      <button type="button" onClick={() => setGo(!go)} className="rounded-full bg-tint-4 px-5 py-2 font-semibold text-white dark:text-bg">{go ? 'Again' : 'Crash'}</button>
      <p className={note}>{!go ? 'A collision counts only if it is hard enough AND at the right angle.' : ok ? 'Enough energy and the right angle: a product.' : v === 'slow' ? 'Too little energy to break the old bond.' : 'Hard enough, but the yellow part never got near.'}</p>
    </div>
  )
}

export function DetectiveLab() {
  const [c, setC] = useState(0)
  const [a, setA] = useState(1)
  const [b, setB] = useState(1)
  const [m, setM] = useState('')
  const [n, setN] = useState('')
  const K = CASES[c], r = rate(1, a, K.m, b, K.n), done = m !== '' && n !== '', ok = +m === K.m && +n === K.n
  const orders = ['0', '1', '2'].map((id) => ({ id, label: id, color: 2 as const }))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`rate ${r} times`}><rect x="40" y="50" width={Math.min(440, 26 * r)} height="34" rx="8" className="learn-move fill-tint-4" /><text x="44" y="38" className={label}>speed: {r}× the first experiment</text><text x="44" y="112" className={small}>[A] is {a}×, [B] is {b}×</text></svg>
      <Slider label="[A]" value={a} min={1} max={4} step={1} unit="×" onChange={setA} color={1} />
      <Slider label="[B]" value={b} min={1} max={4} step={1} unit="×" onChange={setB} color={5} />
      <div className="flex flex-wrap gap-4"><div className="space-y-1.5"><p className={q}>Order in A?</p><Chips label="Order in A" value={m} onChange={setM} options={orders} /></div><div className="space-y-1.5"><p className={q}>Order in B?</p><Chips label="Order in B" value={n} onChange={setN} options={orders} /></div></div>
      <p className={note}>{!done ? 'Change only ONE at a time. Doubled and the speed stays: order 0. Doubles: 1. Four times: 2.' : ok ? <>Solved! rate = k[A]{K.m === 2 ? '²' : ''}{K.n ? `[B]${K.n === 2 ? '²' : ''}` : ''}. <button type="button" className="font-semibold underline" onClick={() => { setC((c + 1) % CASES.length); setA(1); setB(1); setM(''); setN('') }}>Next case</button></> : 'Not yet. Set both back to 1 and double just one.'}</p>
    </div>
  )
}

export function OrderLab() {
  const [o, setO] = useState('1')
  const n = +o, k = n === 0 ? 0.1 : 0.2, h1 = halfLife(n, k, 1), h2 = halfLife(n, k, 0.5)
  return (
    <div className="space-y-3">
      <Chips label="Order" value={o} onChange={setO} options={[0, 1, 2].map((i) => ({ id: `${i}`, label: `order ${i}`, color: [12, 5, 7][i] as 1 }))} />
      <Chart title="What is left of A" x={[0, 16]} y={[0, 1]} xLabel="time (s)" yLabel="[A] (M)" series={[0, 1, 2].map((i) => ({ id: `${i}`, label: `order ${i}`, points: sample((t) => left(i, i === 0 ? 0.1 : 0.2, t), 0, 16), tint: ([12, 5, 7] as const)[i], faded: i !== n }))} markers={[{ x: h1, y: 0.5, tint: 2, label: 'half' }, { x: h1 + h2, y: 0.25, tint: 2, label: 'a quarter' }]} />
      <p className={note}>First half-life: {h1.toFixed(1)} s. Second: {h2.toFixed(1)} s. {n === 1 ? 'Always the SAME, no matter how much is there. Radioactive decay and many drugs work like this.' : n === 0 ? 'It gets SHORTER. The speed never changes, like a full enzyme.' : 'It gets LONGER: partners get hard to find.'}</p>
    </div>
  )
}

export function HillLab() {
  const [e, setE] = useState(80)
  const [d, setD] = useState(-30)
  const [c, setC] = useState('no')
  const Ec = Math.max(e - 30, Math.max(0, d) + 5)
  const top = c === 'yes' ? Ec : e
  return (
    <div className="space-y-3">
      <Chart title="The hill" x={[0, 1]} y={[-60, 120]} xLabel="how far the reaction is" yLabel="energy (kJ/mol)" series={[{ id: 'h', label: 'without catalyst', points: sample((x) => hill(x, e, d), 0, 1), tint: 7, faded: c === 'yes' }, ...(c === 'yes' ? [{ id: 'c', label: 'with catalyst', points: sample((x: number) => hill(x, Ec, d), 0, 1), tint: 5 as const }] : [])]} markers={[{ x: 0.5, y: top, tint: 2, label: 'transition state' }]} />
      <Slider label="Height Ea" value={e} min={45} max={110} step={5} unit=" kJ" onChange={setE} color={7} />
      <Slider label="Products (ΔH)" value={d} min={-50} max={40} step={5} unit=" kJ" onChange={setD} color={1} />
      <Chips label="Catalyst" value={c} onChange={setC} options={[{ id: 'no', label: 'no catalyst', color: 12 }, { id: 'yes', label: 'catalyst', color: 5 }]} />
      <p className={note}>Forward: climb {top} kJ. Back: climb {top - d} kJ. {d < 0 ? 'Exothermic.' : d > 0 ? 'Endothermic.' : 'ΔH is zero.'} {c === 'yes' ? 'The pass is lower in BOTH directions. Start and end haven’t moved.' : 'ΔH = Ea(forward) − Ea(back).'}</p>
    </div>
  )
}

export function HeatLab() {
  const [T, setT] = useState(308)
  const lo = speedUp(40, 298, T), hi = speedUp(80, 298, T), w = (r: number) => Math.min(400, 60 * Math.log2(r) + 30)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="two reactions getting faster">{[{ y: 30, r: lo, n: 'low hill, 40 kJ/mol', c: 'fill-tint-1' }, { y: 110, r: hi, n: 'high hill, 80 kJ/mol', c: 'fill-tint-7' }].map((x) => <g key={x.n}><text x="40" y={x.y} className={small}>{x.n}</text><rect x="40" y={x.y + 10} width={w(x.r)} height="32" rx="8" className={`learn-move ${x.c}`} /><text x={52 + w(x.r)} y={x.y + 32} className={label}>{x.r.toFixed(1)}×</text></g>)}<text x="480" y="178" textAnchor="end" className={small}>each step of bar length is a doubling</text></svg>
      <Slider label="Temperature" value={T} min={298} max={338} step={2} unit=" K" onChange={setT} color={7} />
      <p className={note}>Both were equally fast at 298 K. Heating helps the HIGH hill more. {T === 308 ? 'Ten degrees more: “doubles” is only a rule of thumb. It depends on the hill.' : 'k = A·e^(−Ea/RT).'}</p>
    </div>
  )
}

export function StepsAnim({ step }: { step: number }) {
  const say = ['two steps, three valleys', 'the dip in the middle: an intermediate', 'the tops: transition states', 'the higher climb is the slowest step'][step]
  const p = 'M50 170 C90 170 100 40 140 40 S190 120 225 120 S270 78 300 78 S360 206 420 206 H470'
  return <Frame say={say} h={270}><path d={p} fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-2" /><text x="58" y="198" textAnchor="middle" className={small}>start</text><text x="452" y="232" textAnchor="middle" className={small}>products</text>{step === 1 && <g className="learn-in"><circle cx="222" cy="120" r="11" className="fill-tint-5" /><text x="222" y="152" textAnchor="middle" className={label}>intermediate</text></g>}{step === 2 && <g className="learn-in"><circle cx="140" cy="40" r="11" className="fill-tint-7" /><circle cx="300" cy="78" r="11" className="fill-tint-7" /><text x="222" y="30" textAnchor="middle" className={label}>transition states</text></g>}{step === 3 && <g className="learn-in"><path d="M84 160 V46 m-11 14 l11 -14 l11 14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" /><text x="76" y="104" textAnchor="end" className={mark.replace('fill-surface', 'fill-tint-7')}>slow</text><text x="330" y="70" className={small}>small climb: fast</text></g>}</Frame>
}

export function ForkLab() {
  const [r, setR] = useState('cold')
  const hot = r === 'hot', f = shareF(hot ? 350 : 220, hot)
  return (
    <div className="space-y-3">
      <Chips label="Conditions" value={r} onChange={setR} options={[{ id: 'cold', label: 'cold and short', color: 1 }, { id: 'hot', label: 'hot and long', color: 7 }]} />
      <Chart title="One start, two products" x={[0, 1]} y={[-40, 90]} xLabel="how far the reaction is" yLabel="energy (kJ/mol)" series={[{ id: 'f', label: 'F: fast', points: sample((x) => hill(x, FORK.F.Ea, FORK.F.dH), 0, 1), tint: 1, faded: hot }, { id: 's', label: 'S: stable', points: sample((x) => hill(x, FORK.S.Ea, FORK.S.dH), 0, 1), tint: 7, faded: !hot }]} />
      <div className="flex h-8 overflow-hidden rounded-full text-sm font-semibold text-white dark:text-bg"><div className="learn-move flex items-center justify-center bg-tint-1" style={{ width: `${f}%` }}>{f > 15 ? `F ${f.toFixed(0)}%` : ''}</div><div className="flex flex-1 items-center justify-center bg-tint-7">{f < 85 ? `S ${(100 - f).toFixed(0)}%` : ''}</div></div>
      <p className={note}>{hot ? 'There’s enough energy to climb back. All sort themselves until the DEEPEST valley wins: thermodynamic control.' : 'No one gets back over the hill. The LOWEST hill wins: kinetic control.'} <span className="text-muted">Example values.</span></p>
    </div>
  )
}

export function BallLab() {
  const [s, setS] = useState('a')
  const [t, setT] = useState(0)
  const A = ballsA(0.3, 0.1, s === 'a' ? 100 : 0, t), n = Math.round(A / 5), f = 0.3 * A, b = 0.1 * (100 - A)
  const spot = (i: number, x0: number) => ({ cx: x0 + (i % 5) * 34, cy: 40 + Math.floor(i / 5) * 28 })
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>At the start, all 100 balls are on</p><Chips label="Start" value={s} onChange={(v) => { setS(v); setT(0) }} options={[{ id: 'a', label: 'your side (A)', color: 1 }, { id: 'b', label: 'their side (B)', color: 4 }]} /></div>
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${A.toFixed(0)} balls on side A`}><path d="M260 20 V150" strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" />{Array.from({ length: 20 }, (_, i) => <circle key={i} r="10" {...(i < n ? spot(i, 60) : spot(i - n, 316))} className={i < n ? 'fill-tint-1' : 'fill-tint-4'} />)}<text x="128" y="172" textAnchor="middle" className={label}>A: {A.toFixed(0)} balls</text><text x="384" y="172" textAnchor="middle" className={label}>B: {(100 - A).toFixed(0)} balls</text><text x="260" y="194" textAnchor="middle" className={small}>one dot = 5 balls</text></svg>
      <Slider label="Seconds" value={t} min={0} max={16} step={1} onChange={setT} color={2} />
      <p className={note}>Over the fence each second: {f.toFixed(1)} to B, {b.toFixed(1)} back. {Math.abs(f - b) < 0.3 ? 'Equal RATES, but 25 and 75 balls. They keep flying! That is equilibrium, from either start.' : 'Not equal yet.'}</p>
    </div>
  )
}

export function QLab() {
  const [v, setV] = useState(-1)
  const Q = 10 ** v, K = 1
  const say = Math.abs(v) < 0.05 ? 'Q = K: equilibrium' : v < 0 ? 'Q < K: runs forward' : 'Q > K: runs back'
  const x = 260 + v * 95
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={say}><path d="M40 90 H480" strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" /><path d="M260 58 V122" strokeWidth="8" strokeLinecap="round" className="stroke-tint-5" /><text x="260" y="44" textAnchor="middle" className={label}>K</text><circle cx={x} cy="90" r="18" className="learn-move fill-tint-7" /><text x={x} y="95" textAnchor="middle" className={mark}>Q</text>{Math.abs(v) >= 0.4 && <path d={v < 0 ? `M${x} 120 h34 m-12 -10 l12 10 l-12 10` : `M${x} 120 h-34 m12 -10 l-12 10 l12 10`} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" />}<text x="44" y="146" className={small}>nearly all reactants</text><text x="476" y="146" textAnchor="end" className={small}>nearly all products</text></svg>
      <Slider label="Where are we? (log Q)" value={v} min={-2} max={2} step={0.1} onChange={setV} color={7} />
      <p className={note}><strong>{say}.</strong> Q/K = {Q / K < 1 ? (Q / K).toFixed(2) : (Q / K).toFixed(1)}. Q is always drawn toward K.</p>
    </div>
  )
}

const REST = equilibrate({ n2o4: 0.02, no2: 0.02, inert: 0, V: 1, T: 298 })
export function SyringeLab() {
  const [s, setS] = useState<GasState>(REST)
  const [say, setSay] = useState('N₂O₄ (clear) ⇌ 2 NO₂ (brown), and the way to NO₂ takes in heat. Disturb it.')
  const eq = equilibrate(s), p = pressures(eq), h = 40 + eq.V * 90, conc = eq.no2 / eq.V
  const act = (d: Partial<GasState>, t: string) => { setS({ ...eq, ...d }); setSay(t) }
  const btn = 'rounded-full bg-tint-2 px-4 py-1.5 text-sm font-semibold text-white dark:text-bg disabled:opacity-40'
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label="a syringe with brown gas"><rect x="60" y="50" width="310" height="100" rx="10" fill="none" strokeWidth="6" className="stroke-ink" /><rect x="64" y="54" width={h * 1.6} height="92" className="learn-move fill-tint-4" opacity={Math.min(0.95, 0.12 + conc * 12)} /><path d={`M${64 + h * 1.6} 54 V146 M${64 + h * 1.6} 100 H440 M440 72 V128`} strokeWidth="9" strokeLinecap="round" className="stroke-tint-12" /><text x="260" y="34" textAnchor="middle" className={label}>NO₂ {(eq.no2 * 1000).toFixed(1)} mmol · N₂O₄ {(eq.n2o4 * 1000).toFixed(1)} mmol</text><text x="260" y="184" textAnchor="middle" className={small}>Kp = {((p.no2 * p.no2) / p.n2o4).toFixed(2)} · {eq.T} K</text></svg>
      <div className="flex flex-wrap gap-2"><button type="button" className={btn} disabled={eq.V < 0.8} onClick={() => act({ V: 0.5 }, 'Pressed. It shifts to the side with FEWER gas particles: N₂O₄. K stays.')}>Press</button><button type="button" className={btn} disabled={eq.T > 320} onClick={() => act({ T: 330 }, 'Heated. Heat is like a reactant here: more NO₂. K RISES.')}>Heat</button><button type="button" className={btn} disabled={eq.n2o4 > 0.06} onClick={() => act({ n2o4: eq.n2o4 + 0.02 }, 'More N₂O₄ in: part of it breaks down. K stays.')}>Add N₂O₄</button><button type="button" className={btn} disabled={eq.inert > 0} onClick={() => act({ inert: 0.05 }, 'Argon at a fixed volume: no partial pressure changes. NOTHING happens.')}>Add argon</button><button type="button" className={btn} onClick={() => { setS(REST); setSay('Back to the start.') }}>Reset</button></div>
      <p className={note}>{say}</p>
    </div>
  )
}

export function LinkLab() {
  const [g, setG] = useState(-15)
  const K = kFromG(g, 298), pct = (100 * K) / (1 + K)
  return (
    <div className="space-y-3">
      <Slider label="ΔG°" value={g} min={-20} max={20} step={1} unit=" kJ/mol" onChange={setG} color={5} />
      <div className="flex h-9 overflow-hidden rounded-full text-sm font-semibold text-white dark:text-bg"><div className="learn-move bg-tint-1" style={{ width: `${100 - pct}%` }} /><div className="learn-move flex-1 bg-tint-5" /></div>
      <div className="flex justify-between text-xs font-semibold text-muted"><span>A: {(100 - pct).toFixed(1)}%</span><span>B: {pct.toFixed(1)}%</span></div>
      <p className={note}>For A ⇌ B at 25 °C: K = {K >= 10 ? K.toFixed(0) : K >= 0.1 ? K.toFixed(2) : K.toExponential(1)}. {g < 0 ? 'ΔG° negative: K above 1, products win.' : g > 0 ? 'ΔG° positive: K below 1, reactants win. But not zero!' : 'ΔG° = 0: K is exactly 1.'} Each 5.7 kJ is about a factor of ten.</p>
    </div>
  )
}

export function TrialTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Starting speeds of X + 2 Y → Z. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Trial', '[X] (M)', '[Y] (M)', 'T (K)', 'Solid P', 'Speed (10⁻⁴ M/s)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{TRIALS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.x.toFixed(2), s.y.toFixed(2), s.T, s.cat ? 'yes' : 'no', s.r.toFixed(1)].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
