import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { allosteric, EFFECTORS, productLevel, RIVALS, rate, type Effector } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

/** An enzyme with a pocket on top and a second site on the right. */
function Enzyme({ x, y, top, side, squeezed, off }: { x: number; y: number; top?: 'S' | 'I'; side?: 'I' | 'A'; squeezed?: boolean; off?: boolean }) {
  const w = squeezed ? 10 : 18
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-58 -30 L-${w} -30 L-14 0 L14 0 L${w} -30 L58 -30 L58 -6 L40 6 L58 18 L58 40 Q58 50 46 50 L-46 50 Q-58 50 -58 40 Z`} className={off ? 'fill-tint-12' : 'fill-tint-5'} />
      {top && <g className="learn-in"><path d="M-15 -52 L15 -52 L12 -3 L-12 -3 Z" className={top === 'S' ? 'fill-tint-4' : 'fill-tint-7'} /><text y="-26" textAnchor="middle" className="fill-surface text-[15px] font-bold">{top}</text></g>}
      {side && <g className="learn-in"><path d="M43 6 L60 -5 L82 -5 L82 17 L60 17 Z" className={side === 'I' ? 'fill-tint-7' : 'fill-tint-1'} /><text x="68" y="12" textAnchor="middle" className="fill-surface text-[15px] font-bold">{side}</text></g>}
      <text y="34" textAnchor="middle" className="fill-surface text-[14px] font-bold">enzyme</text>
    </g>
  )
}

// ---------- Lesson 1 ----------

const FILL = [1, 3, 5, 5]
export function CeilingSteps({ step }: { step: number }) {
  const say = ['little substrate: most enzymes wait', 'more substrate: more enzymes are busy', 'all busy: Vmax', 'even more substrate just waits in line'][step]
  return (
    <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={say}>
      {[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${72 + i * 94} 132) scale(.72)`}><Enzyme x={0} y={0} top={i < FILL[step] ? 'S' : undefined} /></g>)}
      {Array.from({ length: step === 3 ? 9 : step === 2 ? 2 : 0 }, (_, i) => <circle key={i} cx={60 + i * 50} cy={36 + (i % 2) * 22} r="9" className="learn-in fill-tint-4" />)}
      <text x="260" y="214" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

export function SiteSteps({ step }: { step: number }) {
  const say = ['competitive: takes the seat of the substrate', 'uncompetitive: comes only after the substrate', 'noncompetitive: binds with or without it, equally well', 'mixed: binds both, but prefers one'][step]
  return (
    <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={say}>
      {step === 0 && <><Enzyme x={140} y={110} top="I" off /><Enzyme x={370} y={110} top="S" /></>}
      {step === 1 && <><Enzyme x={130} y={110} /><Enzyme x={370} y={110} top="S" side="I" squeezed off /></>}
      {step >= 2 && <><Enzyme x={130} y={110} side="I" off /><Enzyme x={370} y={110} top="S" side="I" off /></>}
      <text x="140" y="182" textAnchor="middle" className={small}>{['no room for S', 'I finds no site yet', 'E and I', step === 3 ? 'E and I: Ki' : ''][step]}</text>
      <text x="370" y="182" textAnchor="middle" className={small}>{['or S got there first', 'now I has a site', 'E, S and I', 'E, S and I: another Ki'][step]}</text>
      <text x="260" y="216" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

export function RivalTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Rate (µM per minute) with a fixed amount of enzyme. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Added', '[S] = 5 µM', '[S] = 45 µM', 'Very much S', '[S] = 5 µM after washing'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{RIVALS.map((r) => <tr key={r.id} className="border-b border-line/60"><td className="px-1 py-1.5 font-semibold">{r.name}</td>{[rate(r.id, 5), rate(r.id, 45), r.vmax, r.washed].map((v, i) => <td key={i} className="px-1 py-1.5">{Math.round(v)}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 4 ----------

export function AllostericLab() {
  const [e, setE] = useState<Effector>('none')
  const [s, setS] = useState(4)
  return (
    <div className="space-y-3">
      <Chips label="Effector" value={e} onChange={(v) => setE(v as Effector)} options={[{ id: 'none', label: 'None', color: 2 }, { id: 'activator', label: 'Activator', color: 5 }, { id: 'inhibitor', label: 'Inhibitor', color: 7 }]} />
      <Chart title="Rate of an allosteric enzyme" x={[0, 20]} y={[0, 112]} xLabel="substrate (µM)" yLabel="rate (% of Vmax)" series={[...(e === 'none' ? [] : [{ id: 'b', label: 'No effector', points: sample((x) => allosteric(x, 'none'), 0, 20), tint: 2, faded: true }]), { id: e, label: e === 'none' ? 'No effector' : e === 'activator' ? 'With activator' : 'With inhibitor', points: sample((x) => allosteric(x, e), 0, 20), tint: e === 'activator' ? 5 : e === 'inhibitor' ? 7 : 2 }]} vLines={[{ at: EFFECTORS[e], label: 'half', tint: 4 }]} markers={[{ x: s, y: allosteric(s, e), tint: 3, label: `${Math.round(allosteric(s, e))}%` }]} />
      <Slider label="Substrate" value={s} min={0} max={20} step={0.5} unit="µM" onChange={setS} color={3} />
      <p className={note}>{e === 'none' ? 'An S-shaped curve. Around the half point, a small change of substrate changes the rate a lot.' : e === 'activator' ? 'The activator holds the R form: the curve moves left, and the enzyme works at less substrate.' : 'The inhibitor holds the T form: the curve moves right. At the same substrate the enzyme nearly stops.'} Model with a Hill coefficient of 3.</p>
    </div>
  )
}

// ---------- Lesson 5 ----------

export function FeedbackLab() {
  const [on, setOn] = useState('yes')
  const [use, setUse] = useState(1)
  const p = productLevel(use, on === 'yes')
  return (
    <div className="space-y-3">
      <Chips label="Feedback" value={on} onChange={setOn} options={[{ id: 'yes', label: 'Product slows enzyme 1', color: 7 }, { id: 'no', label: 'No feedback', color: 12 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={on === 'yes' ? 'Pathway A to D with a line from D back to enzyme 1' : 'Pathway A to D without feedback'}>
        {['A', 'B', 'C', 'D'].map((t, i) => <g key={t}><circle cx={60 + i * 133} cy="110" r="24" className={['fill-tint-4', 'fill-tint-6', 'fill-tint-2', 'fill-tint-7'][i]} /><text x={60 + i * 133} y="116" textAnchor="middle" className="fill-surface text-[17px] font-bold">{t}</text>{i < 3 && <><path d={`M${92 + i * 133} 110 h58 m-10 -8 l10 8 l-10 8`} fill="none" strokeWidth="4" className="stroke-ink" /><text x={126 + i * 133} y="146" textAnchor="middle" className={small}>enzyme {i + 1}</text></>}</g>)}
        {on === 'yes' && <path d="M459 80 C440 14 150 10 126 84 M108 88 h36" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-7" />}
      </svg>
      <Slider label="How fast the cell uses D" value={use} min={0.2} max={2} step={0.1} onChange={setUse} color={2} />
      <div className="rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink"><div className="mb-1 flex justify-between"><span>Level of D</span><span>{p.toFixed(1)}</span></div><div className="h-6 overflow-hidden rounded-full bg-surface"><div className={cn('h-full rounded-full transition-all', p > 12 ? 'bg-tint-7' : 'bg-tint-5')} style={{ width: `${Math.min(100, p * 2)}%` }} /></div></div>
      <p className={note}>{on === 'yes' ? 'The use can change ten times, and the level of D moves only about twofold. The pathway makes what is needed.' : 'Without feedback, D piles up when the cell needs little, and A is wasted.'} Simple model, arbitrary units.</p>
    </div>
  )
}

export function SwitchSteps({ step }: { step: number }) {
  const say = ['the enzyme rests, its serine is free', 'a kinase adds phosphate from ATP', 'two minus charges change the shape: now it works', 'a phosphatase takes it off with water'][step]
  const on = step === 1 || step === 2
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
      <rect x="170" y="70" width="180" height="96" rx={step === 2 ? 48 : 22} className={cn('learn-move', step === 2 ? 'fill-tint-5' : 'fill-tint-12')} />
      <text x="260" y="124" textAnchor="middle" className="fill-surface text-[16px] font-bold">{step === 2 ? 'active' : 'resting'}</text>
      <line x1="350" x2="376" y1="110" y2="110" strokeWidth="5" className="stroke-ink" />
      {on ? <g className="learn-in"><circle cx="396" cy="110" r="21" className="fill-tint-2" /><text x="396" y="116" textAnchor="middle" className="fill-surface text-[16px] font-bold">P</text><text x="428" y="100" className="fill-tint-7 text-[18px] font-bold">2−</text></g> : <text x="396" y="116" textAnchor="middle" className="fill-ink text-[16px] font-bold">OH</text>}
      {step === 1 && <g className="learn-in"><rect x="380" y="26" width="110" height="38" rx="19" className="fill-tint-4" /><text x="435" y="50" textAnchor="middle" className="fill-surface text-[15px] font-bold">kinase</text></g>}
      {step === 3 && <g className="learn-in"><rect x="370" y="150" width="130" height="38" rx="19" className="fill-tint-1" /><text x="435" y="174" textAnchor="middle" className="fill-surface text-[15px] font-bold">phosphatase</text><circle cx="470" cy="70" r="17" className="fill-tint-2" /><text x="470" y="76" textAnchor="middle" className="fill-surface text-[14px] font-bold">P</text></g>}
      <text x="260" y="208" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

export function ZymogenSteps({ step }: { step: number }) {
  const say = ['trypsinogen: the pocket is out of shape', 'enteropeptidase in the gut cuts off a piece', 'the new end folds in: the pocket is right', 'trypsin switches on more trypsin and the others'][step]
  const on = step >= 2
  const pocket = on ? 'L236 100 L246 128 L274 128 L284 100' : 'L248 100 L240 112 L262 122 L292 112 L280 100'
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
      <g transform={step === 3 ? 'translate(-120 0)' : undefined}>
        <path d={`M180 100 ${pocket} L340 100 L340 160 Q340 176 324 176 L196 176 Q180 176 180 160 Z`} className={on ? 'fill-tint-5' : 'fill-tint-12'} />
        <text x="266" y="162" textAnchor="middle" className="fill-surface text-[15px] font-bold">{on ? 'trypsin' : 'trypsinogen'}</text>
        <path d={on ? 'M182 116 Q206 104 226 122' : 'M182 116 Q150 112 148 86'} fill="none" strokeWidth="9" strokeLinecap="round" className={on ? 'learn-in stroke-tint-4' : 'stroke-tint-4'} />
        {step < 3 && <path d={on ? 'M96 40 Q84 58 98 72' : 'M148 78 Q150 48 128 36'} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-7" />}
      </g>
      {step === 1 && <g className="learn-in"><path d="M126 72 L170 92 M126 92 L170 72" strokeWidth="5" strokeLinecap="round" className="stroke-ink" /><text x="84" y="88" textAnchor="middle" className={small}>scissors</text></g>}
      {step === 2 && <text x="132" y="50" className={small}>the piece is gone for good</text>}
      {step === 3 && ['trypsin', 'chymotrypsin', 'elastase'].map((t, i) => <g key={t} className="learn-in"><path d={`M240 140 L318 ${62 + i * 50}`} strokeWidth="4" className="stroke-tint-4" /><rect x="322" y={42 + i * 50} width="142" height="38" rx="19" className="fill-tint-5" /><text x="393" y={66 + i * 50} textAnchor="middle" className="fill-surface text-[15px] font-bold">{t}</text></g>)}
      <text x="260" y="208" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}
