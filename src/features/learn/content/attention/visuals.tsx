import { useEffect, useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BLIND, DRIVE, FILTERS, QUIZ, STREAMS, TASKS, together } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>
const go = 'min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg'

export const BlindLab = () => <SortLab label="Everyday scene" cards={BLIND} options={['Inattentional blindness', 'Change blindness', 'Selective attention', 'Cocktail party effect']} />

export function ShadowLab() {
  const [i, setI] = useState(-1)
  const [picks, setPicks] = useState<Record<string, boolean>>({})
  const n = STREAMS.follow.length, done = i >= n
  useEffect(() => {
    if (i < 0 || i >= n) return
    const t = setTimeout(() => setI(i + 1), 850)
    return () => clearTimeout(t)
  }, [i, n])
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 text-center">
        {(['follow', 'ignore'] as const).map((k) => <div key={k} className={`rounded-3xl p-4 ${k === 'follow' ? 'bg-tint-1-soft' : 'bg-tint-12-soft'}`}><p className="text-xs font-semibold text-muted">{k === 'follow' ? '👂 left: say it along' : 'right: ignore 👂'}</p><p className="mt-2 min-h-9 text-2xl font-bold text-ink">{i >= 0 && !done ? STREAMS[k][i] : '…'}</p></div>)}
      </div>
      <button type="button" className={go} onClick={() => { setI(0); setPicks({}) }}>{i < 0 ? 'Start' : 'Start again'}</button>
      {done && <div className="space-y-2"><p className="text-sm font-semibold text-ink">Which words were on the RIGHT? Tap them, then compare.</p><div className="flex flex-wrap gap-2">{QUIZ.map((w) => <button key={w.w} type="button" aria-pressed={!!picks[w.w]} onClick={() => setPicks({ ...picks, [w.w]: !picks[w.w] })} className={`min-h-11 rounded-full border-2 px-4 text-sm font-semibold text-ink ${picks[w.w] ? 'border-tint-1 bg-tint-1-soft' : 'border-line bg-surface'}`}>{w.w}</button>)}</div>
        <details className="rounded-2xl bg-tint-6-soft p-3 text-sm text-ink"><summary className="cursor-pointer font-semibold">Show the answer</summary><p className="mt-2">candle, river and YOU were there, horse wasn’t. Most people remember next to nothing of the ignored side, at most the word that concerns them.</p></details></div>}
    </div>
  )
}

export function FilterLab() {
  const [id, setId] = useState('Broadbent')
  const f = FILTERS.find((x) => x.id === id)!, gate = id === 'Deutsch and Deutsch' ? 336 : 176
  const rows = [['your friend', 58, 1, 'stroke-tint-1'], ['your name', 108, f.name, 'stroke-tint-7'], ['strangers', 158, f.noise, 'stroke-tint-12']] as const
  return (
    <div className="space-y-3">
      <Chips label="Theory" value={id} onChange={setId} options={FILTERS.map((x, k) => ({ id: x.id, label: x.id, color: [4, 5, 2][k] }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={f.line}>
        <rect x="216" y="30" width="96" height="156" rx="14" className="fill-tint-6-soft stroke-tint-6" strokeWidth="4" /><text x="264" y="206" textAnchor="middle" className={small}>meaning</text>
        {rows.map(([t, y, v, c]) => { const late = id === 'Deutsch and Deutsch', stop = late ? (t === 'strangers' ? 330 : 440) : v === 0 ? 168 : 440; return <g key={t}><text x="10" y={y + 5} className={small}>{t}</text><path d={`M92 ${y} H168`} strokeWidth="10" strokeLinecap="round" className={c} />{stop > 168 && <path d={`M184 ${y} H${stop}`} strokeWidth={v === 1 ? 10 : 3} strokeLinecap="round" className={`learn-in ${c}`} />}{stop < 440 && <text x={stop + 24} y={y + 7} className="fill-tint-7 text-[20px] font-bold">✕</text>}</g> })}
        <path d={`M${gate} 22 V194`} strokeWidth="7" strokeDasharray={id === 'Treisman' ? '4 10' : '14 8'} className="learn-move stroke-ink" /><text x={gate} y="16" textAnchor="middle" className={label}>{f.kind}</text><text x="484" y="112" textAnchor="middle" style={{ fontSize: 30 }}>🧠</text>
      </svg>
      <p className={note}><b>{f.id}.</b> {f.line}</p>
    </div>
  )
}

const ITEMS = [[70, 60, '🏠'], [160, 130, '🌳'], [250, 56, '☁️'], [330, 140, '🚲'], [430, 70, '🎈'], [440, 160, '🐕'], [80, 160, '🌷'], [250, 160, '⛲']] as const
export function BlinkLab() {
  const [b, setB] = useState(false)
  const [n, setN] = useState(0)
  const [blank, setBlank] = useState(false)
  const [hit, setHit] = useState<number | null>(null)
  useEffect(() => {
    if (!blank) return
    const t = setTimeout(() => { setBlank(false); setB((x) => !x) }, 450)
    return () => clearTimeout(t)
  }, [blank])
  return (
    <div className="space-y-3">
      <div className="relative mx-auto aspect-[520/200] w-full max-w-2xl rounded-3xl bg-surface-2">
        {!blank && ITEMS.map(([x, y, e], i) => <button key={i} type="button" aria-label={`object ${i + 1}`} onClick={() => setHit(i)} style={{ left: `${(x / 520) * 100}%`, top: `${(y / 200) * 100}%` }} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center text-3xl">{i === 1 && b ? '🌲' : e}</button>)}
      </div>
      <button type="button" className={go} onClick={() => { setBlank(true); setN(n + 1) }}>Blink</button>
      <p className={note}>{hit === 1 && n > 0 ? <>Found after <b>{n}</b> {n === 1 ? 'blink' : 'blinks'}: the tree. Without the pause you’d have seen it at once, because movement catches the eye.</> : hit !== null && n > 0 ? 'No, that one stays the same. Blink again.' : 'With every blink ONE thing changes, and with the next it changes back. Tap it.'}</p>
    </div>
  )
}

export function DualLab() {
  const [a, setA] = useState(0)
  const [b, setB] = useState(1)
  const [p, setP] = useState('no')
  const v = together(a, b, p === 'yes'), O = (c: number) => TASKS.map((t, i) => ({ id: String(i), label: t.id, color: c }))
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">First task</p><Chips label="First task" value={String(a)} onChange={(x) => setA(+x)} options={O(1)} />
      <p className="text-sm font-semibold text-ink">Second task</p><Chips label="Second task" value={String(b)} onChange={(x) => setB(+x)} options={O(4)} />
      <p className="text-sm font-semibold text-ink">Well practiced?</p><Chips label="Practiced" value={p} onChange={setP} options={[{ id: 'no', label: 'no', color: 12 }, { id: 'yes', label: 'yes', color: 5 }]} />
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`${v} percent each`}><Person x={60} y={72} c="fill-tint-1" /><rect x="116" y="46" width="360" height="26" rx="13" className="fill-tint-12-soft" /><rect x="116" y="46" width={3.6 * v} height="26" rx="13" className={`learn-move ${v > 85 ? 'fill-tint-5' : v > 60 ? 'fill-tint-6' : 'fill-tint-7'}`} /><text x="116" y="34" className={small}>how well each one goes</text><text x="476" y="34" textAnchor="end" className={label}>{v}%</text></svg>
      <p className={note}>{a === b ? 'The same thing twice doesn’t work at all well. Choose two different ones.' : TASKS[a].ch === TASKS[b].ch ? 'Both need the same channel. They get in each other’s way the most.' : v > 85 ? 'Together they fit into your attention.' : 'Too much at once. You’ll switch back and forth, and each switch costs time.'} <span className="text-muted">A simple model, not a measurement. Never text while driving.</span></p>
    </div>
  )
}

export function DriveTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Time until braking (ms). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Condition', 'New drivers', 'Experienced'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{DRIVE.map((d) => <tr key={d.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{d.id}</th><td className="px-1 py-1.5">{d.novice}</td><td className="px-1 py-1.5">{d.pro}</td></tr>)}</tbody></table>
    </figure>
  )
}
