import { useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { CHANNELS, READ, SIGNALS, STAGE, WHY } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

export const StageLab = () => <SortLab label="Scene" cards={STAGE} options={['Front stage', 'Back stage']} />
export const ChannelLab = () => <SortLab label="Signal" cards={CHANNELS} options={['Face', 'Tone of voice', 'Posture', 'Distance', 'Gesture']} />
export const WhyLab = () => <SortLab label="Signal" cards={WHY} options={['Mate', 'Territory', 'Food', 'Alarm', 'Rank', 'Itself']} />

export function CurtainLab() {
  const [k, setK] = useState('open')
  const open = k === 'open'
  return (
    <div className="space-y-3">
      <Chips label="Curtain" value={k} onChange={setK} options={[{ id: 'open', label: '🎭 curtain open: guests are here', color: 7 }, { id: 'shut', label: '🚪 curtain closed: guests are gone', color: 2 }]} />
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label={open ? 'front stage' : 'back stage'}>
        <rect y="222" width="520" height="48" className="fill-tint-4-soft" /><rect x="18" y="20" width="484" height="202" className={open ? 'fill-tint-6-soft' : 'fill-tint-12-soft'} />
        <g key={k} className="learn-in">{open ? <><text x="200" y="170" textAnchor="middle" style={{ fontSize: 90 }}>🧑‍🍳</text><text x="330" y="160" textAnchor="middle" style={{ fontSize: 56 }}>🍽️</text><text x="300" y="78" textAnchor="middle" className={label}>“What a pleasure to see you!”</text></> : <><text x="200" y="170" textAnchor="middle" style={{ fontSize: 90 }}>🥱</text><text x="330" y="170" textAnchor="middle" style={{ fontSize: 56 }}>🧦</text><text x="280" y="78" textAnchor="middle" className={label}>“Finally! My feet!”</text></>}</g>
        <path className="learn-move fill-tint-7" d="M18 14 H258 V222 H18 Z" style={{ transformBox: 'view-box', transformOrigin: '18px 0', transform: `scaleX(${open ? 0.16 : 0.36})` }} /><path className="learn-move fill-tint-7" d="M262 14 H502 V222 H262 Z" style={{ transformBox: 'view-box', transformOrigin: '502px 0', transform: `scaleX(${open ? 0.16 : 0.36})` }} />
        <text x="260" y="252" textAnchor="middle" className={small}>{open ? 'front stage: costume, props, script' : 'back stage: rest, rehearse, be yourself'}</text>
      </svg>
      <p className={note}>{open ? 'Erving Goffman: life is a play. In front of an audience you play the role expected of you.' : 'Nobody’s watching. That isn’t “false” or “true”: both are you.'}</p>
    </div>
  )
}

export function FaceRules() {
  const [k, setK] = useState('0')
  const R = [['alone in the room', '😖', 'The face shows what you feel.'], ['with a stranger or your boss, in a culture that prizes harmony', '🙂', 'A polite smile covers it. The feeling is the same.'], ['with friends, in a culture that prizes openness', '🤬', 'You may show it, even more strongly than you feel it.']] as const
  const r = R[+k]
  return (
    <div className="space-y-3">
      <Chips label="Where" value={k} onChange={setK} options={R.map((x, i) => ({ id: String(i), label: x[0], color: [12, 5, 4][i] }))} />
      <div className="rounded-3xl bg-surface-2 p-5 text-center"><p key={k} className="learn-in" style={{ fontSize: 90, lineHeight: 1.1 }}>{r[1]}</p><p className="text-sm text-muted">You’ve just bitten into something disgusting.</p></div>
      <p className={note}>{r[2]} Rules for this are called <b>display rules</b>.</p>
    </div>
  )
}

export function SignalLab() {
  const [k, setK] = useState<string>('sound')
  const s = SIGNALS.find((x) => x.id === k)!
  return (
    <div className="space-y-3">
      <Chips label="Channel" value={k} onChange={setK} options={SIGNALS.map((x, i) => ({ id: x.id, label: `${x.icon} ${x.id}`, color: [1, 6, 7, 5][i] }))} />
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={s.ex}>{([['reaches far', s.far, 'fill-tint-1'], ['is fast', s.fast, 'fill-tint-4'], ['stays', s.lasts, 'fill-tint-5']] as const).map(([t, v, c], i) => <g key={t}><text x="130" y={34 + i * 38} textAnchor="end" className={label}>{t}</text><rect x="142" y={17 + i * 38} width="350" height="24" rx="8" className="fill-tint-12-soft" /><rect x="142" y={17 + i * 38} width={v * 3.5} height="24" rx="8" className={`learn-move ${c}`} /></g>)}</svg>
      <p className={note}>{s.ex} <span className="text-muted">Bars: rough comparison, not measured values.</span></p>
    </div>
  )
}

export function ReadTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Emotions recognized (%). Six choices, so guessing gives 17%. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Face shown for 0.2 s', 'Face shown for 5 s'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{READ.map((t) => <tr key={t.g} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.g}</th><td className="px-1 py-1.5">{t.short}</td><td className="px-1 py-1.5">{t.long}</td></tr>)}</tbody></table>
    </figure>
  )
}
