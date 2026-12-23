import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { COLONIES, ENZYMES, GRIFFITH, whereIs } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Bug = ({ x, y, smooth, dead, o = 1 }: { x: number; y: number; smooth?: boolean; dead?: boolean; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }} opacity={o}>{smooth && <ellipse rx="34" ry="23" className="fill-tint-3-soft stroke-tint-3" strokeWidth="3" strokeDasharray={dead ? '5 6' : undefined} />}<ellipse rx="23" ry="13" className={dead ? 'fill-tint-12' : 'fill-tint-1'} />{dead && <path d="M-7 -6 l14 12 M7 -6 l-14 12" strokeWidth="4" strokeLinecap="round" className="stroke-surface" />}</g>
const Mouse = ({ x, y, dead }: { x: number; y: number; dead: boolean }) => <g transform={`translate(${x} ${y})${dead ? ' scale(1 -1)' : ''}`}><path d="M-60 8 q-34 4 -42 -22" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-3" /><ellipse rx="62" ry="34" className="fill-tint-12" /><circle cx="54" cy="-12" r="24" className="fill-tint-12" /><circle cx="46" cy="-36" r="14" className="fill-tint-3" /><circle cx="78" cy="-6" r="5" className="fill-tint-3" />{dead ? <path d="M56 -18 l9 9 M65 -18 l-9 9" strokeWidth="3.5" className="stroke-surface" /> : <circle cx="60" cy="-14" r="4" className="fill-surface" />}<path d="M-28 30 v14 M24 30 v14" strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" /></g>

export function MouseLab() {
  const [id, setId] = useState('liveS')
  const g = GRIFFITH.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What goes into the syringe?</p><Chips label="What goes into the syringe?" value={id} onChange={setId} options={GRIFFITH.map((x) => ({ id: x.id, label: x.label, color: 1 }))} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={g.say}>{id !== 'mix' ? [0, 1, 2].map((i) => <Bug key={id + i} x={80 + (i % 2) * 70} y={45 + i * 48} smooth={id !== 'liveR'} dead={id === 'deadS'} />) : <g>{[0, 1].map((i) => <Bug key={i} x={62} y={55 + i * 70} />)}{[0, 1].map((i) => <Bug key={i} x={150} y={55 + i * 70} smooth dead />)}</g>}<path d="M212 95 h50 m-16 -14 l16 14 l-16 14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" /><Mouse key={id} x={390} y={92} dead={g.dies} /><text x="390" y="172" textAnchor="middle" className={label}>{g.dies ? 'dies' : 'lives'}</text></svg>
      <p className={note}>{g.say}</p>
    </div>
  )
}

export function SwapSteps({ step }: { step: number }) {
  const say = ['the smooth ones are dead, their DNA is not', 'a piece of DNA drifts free', 'a live rough one takes it up', 'it can now build a coat, and so can its offspring'][step]
  const dna = [[130, 110], [255, 80], [372, 122], [372, 122]][step]
  return <Frame say={say} h={240}><Bug x={130} y={110} smooth dead o={step > 1 ? 0.5 : 1} />{step === 3 ? <g className="learn-in"><Bug x={340} y={78} smooth /><Bug x={430} y={78} smooth /><Bug x={385} y={142} smooth /></g> : <Bug x={372} y={122} />}{step < 3 && <g className="learn-move" style={{ transform: `translate(${dna[0]}px, ${dna[1]}px)` }}><path d="M-16 0 q8 -10 16 0 t16 0" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-4" /></g>}</Frame>
}

export function EnzymeLab() {
  const [id, setId] = useState('none')
  const e = ENZYMES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What do you add to the juice from dead smooth bacteria?</p><Chips label="Enzyme" value={id} onChange={setId} options={ENZYMES.map((x) => ({ id: x.id, label: x.label, color: 4 }))} /></div>
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={e.works ? 'transformation works' : 'no transformation'}><path d="M50 26 V170 q0 14 14 14 H176 q14 0 14 -14 V26" fill="none" strokeWidth="5" className="stroke-ink" />{[['protein', 52, 5], ['RNA', 98, 2], ['DNA', 144, 4]].map(([t, y, c]) => { const gone = e.cuts === t; return <g key={t} className="learn-move" opacity={gone ? 0.35 : 1}><path d={gone ? `M66 ${y} h10 M88 ${y} h10 M110 ${y} h8` : `M66 ${y} q12 -12 24 0 t24 0`} fill="none" strokeWidth="7" strokeLinecap="round" className={c === 5 ? 'stroke-tint-5' : c === 2 ? 'stroke-tint-2' : 'stroke-tint-4'} /><text x="130" y={Number(y) + 5} className={small}>{t}</text></g> })}<path d="M214 104 h50 m-16 -14 l16 14 l-16 14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />{[0, 1, 2].map((i) => <Bug key={id + i} x={330 + i * 72} y={i === 1 ? 126 : 76} smooth={e.works && i !== 0} />)}<text x="400" y="186" textAnchor="middle" className={label}>{e.works ? 'some turn smooth' : 'all stay rough'}</text></svg>
      <p className={note}>{id === 'none' ? 'The juice alone is enough to change rough bacteria.' : e.works ? `Without ${e.cuts} it still works. So ${e.cuts} isn’t the messenger.` : 'Only without DNA does it stop. DNA is the messenger.'}</p>
    </div>
  )
}

const Phage = ({ x, y, coat, dna, full = true }: { x: number; y: number; coat: string; dna: string; full?: boolean }) => <g transform={`translate(${x} ${y})`}><path d="M0 -34 L17 -24 V-6 L0 4 L-17 -6 V-24 Z" className={coat} />{full && <path d="M-8 -15 q4 -8 8 0 t8 0" fill="none" strokeWidth="5" strokeLinecap="round" className={dna} />}<path d="M0 4 V24 M0 24 l-14 10 M0 24 l14 10" fill="none" strokeWidth="5" strokeLinecap="round" className={coat.replace('fill', 'stroke')} /></g>

export function BlenderLab() {
  const [iso, setIso] = useState('S')
  const [s, setS] = useState('0')
  const st = Number(s), P = iso === 'P'
  const coat = P ? 'fill-tint-12' : 'fill-tint-6', dna = P ? 'stroke-tint-7' : 'stroke-surface'
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What is made radioactive?</p><Chips label="Label" value={iso} onChange={(v) => { setIso(v); setS('0') }} options={[{ id: 'S', label: 'sulfur-35: the protein coat', color: 6 }, { id: 'P', label: 'phosphorus-32: the DNA', color: 7 }]} /></div>
      <Chips label="Step" value={s} onChange={setS} options={[{ id: '0', label: '1. infect', color: 1 }, { id: '1', label: '2. blend', color: 1 }, { id: '2', label: '3. spin', color: 1 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`step ${st + 1}`}>
        {st < 2 ? <g key={s} className="learn-in"><ellipse cx="260" cy="150" rx="150" ry="46" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />{[170, 260, 350].map((x, i) => <g key={x}><Phage x={st ? x + [-90, 0, 90][i] : x} y={st ? [70, 46, 70][i] : [84, 70, 84][i]} coat={coat} dna={dna} full={st === 0} />{st > 0 && <path d={`M${x - 16} 150 q8 -12 16 0 t16 0`} fill="none" strokeWidth="6" strokeLinecap="round" className={P ? 'stroke-tint-7' : 'stroke-tint-12'} />}</g>)}</g>
          : <g className="learn-in"><path d="M200 24 V146 L260 204 L320 146 V24" fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-ink" /><path d="M218 164 L260 204 L302 164 Z" className={P ? 'fill-tint-7' : 'fill-tint-12'} />{[[232, 60], [286, 84], [250, 118]].map(([x, y]) => <path key={y} d={`M${x} ${y - 13} l11 7 v11 l-11 7 l-11 -7 v-11 Z`} className={coat} />)}<text x="338" y="80" className={P ? small : label}>liquid: empty coats</text><text x="338" y="186" className={P ? label : small}>pellet: bacteria</text><text x="20" y={P ? 186 : 80} className="fill-tint-7 text-[15px] font-bold">radioactive</text></g>}
      </svg>
      <p className={note}>{st === 0 ? 'The phage sits on the bacterium and injects something. Coat or DNA?' : st === 1 ? 'The kitchen blender shakes the empty coats off.' : `The heavy bacteria sink. Most of the ${P ? 'phosphorus' : 'sulfur'} is in the ${whereIs(iso as 'P' | 'S')}${P ? ', and even in new phages. DNA goes in!' : '. The protein stayed outside.'}`}</p>
    </div>
  )
}

export function ColonyTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Colonies that grow with the antibiotic. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{COLONIES.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5 text-right font-semibold">{s.n}</td></tr>)}</tbody></table>
    </figure>
  )
}
