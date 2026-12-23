import { useState, type ReactNode } from 'react'
import { SortLab } from '../../SortLab'
import { CATH, HURDLES, reach, WHY } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const WhyLab = () => <SortLab label="Case" cards={WHY} options={['Access', 'Bias in treatment', 'Research gap', 'Norms']} />

export function HurdleLab() {
  const [on, setOn] = useState<string[]>([])
  const n = Math.round(reach(on))
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{HURDLES.map((c) => <button key={c.id} type="button" aria-pressed={on.includes(c.id)} onClick={() => setOn(on.includes(c.id) ? on.filter((i) => i !== c.id) : [...on, c.id])} className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${on.includes(c.id) ? 'border-tint-7 bg-tint-7-soft text-ink' : 'border-line text-muted'}`}>{c.icon} {c.id}</button>)}</div>
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${n} of 100 get good care`}>{Array.from({ length: 100 }, (_, i) => <circle key={i} cx={24 + (i % 20) * 21} cy={26 + Math.floor(i / 20) * 24} r="8" className={`learn-move ${i < n ? 'fill-tint-5' : 'fill-tint-12'}`} opacity={i < n ? 1 : 0.35} />)}<text x="480" y="86" textAnchor="middle" style={{ fontSize: 46 }}>🏥</text></svg>
      <p className={note}><b>{n} of 100</b> who need it get good care. {on.length === 0 ? 'Put hurdles in the way.' : `What helps: ${HURDLES.filter((x) => on.includes(x.id)).map((x) => x.fix).join('; ')}.`} <span className="text-muted">Invented numbers.</span></p>
    </div>
  )
}

export function HeartSteps({ step }: { step: number }) {
  const s = [['🚹', '“pressure in the chest, left arm!”'], ['🚺', 'nausea, short of breath, back pain. Sometimes chest pain too'], ['🤔', 'studies long looked mainly at men: “atypical”'], ['⏳', 'recognized later, treated later'], ['📋', 'a checklist for ALL makes the gap smaller']][step]
  return (
    <Frame say={s[1]} h={260}>
      <text x="170" y="150" textAnchor="middle" style={{ fontSize: 100 }}>❤️‍🩹</text><text key={step} x="350" y="148" textAnchor="middle" className="learn-in" style={{ fontSize: 86 }}>{s[0]}</text>
    </Frame>
  )
}

export function DoorsSteps({ step }: { step: number }) {
  const n = [6, 5, 3, 2, 6][step]
  return (
    <Frame say={['six people have the same symptom', 'who can pay?', 'who gets there, and in time?', 'who is understood and believed?', 'take the hurdles away, not the patients'][step]} h={270}>
      {[190, 280, 370].map((x, i) => <g key={x} opacity={step === 4 ? 0.25 : step >= i + 1 ? 1 : 0.35}><rect x={x} y="50" width="16" height="160" rx="4" className={['fill-tint-4', 'fill-tint-1', 'fill-tint-2'][i]} /><text x={x + 8} y="38" textAnchor="middle" style={{ fontSize: 26 }}>{['💳', '🚌', '💬'][i]}</text></g>)}
      {[0, 1, 2, 3, 4, 5].map((i) => { const go = i < n, x = go ? [60, 235, 325, 415, 415][step] : i === 5 ? 60 : i >= 3 ? 235 : 325; return <g key={i} className="learn-move" style={{ transform: `translate(${x + (i % 2) * 34 - 6}px, ${100 + Math.floor(i / 2) * 50}px)` }} opacity={go ? 1 : 0.35}><Person x={0} y={0} c={go ? 'fill-tint-5' : 'fill-tint-12'} s={0.8} /></g> })}
      <text x="492" y="140" textAnchor="middle" style={{ fontSize: 34 }}>🏥</text>
      <text x="260" y="232" textAnchor="middle" className={small}>{n} of 6 get through</text>
    </Frame>
  )
}

export function CathTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Treated in time (%), same diagnosis. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Year', 'Men', 'Women'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CATH.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.men}</td><td className="px-1 py-1.5">{t.women}</td></tr>)}</tbody></table>
    </figure>
  )
}
