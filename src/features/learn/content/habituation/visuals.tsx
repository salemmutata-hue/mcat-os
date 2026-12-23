import { useState } from 'react'
import { Chart } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { LOOK, respond, WHICH } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

export const WhichLab = () => <SortLab label="Case" cards={WHICH} options={['Habituation', 'Dishabituation', 'Sensitization', 'Desensitization', 'Sensory adaptation']} />

export function ClockLab() {
  const [n, setN] = useState(1), [k, setK] = useState('mild'), [x, setX] = useState('no')
  const strong = k === 'strong', news = x === 'yes' && !strong, r = respond(n, strong ? 'strong' : 'mild', news)
  return (
    <div className="space-y-3">
      <Chips label="Sound" value={k} onChange={setK} options={[{ id: 'mild', label: '🕰️ ticking: harmless', color: 5 }, { id: 'strong', label: '💥 bang: alarming', color: 7 }]} />
      {!strong && <Chips label="Before sound 9" value={x} onChange={setX} options={[{ id: 'no', label: 'nothing special', color: 12 }, { id: 'yes', label: 'something new before sound 9', color: 4 }]} />}
      <Chart title="How strongly you respond" xLabel="which time you hear it" yLabel="response (%)" x={[1, 14]} y={[0, 105]} vLines={[{ at: n }]} series={[{ id: 'r', label: 'response', tint: strong ? 7 : 5, points: Array.from({ length: 14 }, (_, i) => [i + 1, respond(i + 1, strong ? 'strong' : 'mild', news)] as [number, number]) }]} />
      <Slider label="Sound number" value={n} min={1} max={14} step={1} onChange={setN} color={5} />
      <p className={note}><span aria-hidden="true" className="text-2xl">{r > 70 ? '😳' : r > 35 ? '🙂' : '😴'}</span> {strong ? 'Strong and unpleasant: the response GROWS. Sensitization.' : news && n >= 9 ? 'Something new came, and the response to the OLD ticking is back: dishabituation. It fades again, faster than before if it’s repeated often.' : 'Harmless and always the same: the brain turns it down. Habituation.'} <span className="text-muted">Typical shape.</span></p>
    </div>
  )
}

export function LookTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean looking time. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Shown', 'Seconds'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{LOOK.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.s}</td></tr>)}</tbody></table>
    </figure>
  )
}
