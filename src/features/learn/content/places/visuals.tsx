import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { AIR, dissim, FORMS, SPOTS, spread } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const FormLab = () => <SortLab label="Map" cards={FORMS} options={['Dissimilarity', 'Centralization', 'Concentration', 'Spatial mismatch', 'Isolation']} />

export function TwoLab() {
  const [k, setK] = useState('greens')
  const s = SPOTS.find((x) => x.id === k)!
  return (
    <div className="space-y-3">
      <Chips label="Look for" value={k} onChange={setK} options={SPOTS.map((x, i) => ({ id: x.id, label: x.id, color: [5, 4, 1, 12, 2][i] }))} />
      <div key={k} className="learn-in grid grid-cols-2 gap-3 text-center text-ink">{([['Hilltop', s.hill, 'bg-tint-5-soft'], ['Riverside', s.dale, 'bg-tint-12-soft']] as const).map(([n, x, c]) => <div key={n} className={`rounded-3xl p-4 ${c}`}><p className="text-sm font-semibold">{n}</p><p className="my-2 text-5xl">{x[0]}</p><p className="text-sm">{x[1]}</p></div>)}</div>
      <p className={note}>{s.then} <span className="text-muted">Two invented districts, 4 km apart.</span></p>
    </div>
  )
}

export function MixLab() {
  const [m, setM] = useState(50)
  const s = spread(m), d = dissim(s.blue, s.red)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`index of dissimilarity ${Math.round(d)}`}>{[0, 1].map((a) => <g key={a}><rect x={14 + a * 252} y="14" width="240" height="140" rx="12" className="fill-tint-6-soft" />{Array.from({ length: 50 }, (_, i) => <circle key={i} cx={32 + a * 252 + (i % 10) * 22.6} cy={34 + Math.floor(i / 10) * 25} r="8" className={`learn-move ${i < s.blue[a] ? 'fill-tint-1' : 'fill-tint-7'}`} />)}</g>)}<text x="260" y="180" textAnchor="middle" className={label}>index: {Math.round(d)}</text></svg>
      <Slider label="Separation" value={m} min={0} max={100} step={4} unit="%" onChange={setM} color={7} />
      <p className={note}><b>0 = perfectly even, 100 = completely separate.</b> It says what percentage of ONE group would have to move to spread evenly: here {Math.round(d)}%.</p>
    </div>
  )
}

export function DumpSteps({ step }: { step: number }) {
  return (
    <Frame say={['a city needs a place for its waste', 'Hilltop: lawyers, meetings, letters. No!', 'Riverside: no time, no lawyer, nobody asked', 'smoke, trucks, noise. Whoever can, moves away', 'environmental justice: share burdens AND have a say'][step]} h={280}>
      {[90, 150].map((x) => <text key={x} x={x} y="110" textAnchor="middle" style={{ fontSize: 44 }}>🏡</text>)}{[370, 430].map((x) => <text key={x} x={x} y="200" textAnchor="middle" style={{ fontSize: 44 }} opacity={step === 3 && x === 430 ? 0.25 : 1}>🏚️</text>)}
      <path d="M20 120 H190 Q250 130 300 206 H500" fill="none" strokeWidth="5" className="stroke-tint-5" />
      <g className="learn-move" style={{ transform: `translate(${[260, 200, 440, 440, 260][step]}px, ${[70, 70, 130, 130, 70][step]}px)` }}><text textAnchor="middle" style={{ fontSize: 48 }}>{step >= 2 && step < 4 ? '🏭' : '🗑️'}</text></g>
      {step === 1 && <text x="120" y="56" textAnchor="middle" className="learn-in" style={{ fontSize: 30 }}>✋⚖️</text>}{step === 3 && <text x="440" y="60" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>💨🚚</text>}{step === 4 && <g className="learn-in"><Person x={210} y={190} c="fill-tint-1" /><Person x={260} y={190} c="fill-tint-5" /><Person x={310} y={190} c="fill-tint-4" /></g>}
    </Frame>
  )
}

export function AirTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. One city. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Place', 'Median income (thousand $)', 'Fine dust (µg/m³)', 'Children with asthma (%)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{AIR.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.inc}</td><td className="px-1 py-1.5">{t.dust}</td><td className="px-1 py-1.5">{t.ast}</td></tr>)}</tbody></table>
    </figure>
  )
}
