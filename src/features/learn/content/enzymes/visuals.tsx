import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { CASES, CLASSES, heatActivity, purity, PURIFY, pHActivity, PLACES, speedUp } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

// ---------- Lesson 1 ----------

export function HillLab() {
  const [drop, setDrop] = useState(0)
  const top = 36 + drop * 1.6
  const f = speedUp(drop)
  const path = (y: number) => `M40 150 L110 150 C190 150 200 ${y} 260 ${y} C320 ${y} 330 184 410 184 L480 184`
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`Energy hill lowered by ${drop} kilojoules per mole. Start and end stay the same.`}>
        <path d={path(36)} fill="none" strokeWidth="4" strokeDasharray="6 8" className="stroke-tint-12" />
        <path d={path(top)} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" />
        <path d="M260 146 V150" className="stroke-ink" /><line x1="110" x2="270" y1="150" y2="150" strokeDasharray="3 6" strokeWidth="2" className="stroke-muted" />
        <line x1="260" x2="260" y1={top + 8} y2="146" strokeWidth="3" className="stroke-tint-4" /><text x="272" y={(top + 158) / 2} className="fill-tint-4 text-[15px] font-bold">Ea</text>
        <line x1="462" x2="462" y1="150" y2="180" strokeWidth="3" className="stroke-tint-1" /><text x="472" y="170" className="fill-tint-1 text-[15px] font-bold">ΔG</text>
        <line x1="380" x2="480" y1="150" y2="150" strokeDasharray="3 6" strokeWidth="2" className="stroke-muted" />
        <text x="70" y="174" textAnchor="middle" className={label}>substrate</text><text x="440" y="206" textAnchor="middle" className={label}>product</text>
        <text x="260" y="24" textAnchor="middle" className={small}>transition state</text>
      </svg>
      <Slider label="The enzyme lowers the hill by" value={drop} min={0} max={60} step={2} unit="kJ/mol" onChange={setDrop} color={5} />
      <p className={note}><strong>{f < 1000 ? `${Math.round(f)} times` : `about 10^${Math.round(Math.log10(f))} times`.replace(/10\^(\d+)/, (_, n: string) => `10${[...n].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')}`)}</strong> as fast, at 37 °C. The start, the end and ΔG haven’t moved. The way back got faster too, by the same factor.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function FitSteps({ step }: { step: number }) {
  const say = ['the substrate meets a pocket that nearly fits', 'both change a little: induced fit', 'held best halfway: the transition state', 'the products fit badly and leave'][step]
  const open = [16, 0, -4, 14][step]
  const sx = [260, 260, 260, 260][step]
  const sy = [54, 112, 116, 54][step]
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={say}>
      <path className="fill-tint-5 learn-move" d={`M120 ${100} Q120 78 150 78 L${206 - open} 78 L${222 - open} 148 L${298 + open} 148 L${314 + open} 78 L370 78 Q400 78 400 100 L400 170 Q400 200 360 200 L160 200 Q120 200 120 170 Z`} />
      <g className="learn-move" style={{ transform: `translate(${sx}px, ${sy}px)`, transition: 'transform .8s' }}>
        {step < 3 ? <path d={step === 2 ? 'M-46 -34 L46 -34 L34 30 L4 30 L0 18 L-4 30 L-34 30 Z' : 'M-42 -30 L42 -30 L32 32 L-32 32 Z'} className="fill-tint-4" /> : <><path d="M-62 -26 L-18 -26 L-18 26 L-54 26 Z" className="fill-tint-6" /><path d="M62 -26 L18 -26 L18 26 L54 26 Z" className="fill-tint-7" /></>}
        <text y="4" textAnchor="middle" className="fill-surface text-[14px] font-bold">{['S', 'S', 'S‡', ''][step]}</text>
      </g>
      {step === 2 && [[210, 120], [310, 120], [240, 156], [280, 156]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" className="learn-in fill-surface" />)}
      <text x="260" y="184" textAnchor="middle" className="fill-surface text-[15px] font-bold">enzyme</text>
      <text x="260" y="228" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

const TRIAD: Frame[] = [
  { say: 'Asp steadies His, His takes H⁺ from Ser', atoms: [[70, 60, 'Asp–COO⁻', 7], [200, 60, 'H–N', 1], [270, 60, 'His', 1], [320, 60, 'N', 1], [420, 60, 'H–O–Ser', 5], [400, 150, 'peptide C=O', 4]], bonds: [[1, 2], [2, 3]], arrows: ['M328 44 Q352 24 384 46', 'M418 76 Q440 108 418 134'], notes: [[134, 65, '· · ·'], [356, 65, '· · ·']] },
  { say: 'round 1: one half leaves, the other sits on Ser', atoms: [[70, 60, 'Asp–COO⁻', 7], [220, 60, 'His', 1], [400, 60, 'O–Ser', 5], [400, 140, 'C=O', 4], [320, 140, 'R', 4], [150, 150, 'H₂N–R′', 6]], bonds: [[2, 3, 1, 4], [3, 4]], notes: [[150, 178, 'first product'], [470, 105, 'acyl-enzyme']] },
  { say: 'round 2: His prepares water, and water attacks', atoms: [[70, 60, 'Asp–COO⁻', 7], [220, 60, 'His', 1], [280, 110, 'H₂O', 1], [440, 60, 'O–Ser', 5], [440, 140, 'C=O', 4], [500, 140, 'R', 4]], bonds: [[3, 4, 1, 4], [4, 5]], arrows: ['M300 122 Q350 166 412 146'] },
  { say: 'the second half leaves, Ser is as before', atoms: [[70, 60, 'Asp–COO⁻', 7], [220, 60, 'His', 1], [420, 60, 'H–O–Ser', 5], [260, 150, 'R–COO⁻', 4]], bonds: [], notes: [[260, 178, 'second product']] },
]
export const TriadSteps = ({ step }: { step: number }) => <Scheme id="e1" frame={TRIAD[step]} />

export function OrderSteps({ step }: { step: number }) {
  const say = ['both substrates on board: a ternary complex', 'they react and leave', 'ping-pong: A comes, leaves a group, P goes', 'then B comes, takes the group, Q goes'][step]
  const ball = (x: number, y: number, t: string, c: string) => <g key={t}><circle cx={x} cy={y} r="22" className={c} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[16px] font-bold">{t}</text></g>
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
      {step === 0 && <>{orderEnzyme(260)}{ball(232, 78, 'A', 'fill-tint-4')}{ball(288, 78, 'B', 'fill-tint-1')}</>}
      {step === 1 && <>{orderEnzyme(180)}{ball(340, 80, 'P', 'fill-tint-7')}{ball(400, 110, 'Q', 'fill-tint-2')}</>}
      {step === 2 && <>{orderEnzyme(130)}{ball(130, 78, 'A', 'fill-tint-4')}<path d="M222 120 h56 m-12 -10 l12 10 l-12 10" fill="none" strokeWidth="4" className="stroke-ink" />{orderEnzyme(360, 'group')}{ball(470, 80, 'P', 'fill-tint-7')}</>}
      {step === 3 && <>{orderEnzyme(130, 'group')}{ball(130, 46, 'B', 'fill-tint-1')}<path d="M222 120 h56 m-12 -10 l12 10 l-12 10" fill="none" strokeWidth="4" className="stroke-ink" />{orderEnzyme(360)}{ball(470, 80, 'Q', 'fill-tint-2')}</>}
      <text x="260" y="206" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}
function orderEnzyme(x: number, tag?: string) {
  return <g><rect x={x - 76} y="96" width="152" height="64" rx="28" className="fill-tint-5" /><text x={x} y="134" textAnchor="middle" className="fill-surface text-[15px] font-bold">enzyme</text>{tag && <g className="learn-in"><rect x={x - 28} y="78" width="56" height="26" rx="13" className="fill-tint-6" /><text x={x} y="96" textAnchor="middle" className="fill-surface text-[13px] font-bold">{tag}</text></g>}</g>
}

// ---------- Lesson 4 ----------

export function ClassGame() {
  const [i, setI] = useState(0)
  const [said, setSaid] = useState<string | null>(null)
  const c = CASES[i]
  const right = CLASSES.find((x) => x.id === c.cls)!
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-surface-2 p-4 text-center"><p className="text-xs font-semibold text-muted">{i + 1} of {CASES.length}</p><p className="mt-1 text-lg font-bold text-ink">{c.name}</p><p className="mt-1 text-sm text-ink">{c.reaction}</p></div>
      <div className="grid grid-cols-2 gap-2">{CLASSES.map((x) => { const on = said !== null && (x.id === c.cls || x.id === said); return <button key={x.id} type="button" onClick={() => setSaid(x.id)} aria-pressed={said === x.id} className={cn('min-h-11 rounded-2xl px-3 py-2 text-left text-sm font-semibold', on ? cn(x.id === c.cls ? 'bg-tint-5' : 'bg-tint-7', 'text-white dark:text-bg') : 'border border-line bg-surface text-ink')}>{x.name}</button> })}</div>
      {said !== null && <div className={cn(note, 'flex items-center justify-between gap-3')} aria-live="polite"><p><strong>{said === c.cls ? 'Right.' : `It is a ${right.name.toLowerCase()}.`}</strong> {c.why}</p><button type="button" onClick={() => { setI((i + 1) % CASES.length); setSaid(null) }} className="min-h-11 shrink-0 rounded-full bg-tint-1 px-4 font-semibold text-white dark:text-bg">Next one</button></div>}
    </div>
  )
}

// ---------- Lesson 5 ----------

export function HelperSteps({ step }: { step: number }) {
  const say = ['apoenzyme: the helper is missing, nothing works', 'the helper sits down: holoenzyme', 'now the substrate can react'][step]
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
      <path d="M130 80 L220 80 L220 130 L250 130 L250 150 L290 150 L290 80 L390 80 Q410 80 410 104 L410 160 Q410 184 386 184 L154 184 Q130 184 130 160 Z" className={step ? 'fill-tint-5' : 'fill-tint-12'} />
      <g style={{ transform: step ? 'translate(0,0)' : 'translate(-170px,-60px)', transition: 'transform .8s' }}><rect x="222" y="98" width="28" height="32" rx="6" className="fill-tint-6" /></g>
      {step === 2 && <rect x="252" y="66" width="36" height="82" rx="8" className="learn-in fill-tint-4" />}
      {step === 0 && <text x="62" y="96" textAnchor="middle" className={small}>helper</text>}
      <text x="260" y="174" textAnchor="middle" className="fill-surface text-[15px] font-bold">protein part</text>
      <text x="260" y="210" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

// ---------- Lesson 6 ----------

const peak = (tm: number) => Math.max(...sample((x) => heatActivity(x, tm), tm - 20, tm + 5).map((p) => p[1]))
export function WeatherLab() {
  const [mode, setMode] = useState('pH')
  const [pH, setPH] = useState(7)
  const [t, setT] = useState(37)
  return (
    <div className="space-y-3">
      <Chips label="Change" value={mode} onChange={setMode} options={[{ id: 'pH', label: 'pH', color: 1 }, { id: 'T', label: 'Temperature', color: 4 }]} />
      {mode === 'pH' ? <>
        <Chart title="Activity at different pH" x={[0, 12]} y={[0, 1.15]} xLabel="pH" yLabel="activity" series={PLACES.map((p) => ({ id: p.id, label: p.name, points: sample((x) => pHActivity(x, p.pK1, p.pK2), 0, 12, 160), tint: p.tint }))} vLines={[{ at: pH, label: `pH ${pH}`, tint: 12 }]} />
        <Slider label="pH" value={pH} min={0} max={12} step={0.5} onChange={setPH} color={1} />
        <p className={note}>{PLACES.map((p) => `${p.name.split(' ')[0]} ${Math.round(pHActivity(pH, p.pK1, p.pK2) * 100)}%`).join(', ')}. Each enzyme fits the place where it works. Model curves.</p>
      </> : <>
        <Chart title="Activity at different temperatures" x={[0, 105]} y={[0, 1.15]} xLabel="°C" yLabel="activity (each scaled to its own best)" series={[{ id: 'h', label: 'Human enzyme', points: sample((x) => heatActivity(x, 50) / peak(50), 0, 105, 200), tint: 5 }, { id: 's', label: 'Hot spring enzyme', points: sample((x) => heatActivity(x, 90) / peak(90), 0, 105, 200), tint: 4 }]} vLines={[{ at: t, label: `${t} °C`, tint: 12 }]} />
        <Slider label="Temperature" value={t} min={0} max={100} step={1} unit="°C" onChange={setT} color={4} />
        <p className={note}>{t < 44 ? 'Every 10 °C more roughly doubles the rate.' : t < 53 ? 'The human enzyme is at its peak and begins to unfold. A few degrees decide.' : t < 80 ? 'The human enzyme has unfolded. The one from the hot spring keeps getting faster.' : t < 91 ? 'The hot spring enzyme is at its peak and begins to unfold.' : 'Now even the tough one unfolds.'} Model curves.</p>
      </>}
    </div>
  )
}

const T1 = [['Normal', '100'], ['Ser to Ala', '0.1'], ['His to Ala', '0.2'], ['EDTA added (takes up Ca²⁺)', '3'], ['EDTA, then much Ca²⁺', '97']]
const T2 = [['6', '9'], ['7', '50'], ['8', '91']]
export function SpringTables() {
  const table = (cap: string, head: string[], rows: string[][]) => (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">{cap}</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{head.map((x) => <th key={x} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
  return <div className="space-y-4">{table('Table 1. Activity of the protease at 70 °C. Practice data made for this passage.', ['Sample', 'Activity (%)'], T1)}{table('Table 2. Activity of the normal enzyme at different pH. Practice data made for this passage.', ['pH', 'Activity (% of the maximum)'], T2)}</div>
}

// ---------- Lesson 7 ----------

export function PurifyLab() {
  const [i, setI] = useState(0)
  const p = PURIFY[i]
  const r = purity(i)
  return (
    <div className="space-y-3">
      <Chips label="Step" value={p.id} onChange={(v) => setI(PURIFY.findIndex((x) => x.id === v))} options={PURIFY.map((x, k) => ({ id: x.id, label: `${k + 1}. ${x.name}`, color: [12, 6, 2, 5][k] }))} />
      <div className="space-y-3 rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink">
        {([['All protein', p.mg, 800, 'mg', 'bg-tint-12'], ['Our enzyme (activity)', p.units, 4000, 'U', 'bg-tint-5']] as const).map(([t, v, max, u, bg]) => (
          <div key={t}><div className="mb-1 flex justify-between"><span>{t}</span><span>{v} {u}</span></div><div className="h-6 overflow-hidden rounded-full bg-surface"><div className={`h-full rounded-full transition-all ${bg}`} style={{ width: `${(100 * v) / max}%` }} /></div></div>
        ))}
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center text-ink">
        {[['Specific activity', `${r.specific} U/mg`], ['Purity', `${r.fold}-fold`], ['Yield', `${r.yield}%`]].map(([t, v]) => <div key={t} className="rounded-2xl bg-tint-5-soft p-2"><dt className="text-xs text-muted">{t}</dt><dd className="font-bold">{v}</dd></div>)}
      </dl>
      <p className={note}>{p.how} {i ? 'Some of our enzyme is lost too, but much more of the rest.' : 'Our enzyme is only a small part of it.'} Practice numbers.</p>
    </div>
  )
}
