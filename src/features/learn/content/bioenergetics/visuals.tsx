import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { actual, CELLS, electronEnergy, energyCharge, LADDER, REDOX, standard, transfer } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function TiltLab() {
  const [lk, setLk] = useState(-1)
  const [lq, setLq] = useState(-2)
  const g0 = standard(10 ** lk), g = actual(g0, 10 ** lq), tilt = Math.max(-16, Math.min(16, -g * 1.1)), eq = Math.abs(g) < 0.3
  const pow = (n: number) => (n < 0 ? `1/${(10 ** -n).toLocaleString('en-US')}` : (10 ** n).toLocaleString('en-US'))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`ΔG ${g.toFixed(1)}`}><path d="M260 128 l-26 46 h52 Z" className="fill-tint-12" /><g className="learn-move" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '260px 122px' }}><path d="M80 122 H440" strokeWidth="11" strokeLinecap="round" className="stroke-tint-6" /><circle cx={260 + (eq ? 0 : g < 0 ? 80 : -80)} cy="101" r="15" className="learn-move fill-tint-4" /></g><text x="50" y="40" className={label}>A</text><text x="470" y="40" textAnchor="end" className={label}>B</text><text x="260" y="34" textAnchor="middle" className="fill-ink text-[20px] font-bold">ΔG′ = {eq ? '0' : g.toFixed(1)} kJ/mol</text><text x="260" y="200" textAnchor="middle" className={label}>{eq ? 'equilibrium' : g < 0 ? 'runs toward B' : 'runs back toward A'}</text></svg>
      <Slider label={`Keq = ${pow(lk)} (nature decides)`} value={lk} min={-3} max={3} step={1} onChange={setLk} color={2} />
      <Slider label={`Q = [B]/[A] = ${pow(lq)} (the cell decides)`} value={lq} min={-4} max={4} step={1} onChange={setLq} color={4} />
      <p className={note}>ΔG°′ = {Math.abs(g0) < 0.05 ? '0' : g0.toFixed(1)} kJ/mol. {eq ? 'Q = Keq: nothing pushes any more.' : g < 0 && g0 > 0.1 ? 'ΔG°′ is POSITIVE, and yet it runs forward, because B is kept low!' : g < 0 ? 'Q is smaller than Keq, so forward.' : 'Q is larger than Keq, so back.'}</p>
    </div>
  )
}

export function CoupleSteps({ step }: { step: number }) {
  const say = ['glucose + phosphate: uphill, +13.8', 'ATP hydrolysis: downhill, −30.5', 'one enzyme does both at once', 'together: −16.7 kJ/mol. It runs'][step]
  return <Frame say={say} h={260}><path d="M260 30 V214" strokeWidth="5" className="stroke-ink" opacity=".3" /><circle cx="260" cy="42" r="20" fill="none" strokeWidth="8" className="stroke-ink" />{[[160, step < 2 ? 178 : step === 2 ? 140 : 84, 44, 'fill-tint-7', '+13.8', step !== 1], [360, step < 2 ? 84 : step === 2 ? 122 : 178, 62, 'fill-tint-5', '−30.5', step !== 0]].map(([x, y, s, c, t, on]) => <g key={String(t)} opacity={on ? 1 : 0.25}><path d={`M${Number(x) < 260 ? 240 : 280} 42 H${x} V${Number(y) - Number(s) / 2}`} fill="none" strokeWidth="4" className="stroke-ink" opacity={step >= 2 ? 1 : 0.25} /><g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><rect x={-Number(s) / 2 - 8} y={-Number(s) / 2} width={Number(s) + 16} height={s as number} rx="10" className={String(c)} /><text y="5" textAnchor="middle" className={mark}>{String(t)}</text></g></g>)}</Frame>
}

export function AtpSteps({ step }: { step: number }) {
  const say = ['ATP: four negative charges, side by side', 'water cuts off the last phosphate', 'the charges have room, and Pi spreads its electrons', 'more water settles around the two products'][step]
  const P = (x: number, k: number) => <g key={k} className="learn-move" style={{ transform: `translate(${x}px, 118px)` }}><circle r="27" className="fill-tint-4" /><text y="6" textAnchor="middle" className={mark}>P</text><text x="0" y="-36" textAnchor="middle" className="fill-tint-7 text-[20px] font-bold">{k === 2 || (step > 0 && k === 1) ? '− −' : '−'}</text>{step >= 2 && k === 2 && <circle r="35" fill="none" strokeWidth="4" strokeDasharray="8 6" className="learn-in stroke-tint-2" />}</g>
  const xs = step === 0 ? [236, 294, 352] : [226, 284, 430]
  return <Frame say={say} h={240}><rect x="64" y="94" width="64" height="48" rx="12" className="fill-tint-1" /><text x="96" y="123" textAnchor="middle" className={mark}>A</text><path d="M150 96 l24 18 l-9 28 h-30 l-9 -28 Z" className="fill-tint-5" /><path d={`M174 118 H${step === 0 ? 352 : 284}`} strokeWidth="7" className="learn-move stroke-ink" />{xs.map(P)}<text x={(xs[1] + (step ? 0 : 0))} y="68" textAnchor="middle" className={small}>{step === 0 ? 'they repel each other' : ''}</text>{step === 1 && <g className="learn-in"><circle cx="356" cy="60" r="15" className="fill-tint-1" /><circle cx="343" cy="75" r="8" className="fill-tint-12" /><circle cx="369" cy="75" r="8" className="fill-tint-12" /></g>}{step === 3 && [[180, 190], [250, 196], [318, 176], [330, 80], [388, 176], [470, 176], [482, 82], [398, 62]].map(([x, y]) => <g key={`${x}`} className="learn-in"><circle cx={x} cy={y} r="8" className="fill-tint-1" /><circle cx={x - 8} cy={y + 7} r="4.5" className="fill-tint-12" /><circle cx={x + 8} cy={y + 7} r="4.5" className="fill-tint-12" /></g>)}</Frame>
}

export function LadderLab() {
  const [f, setF] = useState('PEP')
  const [t, setT] = useState('ATP')
  const g = transfer(f, t), Y = (v: number) => 200 + v * 2.75 + 38
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Who gives the phosphate?</p><Chips label="Giver" value={f} onChange={setF} options={LADDER.map((l) => ({ id: l.id, label: l.id, color: 4 }))} /></div>
      <div className="space-y-1.5"><p className={q}>What is made with it?</p><Chips label="Made" value={t} onChange={setT} options={LADDER.map((l) => ({ id: l.id, label: l.id, color: 5 }))} /></div>
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${g.toFixed(1)} kilojoule per mole`}><path d="M150 40 V218" strokeWidth="5" className="stroke-tint-12" />{LADDER.map((l) => <g key={l.id}><path d={`M130 ${Y(l.g)} h40`} strokeWidth="7" strokeLinecap="round" className={l.id === f ? 'stroke-tint-4' : l.id === t ? 'stroke-tint-5' : 'stroke-tint-12'} /><text x="116" y={Y(l.g) + 5} textAnchor="end" className={small}>{l.g.toFixed(1)}</text><text x="186" y={Y(l.g) + 5} className={l.id === f || l.id === t ? label : small}>{l.id}</text></g>)}<circle cx="150" cy={Y(LADDER.find((l) => l.id === t)!.g)} r="11" className="learn-move fill-tint-3" /><text x="500" y="122" textAnchor="end" className="fill-ink text-[19px] font-bold">{g > 0 ? '+' : ''}{g.toFixed(1)} kJ/mol</text></svg>
      <p className={note}>{f === t ? 'Same rung: nothing gained.' : g < 0 ? 'Downhill: works under standard conditions.' : 'Uphill: doesn’t work this way under standard conditions.'} ATP is in the MIDDLE, so it can take from above and give to those below.</p>
    </div>
  )
}

export function ChargeLab() {
  const [a, setA] = useState(80)
  const atp = a, adp = Math.min(100 - a, 15 + (100 - a) * 0.3), amp = 100 - atp - adp, e = energyCharge(atp, adp, amp)
  return (
    <div className="space-y-3">
      <Slider label="ATP in the cell" value={a} min={10} max={95} step={1} unit="%" onChange={setA} color={5} />
      <svg viewBox="0 0 520 160" className={SVG} role="img" aria-label={`energy charge ${e.toFixed(2)}`}>{[['ATP', 0, atp, 'fill-tint-5'], ['ADP', atp, adp, 'fill-tint-6'], ['AMP', atp + adp, amp, 'fill-tint-7']].map(([t, x, w, c]) => <g key={String(t)}><rect x={40 + Number(x) * 4.4} y="34" width={Number(w) * 4.4} height="44" className={`learn-move ${c}`} />{Number(w) > 9 && <text x={40 + (Number(x) + Number(w) / 2) * 4.4} y="61" textAnchor="middle" className={mark}>{String(t)}</text>}</g>)}<text x="260" y="122" textAnchor="middle" className="fill-ink text-[20px] font-bold">energy charge {e.toFixed(2)}</text><text x="260" y="146" textAnchor="middle" className={small}>healthy cells: about 0.80 to 0.95</text></svg>
      <p className={note}>{e >= 0.8 ? 'The battery is well charged. Pathways that USE ATP to build may run.' : 'Alarm! AMP rises. Pathways that MAKE ATP are switched on, building is switched off.'}</p>
    </div>
  )
}

export function HydrideSteps({ step }: { step: number }) {
  const say = ['the fuel carries electrons, NAD⁺ is an empty taxi', 'two electrons and one H⁺ get in: a hydride', 'NADH drives off, the second H⁺ goes into the water', 'at the electron transport chain they get out'][step]
  const tx = [300, 300, 380, 380][step]
  return <Frame say={say} h={240}><circle cx="110" cy="110" r="46" className="fill-tint-4" /><text x="110" y="115" textAnchor="middle" className={mark}>fuel</text><g className="learn-move" style={{ transform: `translate(${tx}px, 110px)` }}><path d="M-62 14 V-6 q0 -10 10 -10 h14 l12 -24 h52 l12 24 h14 q10 0 10 10 V14 Z" className="fill-tint-6" /><circle cx="-34" cy="16" r="12" className="fill-ink" /><circle cx="34" cy="16" r="12" className="fill-ink" /><text y="3" textAnchor="middle" className={mark}>{step === 0 || step === 3 ? 'NAD⁺' : 'NADH'}</text></g>{[0, 1].map((i) => { const [x, y] = step === 0 ? [96 + i * 28, 78] : step === 3 ? [452 + i * 24, 196] : [tx - 12 + i * 24, 80]; return <g key={i} className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="10" className="fill-tint-1" /><text y="5" textAnchor="middle" className={mark}>−</text></g> })}{step >= 2 && <text x="200" y="190" textAnchor="middle" className="learn-in fill-tint-7 text-[17px] font-bold">H⁺</text>}</Frame>
}

export function FallLab() {
  const [d, setD] = useState('0')
  const [a, setA] = useState('5')
  const i = Number(d), k = Number(a), g = electronEnergy(i, k), X = (e: number) => 60 + (e + 0.4) * 320
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Electrons come from (the reduced form on the right)</p><Chips label="Donor" value={d} onChange={setD} options={REDOX.slice(0, 5).map((r, n) => ({ id: String(n), label: r.id, color: 4 }))} /></div>
      <div className="space-y-1.5"><p className={q}>and go to (the oxidized form on the left)</p><Chips label="Acceptor" value={a} onChange={setA} options={REDOX.slice(1).map((r, n) => ({ id: String(n + 1), label: r.id, color: 5 }))} /></div>
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${g.toFixed(0)} kilojoule per mole`}><path d="M50 84 H490" strokeWidth="4" className="stroke-tint-12" />{REDOX.map((r, n) => <circle key={r.id} cx={X(r.e)} cy="84" r={n === i || n === k ? 11 : 6} className={n === i ? 'fill-tint-4' : n === k ? 'fill-tint-5' : 'fill-tint-12'} />)}{i !== k && <path d={`M${X(REDOX[i].e)} 66 Q${(X(REDOX[i].e) + X(REDOX[k].e)) / 2} 16 ${X(REDOX[k].e)} 66`} fill="none" strokeWidth="5" strokeLinecap="round" className={g < 0 ? 'stroke-tint-5' : 'stroke-tint-7'} />}<text x={X(REDOX[i].e)} y="116" textAnchor="middle" className={small}>{REDOX[i].e.toFixed(2)} V</text>{i !== k && <text x={X(REDOX[k].e)} y={Math.abs(X(REDOX[i].e) - X(REDOX[k].e)) < 60 ? 136 : 116} textAnchor="middle" className={small}>{REDOX[k].e.toFixed(2)} V</text>}</svg>
      <p className={note}>For two electrons: ΔG°′ = <strong>{g > 0 ? '+' : ''}{g.toFixed(0)} kJ/mol</strong>. {i === k ? 'Same place: nothing happens.' : g < 0 ? `Downhill. That’s as much as ${Math.abs(g / 30.5).toFixed(1)} ATP under standard conditions, though a cell never catches it all.` : 'Uphill: electrons don’t go this way by themselves.'}</p>
    </div>
  )
}

export function CellTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Concentrations. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Cell', '[A] mM', '[B] mM'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{CELLS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.a}</td><td className="px-1 py-1.5">{s.b}</td></tr>)}</tbody></table>
    </figure>
  )
}
