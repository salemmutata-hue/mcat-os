import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { AUTHORITY, budget, FAITH, FAMILY, HEALTH, output, path, SCHOOLS, SICK, TOWN, variety, VOICES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const FamilyLab = () => <SortLab label="Household" cards={FAMILY} options={['Nuclear family', 'Extended family', 'Polygyny', 'Polyandry', 'Serial monogamy']} />
export const AuthorityLab = () => <SortLab label="Who is obeyed, and why" cards={AUTHORITY} options={['Traditional', 'Charismatic', 'Rational-legal', 'Power without authority']} />
export const SickLab = () => <SortLab label="Being sick" cards={SICK} options={['Right', 'Duty']} />
export const HealthLab = () => <SortLab label="Scene" cards={HEALTH} options={['Sick role', 'Medicalization', 'Illness experience', 'Social epidemiology']} />

export function TownLab() {
  const [id, setId] = useState<string>('school')
  const [side, setSide] = useState('open')
  const t = TOWN.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`town, ${id} selected`}>
        <path d="M30 118 H490 M182 16 V218 M338 16 V218" strokeWidth="14" className="stroke-tint-12-soft" />
        {TOWN.map((x, i) => {
          const X = 104 + (i % 3) * 156, Y = 60 + Math.floor(i / 3) * 116
          return <g key={x.id} opacity={x.id === id ? 1 : 0.55}><rect x={X - 54} y={Y - 42} width="108" height="84" rx="14" strokeWidth="5" className={x.id === id ? 'fill-tint-6-soft stroke-tint-6' : 'fill-surface stroke-line'} /><text x={X} y={Y + 6} textAnchor="middle" style={{ fontSize: 34 }}>{x.icon}</text><text x={X} y={Y + 31} textAnchor="middle" className={small}>{x.id}</text></g>
        })}
      </svg>
      <Chips label="Building" value={id} onChange={setId} options={TOWN.map((x, i) => ({ id: x.id, label: x.id, color: [1, 3, 2, 4, 5, 7][i] }))} />
      <Chips label="Function" value={side} onChange={setSide} options={[{ id: 'open', label: 'on the sign', color: 6 }, { id: 'side', label: 'on the side', color: 12 }]} />
      <p className={note}><b>Need: {t.need}.</b> {side === 'open' ? t.open : t.hidden}</p>
    </div>
  )
}

export function ExpectLab() {
  const [b, setB] = useState(6)
  const line = (v: number[]) => v.map((s, i) => `${i ? 'L' : 'M'}${60 + i * 66} ${190 - (s - 20) * 2.5}`).join(' ')
  const P = path(b)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`after six years ${Math.round(P[6])} instead of 50`}>
        <path d="M46 20 V196 H480" fill="none" strokeWidth="3" className="stroke-tint-12" />
        <path d={line(path(0))} fill="none" strokeWidth="4" strokeDasharray="7 7" className="stroke-tint-12" />
        <path d={line(P)} fill="none" strokeWidth="6" strokeLinecap="round" className={b >= 0 ? 'stroke-tint-5' : 'stroke-tint-7'} />
        {P.map((s, i) => <circle key={i} cx={60 + i * 66} cy={190 - (s - 20) * 2.5} r="7" className={b >= 0 ? 'fill-tint-5' : 'fill-tint-7'} />)}
        <text x="262" y="214" textAnchor="middle" className={small}>school years</text><text x="58" y="34" className={small}>performance</text>
      </svg>
      <Slider label="What the teacher believes of the child" value={b} min={-10} max={10} step={1} onChange={setB} color={6} hint="left: “won’t amount to much”, right: “has talent”" />
      <p className={note}>{b === 0 ? 'No expectation, no push: the dashed line.' : b > 0 ? 'More attention, harder tasks, more patience. The child grows into the expectation.' : 'Called on less, praised less, given easier tasks. The expectation makes itself true.'} <span className="text-muted">A picture of the idea. In real studies the effect is usually smaller.</span></p>
    </div>
  )
}

export function BudgetLab() {
  const [s, setS] = useState(2)
  const D = [{ n: 'rich district', b: budget(500, s) }, { n: 'poor district', b: budget(100, s) }]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={D.map((d) => `${d.n} ${d.b} dollars`).join(', ')}>
        {D.map((d, i) => <g key={d.n}>{Array.from({ length: d.b / 1000 }, (_, k) => <rect key={k} x={60 + i * 250 + (k % 5) * 30} y={132 - Math.floor(k / 5) * 22} width="26" height="18" rx="4" className={k < s ? 'fill-tint-12' : i ? 'fill-tint-4' : 'fill-tint-1'} />)}<text x={133 + i * 250} y="172" textAnchor="middle" className={label}>{d.n}</text><text x={133 + i * 250} y="190" textAnchor="middle" className={small}>${d.b.toLocaleString('en-US')} per pupil</text></g>)}
      </svg>
      <Slider label="Equal share from the state (gray)" value={s} min={0} max={8} step={1} unit="k $" onChange={setS} color={12} />
      <p className={note}>The poor district has <b>{Math.round((D[1].b / D[0].b) * 100)}%</b> of the rich one’s money. If schools live off <b>property tax</b>, expensive houses mean expensive schools. <span className="text-muted">Made-up numbers.</span></p>
    </div>
  )
}

export function FaithLab() {
  const [i, setI] = useState(1)
  const f = FAITH[i]
  return (
    <div className="space-y-3">
      <Chips label="Group" value={String(i)} onChange={(v) => setI(+v)} options={FAITH.map((x, k) => ({ id: String(k), label: x.id, color: [1, 5, 4, 7][k] }))} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={f.say}>
        <rect x="120" y="12" width="280" height="152" rx="16" className="fill-surface stroke-line" strokeWidth="4" /><text x="134" y="32" className={small}>society</text>
        <circle cx={[260, 260, 330, 400][i]} cy={[92, 92, 100, 104][i]} r={[68, 48, 32, 18][i]} strokeWidth="5" className={`learn-move ${['fill-tint-1-soft stroke-tint-1', 'fill-tint-5-soft stroke-tint-5', 'fill-tint-4-soft stroke-tint-4', 'fill-tint-7-soft stroke-tint-7'][i]}`} />
        <text x="120" y="188" className={small}>friction with society</text><rect x="280" y="176" width="200" height="14" rx="7" className="fill-tint-12-soft" /><rect x="280" y="176" width={f.friction * 2} height="14" rx="7" className="learn-move fill-tint-7" />
      </svg>
      <p className={note}><b>{f.id}:</b> {f.say}</p>
    </div>
  )
}

export function LaborLab() {
  const [n, setN] = useState(3)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`output ${output(n)}, variety ${variety(n)}`}>
        {Array.from({ length: n }, (_, k) => <Person key={k} x={260 + (k - (n - 1) / 2) * 48} y={62} c={['fill-tint-1', 'fill-tint-3', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2'][k % 5]} s={0.85} />)}
        <rect x="20" y="92" width="480" height="10" rx="5" className="fill-tint-12" />
        <text x="150" y="133" textAnchor="end" className={small}>output per person</text><rect x="164" y="121" width={output(n) * 3.2} height="14" rx="7" className="learn-move fill-tint-5" />
        <text x="150" y="167" textAnchor="end" className={small}>variety</text><rect x="164" y="155" width={variety(n) * 32} height="14" rx="7" className="learn-move fill-tint-6" />
      </svg>
      <Slider label="Steps, with one person each" value={n} min={1} max={10} step={1} onChange={setN} color={4} />
      <p className={note}>{n === 1 ? 'One person makes the whole thing. Slow, but varied.' : n < 7 ? 'Each person knows their step inside out. Faster and cheaper.' : 'Enormous output. And the same movement all day long.'} <span className="text-muted">A picture of the idea.</span></p>
    </div>
  )
}

export function MedSteps({ step }: { step: number }) {
  const say = ['an ordinary change of life', 'medicine gives it a name', 'tests, codes and pills follow', 'the person: relieved, or labeled?'][step]
  return (
    <Frame say={say} h={230}>
      <Person x={150} y={120} c="fill-tint-3" s={1.7} />
      {step > 0 && <g className="learn-in"><Person x={370} y={120} c="fill-tint-1" s={1.7} /><rect x="214" y="30" width="92" height="36" rx="10" className="fill-tint-4" /><text x="260" y="54" textAnchor="middle" className="fill-surface text-[14px] font-bold">syndrome</text></g>}
      {step > 1 && <g className="learn-in"><rect x="216" y="92" width="34" height="46" rx="4" className="fill-surface stroke-tint-12" strokeWidth="3" /><path d="M223 104 h20 m-20 10 h20 m-20 10 h12" strokeWidth="3" className="stroke-tint-12" /><rect x="264" y="106" width="42" height="20" rx="10" className="fill-tint-7" /><path d="M285 106 h11 a10 10 0 0 1 0 20 h-11 z" className="fill-white" /></g>}
      {step > 2 && <g className="learn-in"><text x="80" y="76" textAnchor="middle" style={{ fontSize: 28 }}>😌</text><text x="80" y="150" textAnchor="middle" style={{ fontSize: 28 }}>🏷️</text></g>}
    </Frame>
  )
}

export function SchoolTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Two schools, one year. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line">{['Group', '$ per pupil', 'Points gained'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead>
        <tbody>{SCHOOLS.map((s) => <tr key={s.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{s.id}</th><td className="px-1 py-1.5">{s.spend.toLocaleString('en-US')}</td><td className="px-1 py-1.5">{s.gain}</td></tr>)}</tbody>
      </table>
    </figure>
  )
}
export function VoiceTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 2. Three interviews. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{VOICES.map((v) => <tr key={v.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left align-top">{v.id}</th><td className="px-1 py-1.5">“{v.q}”</td></tr>)}</tbody></table>
    </figure>
  )
}
