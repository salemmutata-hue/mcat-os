import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { dissonance, EFFICACY, EXAM, FACTORS, persuade, PUSH, TRICKS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const FactorLab = () => <SortLab label="Factor" cards={FACTORS} options={['Source', 'Message', 'Target', 'Social factors']} />
export const TrickLab = () => <SortLab label="Request" cards={TRICKS} options={['Foot in the door', 'Door in the face', 'Low ball']} />
export const EfficacyLab = () => <SortLab label="Where does “I can” come from?" cards={EFFICACY} options={['Own success', 'Seeing others', 'Encouragement', 'Body signals']} />

export function AdLab() {
  const [i, setI] = useState('yes'), [s, setS] = useState('strong'), [f, setF] = useState('yes')
  const inv = i === 'yes', r = persuade(inv, s === 'strong', f === 'yes'), bar = (v: number, y: number, t: string) => <g><text x="14" y={y + 20} className={label}>{t}</text><rect x="170" y={y} width="330" height="28" rx="10" className="fill-tint-12-soft" /><rect x="170" y={y} width={v * 33} height="28" rx="10" className={`learn-move ${v >= 5 ? 'fill-tint-5' : 'fill-tint-7'}`} /><path d={`M335 ${y - 4} V${y + 32}`} strokeWidth="3" className="stroke-ink" /></g>
  return (
    <div className="space-y-3">
      <Chips label="Viewer" value={i} onChange={setI} options={[{ id: 'yes', label: '🔍 needs a laptop, has time', color: 1 }, { id: 'no', label: '🥱 doesn’t need one, is tired', color: 4 }]} />
      <Chips label="Arguments" value={s} onChange={setS} options={[{ id: 'strong', label: 'strong arguments', color: 5 }, { id: 'weak', label: 'weak arguments', color: 7 }]} />
      <Chips label="Star" value={f} onChange={setF} options={[{ id: 'yes', label: '✨ with a star', color: 6 }, { id: 'no', label: 'without a star', color: 12 }]} />
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`now ${r.now.toFixed(1)}, later ${r.later.toFixed(1)}`}>{bar(r.now, 18, 'right after the ad')}{bar(r.later, 70, 'four weeks later')}<text x="335" y="120" textAnchor="middle" className={small}>line: attitude before</text></svg>
      <p className={note}><b>{inv ? 'Central route.' : 'Peripheral route.'}</b> {inv ? 'What counts is the ARGUMENT. Weak ones even backfire. The change lasts.' : 'The star counts, the argument hardly does. Four weeks later little is left.'} <span className="text-muted">A simple model, not measured values.</span></p>
    </div>
  )
}

export function TriLab() {
  const [k, setK] = useState('0')
  const p = PUSH[+k], P = [[260, 50], [110, 200], [410, 200]] as const
  return (
    <div className="space-y-3">
      <Chips label="Push here" value={k} onChange={setK} options={PUSH.map((x, i) => ({ id: String(i), label: x.id, color: [2, 4, 5][i] }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Push at ${p.id}`}>
        {[[0, 1], [0, 2], [1, 2]].map(([a, b]) => { const hot = a === +k || b === +k; return <path key={`${a}${b}`} d={`M${P[a][0]} ${P[a][1]} L${P[b][0]} ${P[b][1]}`} strokeWidth={hot ? 9 : 3} className={`learn-move ${hot ? 'stroke-tint-6' : 'stroke-line'}`} /> })}
        {P.flatMap((a, i) => P.map((b, j) => { if (i === j) return null; const t = (Math.atan2(a[1] - b[1], a[0] - b[0]) * 180) / Math.PI; return <path key={`${i}-${j}`} d="M-44 0 l-20 -12 v24 z" transform={`translate(${a[0]} ${a[1]}) rotate(${t})`} className={i === +k || j === +k ? 'fill-tint-6' : 'fill-tint-12'} /> }))}
        {PUSH.map((x, i) => <g key={x.id}><circle cx={P[i][0]} cy={P[i][1]} r={i === +k ? 42 : 34} className={`learn-move ${['fill-tint-2-soft stroke-tint-2', 'fill-tint-4-soft stroke-tint-4', 'fill-tint-5-soft stroke-tint-5'][i]}`} strokeWidth="5" /><text x={P[i][0]} y={P[i][1] + 11} textAnchor="middle" style={{ fontSize: 32 }}>{x.icon}</text><text x={i === 0 ? 316 : P[i][0]} y={i === 0 ? 56 : 144} textAnchor={i === 0 ? 'start' : 'middle'} className={label}>{x.id}</text></g>)}
      </svg>
      <p className={note}><b>{p.what}</b> {p.then} Then it goes on around the triangle.</p>
    </div>
  )
}

export function DoorSteps({ step }: { step: number }) {
  const open = [0, 14, 14, 46, 14][step]
  return (
    <Frame say={['big wish: a huge sign in the garden', 'first a tiny request: a small sticker', '“sure!” And: “I’m someone who helps”', 'two weeks later: the huge sign', 'or the other way round: the huge wish first, then the small one'][step]} h={280}>
      <rect x="290" y="40" width="190" height="200" rx="8" className="fill-tint-4-soft" /><text x="386" y="100" textAnchor="middle" style={{ fontSize: 40 }} opacity={step === 3 ? 1 : 0}>🧑‍🌾</text>
      <g className="learn-move" style={{ transform: `translate(${open * 1.6}px, 0)` }}><rect x="330" y="52" width="110" height="188" rx="6" className="fill-tint-2" opacity=".92" /><circle cx="344" cy="150" r="6" className="fill-surface" /></g>
      <Person x={150} y={200} c="fill-tint-1" s={1.8} /><g key={step} className="learn-in"><text x="236" y={step === 3 ? 140 : 150} textAnchor="middle" style={{ fontSize: step === 0 || step === 3 ? 70 : 34 }}>{step === 0 || step === 3 ? '🪧' : step === 4 ? '🏷️' : '🏷️'}</text></g>
      {step === 4 && <g className="learn-in"><text x="60" y="96" textAnchor="middle" style={{ fontSize: 50 }} opacity=".5">🪧</text><text x="60" y="60" textAnchor="middle" style={{ fontSize: 26 }}>❌</text></g>}
      <text x="150" y="110" textAnchor="middle" className={small}>{['no chance yet', 'please?', 'thank you!', 'and this one?', 'then just this?'][step]}</text>
    </Frame>
  )
}

export function PayLab() {
  const [d, setD] = useState(1)
  return (
    <div className="space-y-3">
      <Chart title="“Tell the next one it was fun!”" xLabel="dollars for the lie" yLabel="attitude change" x={[0, 25]} y={[0, 7]} vLines={[{ at: d }]} series={[{ id: 'd', label: 'afterwards you find it more fun yourself', tint: 2, points: sample(dissonance, 0, 25, 100) }]} />
      <Slider label="Pay" value={d} min={1} max={25} step={1} unit=" $" onChange={setD} color={2} />
      <p className={note}>{d <= 4 ? '“I lied for a mere dollar? I’m not like that. It must have been a bit of fun.” The belief gives way.' : d < 14 ? 'A bit of an excuse, a bit of a change.' : '“I lied, but I was well paid.” Excuse enough. The belief stays: boring.'} <span className="text-muted">Typical shape after Festinger and Carlsmith ($1 and $20), not their numbers.</span></p>
    </div>
  )
}

export function ExamTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Agreement, 0 to 10 (before: 5). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['The exam', 'Arguments', 'Text by a pupil', 'Text by a professor'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{EXAM.map((t) => <tr key={t.rel + t.arg} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.rel}</th><td className="px-1 py-1.5">{t.arg}</td><td className="px-1 py-1.5">{t.x}</td><td className="px-1 py-1.5">{t.y}</td></tr>)}</tbody></table>
    </figure>
  )
}
