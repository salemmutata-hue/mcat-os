import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BAG, GROUPS, lag, milk, mood, MOVES, phase, spread, VILLAGE } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const BagLab = () => <SortLab label="Object or idea" cards={BAG} options={['Material', 'Symbolic']} />
export const GroupLab = () => <SortLab label="Group" cards={GROUPS} options={['Subculture', 'Counterculture', 'Main culture']} />
export const MoveLab = () => <SortLab label="Culture on the move" cards={MOVES} options={['Transmission', 'Diffusion']} />

export function LagLab() {
  const [d, setD] = useState(4)
  const [y, setY] = useState(6)
  return (
    <div className="space-y-3">
      <Chart title="Gadget and rules over the years" series={[{ id: 'g', label: 'the gadget', tint: 1, points: sample((x) => spread(x), 0, 16, 60) }, { id: 'r', label: 'rules and habits', tint: 4, points: sample((x) => spread(x, d), 0, 16, 60) }]} xLabel="years" yLabel="%" x={[0, 16]} y={[0, 100]} vLines={[{ at: y, label: `year ${y}` }]} />
      <Slider label="Today is year" value={y} min={0} max={16} step={1} onChange={setY} color={1} />
      <Slider label="How many years the rules lag" value={d} min={0} max={8} step={1} onChange={setD} color={4} />
      <p className={note}>Year {y}: <b>{spread(y)}%</b> have the gadget, <b>{spread(y, d)}%</b> know how to deal with it. The gap: <b>{lag(y, d)}</b>. {lag(y, d) > 40 ? 'Now there are fights, accidents and hasty laws.' : 'Small gap, quiet times.'} <span className="text-muted">A made-up example.</span></p>
    </div>
  )
}

export function AbroadLab() {
  const [m, setM] = useState(0)
  const p = phase(m)
  return (
    <div className="space-y-3">
      <Chart title="Mood over twelve months abroad" series={[{ id: 'm', label: 'mood', tint: 3, points: sample(mood, 0, 12, 60) }]} xLabel="months" yLabel="mood" x={[0, 12]} y={[0, 10]} vLines={[{ at: m }]} />
      <Slider label="Months abroad" value={m} min={0} max={12} step={1} onChange={setM} color={3} />
      <p className={note}><b>{p[0].toUpperCase() + p.slice(1)}.</b> {{ honeymoon: 'Everything’s new and wonderful. Even the trash cans get photographed.', shock: 'Nothing works as it should. You don’t get the jokes. You’re tired and homesick.', adjusting: 'You know which line to stand in. The first joke works.', 'at home': 'Two ways of life in one head.' }[p]} <span className="text-muted">A common picture. Not everyone goes through it like this.</span></p>
    </div>
  )
}

const DOTS = Array.from({ length: 30 }, (_, i) => i)
const HUE = ['fill-tint-1', 'fill-tint-4', 'fill-tint-3']
export function MixSteps({ step }: { step: number }) {
  const say = ['three groups meet', 'assimilation: all become like the largest', 'multiculturalism: side by side, each stays itself', 'fusion: something new comes out'][step]
  return <Frame say={say} h={230}>{DOTS.map((i) => { const g = i < 16 ? 0 : i < 23 ? 1 : 2, k = g === 0 ? i : g === 1 ? i - 16 : i - 23; const x = step === 0 || step === 2 ? [60, 244, 398][g] + (k % 4) * 30 : 120 + (i % 10) * 31, y = step === 0 || step === 2 ? 50 + Math.floor(k / 4) * 34 : 66 + Math.floor(i / 10) * 40; return <circle key={i} cx="0" cy="0" r="12" style={{ transform: `translate(${x}px, ${y}px)` }} className={`learn-move ${step === 1 ? HUE[0] : step === 3 ? 'fill-tint-2' : HUE[g]}`} /> })}{step === 2 && <path d="M198 30 V190 M368 30 V190" strokeWidth="3" strokeDasharray="6 8" className="learn-in stroke-tint-12" />}</Frame>
}

const EAT = [{ id: 'own', label: 'own glasses', color: 7, t: 'Ethnocentrism', s: '“They eat with their hands? How uncivilized!” Judging others by your own culture.' }, { id: 'their', label: 'their glasses', color: 5, t: 'Cultural relativism', s: '“Here you wash your hands, use only the right one, and share from one plate. That shows closeness.” Understanding a culture from the inside.' }]
export function PlateLab() {
  const [v, setV] = useState('own')
  const e = EAT.find((x) => x.id === v)!
  return (
    <div className="space-y-3">
      <Chips label="Glasses" value={v} onChange={setV} options={EAT} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={e.t}><ellipse cx="260" cy="126" rx="128" ry="40" className="fill-tint-4-soft stroke-tint-4" strokeWidth="5" />{[[200, 122], [240, 138], [284, 120], [318, 136]].map(([x, y], i) => <ellipse key={x} cx={x} cy={y} rx="22" ry="11" className={['fill-tint-5', 'fill-tint-6', 'fill-tint-7', 'fill-tint-5'][i]} />)}<Person x={76} y={104} c="fill-tint-1" s={1.4} /><Person x={444} y={104} c="fill-tint-3" s={1.4} /><text x="260" y="66" textAnchor="middle" style={{ fontSize: 40 }}>{v === 'own' ? '😖' : '😊'}</text></svg>
      <p className={note}><b>{e.t}.</b> {e.s}</p>
    </div>
  )
}

export function MediaLab() {
  const [v, setV] = useState('f')
  const S = { f: ['Functionalist', 'Shared shows give us something to talk about. News spreads norms. And it entertains.'], c: ['Conflict theorist', 'A few companies own the channels. They decide what we see: gatekeepers. Some groups appear only as clichés.'], i: ['Interactionist', 'A heart under the photo: what does it mean if it’s from your ex? We negotiate meaning with every click.'] }[v]!
  return (
    <div className="space-y-3">
      <Chips label="Who’s watching?" value={v} onChange={setV} options={[{ id: 'f', label: 'functionalist', color: 1 }, { id: 'c', label: 'conflict theorist', color: 7 }, { id: 'i', label: 'interactionist', color: 5 }]} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={S[0]}><rect x="170" y="20" width="180" height="112" rx="12" className="fill-surface stroke-tint-12" strokeWidth="6" />{v === 'f' && <text x="260" y="92" textAnchor="middle" style={{ fontSize: 48 }}>🎉</text>}{v === 'c' && <g><rect x="184" y="34" width="152" height="84" rx="6" className="fill-tint-7-soft" />{[204, 232, 260, 288, 316].map((x) => <path key={x} d={`M${x} 34 V118`} strokeWidth="6" className="stroke-tint-7" />)}</g>}{v === 'i' && <text x="260" y="92" textAnchor="middle" style={{ fontSize: 48 }}>❤️</text>}{[110, 170, 230, 290, 350, 410].map((x, k) => <Person key={x} x={x} y={176} c={['fill-tint-1', 'fill-tint-3', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2', 'fill-tint-7'][k]} s={0.7} />)}</svg>
      <p className={note}><b>{S[0]}:</b> {S[1]}</p>
    </div>
  )
}

export function MilkLab() {
  const [s, setS] = useState(4)
  const [g, setG] = useState(150)
  const pct = Math.round(milk(s / 100, g) * 100)
  return (
    <div className="space-y-3">
      <Chart title="Adults who digest milk, over the generations" series={[{ id: 'm', label: 'can digest milk', tint: 5, points: sample((x) => milk(s / 100, Math.round(x)) * 100, 0, 400, 80) }]} xLabel="generations" yLabel="%" x={[0, 400]} y={[0, 100]} vLines={[{ at: g }]} />
      <Slider label="Advantage from herding" value={s} min={0} max={8} step={1} unit="%" onChange={setS} color={4} />
      <Slider label="Generations" value={g} min={0} max={400} step={10} onChange={setG} color={5} />
      <p className={note}>After about <b>{(g * 25).toLocaleString('en-US')}</b> years, <b>{pct}%</b> of adults digest milk. {s === 0 ? 'Without herds the gene brings nothing and stays rare.' : 'First came the custom (cows), then the genes.'} <span className="text-muted">A simple model.</span></p>
    </div>
  )
}

export function VillageTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Twelve years with a new device. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Year', 'Own one (%)', 'Know a shared etiquette (%)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{VILLAGE.map((v) => <tr key={v.year} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{v.year}</th><td className="px-1 py-1.5">{v.own}</td><td className="px-1 py-1.5">{v.rule}</td></tr>)}</tbody></table>
    </figure>
  )
}
