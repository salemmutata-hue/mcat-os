import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CASES, cloudy, FLASKS, TENETS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const flaskPath = 'M196 92 L150 176 Q146 196 166 196 H274 Q294 196 290 176 L244 92 Z'

export function FlaskLab() {
  const [neck, setNeck] = useState<'swan' | 'open'>('swan')
  const [boiled, setBoiled] = useState('yes')
  const [days, setDays] = useState(1)
  const c = cloudy(boiled === 'yes', neck, days)
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2"><div><p className={q}>Neck of the flask</p><Chips label="Neck" value={neck} onChange={(v) => setNeck(v as 'swan' | 'open')} options={[{ id: 'swan', label: 'swan neck', color: 1 }, { id: 'open', label: 'broken off', color: 7 }]} /></div><div><p className={q}>Broth boiled first?</p><Chips label="Boiled" value={boiled} onChange={setBoiled} options={[{ id: 'yes', label: 'yes', color: 4 }, { id: 'no', label: 'no', color: 12 }]} /></div></div>
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={c ? 'cloudy' : 'clear'}><path d="M168 144 L150 176 Q146 196 166 196 H274 Q294 196 290 176 L272 144 Z" className={c ? 'fill-tint-5' : 'fill-tint-6'} opacity={c ? 0.75 : 0.4} /><path d={neck === 'swan' ? 'M196 92 V56 Q196 34 220 34 H290 Q320 34 324 66 Q328 100 356 92 Q380 84 384 52 M244 92 V74 Q244 66 254 66 H278 Q288 66 290 82 Q298 136 356 128 Q414 120 416 52' : 'M196 92 V52 M244 92 V52'} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-1" /><path d={flaskPath} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-1" />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={neck === 'swan' ? 340 + i * 10 : 204 + i * 8} cy={neck === 'swan' ? 114 - (i === 2 ? 0 : 3) : days > 0 ? 156 + (i % 3) * 9 : 30} r="4" className="learn-move fill-tint-7" />)}{c && Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={172 + (i * 37) % 98} cy={156 + (i * 23) % 34} rx="6" ry="3" className="learn-in fill-ink" opacity=".6" />)}<text x="506" y="204" textAnchor="end" className={small}>red: dust with germs</text></svg>
      <Slider label="Days" value={days} min={0} max={30} step={1} onChange={setDays} color={6} />
      <p className={note}>{c ? (boiled === 'no' ? <><b>Cloudy.</b> The germs were inside all along.</> : <><b>Cloudy.</b> Germs fell in with the dust and multiplied.</>) : neck === 'swan' && days > 1 ? <><b>Still clear.</b> Air gets in, dust gets stuck in the bend. Nothing arises by itself.</> : <>Still clear. Let the days pass.</>}</p>
    </div>
  )
}

export function HistorySteps({ step }: { step: number }) {
  const say = ['1665: Hooke, empty rooms in cork', '1674: van Leeuwenhoek, something’s swimming!', '1838: Schleiden and Schwann, plants and animals alike', '1855: Virchow, every cell from a cell'][step]
  return <Frame say={say} h={250}><circle cx="260" cy="110" r="98" className="fill-tint-6-soft stroke-tint-12" strokeWidth="8" />{step === 0 && [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={190 + c * 36 + (r % 2) * 6} y={50 + r * 25} width="32" height="21" rx="4" fill="none" strokeWidth="4" className="stroke-tint-4" />))}{step === 1 && [[220, 80, 20], [290, 70, -30], [250, 130, 60], [310, 130, 10], [210, 140, -20]].map(([x, y, a], i) => <g key={i} className="learn-in" transform={`translate(${x} ${y}) rotate(${a})`}><ellipse rx="17" ry="8" className="fill-tint-5" /><path d="M17 0 q8 -8 16 0 t14 0" fill="none" strokeWidth="3" className="stroke-tint-5" /></g>)}{step === 2 && <g className="learn-in"><rect x="186" y="76" width="66" height="70" rx="6" className="fill-tint-5-soft stroke-tint-5" strokeWidth="6" /><circle cx="219" cy="111" r="13" className="fill-tint-5" /><circle cx="308" cy="111" r="36" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><circle cx="308" cy="111" r="13" className="fill-tint-3" /></g>}{step === 3 && <g className="learn-in"><circle cx="222" cy="110" r="38" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><circle cx="292" cy="110" r="38" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><circle cx="216" cy="110" r="13" className="fill-tint-3" /><circle cx="300" cy="110" r="13" className="fill-tint-3" /></g>}</Frame>
}

export function EdgeLab() {
  const [i, setI] = useState(0)
  const c = CASES[i]
  return (
    <div className="space-y-3">
      <Chips label="Candidate" value={String(i)} onChange={(v) => setI(+v)} options={CASES.map((x, k) => ({ id: String(k), label: x.what, color: [6, 7, 3, 5][k] }))} />
      <ul className="space-y-2">{TENETS.map((t, k) => { const no = c.breaks.includes(k); return <li key={t} className={`flex items-center gap-3 rounded-2xl p-3 text-sm font-semibold text-ink ${no ? 'bg-tint-7-soft' : 'bg-tint-5-soft'}`}><span aria-hidden="true">{no ? '✗' : '✓'}</span><span>{t}</span><span className="sr-only">{no ? 'does not fit' : 'fits'}</span></li> })}</ul>
      <p className={note}>{c.why}</p>
    </div>
  )
}

export function FlaskTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Four flasks of broth. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Flask', 'Treatment', 'Result'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{FLASKS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.how, s.result].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
