import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { closed, KINDS, MAIL, merton } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const KindLab = () => <SortLab label="Case" cards={KINDS} options={['Individual', 'Institutional', 'Side-effect', 'Past-in-present']} />

export function MertonLab() {
  const [f, setF] = useState('no'), [a, setA] = useState('yes')
  const r = merton(f === 'yes', a === 'yes')
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Is there prejudice (a feeling)?</p><Chips label="Is there prejudice?" value={f} onChange={setF} options={[{ id: 'yes', label: 'yes', color: 7 }, { id: 'no', label: 'no', color: 5 }]} />
      <p className="text-sm font-semibold text-ink">Is there discrimination (an act)?</p><Chips label="Is there discrimination?" value={a} onChange={setA} options={[{ id: 'yes', label: 'yes', color: 7 }, { id: 'no', label: 'no', color: 5 }]} />
      <div key={r.t} className={`learn-in rounded-3xl p-5 text-center ${a === 'yes' ? 'bg-tint-7-soft' : 'bg-tint-5-soft'}`}><p className="text-5xl">{r.e}</p><p className="mt-2 text-lg font-bold text-ink">{r.t}</p><p className="mt-1 text-ink">{r.say}</p></div>
    </div>
  )
}

export function RuleSteps({ step }: { step: number }) {
  return (
    <Frame say={['1960: reds aren’t admitted to the blue school', '1970: the ban is lifted. All fair now?', 'the bank: “only graduates of the blue school”', 'no job, a poorer district, poorer schools', 'nobody hates anyone, and the gap remains'][step]} h={280}>
      <text x="260" y="90" textAnchor="middle" style={{ fontSize: 60 }}>{step < 2 ? '🏫' : step === 2 ? '🏦' : '🏘️'}</text>
      {[0, 1, 2].map((i) => <Person key={i} x={70 + i * 46} y={190} c="fill-tint-1" s={1.1} />)}{[0, 1, 2].map((i) => <Person key={i} x={360 + i * 46} y={step >= 3 ? 214 : 190} c="fill-tint-7" s={1.1} />)}
      <path d="M160 140 Q200 110 224 96 m-14 0 l14 0 l-5 13" fill="none" strokeWidth="6" className="stroke-tint-5" /><path d="M360 140 Q320 110 296 96" fill="none" strokeWidth="6" strokeDasharray={step === 1 ? '6 8' : undefined} className={step === 1 ? 'stroke-tint-6' : 'stroke-tint-7'} />{step !== 1 && <path d="M312 104 l28 26 m0 -26 l-28 26" strokeWidth="7" strokeLinecap="round" className="learn-in stroke-ink" />}
      <text x="116" y="246" textAnchor="middle" className={small}>blues</text><text x="406" y="250" textAnchor="middle" className={small}>reds</text>
      {step === 4 && <text x="260" y="150" textAnchor="middle" className={`learn-in ${label}`}>🔁 next generation</text>}
    </Frame>
  )
}

export function PowerLab() {
  const [b, setB] = useState(80), [d, setD] = useState(50)
  const c = closed(b, d), row = (n: number, y: number, t: string) => <g><text x="14" y={y - 8} className={label}>{t}: {n} of 20 closed</text>{Array.from({ length: 20 }, (_, i) => <rect key={i} x={14 + i * 25} y={y} width="19" height="38" rx="4" className={`learn-move ${i < n ? 'fill-tint-7' : 'fill-tint-5'}`} />)}</g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${c.red} doors closed to reds, ${c.blue} to blues`}>{row(c.red, 34, 'Doors for reds')}{row(c.blue, 112, 'Doors for blues')}</svg>
      <Slider label="Posts held by blues" value={b} min={0} max={100} step={10} unit="%" onChange={setB} color={1} /><Slider label="Dislike, the SAME on both sides" value={d} min={0} max={100} step={10} unit="%" onChange={setD} color={7} />
      <p className={note}>{b === 50 ? 'Equal power, equal harm.' : d === 0 ? 'Without prejudice power closes no doors here.' : 'Both groups dislike each other equally. But only the one with the POSTS (offices, banks, courts) can close many doors.'} <span className="text-muted">A simple model with invented numbers.</span></p>
    </div>
  )
}

export function MailTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Invitations per 100 applications. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Application', 'Typical blue name', 'Typical red name'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{MAIL.map((t) => <tr key={t.how} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.how}</th><td className="px-1 py-1.5">{t.blue}</td><td className="px-1 py-1.5">{t.red}</td></tr>)}</tbody></table>
    </figure>
  )
}
