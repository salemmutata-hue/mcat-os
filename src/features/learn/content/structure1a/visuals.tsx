import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { chargeSign, pole, SPOTS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const small = 'fill-muted text-[13px]'
const label = 'fill-ink text-[15px] font-semibold'

export function SickleSteps({ step }: { step: number }) {
  const say = ['normal: a charged Glu on the surface likes water', 'the mutant has a greasy Val there', 'without oxygen, a pocket opens on the neighbor', 'chains of hemoglobin grow into stiff fibers'][step]
  const n = step === 3 ? 6 : 2
  const gap = step === 3 ? 74 : step === 2 ? 150 : 210
  const x0 = 260 - ((n - 1) * gap) / 2
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={say}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * gap
        const r = step === 3 ? 34 : 54
        const k = r / 54
        return (
          <g key={i} style={{ transform: `translate(${x}px, 100px)`, transition: 'transform .8s' }}>
            {[[-22, -22], [22, -22], [-22, 22], [22, 22]].map(([a, b], j) => <circle key={j} cx={a * k} cy={b * k} r={29 * k} className={j % 3 ? 'fill-tint-7' : 'fill-tint-4'} />)}
            {step >= 2 && <path d={`M${-54 * k} ${-14 * k} L${-34 * k} 0 L${-54 * k} ${14 * k} Z`} className="fill-surface-2" />}
            {step === 0 ? <><circle cx="54" cy="0" r="15" className="fill-tint-1" /><text x="54" y="6" textAnchor="middle" className="fill-surface text-[17px] font-bold">−</text></> : <path d={`M${46 * k} ${-13 * k} L${70 * k} 0 L${46 * k} ${13 * k} Z`} className="learn-in fill-tint-6" />}
          </g>
        )
      })}
      {step === 0 && [[196, 60], [206, 140], [250, 46], [264, 152]].map(([x, y]) => <circle key={x} cx={x + 14} cy={y} r="7" className="fill-tint-1 opacity-50" />)}
      <text x="260" y="206" textAnchor="middle" className={label}>{say}</text>
    </svg>
  )
}

const STAGES = [{ id: 'mix', label: 'Mixture', color: 12 }, { id: 'ief', label: '1. By pI', color: 2 }, { id: 'sds', label: '2. By mass', color: 5 }]
const gx = (pI: number) => 70 + ((pI - 3) / 8) * 400
const gy = (m: number) => 62 + (Math.log(80 / m) / Math.log(80 / 12)) * 140
export function TwoDGel() {
  const [s, setS] = useState('mix')
  const at = (p: (typeof SPOTS)[number], i: number): [number, number] => (s === 'mix' ? [84 + (i % 3) * 14, 36 + Math.floor(i / 3) * 14] : [gx(p.pI), s === 'ief' ? 42 : gy(p.kDa)])
  return (
    <div className="space-y-3">
      <Chips label="Stage" value={s} onChange={setS} options={STAGES} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={s === 'mix' ? 'Five proteins mixed at the start' : s === 'ief' ? 'Three bands and one double band in a strip with a pH gradient' : 'Five separate spots'}>
        <rect x="60" y="28" width="420" height="28" rx="14" className="fill-tint-2-soft stroke-line" />
        <rect x="60" y="62" width="420" height="150" rx="14" className={cn('stroke-line', s === 'sds' ? 'fill-tint-5-soft' : 'fill-surface')} />
        {[3, 5, 7, 9, 11].map((p) => <text key={p} x={gx(p)} y="18" textAnchor="middle" className={small}>pH {p}</text>)}
        {[60, 35, 20].map((m) => <text key={m} x="52" y={gy(m) + 5} textAnchor="end" className={small}>{m}</text>)}
        <text x="22" y="47" textAnchor="middle" className={small}>anode</text><text x="500" y="47" textAnchor="middle" className={small}>cath.</text>
        <text x="52" y="228" textAnchor="end" className={small}>kDa</text>
        {SPOTS.map((p, i) => { const [x, y] = at(p, i); return <g key={p.id} style={{ transform: `translate(${x}px, ${y}px)`, transition: 'transform .9s' }}><circle r="12" className={tint(p.tint).fill} /><text y="5" textAnchor="middle" className="fill-surface text-[13px] font-bold">{p.id}</text></g> })}
        <text x="270" y="238" textAnchor="middle" className={label}>{s === 'mix' ? 'five proteins at the start' : s === 'ief' ? 'A and B stop at the same pH: they overlap' : 'the voltage pulls them down, small ones run farther'}</text>
      </svg>
      <p className={note}>{s === 'ief' ? 'Isoelectric focusing: each protein moves until pH = pI. There its charge is zero, and it stops.' : s === 'sds' ? 'SDS gives every chain minus charges, so all run toward the plus pole, now at the bottom. The two steps sort by two independent properties. That is how thousands of proteins of one cell can be told apart.' : 'These proteins are made up for practice.'}</p>
    </div>
  )
}

export function PoleLab() {
  const [pH, setPH] = useState(7)
  return (
    <div className="space-y-3">
      <Slider label="pH of the buffer" value={pH} min={3} max={11} step={0.5} onChange={setPH} color={2} />
      <div className="space-y-2 rounded-3xl bg-surface-2 p-4">
        <div className="flex justify-between text-sm font-bold text-ink"><span>cathode (−)</span><span>anode (+)</span></div>
        {SPOTS.map((p) => { const c = chargeSign(p.pI, pH); return (
          <div key={p.id} className="relative h-9 rounded-full bg-surface" role="img" aria-label={`Protein ${p.id}, pI ${p.pI}: ${pole(p.pI, pH)}`}><span className="absolute left-1/2 top-0 h-9 w-0.5 bg-line" /><span className={cn('absolute top-0.5 grid h-8 w-20 -translate-x-1/2 place-items-center rounded-full text-xs font-bold text-white transition-all duration-700 dark:text-bg', tint(p.tint).bg)} style={{ left: `${50 - c * Math.min(36, 10 + Math.abs(p.pI - pH) * 6)}%` }}>pI {p.pI} {c > 0 ? '+' : c < 0 ? '−' : '0'}</span></div>
        ) })}
      </div>
      <p className={note}>Below its pI a protein is positive and goes to the cathode. Above it, it is negative and goes to the anode. All start in the middle here.</p>
    </div>
  )
}

const ROWS = [['Normal', '60%', '61', '6.8', '60'], ['Leu 45 to Pro', '38%', '44', '6.8', '60'], ['Lys 80 to Glu', '60%', '60', '5.9', '60'], ['Cys 12 to Ser', '59%', '52', '6.8', '60'], ['Val 101 to Asp', '58%', '55', '6.4', '30']]
export function MutantTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. An enzyme and four mutants. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Protein', 'Helix', 'Tm (°C)', 'pI', 'Mass in solution (kDa)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
