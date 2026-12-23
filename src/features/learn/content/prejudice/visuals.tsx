import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { CUSTOMS, iat, ROOTS, STIGMA, TFD, WORK } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const ThinkLab = () => <SortLab label="Case" cards={TFD} options={['Stereotype', 'Prejudice', 'Discrimination']} />
export const RootLab = () => <SortLab label="Case" cards={ROOTS} options={['Power and class', 'Emotion', 'Cognition']} />
export const StigmaLab = () => <SortLab label="Case" cards={STIGMA} options={['Social stigma', 'Self-stigma']} />

export function SpeedLab() {
  const [k, setK] = useState(6)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${iat(k, true)} and ${iat(k, false)} milliseconds`}>
        {[true, false].map((fit, i) => { const t = iat(k, fit); return <g key={i}><text x="12" y={34 + i * 62} className={small}>{fit ? 'One key for “blue + good”, one for “red + bad”' : 'One key for “blue + bad”, one for “red + good”'}</text><rect x="12" y={42 + i * 62} width={t * 0.42} height="26" rx="10" className={`learn-move ${fit ? 'fill-tint-5' : 'fill-tint-7'}`} /><text x={22 + t * 0.42} y={61 + i * 62} className={label}>{t} ms</text></g> })}
      </svg>
      <Slider label="How strongly “blue” and “good” are linked in memory" value={k} min={0} max={10} step={1} onChange={setK} color={5} />
      <p className={note}>{k === 0 ? 'No link: both ways are equally fast.' : `The pairing that goes against the habit takes ${iat(k, false) - iat(k, true)} ms longer.`} That’s the idea behind the <b>Implicit Association Test</b>: it doesn’t ask, it times. It shows a learned link, not proof of what someone will do. <span className="text-muted">Example numbers.</span></p>
    </div>
  )
}

export function GoatSteps({ step }: { step: number }) {
  return (
    <Frame say={['the factory closes', 'frustration, but the cause is far away', 'someone points at a small group', 'the anger lands there', 'nothing is solved'][step]} h={280}>
      <text x="70" y="96" textAnchor="middle" style={{ fontSize: 60 }} opacity={step === 0 || step === 4 ? 1 : 0.35}>🏭</text><path d="M40 42 L100 100 M100 42 L40 100" strokeWidth="7" strokeLinecap="round" className="stroke-tint-7" />
      {[0, 1, 2, 3, 4].map((i) => <Person key={i} x={150 + (i % 3) * 52 + (i > 2 ? 26 : 0)} y={i > 2 ? 206 : 150} c="fill-tint-1" />)}<text x="202" y="246" textAnchor="middle" className={small}>blues</text>
      {[0, 1].map((i) => <Person key={i} x={420 + i * 50} y={180} c="fill-tint-7" />)}<text x="446" y="222" textAnchor="middle" className={small}>reds</text>
      {step >= 1 && <text x="202" y="90" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>😡</text>}
      {step === 1 && <g className="learn-in"><path d="M172 84 H116" strokeWidth="5" strokeDasharray="6 8" className="stroke-ink" /><text x="300" y="60" textAnchor="middle" className={small}>can’t get at it</text></g>}
      {step >= 2 && step < 4 && <path key={step} d="M312 150 H384 m-14 -11 l14 11 l-14 11" fill="none" strokeWidth={step === 3 ? 13 : 5} strokeLinecap="round" className="learn-in stroke-tint-4" />}{step === 2 && <text x="348" y="126" textAnchor="middle" className={`learn-in ${label}`}>“them!”</text>}{step === 3 && <text x="446" y="126" textAnchor="middle" className={`learn-in ${label}`}>scapegoat</text>}
      {step === 4 && <text x="340" y="60" textAnchor="middle" className={`learn-in ${label}`}>the factory is still closed</text>}
    </Frame>
  )
}

export function AlikeLab() {
  const [me, setMe] = useState('blue')
  const F = ['😀', '🤓', '😴', '😎', '🥳', '🤔'], row = (mine: boolean, y: number, c: string, t: string) => <g><text x="14" y={y - 34} className={label}>{t}</text>{F.map((f, i) => <g key={i}><circle cx={60 + i * 80} cy={y} r="27" className={c} /><text x={60 + i * 80} y={y + 11} textAnchor="middle" style={{ fontSize: 32 }}>{mine ? f : '😐'}</text></g>)}</g>
  return (
    <div className="space-y-3">
      <Chips label="Your team" value={me} onChange={setMe} options={[{ id: 'blue', label: 'you’re blue', color: 1 }, { id: 'red', label: 'you’re red', color: 7 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Seen by a ${me} player`}>{row(me === 'blue', 62, 'fill-tint-1', me === 'blue' ? 'blues: “we’re all different”' : 'blues: “they’re all the same”')}{row(me === 'red', 170, 'fill-tint-7', me === 'red' ? 'reds: “we’re all different”' : 'reds: “they’re all the same”')}</svg>
      <p className={note}>The people haven’t changed, only where you stand. <b>Out-group homogeneity:</b> the others seem all alike. Along with it goes <b>in-group bias</b>: your own get the benefit of the doubt.</p>
    </div>
  )
}

export function CustomLab() {
  const [i, setI] = useState('0'), [v, setV] = useState('e')
  const c = CUSTOMS[+i]
  return (
    <div className="space-y-3">
      <Chips label="Custom" value={i} onChange={setI} options={CUSTOMS.map((x, k) => ({ id: String(k), label: x.icon, color: 6 }))} /><p className="text-ink">{c.what}</p>
      <Chips label="Glasses" value={v} onChange={setV} options={[{ id: 'e', label: 'ethnocentric glasses', color: 7 }, { id: 'r', label: 'relativist glasses', color: 5 }]} />
      <div key={i + v} className={`learn-in rounded-3xl p-5 ${v === 'e' ? 'bg-tint-7-soft' : 'bg-tint-5-soft'}`}><p className="text-3xl">{c.icon} {v === 'e' ? '😤' : '🤝'}</p><p className="mt-2 text-lg font-semibold text-ink">{v === 'e' ? c.ethno : c.rel}</p><p className="mt-1 text-sm text-ink">{v === 'e' ? 'Measured by one’s OWN culture.' : 'Understood from INSIDE that culture. That doesn’t mean you have to approve of everything.'}</p></div>
    </div>
  )
}

export function WorkTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Means before and after three months. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Teams', 'Dislike before', 'after', 'Sorting gap before (ms)', 'after'].map((t, i) => <th key={i} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{WORK.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.a}</td><td className="px-1 py-1.5">{t.b}</td><td className="px-1 py-1.5">{t.g0}</td><td className="px-1 py-1.5">{t.g1}</td></tr>)}</tbody></table>
    </figure>
  )
}
