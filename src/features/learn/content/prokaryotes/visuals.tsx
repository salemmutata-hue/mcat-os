import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { Rich } from '../../Rich'
import { useClock, wantsMotion } from '../../useClock'
import { DOMAINS, gram, PARTS, STEPS, STRAINS, TRAITS, type Step } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function TraitLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const t = TRAITS[i], right = pick.length === t.who.length && t.who.every((w) => pick.includes(w))
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-5-soft p-5"><p className="text-xs font-semibold text-muted">Trait {i + 1} of {TRAITS.length}. Who has it? Tap one or more.</p><p className="mt-1 text-lg font-semibold text-ink">{t.say}</p></div>
      <div className="grid grid-cols-3 gap-2">{DOMAINS.map((d) => <button key={d} type="button" disabled={done} aria-pressed={pick.includes(d)} onClick={() => setPick(pick.includes(d) ? pick.filter((x) => x !== d) : [...pick, d])} className={`min-h-14 rounded-2xl border-2 px-1 text-sm font-semibold text-ink ${pick.includes(d) ? 'border-tint-5 bg-tint-5-soft' : 'border-line bg-surface'}`}>{d}{done && t.who.includes(d) ? ' ✓' : ''}</button>)}</div>
      {done && <p role="status" className={note}><b>{right ? 'Exactly.' : `Not quite: ${t.who.join(' and ')}.`}</b> {t.why}</p>}
      <button type="button" disabled={!pick.length} onClick={() => { if (done) { setI((i + 1) % TRAITS.length); setPick([]) } setDone(!done) }} className="min-h-11 rounded-full bg-tint-5 px-5 text-sm font-semibold text-white disabled:opacity-40 dark:text-bg">{done ? 'Next trait' : 'Check'}</button>
    </div>
  )
}

export function BacteriumLab() {
  const [id, setId] = useState<string>('nucleoid')
  const p = PARTS.find((x) => x.id === id)!
  const dim = (k: string) => (k === id ? 1 : 0.4)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Bacterium, ${id} highlighted`}><path d="M392 112 q16 -34 34 0 t34 0 t34 0" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-4" opacity={dim('flagellum')} />{[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${88 + Math.abs(k - 2.5) * 5} ${76 + k * 15} l-24 ${(k - 2.5) * 6}`} strokeWidth="4" strokeLinecap="round" className="stroke-tint-3" opacity={dim('fimbriae')} />)}<rect x="76" y="40" width="316" height="146" rx="73" className="fill-tint-6" opacity={dim('capsule') * 0.55} /><rect x="90" y="54" width="288" height="118" rx="59" className="fill-surface-2 stroke-tint-2" strokeWidth="12" strokeOpacity={dim('wall')} /><rect x="101" y="65" width="266" height="96" rx="48" className="fill-surface stroke-tint-1" strokeWidth="6" strokeOpacity={dim('membrane')} /><path d="M190 112 q14 -34 40 -10 q22 -26 40 2 q24 18 -6 28 q-20 26 -38 2 q-38 14 -36 -22 Z" fill="none" strokeWidth="6" className="stroke-tint-7" opacity={dim('nucleoid')} /><circle cx="330" cy="126" r="13" fill="none" strokeWidth="5" className="stroke-tint-7" opacity={dim('plasmid')} />{[[140, 96], [152, 134], [176, 84], [300, 92], [292, 146], [166, 146], [336, 98], [246, 146], [130, 116]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" className="fill-tint-5" opacity={dim('ribosomes')} />)}</svg>
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map((x, i) => ({ id: x.id, label: x.id, color: [7, 7, 5, 1, 2, 6, 3, 4][i] }))} />
      <p className={note}><Rich text={p.text} /></p>
    </div>
  )
}

export function GramLab() {
  const [on, setOn] = useState<Record<Step, boolean>>({ violet: true, iodine: true, alcohol: true, safranin: true })
  const C = { purple: 'fill-tint-2', red: 'fill-tint-3', colorless: 'fill-surface' }
  const a = gram('thick', on), b = gram('thin', on)
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Tap a step to skip it.</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{STEPS.map((s, i) => <button key={s.id} type="button" aria-pressed={on[s.id]} onClick={() => setOn({ ...on, [s.id]: !on[s.id] })} className={`min-h-11 rounded-2xl border-2 px-2 text-sm font-semibold text-ink ${on[s.id] ? 'border-tint-2 bg-tint-2-soft' : 'border-line bg-surface line-through opacity-60'}`}>{i + 1}. {s.label}</button>)}</div>
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={`thick wall ${a}, thin wall ${b}`}>{([[135, a, 24, 'thick wall'], [385, b, 7, 'thin wall']] as const).map(([x, c, w, t]) => <g key={x}>{[[-52, 0], [0, -34], [52, 4], [-6, 32]].map(([dx, dy]) => <circle key={dx} cx={x + dx} cy={82 + dy} r={30 - w / 2} strokeWidth={w / 2 + 2} className={`learn-move ${C[c]} stroke-tint-12`} />)}<text x={x} y="166" textAnchor="middle" className={label}>{c}</text><text x={x} y="190" textAnchor="middle" className={small}>{t}</text></g>)}</svg>
      <p className={note}>{a !== b ? (b === 'red' ? 'Now you can tell them apart: Gram positive purple, Gram negative pink-red.' : 'The thin-walled ones are there, but pale: without safranin you overlook them.') : !on.violet && a === 'red' ? 'Everything red: without violet there’s nothing to tell apart.' : a === 'purple' ? 'Everything purple: nothing was washed out.' : a === 'red' ? 'Everything red: the violet didn’t hold.' : 'Nothing to see: no dye stayed.'}</p>
    </div>
  )
}

export function MotorLab() {
  const [ccw, setCcw] = useState('ccw')
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on), run = ccw === 'ccw', a = (run ? -1 : 1) * t * 0.7
  return (
    <div className="space-y-3">
      <Chips label="Motor turns" value={ccw} onChange={setCcw} options={[{ id: 'ccw', label: 'counterclockwise', color: 5 }, { id: 'cw', label: 'clockwise', color: 7 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={run ? 'run: straight ahead' : 'tumble: new direction'}><rect x="0" y="126" width="230" height="16" className="fill-tint-1" opacity=".5" /><rect x="0" y="90" width="230" height="12" className="fill-tint-2" opacity=".6" /><rect x="102" y="70" width="16" height="70" rx="6" className="fill-tint-12" /><g transform={`translate(110 134) rotate(${(a * 360) % 360})`}><circle r="22" className="fill-tint-4" /><path d="M-22 0 H22 M0 -22 V22" strokeWidth="4" className="stroke-surface" /></g><path d={`M110 72 q0 -26 30 -26 ${Array.from({ length: 5 }, (_, i) => `q18 ${(i % 2 ? 1 : -1) * 24 * Math.cos(2 * Math.PI * a)} 36 0`).join(' ')}`} fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-4" />{[60, 160].map((x) => <g key={x}><text x={x} y="118" textAnchor="middle" className={label}>H⁺</text><Line d={`M${x} 146 v26 m-6 -8 l6 8 l6 -8`} c="stroke-tint-7" w={4} /></g>)}<g className="learn-move" style={{ transform: `translate(400px, 140px) rotate(${run ? 0 : 130}deg)` }}><rect x="-46" y="-20" width="92" height="40" rx="20" className="fill-tint-5" />{(run ? [-7, 0, 7] : [-40, 0, 40]).map((k) => <path key={k} d={`M-46 ${k / 4} q-14 ${k - 10} -28 ${k} t-24 ${k / 2}`} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-4" />)}</g><text x="110" y="206" textAnchor="middle" className={small}>motor in the membrane</text><text x="400" y="206" textAnchor="middle" className={label}>{run ? 'run' : 'tumble'}</text></svg>
      <button type="button" onClick={() => setOn((x) => !x)} className="min-h-11 rounded-full bg-tint-4 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Pause' : 'Play'}</button>
      <p className={note}>{run ? 'The tails form one bundle and push: straight ahead.' : 'The bundle flies apart: the cell tumbles and picks a new direction by chance.'} Protons flowing in turn the motor. <span className="text-muted">Hugely slowed down.</span></p>
    </div>
  )
}

export function CoupledSteps({ step }: { step: number }) {
  const say = ['bacterium: DNA lies open in the cell', 'the mRNA isn’t even finished', 'and ribosomes are already on it', 'us: first out of the nucleus, then translate'][step]
  return <Frame say={say} h={250}><Line d="M40 60 q20 -22 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" c="stroke-tint-7" w={7} />{step < 3 ? <>{step >= 1 && <g className="learn-in"><ellipse cx="300" cy="60" rx="34" ry="24" className="fill-tint-6" /><text x="300" y="65" textAnchor="middle" className={mark}>RNA pol</text><Line d="M290 82 Q260 130 120 176" c="stroke-tint-1" w={6} /></g>}{step >= 2 && [[254, 122], [206, 148], [152, 168]].map(([x, y], i) => <g key={x} className="learn-in"><circle cx={x} cy={y} r="15" className="fill-tint-5" /><Line d={`M${x + 12} ${y + 12} q10 6 ${10 + i * 14} ${4 + i * 6}`} c="stroke-tint-4" w={5} /></g>)}</> : <g className="learn-in"><path d="M20 112 H500" strokeWidth="8" strokeDasharray="60 22" className="stroke-tint-2" /><text x="40" y="104" className={small}>nucleus</text><Line d="M255 78 V152" c="stroke-tint-1" w={6} /><Line d="M180 176 H380" c="stroke-tint-1" w={6} />{[220, 290, 350].map((x) => <circle key={x} cx={x} cy="176" r="15" className="fill-tint-5" />)}</g>}</Frame>
}

export function StrainTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three strains. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto"><table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Strain', 'Gram stain', 'Penicillin', 'Finding'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{STRAINS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.gram, s.penicillin, s.wall].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table></div>
    </figure>
  )
}
