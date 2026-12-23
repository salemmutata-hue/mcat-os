import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { GROUPS, HATS, JOBS, ORGS, RULES, STATUS, ties } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const StatusLab = () => <SortLab label="Status" cards={STATUS} options={['Ascribed', 'Achieved', 'Master']} />
export const HatLab = () => <SortLab label="Case" cards={HATS} options={['Role strain', 'Role conflict', 'Role exit']} />
export const GroupLab = () => <SortLab label="Group" cards={GROUPS} options={['Primary group', 'Secondary group', 'Reference group', 'Out-group']} />
export const OrgLab = () => <SortLab label="Case" cards={ORGS} options={['Utilitarian', 'Normative', 'Coercive', 'McDonaldization', 'Iron law of oligarchy']} />

export function TieLab() {
  const [n, setN] = useState(3)
  const P = Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 2; return [170 + 88 * Math.cos(a), 124 + 88 * Math.sin(a)] as const })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${n} people, ${ties(n)} ties`}>
        {P.flatMap((a, i) => P.slice(i + 1).map((b, j) => <path key={`${i}-${j}`} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} strokeWidth={n < 5 ? 5 : 2.5} className="learn-in stroke-tint-6" />))}
        {P.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={n < 7 ? 20 : 14} className={['fill-tint-1', 'fill-tint-4', 'fill-tint-5', 'fill-tint-2', 'fill-tint-3', 'fill-tint-7'][i % 6]} />)}
        <text x="400" y="116" textAnchor="middle" className="fill-ink text-[54px] font-bold">{ties(n)}</text><text x="400" y="146" textAnchor="middle" className={label}>{ties(n) === 1 ? 'tie' : 'ties'}</text><text x="400" y="172" textAnchor="middle" className={small}>{n} × {n - 1} ÷ 2</text>
      </svg>
      <Slider label="People" value={n} min={2} max={10} step={1} onChange={setN} color={6} />
      <p className={note}>{n === 2 ? 'Dyad: very close, and fragile. If one leaves, the group is gone.' : n === 3 ? 'Triad: more stable. One can mediate, but two can also gang up on one.' : n < 7 ? 'Everybody can still talk with everybody.' : 'So many ties that nobody can look after them all. Subgroups form, and somebody has to lead.'}</p>
    </div>
  )
}

export function WebLab() {
  const [k, setK] = useState('strong')
  const strong = k === 'strong', A = [[90, 70], [60, 140], [130, 170], [170, 100]] as const, B = [[380, 60], [450, 110], [420, 180], [350, 150]] as const
  const web = (Q: readonly (readonly [number, number])[], c: string) => <>{Q.flatMap((a, i) => Q.slice(i + 1).map((b, j) => <path key={`${i}${j}`} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} strokeWidth="6" className={c} opacity={strong ? 1 : 0.35} />))}</>
  return (
    <div className="space-y-3">
      <Chips label="Ties" value={k} onChange={setK} options={[{ id: 'strong', label: 'strong ties', color: 1 }, { id: 'weak', label: 'the weak tie', color: 7 }]} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={strong ? 'two tight circles of friends' : 'one weak tie joins two circles'}>
        {web(A, 'stroke-tint-1')}{web(B, 'stroke-tint-5')}<path d="M170 100 L350 150" strokeWidth={strong ? 3 : 7} strokeDasharray="8 9" className="learn-move stroke-tint-7" />
        {A.map(([x, y], i) => <Person key={i} x={x} y={y + 14} c="fill-tint-1" s={0.8} />)}{B.map(([x, y], i) => <Person key={i} x={x} y={y + 14} c="fill-tint-5" s={0.8} />)}{!strong && <text key="b" x="260" y="112" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>💼</text>}
      </svg>
      <p className={note}>{strong ? 'Close friends: comfort and help. But they mostly know the same people and the same news as you.' : 'An acquaintance connects two circles. That’s where NEWS comes from: jobs, ideas. The strength of weak ties (Mark Granovetter).'}</p>
    </div>
  )
}

export function OfficeLab() {
  const [k, setK] = useState<string>('hierarchy'), [v, setV] = useState('g')
  const r = RULES.find((x) => x.id === k)!
  return (
    <div className="space-y-3">
      <Chips label="Feature" value={k} onChange={setK} options={RULES.map((x, i) => ({ id: x.id, label: x.id, color: [1, 5, 6, 2, 4][i] }))} />
      <Chips label="Side" value={v} onChange={setV} options={[{ id: 'g', label: 'on paper', color: 5 }, { id: 'b', label: 'on a bad Monday', color: 7 }]} />
      <div key={k + v} className={`learn-in rounded-3xl p-5 ${v === 'g' ? 'bg-tint-5-soft' : 'bg-tint-7-soft'}`}><p className="text-5xl">{r.icon}</p><p className="mt-2 text-lg font-semibold text-ink">{v === 'g' ? r.good : r.bad}</p></div>
    </div>
  )
}

export function JobTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. 200 people and who told them about their job. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['They saw this person', 'People', 'Hadn’t heard of the firm before (%)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{JOBS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.n}</td><td className="px-1 py-1.5">{t.fresh}</td></tr>)}</tbody></table>
    </figure>
  )
}
