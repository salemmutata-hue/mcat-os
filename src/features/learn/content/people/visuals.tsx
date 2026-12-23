import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { AGING, dependency, EVENT_AGES, FOUR, JOBS, RACE } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const AgingLab = () => <SortLab label="Voice" cards={AGING} options={['Activity', 'Continuity', 'Disengagement', 'Life course', 'Age stratification']} />
export const FourLab = () => <SortLab label="Card" cards={FOUR} options={['Sex', 'Gender identity', 'Gender expression', 'Gender role', 'Sexual orientation']} />
export const RaceLab = () => <SortLab label="Card" cards={RACE} options={['Race', 'Ethnicity', 'Racialization', 'Racial formation']} />

export function CohortSteps({ step }: { step: number }) {
  const old = step >= 2
  return (
    <Frame say={['three birth years, three ages', 'one crisis hits all at the same time', 'thirty years later: the mark remains, each its own', 'so: is it AGE, or the birth YEAR?'][step]} h={280}>
      {step === 1 && <text x="260" y="58" textAnchor="middle" className="learn-in" style={{ fontSize: 48 }}>⚡</text>}
      {EVENT_AGES.map((p, i) => (
        <g key={p.who} opacity={old && i === 2 ? 0.25 : 1} className="learn-move"><Person x={100 + i * 160} y={160} c={['fill-tint-4', 'fill-tint-5', 'fill-tint-2'][i]} s={(old ? [1.6, 1.6, 1.6] : [0.95, 1.6, 1.6])[i]} /><text x={100 + i * 160} y="212" textAnchor="middle" className={label}>{p.age + (old ? 30 : 0)} years</text><text x={100 + i * 160} y="232" textAnchor="middle" className={small}>{old ? ['“I hate being alone”', '“I save every cent”', ''][i] : step === 1 ? p.feels : p.who}</text></g>
      ))}
      {step === 3 && <text x="260" y="46" textAnchor="middle" className={`learn-in ${label}`}>a cohort carries its history with it</text>}
    </Frame>
  )
}

export function DependLab() {
  const [y, setY] = useState(20), [o, setO] = useState(15)
  const w = 100 - y - o, d = dependency(y, w, o)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${Math.round(d)} dependents per 100 of working age`}>{Array.from({ length: 100 }, (_, i) => <circle key={i} cx={30 + (i % 20) * 24.2} cy={28 + Math.floor(i / 20) * 25} r="9" className={`learn-move ${i < y ? 'fill-tint-4' : i < y + w ? 'fill-tint-5' : 'fill-tint-2'}`} />)}<text x="14" y="160" className={small}>orange: under 15 · green: 15 to 64 · purple: over 64</text></svg>
      <Slider label="Under 15" value={y} min={5} max={45} step={5} unit="%" onChange={setY} color={4} /><Slider label="Over 64" value={o} min={0} max={35} step={5} unit="%" onChange={setO} color={2} />
      <p className={note}><b>Dependency ratio:</b> ({y} + {o}) ÷ {w} × 100 = <b>{Math.round(d)}</b> for every 100 people of working age. Only age counts, not whether somebody really works.</p>
    </div>
  )
}

export function MadeSteps({ step }: { step: number }) {
  const s = [['👠', 'Europe, 1600s: high heels are for noble MEN'], ['💻', '1940s: programming counts as women’s work'], ['👨‍💻', '1980s: suddenly it’s “for boys”'], ['🤷', 'the shoe and the code never changed. The rules did.']][step]
  return <Frame say={s[1]} h={260}><text key={step} x="260" y="160" textAnchor="middle" className="learn-in" style={{ fontSize: 110 }}>{s[0]}</text></Frame>
}

export function BoxSteps({ step }: { step: number }) {
  const n = [3, 5, 4][Math.min(step, 2)]
  return (
    <Frame say={['a form with three boxes', 'thirty years on: other boxes. The same person!', 'another country: other boxes again', 'the boxes are made by people, and still decide a lot'][step]} h={280}>
      {Array.from({ length: n }, (_, i) => { const x = 260 + (i - (n - 1) / 2) * (430 / n), on = i === [0, 2, 3][Math.min(step, 2)]; return <g key={`${step}${i}`} className="learn-in"><rect x={x - 32} y="60" width="64" height="64" rx="10" strokeWidth="4" className={on ? 'fill-tint-6-soft stroke-tint-6' : 'fill-tint-12-soft stroke-tint-12'} />{on && <text x={x} y="106" textAnchor="middle" style={{ fontSize: 38 }}>✔️</text>}</g> })}
      <Person x={260} y={210} c="fill-tint-4" s={1.7} />
      {step === 3 && <text x="440" y="210" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>🏦🏥</text>}
    </Frame>
  )
}

const BARS = [{ id: 'color', t: 'minority', w: 3, c: 'fill-tint-1' }, { id: 'move', t: 'immigrant', w: 4, c: 'fill-tint-4' }]
export function CrossLab() {
  const [on, setOn] = useState<string[]>([])
  const both = on.length === 2, sum = 6 + BARS.filter((b) => on.includes(b.id)).reduce((s, b) => s + b.w, 0) + (both ? 6 : 0)
  let x = 14 + 6 * 24
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{BARS.map((b) => <button key={b.id} type="button" aria-pressed={on.includes(b.id)} onClick={() => setOn(on.includes(b.id) ? on.filter((i) => i !== b.id) : [...on, b.id])} className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${on.includes(b.id) ? 'border-tint-5 bg-tint-5-soft text-ink' : 'border-line text-muted'}`}>{on.includes(b.id) ? '✓' : '+'} {b.t}</button>)}</div>
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`${sum} weeks to the first job`}><rect x="14" y="30" width={6 * 24} height="38" rx="6" className="fill-tint-5" />{BARS.filter((b) => on.includes(b.id)).map((b) => { const r = <rect key={b.id} x={x} y="30" width={b.w * 24} height="38" rx="6" className={`learn-in ${b.c}`} />; x += b.w * 24; return r })}{both && <rect x={x} y="30" width={6 * 24} height="38" rx="6" className="learn-in fill-tint-7" />}<text x="14" y="94" className={label}>{sum} weeks until the first job</text></svg>
      <p className={note}>{both ? 'Red: MORE than the sum. Where two roads cross, there’s a danger that neither road has alone. That’s intersectionality.' : 'Now switch on both.'} <span className="text-muted">Made-up numbers.</span></p>
    </div>
  )
}

export function JobTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Weeks until the first job, equal training. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Weeks (mean)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{JOBS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.w}</td></tr>)}</tbody></table>
    </figure>
  )
}
