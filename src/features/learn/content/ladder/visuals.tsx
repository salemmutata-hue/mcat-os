import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { AUTH, BASKET, CAPITAL, FLOW, health, MOVE, poor, RANK } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const CapitalLab = () => <SortLab label="Backpack" cards={CAPITAL} options={['Economic capital', 'Social capital', 'Cultural capital']} />
export const RankLab = () => <SortLab label="Scene" cards={RANK} options={['Power', 'Prestige', 'Privilege', 'Class without prestige']} />
export const AuthLab = () => <SortLab label="Scene" cards={AUTH} options={['Traditional', 'Charismatic', 'Rational-legal', 'Power without authority']} />
export const MobileLab = () => <SortLab label="Career" cards={MOVE} options={['Vertical, within one life', 'Vertical, between generations', 'Horizontal']} />

const SES = [{ e: '💵', t: 'income', s: 'what comes in' }, { e: '🎓', t: 'education', s: 'what you’ve learned' }, { e: '🩺', t: 'occupation', s: 'what you do, and how it’s seen' }]
export function StairSteps({ step }: { step: number }) {
  return (
    <Frame say={['stratification: society in layers', ...SES.map((s) => `${s.t}: ${s.s}`), 'together: socioeconomic status (SES)'][step]} h={290}>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={40 + i * 112} y={200 - i * 40} width="112" height={40 + i * 40} className={['fill-tint-7-soft', 'fill-tint-4-soft', 'fill-tint-6-soft', 'fill-tint-5-soft'][i]} />)}
      {[0, 1, 2, 3].map((i) => <Person key={i} x={96 + i * 112} y={178 - i * 40} c={['fill-tint-7', 'fill-tint-4', 'fill-tint-6', 'fill-tint-5'][i]} s={0.9} />)}
      {SES.map((s, i) => (step === i + 1 || step === 4) && <text key={s.t} x={90 + i * 60} y="70" textAnchor="middle" className="learn-in" style={{ fontSize: 42 }}>{s.e}</text>)}
    </Frame>
  )
}

export function PassSteps({ step }: { step: number }) {
  return (
    <Frame say={['two children, equally clever', 'one gets tutoring, books, contacts', 'at school that looks like “talent”', 'the good job, the good district', 'and THEIR child starts here again: social reproduction'][step]} h={290}>
      {[0, 1].map((k) => { const y = k ? 210 - [0, 0, 0, 0, 0][step] : 210 - [0, 0, 30, 70, 70][step]; return <g key={k}><g className="learn-move" style={{ transform: `translate(${k ? 390 : 130}px, ${y}px)` }}><Person x={0} y={0} c={k ? 'fill-tint-4' : 'fill-tint-1'} s={step >= 3 ? 1.5 : 1.1} />{step === 4 && <Person x={64} y={8} c={k ? 'fill-tint-4' : 'fill-tint-1'} s={0.8} />}</g></g> })}
      {step >= 1 && <text x="130" y="60" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>{['📚☎️', '🏅', '🏡💼', '📚☎️'][step - 1]}</text>}{step >= 1 && <text x="390" y="60" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>{['🧽🍳', '😪', '📦', '🧽🍳'][step - 1]}</text>}
      <path d="M20 234 H500" strokeWidth="4" className="stroke-tint-12" />
    </Frame>
  )
}

export function MindLab() {
  const [k, setK] = useState('false')
  const f = k === 'false'
  return (
    <div className="space-y-3">
      <Chips label="What the workers think" value={k} onChange={setK} options={[{ id: 'false', label: 'false consciousness', color: 12 }, { id: 'class', label: 'class consciousness', color: 7 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={f ? 'each alone' : 'together'}>{[0, 1, 2, 3, 4].map((i) => <g key={i} className="learn-move" style={{ transform: `translate(${f ? 60 + i * 100 : 160 + i * 50}px, 150px)` }}><Person x={0} y={0} c={f ? 'fill-tint-12' : 'fill-tint-7'} s={1.3} /></g>)}<text x="260" y="40" textAnchor="middle" className={label}>{f ? '“My own fault. I’ll be rich one day.”' : '“We’re all in the same boat!”'}</text></svg>
      <p className={note}>{f ? 'Marx: workers see things through the eyes of those on top, against their own interest.' : 'Marx: they recognize their common position. Only then do unions and movements arise (9B.2).'}</p>
    </div>
  )
}

export function LineLab() {
  const [m, setM] = useState(60), [y, setY] = useState(34)
  const p = poor(y, m), H = (v: number) => 180 - v * 1.45
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`relative line ${p.line}, absolute line ${BASKET}`}>
        <rect x="60" y={H(m)} width="70" height={180 - H(m)} rx="6" className="learn-move fill-tint-5" /><text x="95" y="195" textAnchor="middle" className={small}>median {m}</text><rect x="200" y={H(y)} width="70" height={180 - H(y)} rx="6" className="learn-move fill-tint-4" /><text x="235" y="195" textAnchor="middle" className={small}>family {y}</text>
        <path d={`M40 ${H(p.line)} H340`} strokeWidth="4" strokeDasharray="8 6" className="learn-move stroke-tint-2" /><text x="350" y={H(p.line) + 5} className={small}>relative: {p.line}</text><path d={`M40 ${H(BASKET)} H340`} strokeWidth="4" className="stroke-tint-7" /><text x="350" y={H(BASKET) + (p.line - BASKET < 11 && p.line >= BASKET ? 18 : 5)} className={small}>absolute: {BASKET}</text>
      </svg>
      <Slider label="Median income" value={m} min={40} max={110} step={2} unit=" k$" onChange={setM} color={5} /><Slider label="This family" value={y} min={10} max={60} step={2} unit=" k$" onChange={setY} color={4} />
      <p className={note}>{p.absolute ? 'Absolutely poor: food, housing or medicine aren’t enough.' : p.relative ? 'Enough to survive, but far behind the others: relatively poor.' : 'Above both lines.'} Now raise ONLY the median: the family can become relatively poor without losing a cent. <span className="text-muted">Invented numbers, in thousands.</span></p>
    </div>
  )
}

export function RungLab() {
  const [r, setR] = useState(4)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`rung ${r + 1}, health ${Math.round(health(r))}`}>{Array.from({ length: 10 }, (_, i) => <rect key={i} x={20 + i * 49} y={190 - health(i) * 1.6} width="40" height={health(i) * 1.6} rx="6" className={`learn-move ${i === r ? 'fill-tint-5' : 'fill-tint-12'}`} opacity={i === r ? 1 : 0.4} />)}<text x={40 + r * 49} y={182 - health(r) * 1.6} textAnchor="middle" style={{ fontSize: 26 }}>{['🤒', '😷', '😕', '🙂', '🙂', '🙂', '😀', '😀', '😀', '😀'][r]}</text><text x="20" y="206" className={small}>lowest rung</text><text x="500" y="206" textAnchor="end" className={small}>highest rung</text></svg>
      <Slider label="Rung" value={r + 1} min={1} max={10} step={1} onChange={(v) => setR(v - 1)} color={5} />
      <p className={note}>It isn’t “poor: ill, rest: healthy”. <b>Every rung</b> is a bit healthier than the one below, on average. The steps are largest at the bottom. It’s a correlation with many paths, and illness can also make people poor. <span className="text-muted">Typical shape, invented scale.</span></p>
    </div>
  )
}

export function FlowTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Where are the children at 40? Percent. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Parents in', 'Lower third', 'Middle third', 'Upper third'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{FLOW.map((t) => <tr key={t.from} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.from}</th><td className="px-1 py-1.5">{t.low}</td><td className="px-1 py-1.5">{t.mid}</td><td className="px-1 py-1.5">{t.top}</td></tr>)}</tbody></table>
    </figure>
  )
}
