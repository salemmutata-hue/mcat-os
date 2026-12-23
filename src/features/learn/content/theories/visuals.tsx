import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { LENSES, MACHINE, stays, STUDIES, tension, worth, ZOOM } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>
const TINT = ['fill-tint-1', 'fill-tint-3', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2', 'fill-tint-7']

export const FunctionLab = () => <SortLab label="Effect" cards={MACHINE} options={['Manifest function', 'Latent function', 'Dysfunction']} />

export function ZoomLab() {
  const [i, setI] = useState(0)
  const z = ZOOM[i], n = [2, 12, 48, 140][i], s = [2, 0.85, 0.44, 0.25][i], cols = [2, 6, 12, 20][i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={z.who}>{Array.from({ length: n }, (_, k) => { const rows = Math.ceil(n / cols), x = 260 + ((k % cols) - (cols - 1) / 2) * (440 / Math.max(cols, 3)), y = 116 + (Math.floor(k / cols) - (rows - 1) / 2) * (190 / Math.max(rows, 2)); return <Person key={`${i}-${k}`} x={x} y={y + 8 * s} c={TINT[(k * 5) % 6]} s={s} /> })}</svg>
      <Slider label="Zoom out" value={i + 1} min={1} max={4} step={1} onChange={(v) => setI(v - 1)} color={1} />
      <p className={note}><b>{z.level === 'micro' ? 'Microsociology' : 'Macrosociology'}:</b> {z.who}. {z.ask}</p>
    </div>
  )
}

export function BodySteps({ step }: { step: number }) {
  const say = ['society as a body', 'every institution is an organ', 'one organ falls ill', 'the others adjust until it balances again'][step]
  const O = [['family', 260, 60], ['school', 190, 112], ['economy', 330, 112], ['medicine', 216, 192], ['state', 304, 192]] as const
  return <Frame say={say} h={280}><circle cx="260" cy="130" r="118" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" />{O.map(([n, x, y], i) => { const ill = step === 2 && i === 1, small2 = step === 3 && i === 1; return <g key={n} opacity={step === 0 ? 0.3 : 1}>{O.slice(i + 1).map(([m, a, b]) => <path key={m} d={`M${x} ${y} L${a} ${b}`} strokeWidth="3" className="stroke-tint-12" opacity=".4" />)}<circle cx={x} cy={y} r={small2 ? 30 : step === 3 && (i === 0 || i === 4) ? 43 : 36} strokeDasharray={ill ? '8 7' : undefined} strokeWidth="5" className={`learn-move ${ill ? 'fill-tint-12-soft stroke-tint-7' : `${TINT[i]} stroke-surface`}`} /><text x={x} y={y + 5} textAnchor="middle" className={ill ? small : mark}>{n}</text></g> })}</Frame>
}

export function CakeLab() {
  const [s, setS] = useState(70)
  const t = tension(s), a = (s / 100) * 2 * Math.PI, x = 150 + 78 * Math.sin(a), y = 105 - 78 * Math.cos(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`tension ${t} of 10`}><circle cx="150" cy="105" r="78" className="fill-tint-1" /><path d={`M150 105 V27 A78 78 0 ${s > 50 ? 1 : 0} 1 ${x} ${y} Z`} className="fill-tint-4" />{Array.from({ length: 10 }, (_, k) => <rect key={k} x={290 + k * 20} y={150 - k * 9} width="15" height={22 + k * 9} rx="4" className={k < t ? 'fill-tint-7' : 'fill-tint-12-soft'} />)}<text x="390" y="196" textAnchor="middle" className={small}>tension</text><text x="290" y="46" className={small}>orange: the top quarter</text><text x="290" y="68" className={small}>blue: everyone else</text></svg>
      <Slider label="Share of the top quarter" value={s} min={25} max={95} step={5} unit="%" onChange={setS} color={4} />
      <p className={note}>{t < 2 ? 'A quarter of the people, about a quarter of the cake. Little reason to fight.' : t < 6 ? 'The ones below notice. Unions, protests, new laws.' : 'So lopsided that change is in the air. For conflict theory, this is the engine of history.'} <span className="text-muted">A picture of the idea, not a measurement.</span></p>
    </div>
  )
}

const SIGNS = [{ id: '👍', a: ['a friend in Chicago', '“Great!”'], b: ['a diver under water', '“I want to go up!”'] }, { id: '🥼', a: ['a trusting patient', '“I’m in good hands.”'], b: ['a frightened child', '“That means a shot.”'] }, { id: '🌹', a: ['someone in love', '“You mean a lot to me.”'], b: ['a mourner', '“Farewell.”'] }]
export function MeaningLab() {
  const [i, setI] = useState(0)
  const s = SIGNS[i]
  return (
    <div className="space-y-3">
      <Chips label="Symbol" value={String(i)} onChange={(v) => setI(+v)} options={SIGNS.map((x, k) => ({ id: String(k), label: x.id, color: [6, 1, 3][k] }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${s.a.join(': ')} ${s.b.join(': ')}`}><text x="260" y="116" textAnchor="middle" style={{ fontSize: 58 }}>{s.id}</text><Person x={90} y={140} c="fill-tint-1" s={1.4} /><Person x={430} y={140} c="fill-tint-3" s={1.4} /><text x="118" y="48" textAnchor="middle" className={label}>{s.a[1]}</text><text x="402" y="48" textAnchor="middle" className={label}>{s.b[1]}</text><text x="90" y="204" textAnchor="middle" className={small}>{s.a[0]}</text><text x="430" y="204" textAnchor="middle" className={small}>{s.b[0]}</text></svg>
      <p className={note}>The thing is the same. The <b>meaning</b> arises between people, and they act on it.</p>
    </div>
  )
}

export function MoneySteps({ step }: { step: number }) {
  const b = [100, 100, 40, 0][step], say = ['a piece of paper with a number on it', 'everyone accepts it: it’s money', 'fewer and fewer believe in it', 'nobody does: paper again'][step]
  return <Frame say={say} h={250}><rect x="190" y="36" width="140" height="66" rx="8" strokeWidth="5" className={`learn-move ${step === 1 ? 'fill-tint-5' : 'fill-tint-5-soft'} stroke-tint-5`} opacity={step === 3 ? 0.4 : 1} /><text x="260" y="78" textAnchor="middle" className={step === 1 ? 'fill-surface text-[24px] font-bold' : 'fill-ink text-[24px] font-bold'}>20</text>{Array.from({ length: 10 }, (_, k) => { const yes = step > 0 && k * 10 < worth(b); return <g key={k}><Person x={44 + k * 48} y={190} c={yes ? 'fill-tint-5' : 'fill-tint-12'} s={0.85} o={yes ? 1 : 0.45} />{yes && <text x={44 + k * 48} y="136" textAnchor="middle" className="learn-in fill-tint-5 text-[15px] font-bold">✓</text>}</g> })}</Frame>
}

export function CostLab() {
  const [r, setR] = useState(7)
  const [c, setC] = useState(3)
  const [o, setO] = useState(2)
  const ok = stays(r, c, o)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={ok ? 'stays' : 'leaves'}><g className="learn-move" style={{ transform: `rotate(${Math.max(-12, Math.min(12, (c + o - r) * 2.4))}deg)`, transformOrigin: '260px 90px' }}><path d="M90 90 H430" strokeWidth="9" strokeLinecap="round" className="stroke-tint-12" /><rect x={125 - r * 5} y={84 - 6 - r * 5} width={r * 10} height={r * 5 + 6} rx="8" className="fill-tint-5" /><rect x={395 - 50} y={84 - c * 6} width="46" height={c * 6} rx="6" className="fill-tint-7" /><rect x={395 + 4} y={84 - o * 6} width="46" height={o * 6} rx="6" className="fill-tint-1" /></g><path d="M260 94 L286 144 H234 Z" className="fill-tint-12" /><text x="125" y="160" textAnchor="middle" className={small}>rewards</text><text x="395" y="160" textAnchor="middle" className={small}>costs + what else is on offer</text></svg>
      <Slider label="Rewards: fun, help, status" value={r} min={0} max={10} step={1} onChange={setR} color={5} />
      <Slider label="Costs: time, quarrels, money" value={c} min={0} max={10} step={1} onChange={setC} color={7} />
      <Slider label="The best alternative" value={o} min={0} max={10} step={1} onChange={setO} color={1} />
      <p className={note}>{ok ? 'The friendship pays off. They stay.' : 'Something else pays off more. They leave.'} <span className="text-muted">How exchange theory sees relationships, not advice for yours.</span></p>
    </div>
  )
}

export function LensLab() {
  const [id, setId] = useState<string>(LENSES[0].id)
  const l = LENSES.find((x) => x.id === id)!, i = LENSES.indexOf(l)
  return (
    <div className="space-y-3">
      <Chips label="Glasses" value={id} onChange={setId} options={LENSES.map((x, k) => ({ id: x.id, label: x.id, color: [1, 3, 5, 4, 2, 7][k] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`the hospital through ${id}`}><rect x="190" y="40" width="140" height="104" rx="8" className="fill-surface stroke-tint-12" strokeWidth="5" /><path d="M260 54 v26 m-13 -13 h26" strokeWidth="9" className="stroke-tint-7" />{[206, 290].map((x) => <rect key={x} x={x} y="96" width="24" height="20" rx="3" className="fill-tint-1" />)}<rect x="246" y="108" width="28" height="36" className="fill-tint-12" /><g className={['stroke-tint-1', 'stroke-tint-3', 'stroke-tint-5', 'stroke-tint-4', 'stroke-tint-2', 'stroke-tint-7'][i]} fill="none" strokeWidth="9"><circle cx="196" cy="90" r="58" /><circle cx="324" cy="90" r="58" /><path d="M254 86 q6 -8 12 0 M138 84 l-60 -24 M382 84 l60 -24" /></g><g opacity=".14"><circle cx="196" cy="90" r="56" className={TINT[[0, 1, 2, 3, 4, 5][i]]} /><circle cx="324" cy="90" r="56" className={TINT[i]} /></g></svg>
      <p className={note}><b>{l.ask}</b> {l.see} <span className="text-muted">Level: {l.level}.</span></p>
    </div>
  )
}

export function StudyTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Four studies of schools. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{STUDIES.map((s) => <tr key={s.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left align-top">{s.id}</th><td className="px-1 py-1.5">{s.does}</td></tr>)}</tbody></table>
    </figure>
  )
}
