import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { FILM, fire, missing, NEEDS, WHICH } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const WhichLab = () => <SortLab label="Case" cards={WHICH} options={['Modeling', 'Vicarious reinforcement', 'Vicarious punishment', 'Own experience']} />

export function DollSteps({ step }: { step: number }) {
  return (
    <Frame say={['an adult hits a big inflatable doll', 'a child is watching', 'then the child is alone with toys', 'it hits the doll, even with the same words', 'after watching a calm adult: far less'][step]} h={280}>
      <g className="learn-move" style={{ transform: `rotate(${step === 0 || step === 1 || step === 3 ? 24 : 0}deg)`, transformOrigin: '300px 220px' }}><ellipse cx="300" cy="158" rx="42" ry="66" className="fill-tint-6" /><circle cx="286" cy="128" r="5" className="fill-surface" /><circle cx="314" cy="128" r="5" className="fill-surface" /><circle cx="300" cy="144" r="8" className="fill-tint-7" /></g>
      <g className="learn-move" opacity={step <= 1 || step === 4 ? 1 : 0}><Person x={step === 4 ? 110 : 190} y={176} c={step === 4 ? 'fill-tint-5' : 'fill-tint-1'} s={2} /></g>{step <= 1 && <text x="244" y="112" textAnchor="middle" style={{ fontSize: 34 }}>💥</text>}
      {step >= 1 && <g key={step} className="learn-in"><Person x={step === 3 ? 214 : 440} y={194} c="fill-tint-4" s={1.3} /><text x={step === 3 ? 214 : 440} y="122" textAnchor="middle" style={{ fontSize: 28 }}>{['', '👀', '🧸', '💥', '🧸'][step]}</text></g>}
      {step === 4 && <text x="110" y="62" textAnchor="middle" className={small}>plays quietly</text>}
    </Frame>
  )
}

export function NeedLab() {
  const [on, setOn] = useState([true, true, false, true])
  const m = missing(on)
  return (
    <div className="space-y-3">
      <p className="text-ink">Someone shows you a dance move. What’s in place? Tap to switch.</p>
      <div className="grid gap-2 sm:grid-cols-2">{NEEDS.map((n, i) => <button key={n.id} type="button" aria-pressed={on[i]} onClick={() => setOn(on.map((x, k) => (k === i ? !x : x)))} className={`min-h-11 rounded-2xl border-2 px-4 py-3 text-left text-ink ${on[i] ? 'border-tint-5 bg-tint-5-soft' : 'border-tint-7 bg-tint-7-soft'}`}><b>{on[i] ? '✓' : '✗'} {n.id}</b><br /><span className="text-sm">{n.q}</span></button>)}</div>
      <p className={note} role="status"><span className="text-2xl">{m < 0 ? '🕺' : '🧍'}</span> {m < 0 ? 'All four: you dance it.' : <><b>It stops at {NEEDS[m].id}.</b> {NEEDS[m].miss}</>}</p>
    </div>
  )
}

export function MirrorLab() {
  const [w, setW] = useState('see')
  const k = w as 'do' | 'see' | 'still'
  return (
    <div className="space-y-3">
      <Chips label="What happens" value={w} onChange={setW} options={[{ id: 'do', label: '✋ you grasp a nut', color: 4 }, { id: 'see', label: '👀 you SEE someone grasp it', color: 1 }, { id: 'still', label: '🥜 there’s just a nut', color: 12 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`motor cell ${fire(k, false)}, mirror cell ${fire(k, true)}`}>{[false, true].map((m, i) => { const f = fire(k, m), n = Math.round(f / 3.2); return <g key={i}><text x="16" y={44 + i * 82} className={label}>{m ? 'mirror cell' : 'ordinary motor cell'}</text><path d={`M16 ${84 + i * 82} H504`} strokeWidth="3" className="stroke-line" />{Array.from({ length: n }, (_, j) => <path key={`${k}${j}`} d={`M${26 + (j * 476) / Math.max(1, n)} ${84 + i * 82} v-26`} strokeWidth="5" className={`learn-in ${m ? 'stroke-tint-1' : 'stroke-tint-4'}`} />)}</g> })}</svg>
      <p className={note}>{w === 'do' ? 'Both fire: you’re moving.' : w === 'see' ? 'You’re sitting still, and yet the mirror cell fires, as if you were grasping the nut yourself.' : 'Neither has anything to say.'} <span className="text-muted">Typical pattern, first measured in macaques. In humans there’s mostly indirect evidence.</span></p>
    </div>
  )
}

export function FilmTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Copied acts per child (0 to 6). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['End of the film', 'Playing freely', 'A sticker for each act shown'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{FILM.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.free}</td><td className="px-1 py-1.5">{t.sticker}</td></tr>)}</tbody></table>
    </figure>
  )
}
