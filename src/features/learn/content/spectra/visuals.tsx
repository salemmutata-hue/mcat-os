import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { CHAIN, IR, NAMES, NMR, pascal, seenFor, transmit, UNKNOWNS, vibration, type Atom } from './models'

const TAU = 2 * Math.PI
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function SpringLab() {
  const [atom, setAtom] = useState<Atom>('H')
  const [order, setOrder] = useState(1)
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const max = atom === 'H' || atom === 'Cl' ? 1 : atom === 'O' ? 2 : 3, k = Math.min(order, max)
  const w = vibration(k, atom), a = Math.sin(TAU * t * (w / 2200))
  const big = { H: 20, C: 34, O: 36, Cl: 44 }[atom], share = 12 / (12 + { H: 1, C: 12, O: 16, Cl: 35 }[atom])
  const x1 = 170 - 26 * a * (1 - share), x2 = 350 + 26 * a * share
  const coil = (dy: number) => Array.from({ length: 13 }, (_, i) => `${i ? 'L' : 'M'}${x1 + ((x2 - x1) * i) / 12} ${84 + dy + (i % 12 === 0 ? 0 : i % 2 ? 7 : -7)}`).join(' ')
  return (
    <div className="space-y-3">
      <Chips label="Carbon is bonded to" value={atom} onChange={(v) => setAtom(v as Atom)} options={(['H', 'C', 'O', 'Cl'] as Atom[]).map((id) => ({ id, label: `C with ${id}`, color: 1 }))} />
      <Chips label="Bond" value={String(k)} onChange={(v) => setOrder(+v)} options={['single', 'double', 'triple'].slice(0, max).map((x, i) => ({ id: String(i + 1), label: x, color: 7 }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`about ${Math.round(w / 10) * 10} per centimetre`}>{(k === 1 ? [0] : k === 2 ? [-11, 11] : [-18, 0, 18]).map((d) => <path key={d} d={coil(d)} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-7" />)}<circle cx={x1} cy="84" r="34" className="fill-tint-12" /><text x={x1} y="89" textAnchor="middle" className={mark}>C</text><circle cx={x2} cy="84" r={big} className="fill-tint-1" /><text x={x2} y="89" textAnchor="middle" className={mark}>{atom}</text><text x="260" y="170" textAnchor="middle" className={label}>about {Math.round(w / 10) * 10} cm⁻¹</text></svg>
      <button type="button" onClick={() => setOn((x) => !x)} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Pause' : 'Play'}</button>
      <p className={note}>{atom === 'H' ? 'Light H swings fastest: around 3000.' : k === 3 ? 'Three springs, stiffest: the quiet zone, 2100 to 2260.' : k === 2 ? 'Two springs: around 1600 to 1750.' : 'Heavy atoms on one soft spring: far right, in the fingerprint region.'} <span className="text-muted">Ball and spring model with rounded stiffness, hugely slowed down.</span></p>
    </div>
  )
}

export function IrLab() {
  const [id, setId] = useState('ethanol')
  const [show, setShow] = useState(false)
  const m = IR.find((x) => x.id === id)!
  const X = (w: number) => 30 + ((4000 - w) / 3200) * 470, Y = (t: number) => 172 - 140 * t
  return (
    <div className="space-y-3">
      <Chips label="Molecule" value={id} onChange={(v) => { setId(v); setShow(false) }} options={IR.map((x, i) => ({ id: x.id, label: x.id, color: (i % 7) + 1 }))} />
      <svg viewBox="0 0 520 224" className={SVG} role="img" aria-label={`IR spectrum of ${m.id}`}><rect x={X(1500)} y="20" width={500 - X(1500)} height="156" className="fill-tint-12-soft" /><text x={(X(1500) + 500) / 2} y="16" textAnchor="middle" className={small}>fingerprint</text><path d={Array.from({ length: 321 }, (_, i) => { const w = 4000 - i * 10; return `${i ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(transmit(m.peaks, w)).toFixed(1)}` }).join(' ')} fill="none" strokeWidth="3.5" className="stroke-tint-7" /><path d="M30 178 H500" strokeWidth="2" className="stroke-tint-12" />{[4000, 3000, 2000, 1000].map((w) => <text key={w} x={X(w)} y="196" textAnchor="middle" className={small}>{w}</text>)}<text x="260" y="216" textAnchor="middle" className={small}>wavenumber (cm⁻¹), large on the left</text>{show && m.peaks.filter((p) => p.what).map((p) => <text key={p.at} x={p.what === 'C=O' ? X(p.at) - 24 : Math.min(440, Math.max(90, X(p.at)))} y={p.what === 'C=O' ? 112 : Math.min(168, Y(transmit(m.peaks, p.at)) + 18)} textAnchor="middle" className={label}>{p.what}</text>)}</svg>
      <button type="button" onClick={() => setShow((x) => !x)} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{show ? 'Hide the labels' : 'Label the peaks'}</button>
      <p className={note}><b>{m.formula}.</b> {m.hint} <span className="text-muted">Drawn from typical peak positions, not a recorded spectrum.</span></p>
    </div>
  )
}

export function JumpLab() {
  const [n, setN] = useState(3)
  const nm = CHAIN[n - 1], gap = 1240 / nm, g = gap * 17, c = seenFor(nm)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${n} double bonds absorb at ${nm} nanometres`}>{Array.from({ length: n }, (_, i) => { const x = 24 + i * 26; return <g key={i}><path d={`M${x} 118 l13 -16 m-2 6 l-11 13`} strokeWidth="3.5" fill="none" strokeLinecap="round" className="stroke-tint-7" />{i < n - 1 && <path d={`M${x + 13} 102 l13 16`} strokeWidth="3.5" strokeLinecap="round" className="stroke-tint-12" />}</g> })}<text x="160" y="160" textAnchor="middle" className={small}>{n === 1 ? 'one double bond' : `${n} double bonds in a row`}</text><rect x="370" y="168" width="110" height="8" rx="4" className="fill-tint-1" /><rect x="370" y={168 - g} width="110" height="8" rx="4" className="learn-move fill-tint-1" /><text x="362" y="176" textAnchor="end" className={small}>HOMO</text><text x="362" y={176 - g} textAnchor="end" className={small}>LUMO</text><path d={`M425 164 V${184 - g} m-8 9 l8 -9 l8 9`} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-6" /></svg>
      <Slider label="Double bonds in a row (conjugated)" value={n} min={1} max={11} step={1} onChange={setN} color={7} />
      <p className={note}>Absorbs up to about <b>{nm} nm</b>, a jump of {gap.toFixed(1)} eV. {c ? `That’s visible: it swallows ${c.name} light and looks ${c.seen}.` : 'Still ultraviolet: colorless to the eye.'}{n === 11 ? ' This is beta-carotene, the carrot.' : ''} <span className="text-muted">Rounded values.</span></p>
    </div>
  )
}

export function ColorLab() {
  const [nm, setNm] = useState(450)
  const c = seenFor(nm)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`absorbs ${c.name}, looks ${c.seen}`}><path d="M20 80 H190" strokeWidth="26" className="stroke-tint-12" opacity=".35" /><text x="105" y="85" textAnchor="middle" className={small}>white light</text><rect x="196" y="24" width="112" height="112" rx="20" className={FILL[c.seenTint]} /><text x="252" y="85" textAnchor="middle" className={mark}>{c.seen}</text><path d="M314 80 H440" strokeWidth="26" className={{ 1: 'stroke-tint-1', 2: 'stroke-tint-2', 4: 'stroke-tint-4', 5: 'stroke-tint-5', 6: 'stroke-tint-6', 7: 'stroke-tint-7' }[c.seenTint]} /><circle cx="470" cy="80" r="24" className="fill-white stroke-ink" strokeWidth="3" /><circle cx="466" cy="80" r="10" className="fill-ink" /><circle cx="252" cy="152" r="9" className={FILL[c.tint]} /><text x="268" y="157" className={small}>swallowed: {c.name}</text></svg>
      <Slider label="Swallowed wavelength" value={nm} min={400} max={700} step={5} unit="nm" onChange={setNm} color={1} />
      <p className={note}>Absorbs <b>{c.name}</b>, looks <b>{c.seen}</b>: the opposite on the color wheel. <span className="text-muted">Borders rounded.</span></p>
    </div>
  )
}

export function IndicatorSteps({ step }: { step: number }) {
  const say = ['in acid: three rings, not linked up', 'OH⁻ takes H⁺ away', 'now the electrons spread over everything', 'back to acid: colorless again'][step]
  const pink = step === 2, y = step === 3 ? 0 : step
  return <Frame say={say} h={250}><path d="M60 40 V170 Q60 190 80 190 H160 Q180 190 180 170 V40" className={pink ? 'fill-tint-3' : 'fill-tint-12-soft'} opacity=".8" /><path d="M60 30 V170 Q60 190 80 190 H160 Q180 190 180 170 V30" fill="none" strokeWidth="6" className="stroke-tint-12" />{pink && <path d="M392 108 L330 62 M392 108 L460 62 M392 108 V170" strokeWidth="20" strokeLinecap="round" className="learn-in stroke-tint-3" />}{[[330, 62], [460, 62], [392, 172]].map(([a, b]) => <path key={a} d={`M${a} ${b - 26} l23 13 v26 l-23 13 l-23 -13 v-26 z`} strokeWidth="5" className={`stroke-tint-1 ${pink ? 'fill-tint-3' : 'fill-surface'}`} />)}<circle cx="392" cy="108" r="9" className={pink ? 'fill-tint-3' : 'fill-tint-12'} />{y === 0 && <text x="484" y="34" className={label}>H</text>}{y === 1 && <g className="learn-in"><text x="478" y="34" className={label}>H⁺</text><Line d="M470 44 l-16 -20 m2 12 l-2 -12 l12 2" c="stroke-tint-7" w={4} /></g>}</Frame>
}

export function SpinSteps({ step }: { step: number }) {
  const say = ['without a magnet: spins point anywhere', 'in the magnet: with it, or against it', 'a radio wave flips some of them', 'electrons shield: each H flips a bit differently'][step]
  const A = [30, 200, 110, 320, 75, 250]
  return <Frame say={say} h={250}>{step > 0 && <Line d="M40 190 V40 m-12 14 l12 -14 l12 14" c="stroke-tint-12" w={9} />}{step > 0 && <text x="60" y="52" className={small}>B₀</text>}{A.map((a, i) => { const down = step === 1 ? i === 4 : step === 2 ? i === 4 || i === 1 || i === 2 : i === 4; const x = 120 + i * 68, y = step === 0 ? 110 : down ? 74 : 146; return <g key={i} className="learn-move" style={{ transform: `translate(${x}px, ${y}px) rotate(${step === 0 ? a : down ? 180 : 0}deg)` }}>{step === 3 && <circle r={14 + i * 5} className="fill-tint-5" opacity=".28" />}<circle r="15" className="fill-tint-1" /><Line d="M0 24 V-24 m-8 9 l8 -9 l8 9" c={down ? 'stroke-tint-7' : 'stroke-tint-6'} w={5} /></g> })}{step === 2 && <Line d="M100 28 q10 -18 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" c="stroke-tint-4" w={5} />}</Frame>
}

export function NmrLab() {
  const [id, setId] = useState('ethanol')
  const m = NMR.find((x) => x.id === id)!
  const X = (p: number) => 490 - (p / 11) * 460
  return (
    <div className="space-y-3">
      <Chips label="Molecule" value={id} onChange={setId} options={NMR.map((x, i) => ({ id: x.id, label: x.id, color: (i % 7) + 1 }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`NMR spectrum of ${m.id}: ${m.signals.length} signals`}><path d="M30 176 H490" strokeWidth="3" className="stroke-ink" />{[0, 2, 4, 6, 8, 10].map((p) => <text key={p} x={X(p)} y="196" textAnchor="middle" className={small}>{p}</text>)}<text x="30" y="218" className={small}>downfield, deshielded</text><text x="490" y="218" textAnchor="end" className={small}>upfield, shielded</text><path d={`M${X(0)} 176 v-22`} strokeWidth="3" className="stroke-tint-12" />{m.signals.map((s) => { const rows = pascal(s.next), hh = 34 + s.h * 14; return <g key={s.ppm}>{rows.map((r, k) => <path key={k} d={`M${X(s.ppm) + (k - s.next / 2) * 5} 176 v${-(hh * r) / Math.max(...rows)}`} strokeWidth="3.4" className="stroke-tint-7" />)}<text x={X(s.ppm)} y={168 - hh} textAnchor="middle" className={label}>{s.h}H</text></g> })}</svg>
      <ul className={note}>{m.signals.map((s) => <li key={s.ppm}><b>{s.ppm} ppm</b>, {s.h}H, {NAMES[s.next]}: {s.what}{s.next ? `, ${s.next} H next door` : ''}</li>)}</ul>
      <p className="text-xs text-muted">{m.formula}. Typical values, line distances exaggerated. The tick at 0 is TMS, the zero mark.</p>
    </div>
  )
}

export function SplitLab() {
  const [n, setN] = useState(2)
  const rows = pascal(n), top = Math.max(...rows)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${NAMES[n]} with heights ${rows.join(' ')}`}><path d="M60 170 H460" strokeWidth="3" className="stroke-ink" />{rows.map((r, k) => { const x = 260 + (k - n / 2) * 82; return <g key={k} className="learn-in"><path d={`M${x} 170 v${(-112 * r) / top}`} strokeWidth="9" strokeLinecap="round" className="stroke-tint-7" /><text x={x} y={46 + 112 - (112 * r) / top} textAnchor="middle" className={label}>{r}</text><text x={x} y="198" textAnchor="middle" className={small}>{n === 0 ? 'alone' : '↑'.repeat(n - k) + '↓'.repeat(k)}</text></g> })}</svg>
      <Slider label="Equal H on the neighbor carbons" value={n} min={0} max={4} step={1} onChange={setN} color={7} />
      <p className={note}><b>{n} neighbors, {n + 1} {n ? 'lines' : 'line'}: a {NAMES[n]}.</b> {n > 1 ? `Below each line: how the neighbors’ spins can point. The middle ones can happen in more ways (${rows.join(':')}).` : n === 1 ? 'The neighbor points up or down. Both are equally likely.' : 'No neighbor, no splitting.'}</p>
    </div>
  )
}

export function UnknownTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Main IR peaks and proton NMR. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto"><table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Substance', 'IR (cm⁻¹)', 'NMR (ppm)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{UNKNOWNS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.ir, s.nmr].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table></div>
    </figure>
  )
}
