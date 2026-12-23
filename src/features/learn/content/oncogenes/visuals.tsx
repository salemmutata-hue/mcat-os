import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { DEATH, GENES, KILL, lost, runaway } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const GeneLab = () => <SortLab label="Gene" cards={GENES} options={['Proto-oncogene', 'Oncogene', 'Lost suppressor']} />
export const DeathLab = () => <SortLab label="Scene" cards={DEATH} options={['Apoptosis', 'Necrosis']} />

export function PedalLab() {
  const [g, setG] = useState(0)
  const [b, setB] = useState(0)
  const r = runaway(g, b)
  const gene = (x: number, n: number, bad: string, good: string, name: string) => <g>{[0, 1].map((i) => <g key={i}><rect x={x + i * 58} y="24" width="46" height="24" rx="8" className={`learn-move ${i < n ? bad : good}`} /><text x={x + 23 + i * 58} y="41" textAnchor="middle" className={mark}>{i < n ? '✗' : '✓'}</text></g>)}<text x={x + 52} y="70" textAnchor="middle" className={small}>{name}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={['drives normally', 'too fast', 'out of control'][r]}>
        {gene(70, g, 'fill-tint-7', 'fill-tint-5', 'gas: RAS')}{gene(346, b, 'fill-tint-12', 'fill-tint-1', 'brake: p53')}
        <path d="M20 190 H500" strokeWidth="5" className="stroke-tint-12" />
        <g className="learn-move" style={{ transform: `translateX(${[0, 130, 290][r]}px)` }}><path d="M50 172 v-22 h26 l16 -26 h46 l18 26 h24 v22 z" className={['fill-tint-5', 'fill-tint-4', 'fill-tint-7'][r]} /><circle cx="80" cy="176" r="13" className="fill-ink" /><circle cx="152" cy="176" r="13" className="fill-ink" />{r > 0 && [136, 150, 164].slice(0, r + 1).map((y) => <path key={y} d={`M40 ${y} h-${18 * r}`} strokeWidth="5" strokeLinecap="round" className="stroke-tint-4" />)}</g>
        <text x="260" y="218" textAnchor="middle" className={label}>{['drives normally', 'too fast', 'out of control'][r]}</text>
      </svg>
      <Slider label="Copies of the gas gene mutated" value={g} min={0} max={2} step={1} onChange={setG} color={7} />
      <Slider label="Copies of the brake gene lost" value={b} min={0} max={2} step={1} onChange={setB} color={1} />
      <p className={note}>{g === 0 && b === 1 ? 'One brake lost: the other one still holds.' : g > 0 && b < 2 ? 'ONE stuck gas pedal is enough to speed up. The brake still slows things down.' : b === 2 ? 'BOTH brakes gone: damaged cells divide unchecked.' : 'Two healthy gas pedals, two healthy brakes.'}</p>
    </div>
  )
}

export function HitLab() {
  const [a, setA] = useState(5)
  return (
    <div className="space-y-3">
      <Chart title="Chance that both brakes fail in one cell" xLabel="age (years)" yLabel="chance (%)" x={[0, 60]} y={[0, 100]} vLines={[{ at: a }]} series={[{ id: 'b', label: 'born with one broken copy', tint: 7, points: sample((x) => lost(x, 1), 0, 60, 60) }, { id: 'n', label: 'born with two good copies', tint: 5, points: sample((x) => lost(x, 0), 0, 60, 60) }]} />
      <Slider label="Age" value={a} min={0} max={60} step={1} onChange={setA} color={7} />
      <p className={note}>Age {a}: <b>{Math.round(lost(a, 1))}%</b> against <b>{lost(a, 0) < 1 ? 'less than 1' : Math.round(lost(a, 0))}%</b>. If one copy is broken from birth, a single hit in any of a million cells is enough. <span className="text-muted">A simple model with made-up rates. Age isn’t the only thing that matters.</span></p>
    </div>
  )
}

export function DoorsLab() {
  const [d, setD] = useState('out')
  const out = d === 'out'
  return (
    <div className="space-y-3">
      <Chips label="Door" value={d} onChange={setD} options={[{ id: 'out', label: 'from outside', color: 4 }, { id: 'in', label: 'from inside', color: 2 }]} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={out ? 'Fas ligand to death receptor to caspase 8 to executioner caspases' : 'DNA damage to p53 to mitochondrion to cytochrome c to caspase 9 to executioner caspases'}>
        <rect x="120" y="20" width="380" height="224" rx="44" strokeWidth="5" className="fill-tint-6-soft stroke-tint-6" />
        <g opacity={out ? 1 : 0.18}><circle cx="58" cy="84" r="18" className="fill-tint-4" /><text x="58" y="122" textAnchor="middle" className={small}>Fas ligand</text><path d="M84 68 h26 v-0 M84 100 h26 M110 68 q18 16 0 32 M116 84 h40" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-1" /><path d="M164 84 h54 m-9 -8 l9 8 l-9 8" fill="none" strokeWidth="4" className="stroke-ink" /><rect x="228" y="66" width="104" height="36" rx="12" className="fill-tint-4" /><text x="280" y="89" textAnchor="middle" className={mark}>caspase 8</text></g>
        <g opacity={out ? 0.18 : 1}><text x="172" y="160" textAnchor="middle" style={{ fontSize: 24 }}>⚡</text><text x="172" y="186" textAnchor="middle" className={small}>DNA damage</text><text x="172" y="203" textAnchor="middle" className={small}>p53</text><path d="M200 168 h18 m-8 -7 l8 7 l-8 7" fill="none" strokeWidth="4" className="stroke-ink" /><ellipse cx="266" cy="172" rx="42" ry="24" strokeWidth="4" className="fill-tint-2-soft stroke-tint-2" /><path d="M238 172 q7 -16 14 0 t14 0 t14 0 t14 0" fill="none" strokeWidth="4" className="stroke-tint-2" />{[[306, 142], [318, 152], [300, 128]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" className="fill-tint-7" />)}<text x="266" y="222" textAnchor="middle" className={small}>cytochrome c leaks</text><rect x="334" y="132" width="86" height="34" rx="12" className="fill-tint-2" /><text x="377" y="154" textAnchor="middle" className={mark}>caspase 9</text></g>
        <path d={out ? 'M336 84 h38 m-9 -8 l9 8 l-9 8' : 'M414 128 v-12 m-8 8 l8 -9 l8 9'} fill="none" strokeWidth="4" className="stroke-ink" /><rect x="382" y="62" width="100" height="46" rx="12" className="fill-tint-7" /><text x="432" y="82" textAnchor="middle" className={mark}>executioner</text><text x="432" y="98" textAnchor="middle" className={mark}>caspases</text>
      </svg>
      <p className={note}>{out ? <>A neighbor or an immune cell rings: <b>death receptor</b> (Fas, TNF receptor), caspase 8, executioners.</> : <>The cell itself notices damage: <b>p53</b>, holes in the mitochondrion, <b>cytochrome c</b> leaks and builds the <b>apoptosome</b>, caspase 9, executioners.</>}</p>
    </div>
  )
}

export function TidySteps({ step }: { step: number }) {
  const say = ['left: apoptosis, right: necrosis', 'left shrinks, right swells', 'left packs itself, right bursts', 'left is eaten, right starts a fire'][step]
  return (
    <Frame say={say} h={250}>
      <path d="M260 20 V206" strokeWidth="3" strokeDasharray="6 8" className="stroke-tint-12" />
      {step < 2 ? <><circle cx="130" cy="112" r={step ? 46 : 62} strokeWidth="5" className="learn-move fill-tint-5-soft stroke-tint-5" /><circle cx="130" cy="112" r={step ? 14 : 24} className="learn-move fill-tint-5" /><circle cx="390" cy="112" r={step ? 82 : 62} strokeWidth="5" className="learn-move fill-tint-7-soft stroke-tint-7" /><circle cx="390" cy="112" r="24" className="fill-tint-7" /></> : <>
        {step === 3 && <path d="M64 48 Q130 10 200 50 Q236 112 196 172 Q130 214 62 172 Q28 112 64 48 Z" strokeWidth="5" className="learn-in fill-tint-1-soft stroke-tint-1" />}
        {[[104, 82], [152, 78], [174, 120], [140, 150], [96, 138], [130, 112]].map(([x, y], i) => <g key={i} className="learn-in"><circle cx={x} cy={y} r={step === 3 ? 13 : 19} strokeWidth="4" className="fill-tint-5-soft stroke-tint-5" /><circle cx={x} cy={y} r="5" className="fill-tint-5" /></g>)}
        <circle cx="390" cy="112" r="74" fill="none" strokeWidth="5" strokeDasharray="34 26" className="stroke-tint-7" />{Array.from({ length: 14 }, (_, i) => { const a = i * 0.45, r = step === 3 ? 92 : 52 + (i % 3) * 22; return <circle key={i} cx={390 + r * Math.cos(a)} cy={112 + r * 0.95 * Math.sin(a)} r="5" className="learn-in fill-tint-7" /> })}{step === 3 && <text x="390" y="126" textAnchor="middle" className="learn-in" style={{ fontSize: 40 }}>🔥</text>}
      </>}
    </Frame>
  )
}

export function KillTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Dead cells after one day (%). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Cells', 'Fas ligand', 'UV light'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{KILL.map((k) => <tr key={k.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{k.id}</th><td className="px-1 py-1.5">{k.fas}</td><td className="px-1 py-1.5">{k.uv}</td></tr>)}</tbody></table>
    </figure>
  )
}
