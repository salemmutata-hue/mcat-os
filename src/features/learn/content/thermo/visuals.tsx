import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { crossover, gibbs } from '@/features/lab/genchem/models'
import { allLeft, BONDS, heated, melt, METALS, mix, phase, pressure, SALTS, SOLIDS, stretch, STRETCHES, TOTAL, vapor, WATER_C, workBy, type Path } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function FloorLab() {
  const [f, setF] = useState('tile')
  const [s, setS] = useState(0)
  const T = f === 'tile' ? 22 + 11 * 0.55 ** s : 22 + 11 * 0.92 ** s, n = f === 'tile' ? 5 : 1
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>The whole room is at 22 °C. You step on</p><Chips label="Floor" value={f} onChange={(v) => { setF(v); setS(0) }} options={[{ id: 'tile', label: 'tile', color: 1 }, { id: 'rug', label: 'a rug', color: 3 }]} /></div>
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`skin at ${T.toFixed(0)} degrees`}><rect x="40" y="122" width="440" height="66" rx="10" className={f === 'tile' ? 'fill-tint-1' : 'fill-tint-3'} />{f === 'tile' ? [150, 260, 370].map((x) => <path key={x} d={`M${x} 122 v66`} strokeWidth="3" className="stroke-surface" />) : Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${50 + i * 20} 122 q4 -10 8 0`} fill="none" strokeWidth="4" className="stroke-tint-3" />)}<path d="M196 24 V84 Q180 96 184 118 H330 Q334 92 286 86 Q258 82 252 62 V24 Z" className="fill-tint-4" /><path d="M184 112 H330" strokeWidth="12" className="learn-move stroke-tint-7" opacity={(T - 22) / 11} />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${n === 1 ? 256 : 200 + i * 28} 132 v34 m-9 -11 l9 11 l9 -11`} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-surface" />)}<text x="400" y="66" textAnchor="middle" className="fill-ink text-[24px] font-bold">{T.toFixed(0)} °C</text><text x="400" y="90" textAnchor="middle" className={small}>your skin</text></svg>
      <Slider label="Seconds" value={s} min={0} max={6} step={1} onChange={setS} color={4} />
      <p className={note}>{f === 'tile' ? 'Tile conducts well and carries heat away fast. It FEELS cold.' : 'A rug holds much air and conducts badly. It feels warm.'} Both are at 22 °C! Your skin feels how fast heat flows, not the temperature. <span className="text-muted">Simple picture, not measured.</span></p>
    </div>
  )
}

export function PotSteps({ step }: { step: number }) {
  const say = ['conduction: from particle to particle', 'convection: warm rises, cool sinks', 'radiation: even through empty space'][step]
  return <Frame say={say} h={260}><rect x="150" y="64" width="190" height="106" rx="12" className="fill-tint-1" opacity=".55" /><path d="M150 58 V158 Q150 172 164 172 H326 Q340 172 340 158 V58" fill="none" strokeWidth="9" className="stroke-tint-12" /><path d="M344 84 H470" strokeWidth="13" strokeLinecap="round" className="stroke-tint-12" />{[180, 214, 248, 282, 316].map((x) => <path key={x} d={`M${x} 214 q-13 -14 0 -30 q13 14 0 30`} className="fill-tint-7" />)}{step === 0 && <g className="learn-in"><path d="M344 84 H410" strokeWidth="13" strokeLinecap="round" className="stroke-tint-7" />{[360, 384, 408, 432, 456].map((x, i) => <circle key={x} cx={x} cy="84" r="5" className="fill-surface" opacity={1 - i * 0.15} />)}<text x="430" y="62" textAnchor="middle" className={small}>the handle gets hot</text></g>}{step === 1 && <g className="learn-in" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"><path d="M240 152 V92 Q240 78 222 78 H196 Q178 78 178 94 V140 m-9 -11 l9 11 l9 -11" className="stroke-tint-7" /><path d="M252 152 V92 Q252 78 270 78 H294 Q312 78 312 94 V140 m-9 -11 l9 11 l9 -11" className="stroke-tint-7" /></g>}{step === 2 && <g className="learn-in" fill="none" strokeWidth="5" strokeLinecap="round">{[0, 1, 2].map((i) => <path key={i} d={`M130 ${100 + i * 34} q-10 -10 -20 0 t-20 0 t-20 0 t-20 0`} className="stroke-tint-6" />)}<text x="80" y="76" textAnchor="middle" className={small}>infrared</text></g>}</Frame>
}

export function RodLab() {
  const [m, setM] = useState('steel')
  const [t, setT] = useState(40)
  const M = METALS.find((x) => x.id === m)!, d = stretch(M.a, 100, t)
  return (
    <div className="space-y-3">
      <Chips label="Metal" value={m} onChange={setM} options={METALS.map((x) => ({ id: x.id, label: x.label, color: 2 }))} />
      <svg viewBox="0 0 520 120" className={SVG} role="img" aria-label={`${d.toFixed(0)} millimetres longer`}><rect x="40" y="44" width="330" height="26" className="fill-tint-12" /><rect x="370" y="44" width={d * 0.6} height="26" className="learn-move fill-tint-7" /><text x="205" y="62" textAnchor="middle" className={mark}>bridge, 100 m</text><text x="370" y="100" textAnchor="middle" className={label}>+{d.toFixed(0)} mm (drawn larger)</text></svg>
      <Slider label="Warmer by" value={t} min={0} max={80} step={5} unit=" °C" onChange={setT} color={7} />
      <p className={note}>ΔL = α · L · ΔT. {m === 'invar' ? 'Invar is a mixture made for clocks and measuring tools: it hardly grows.' : 'That’s why bridges have gaps.'} Volume grows about three times as strongly: β ≈ 3α.</p>
    </div>
  )
}

export function BooksLab() {
  const [h, setH] = useState(300)
  const [w, setW] = useState(-100)
  const U = h + w
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`internal energy changes by ${U} joules`}><path d="M200 24 V180 H320 V24" fill="none" strokeWidth="6" className="stroke-ink" /><rect x="203" y={92 + w / 10} width="114" height={85 - w / 10} className={`learn-move ${U >= 0 ? 'fill-tint-7' : 'fill-tint-1'}`} opacity={0.25 + Math.min(0.6, Math.abs(U) / 900)} /><rect x="203" y={76 + w / 10} width="114" height="16" className="learn-move fill-tint-12" /><text x="260" y="148" textAnchor="middle" className={label}>ΔU = {U > 0 ? '+' : ''}{U} J</text>{h !== 0 && <path d={h > 0 ? 'M70 140 H184 m-14 -12 l14 12 l-14 12' : 'M184 140 H70 m14 -12 l-14 12 l14 12'} fill="none" strokeWidth={4 + Math.abs(h) / 60} strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" />}<text x="110" y="112" textAnchor="middle" className={label}>q {h > 0 ? '+' : ''}{h}</text>{w !== 0 && <path d={w > 0 ? 'M400 36 V96 m-12 -14 l12 14 l12 -14' : 'M400 96 V36 m-12 14 l12 -14 l12 14'} fill="none" strokeWidth={4 + Math.abs(w) / 60} strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-2" />}<text x="400" y="124" textAnchor="middle" className={label}>w {w > 0 ? '+' : ''}{w}</text></svg>
      <Slider label="Heat q (plus: into the gas)" value={h} min={-400} max={400} step={50} unit=" J" onChange={setH} color={7} />
      <Slider label="Work w (plus: on the gas)" value={w} min={-300} max={300} step={50} unit=" J" onChange={setW} color={2} />
      <p className={note}>ΔU = q + w. {w < 0 ? 'The gas pushes the piston up: it does work and pays with energy (w is negative).' : w > 0 ? 'The gas is pressed together: it gains energy (w is positive).' : 'The piston stands still: no work.'}</p>
    </div>
  )
}

export function PvLab() {
  const [p, setP] = useState('isothermal')
  const [v, setV] = useState(5)
  const path = p as Path, X = (V: number) => 60 + V * 58, Y = (P: number) => 206 - P * 40, W = workBy(path, v)
  const pts = path === 'isochoric' ? [] : Array.from({ length: 41 }, (_, i) => 2 + ((v - 2) * i) / 40)
  const curve = pts.map((V, i) => `${i ? 'L' : 'M'}${X(V)} ${Y(pressure(path, V))}`).join(' ')
  const say = { isobaric: 'Constant PRESSURE. The most work, because the gas pushes with full force all the way. Heat has to flow in.', isothermal: 'Constant TEMPERATURE. For an ideal gas ΔU = 0, so all the heat taken in becomes work.', adiabatic: 'NO HEAT flows (q = 0). The gas pays for the work itself and gets colder.', isochoric: 'Constant VOLUME. The piston is locked: no area, no work. ΔU = q.' }[path]
  return (
    <div className="space-y-3">
      <Chips label="Path" value={p} onChange={setP} options={['isobaric', 'isothermal', 'adiabatic', 'isochoric'].map((id, i) => ({ id, label: id, color: [5, 7, 1, 12][i] as 1 }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`work ${W.toFixed(0)} joules`}><path d="M60 24 V206 H500" fill="none" strokeWidth="3" className="stroke-ink" /><text x="22" y="40" className={label}>P</text><text x="488" y="232" className={label}>V</text>{path !== 'isochoric' ? <><path d={`${curve} L${X(v)} 206 L${X(2)} 206 Z`} className="fill-tint-6" opacity=".45" /><path d={curve} fill="none" strokeWidth="6" strokeLinecap="round" className={path === 'isobaric' ? 'stroke-tint-5' : path === 'isothermal' ? 'stroke-tint-7' : 'stroke-tint-1'} /></> : <path d={`M${X(2)} ${Y(4)} V${Y(4 - v * 0.4)}`} strokeWidth="6" strokeLinecap="round" className="stroke-tint-12" />}<circle cx={X(2)} cy={Y(4)} r="8" className="fill-ink" /><text x="360" y="30" textAnchor="middle" className="fill-ink text-[19px] font-bold">work by the gas: {W.toFixed(0)} J</text>{path !== 'isochoric' && <text x={(X(2) + X(v)) / 2} y="196" textAnchor="middle" className={small}>area = work</text>}</svg>
      {path !== 'isochoric' && <Slider label="Expand to" value={v} min={2} max={7} step={0.5} unit=" L" onChange={setV} color={6} />}
      <p className={note}>{say}</p>
    </div>
  )
}

export function MixLab() {
  const [m, setM] = useState('copper')
  const [g, setG] = useState(200)
  const c = SOLIDS.find((s) => s.id === m)!.c, T = mix(g, c, 100, 200, WATER_C, 20)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>A 100 °C block goes into 200 g of water at 20 °C. It’s made of</p><Chips label="Metal" value={m} onChange={setM} options={SOLIDS.map((s) => ({ id: s.id, label: `${s.id} (c = ${s.c})`, color: 4 }))} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`final temperature ${T.toFixed(1)} degrees`}><path d="M100 30 L116 170 H264 L280 30" fill="none" strokeWidth="6" strokeLinejoin="round" className="stroke-ink" /><path d="M107 70 H273 L262 167 H118 Z" className="fill-tint-1" opacity=".55" />{(() => { const s = 30 + g * 0.08; return <rect x={190 - s / 2} y={164 - s} width={s} height={s} rx="6" className="learn-move fill-tint-4" /> })()}<text x="400" y="86" textAnchor="middle" className="fill-ink text-[28px] font-bold">{T.toFixed(1)} °C</text><text x="400" y="112" textAnchor="middle" className={small}>in the end, both</text></svg>
      <Slider label="Mass of the block" value={g} min={50} max={500} step={50} unit=" g" onChange={setG} color={4} />
      <p className={note}>Heat lost = heat gained: m·c·ΔT on both sides. Water has a huge c (4.18 J per gram and degree), so it hardly warms.</p>
    </div>
  )
}

export function CurveLab() {
  const [v, setV] = useState(0)
  const Q = (v / 100) * TOTAL, h = heated(Q)
  const pts: [number, number][] = [[0, -20]]; let x = 0; for (const s of STRETCHES) { x += s.J; pts.push([x, s.T1]) }
  return (
    <div className="space-y-3">
      <Chart title="1 gram of water at 1 atm" x={[0, 3200]} y={[-20, 140]} xLabel="heat added (J)" yLabel="temperature (°C)" series={[{ id: 't', label: 'temperature', points: pts, tint: 1 }]} markers={[{ x: Q, y: h.T, tint: 7, label: h.name }]} />
      <Slider label="Heat added" value={v} min={0} max={100} step={1} unit="%" onChange={setV} color={7} />
      <p className={note}><strong>{h.name}.</strong> {h.name.includes('melts') ? '334 J per gram, and no degree warmer. The heat loosens the crystal.' : h.name.includes('boils') ? '2,260 J per gram! It pulls the molecules fully apart.' : 'On a slope: q = m·c·ΔT.'}</p>
    </div>
  )
}

export function PhaseLab() {
  const [w, setW] = useState('water')
  const [x, setX] = useState(50)
  const [y, setY] = useState(55)
  const H = w === 'water', X = (a: number) => 60 + a * 4.3, Y = (b: number) => 220 - b * 1.95, ph = phase(x, y, H)
  const vp = (a: number, b: number) => Array.from({ length: 31 }, (_, i) => a + ((b - a) * i) / 30)
  const poly = (l: [number, number][]) => l.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a)} ${Y(b)}`).join(' ')
  const sub = vp(0, 35).map((a) => [a, vapor(a)] as [number, number]), boil = vp(35, 85).map((a) => [a, vapor(a)] as [number, number])
  return (
    <div className="space-y-3">
      <Chips label="Substance" value={w} onChange={setW} options={[{ id: 'water', label: 'water', color: 1 }, { id: 'co2', label: 'most others, such as CO₂', color: 12 }]} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={ph}><path d={`${poly(sub)} L${X(melt(100, H))} ${Y(100)} L${X(0)} ${Y(100)} Z`} className="fill-tint-2-soft" /><path d={`${poly(boil)} L${X(85)} ${Y(100)} L${X(melt(100, H))} ${Y(100)} Z`} className="fill-tint-1-soft" /><path d={`${poly([...sub, ...boil])} L${X(100)} ${Y(80)} L${X(100)} ${Y(0)} Z`} className="fill-tint-6-soft" /><path d={`M${X(85)} ${Y(80)} H${X(100)} V${Y(100)} H${X(85)} Z`} className="fill-tint-3-soft" /><path d={poly(sub)} fill="none" strokeWidth="4" className="stroke-ink" /><path d={poly(boil)} fill="none" strokeWidth="4" className="stroke-ink" /><path d={poly([[35, 25], [melt(100, H), 100]])} fill="none" strokeWidth="4" className="stroke-ink" /><path d={`M60 25 V220 H490`} fill="none" strokeWidth="3" className="stroke-ink" /><circle cx={X(35)} cy={Y(25)} r="7" className="fill-tint-5" /><text x={X(35) + 12} y={Y(25) + 18} className={small}>triple point</text><circle cx={X(85)} cy={Y(80)} r="7" className="fill-tint-3" /><text x={X(84)} y={Y(88)} textAnchor="middle" className={small}>critical point</text><text x={X(14)} y={Y(70)} textAnchor="middle" className={label}>solid</text><text x={X(54)} y={Y(84)} textAnchor="middle" className={label}>liquid</text><text x={X(76)} y={Y(20)} textAnchor="middle" className={label}>gas</text><circle cx={X(x)} cy={Y(y)} r="10" strokeWidth="3" className="learn-move fill-tint-7 stroke-surface" /><text x="24" y="40" className={label}>P</text><text x="480" y="244" className={label}>T</text></svg>
      <Slider label="Temperature" value={x} min={2} max={98} step={1} onChange={setX} color={7} />
      <Slider label="Pressure" value={y} min={2} max={98} step={1} onChange={setY} color={2} />
      <p className={note}>Now: <strong>{ph}</strong>. {H ? 'The line between ice and water leans LEFT: pressure melts ice, because ice takes up more room.' : 'The line leans RIGHT: pressure makes it solid.'} <span className="text-muted">Schematic, axes not to scale.</span></p>
    </div>
  )
}

export function HessSteps({ step }: { step: number }) {
  const say = ['wanted: C to CO. Hard to measure', 'easy to measure: C all the way to CO₂', 'also easy: CO to CO₂', 'the difference is what we want: −111'][step]
  const Box = ({ x, y, t, c }: { x: number; y: number; t: string; c: string }) => <g><rect x={x - 62} y={y - 18} width="124" height="36" rx="10" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  const Down = ({ x, a, b, t, c, l }: { x: number; a: number; b: number; t: string; c: string; l?: boolean }) => <g className="learn-in"><path d={`M${x} ${a} V${b} m-10 -13 l10 13 l10 -13`} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className={c} /><text x={l ? x - 14 : x + 14} y={(a + b) / 2 + 5} textAnchor={l ? 'end' : 'start'} className={label}>{t}</text></g>
  return <Frame say={say} h={270}><Box x={180} y={40} t="C + O₂" c="fill-tint-12" /><Box x={340} y={92} t="CO + ½ O₂" c="fill-tint-6" /><Box x={180} y={214} t="CO₂" c="fill-tint-5" />{step >= 1 && <Down x={160} a={64} b={190} t="−394" c="stroke-tint-1" l />}{step >= 2 && <Down x={340} a={116} b={212} t="−283" c="stroke-tint-2" />}{step >= 2 && <path d="M334 214 H250" strokeWidth="4" strokeDasharray="6 6" className="stroke-tint-2" />}<g className={step === 3 ? 'learn-in' : ''}><path d="M246 40 H340 V66" fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={step === 3 ? undefined : '6 9'} className="stroke-tint-7" /><text x="356" y="46" className="fill-tint-7 text-[18px] font-bold">{step === 3 ? '−111 kJ/mol' : '?'}</text></g></Frame>
}

export function BondSteps({ step }: { step: number }) {
  const [b, f] = BONDS.hcl
  const say = ['H–H and Cl–Cl, both content', `break both bonds: costs ${b} kJ`, `form two H–Cl: gives ${f} kJ`, `broken minus formed: −${f - b} kJ, exothermic`][step]
  const At = ({ x, y, c, t }: { x: number; y: number; c: string; t: string }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r={t === 'H' ? 20 : 28} className={c} /><text y="5" textAnchor="middle" className={mark}>{t}</text></g>
  const p = [[[90, 150], [134, 150], [200, 150], [262, 150]], [[80, 60], [150, 60], [220, 60], [300, 60]], [[90, 176], [230, 176], [136, 176], [276, 176]], [[90, 176], [230, 176], [136, 176], [276, 176]]][step]
  return <Frame say={say} h={260}><At x={p[0][0]} y={p[0][1]} c="fill-tint-12" t="H" /><At x={p[1][0]} y={p[1][1]} c="fill-tint-12" t="H" /><At x={p[2][0]} y={p[2][1]} c="fill-tint-5" t="Cl" /><At x={p[3][0]} y={p[3][1]} c="fill-tint-5" t="Cl" />{step >= 1 && <g className="learn-in"><path d="M390 150 V60 m-11 14 l11 -14 l11 14" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" /><text x="372" y="46" textAnchor="middle" className={label}>+{b}</text></g>}{step >= 2 && <g className="learn-in"><path d="M450 60 V176 m-11 -14 l11 14 l11 -14" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-5" /><text x="456" y="204" textAnchor="middle" className={label}>−{f}</text></g>}</Frame>
}

export function RoomLab() {
  const [n, setN] = useState(4)
  const [k, setK] = useState(0)
  const left = (i: number) => (k === 0 ? true : ((i * 13 + 7) * (k * 5 + 3)) % 7 < 3.5)
  const pct = allLeft(n)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="gas particles in two halves"><rect x="40" y="20" width="440" height="140" rx="10" fill="none" strokeWidth="5" className="stroke-ink" /><path d="M260 20 V160" strokeWidth="3" strokeDasharray="6 7" className="stroke-tint-12" />{Array.from({ length: n }, (_, i) => { const L = left(i); return <circle key={i} className="learn-move fill-tint-3" r="8" style={{ transform: `translate(${(L ? 60 : 280) + ((i * 67 + k * 41) % 180)}px, ${38 + ((i * 43 + k * 29) % 104)}px)` }} /> })}</svg>
      <button type="button" onClick={() => setK(k + 1)} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Let them fly</button>
      <Slider label="Particles" value={n} min={1} max={40} step={1} onChange={setN} color={3} />
      <p className={note}>Chance that ALL are on the left: {pct >= 1 ? `${pct.toFixed(0)}%` : `1 in ${(2 ** n).toLocaleString('en-US')}`}. Nothing forbids it. There are just far more ways to be spread out. That’s entropy.</p>
    </div>
  )
}

const CASE = { ice: { h: 6.0, s: 22, n: 'ice melts' }, burn: { h: -50, s: 100, n: 'fuel burns to gas' }, freeze: { h: -20, s: -70, n: 'a liquid becomes solid' }, never: { h: 30, s: -60, n: 'order that costs energy' } }
export function SignLab() {
  const [c, setC] = useState('ice')
  const [t, setT] = useState(260)
  const k = CASE[c as keyof typeof CASE], g = gibbs(k.h, k.s, t), x = crossover(k.h, k.s)
  return (
    <div className="space-y-3">
      <Chips label="Case" value={c} onChange={setC} options={Object.entries(CASE).map(([id, v], i) => ({ id, label: `ΔH ${v.h > 0 ? '+' : '−'}, ΔS ${v.s > 0 ? '+' : '−'}`, color: [1, 5, 4, 7][i] as 1 }))} />
      <Chart title={`Example: ${k.n}`} x={[200, 400]} y={c === 'ice' ? [-4, 4] : c === 'freeze' ? [-10, 10] : [-100, 100]} xLabel="temperature (K)" yLabel="ΔG (kJ/mol)" series={[{ id: 'g', label: 'ΔG = ΔH − TΔS', points: sample((T) => gibbs(k.h, k.s, T), 200, 400), tint: 2 }]} hLines={[{ at: 0, label: '', tint: 12 }]} markers={[{ x: t, y: g, tint: g < 0 ? 5 : 7, label: g < 0 ? 'runs' : 'doesn’t run' }]} />
      <Slider label="Temperature" value={t} min={200} max={400} step={5} unit=" K" onChange={setT} color={7} />
      <p className={note}>{c === 'burn' ? 'Both help: runs at EVERY temperature.' : c === 'never' ? 'Both are against it: NEVER runs by itself.' : c === 'ice' ? `Only entropy helps, and T makes it strong: runs above ${x.toFixed(0)} K.` : `Only enthalpy helps: runs below ${x.toFixed(0)} K.`} <span className="text-muted">Except for ice, the numbers are examples.</span></p>
    </div>
  )
}

export function SaltTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Salt', 'Amount', 'Before', 'After'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{SALTS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.mol.toFixed(2)} mol</td><td className="px-1 py-1.5">25.0 °C</td><td className="px-1 py-1.5">{s.end.toFixed(1)} °C</td></tr>)}</tbody></table>
    </figure>
  )
}
