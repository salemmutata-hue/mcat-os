import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { answer, ARMS, CASES, CLASSES, clones, joined, LYSIS, PARTS, STAFF } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const ArmLab = () => <SortLab label="Defense" cards={ARMS} options={['Innate', 'Adaptive']} />
export const StaffLab = () => <SortLab label="Cell" cards={STAFF} options={['Macrophage', 'Neutrophil', 'Dendritic cell', 'Mast cell', 'Natural killer cell']} />
export const ClassLab = () => <SortLab label="Antibody" cards={CLASSES} options={['IgM', 'IgG', 'IgA', 'IgE', 'IgD']} />

const Germ = ({ x, y, o = 1 }: { x: number; y: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }} opacity={o}><ellipse rx="17" ry="9" className="fill-tint-5 stroke-surface" strokeWidth="2" /><path d="M17 0 q8 -7 14 0 t10 0" fill="none" strokeWidth="2.5" className="stroke-tint-5" /></g>

export function WoundSteps({ step }: { step: number }) {
  const say = ['a splinter: bacteria get in', 'mast cells: histamine!', 'vessels wide and leaky: red, warm, swollen', 'neutrophils squeeze out and eat', 'a dendritic cell carries the news away'][step]
  const wide = step >= 2, germs = [[210, 84], [250, 104], [300, 88], [280, 130], [330, 116]]
  return (
    <Frame say={say} h={290}>
      <rect y="30" width="520" height="30" className="fill-tint-4-soft" /><path d="M0 30 H230 M290 30 H520" strokeWidth="6" className="stroke-tint-4" /><path d="M262 6 L254 96" strokeWidth="9" strokeLinecap="round" className="stroke-tint-12" />
      <path d="M0 212 H520" strokeWidth={wide ? 58 : 34} className="learn-move stroke-tint-7" opacity=".45" /><text x="14" y={wide ? 178 : 190} className={small}>blood vessel</text>
      {germs.map(([x, y], i) => (step >= 3 && i < 3) || (step === 4 && i !== 4) ? null : <Germ key={i} x={step === 4 ? 410 : x} y={step === 4 ? 88 : y} />)}
      <circle cx="112" cy="116" r="28" className="fill-tint-2" /><text x="112" y="121" textAnchor="middle" className={mark}>mast</text>
      {step >= 1 && step < 4 && [[150, 100], [158, 124], [146, 146], [176, 138], [124, 158], [178, 112], [96, 160]].map(([x, y]) => <circle key={`${x}`} cx={x} cy={y} r="5" className="learn-in fill-tint-6" />)}
      {[[200, 0], [280, 1], [360, 2]].map(([x, i]) => <g key={i} className="learn-move" style={{ transform: step >= 3 ? `translate(${[212, 262, 308][i]}px, ${[96, 124, 96][i]}px)` : `translate(${x}px, 212px)` }}><circle r="19" className="fill-tint-1 stroke-surface" strokeWidth="2" /><path d="M-8 -3 a5 5 0 1 0 1 0 M4 -6 a5 5 0 1 0 1 0" className="fill-surface" /></g>)}
      {step === 4 && <g className="learn-in"><path d="M410 88 l-26 -20 M410 88 l28 -18 M410 88 l32 14 M410 88 l-30 16 M410 88 l4 32" strokeWidth="9" strokeLinecap="round" className="stroke-tint-3" /><circle cx="410" cy="88" r="19" className="fill-tint-3" /><path d="M446 116 H498 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth="5" className="stroke-ink" /><text x="470" y="146" textAnchor="middle" className={small}>to the node</text></g>}
    </Frame>
  )
}

export function MhcLab() {
  const [i, setI] = useState('0')
  const c = CASES[+i], two = c.mhc === 'MHC II', none = c.mhc === 'none'
  return (
    <div className="space-y-3">
      <Chips label="Who shows?" value={i} onChange={setI} options={CASES.map((x, k) => ({ id: String(k), label: x.id, color: [7, 4, 2, 5, 12][k] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${c.mhc}, ${c.name}`}>
        <circle cx="110" cy="106" r="84" className={`${none ? 'fill-tint-7-soft stroke-tint-7' : two ? 'fill-tint-4-soft stroke-tint-4' : 'fill-tint-3-soft stroke-tint-3'}`} strokeWidth="5" />
        {!none && <circle cx="84" cy="122" r="28" className="fill-tint-2" opacity=".5" />}{+i === 0 && [[70, 66], [104, 58], [128, 84]].map(([x, y]) => <path key={x} d={`M${x} ${y - 11} l10 6 v11 l-10 6 l-10 -6 v-11 Z`} className="fill-tint-5" />)}{two && <><circle cx="128" cy="78" r="26" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" /><ellipse cx="128" cy="78" rx="15" ry="8" className="fill-tint-5" /></>}
        {!none && <g><path d={two ? 'M192 98 H222 M192 114 H222' : 'M192 106 H222'} strokeWidth="8" className="stroke-ink" /><circle cx="230" cy="106" r="8" className={+i === 3 ? 'fill-tint-3' : 'fill-tint-5'} /><text x="236" y="66" textAnchor="middle" className={label}>{c.mhc}</text></g>}
        {c.t !== 'none' ? <g className="learn-in"><path d="M240 96 H268 M240 116 H268" strokeWidth="7" className="stroke-tint-1" /><circle cx="330" cy="106" r="62" className="fill-tint-1" /><text x="330" y="104" textAnchor="middle" className="fill-surface text-[20px] font-bold">{c.t}</text><text x="330" y="124" textAnchor="middle" className={mark}>{c.t === 'CD8' ? 'killer' : 'helper'}</text><text x="458" y="100" textAnchor="middle" style={{ fontSize: 34 }}>{c.t === 'CD8' ? '💥' : '📣'}</text><text x="458" y="130" textAnchor="middle" className={small}>{c.t === 'CD8' ? 'kills' : 'calls'}</text></g> : <text x="360" y="112" textAnchor="middle" className={label}>no T cell reacts</text>}
      </svg>
      <p className={note}>{c.end} {c.t !== 'none' && <>Check: {two ? '2 × 4' : '1 × 8'} = <b>8</b>.</>}</p>
    </div>
  )
}

export function CloneLab() {
  const [n, setN] = useState(0)
  const T = ['fill-tint-1', 'fill-tint-3', 'fill-tint-5', 'fill-tint-2', 'fill-tint-6'], show = Math.min(48, clones(n))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${clones(n)} cells`}>
        {T.map((c, i) => <g key={i} opacity={i === 2 || n === 0 ? 1 : 0.35}><circle cx="44" cy={28 + i * 40} r="14" className={c} /><path d={`M58 ${28 + i * 40} ${['h8 m0 -7 v14', 'h6 l8 -8 M64 68 l8 8', 'h8 m10 -8 l-10 8 l10 8', 'h6 m0 -7 h9 M64 148 v14 h9', 'h14'][i]}`} fill="none" strokeWidth="4" className="stroke-ink" /></g>)}
        <path d="M112 108 l-26 -8 v16 Z" className="fill-tint-7" /><text x="116" y="92" className={small}>antigen</text>
        {n > 0 && Array.from({ length: show }, (_, k) => <circle key={k} cx={188 + (k % 12) * 27} cy={66 + Math.floor(k / 12) * 28} r={n > 5 && k % 12 !== 0 ? 11 : 10} className={`learn-in ${n > 5 && k % 12 === 0 ? 'fill-tint-2' : 'fill-tint-5'}`} />)}
        <text x="336" y="34" textAnchor="middle" className="fill-ink text-[20px] font-bold">{clones(n).toLocaleString('en-US')} {n ? 'identical cells' : 'cell that fits'}</text>{n > 5 && <text x="336" y="196" textAnchor="middle" className={small}>green: plasma cells, purple: memory cells{clones(n) > 48 ? ' (not all drawn)' : ''}</text>}
      </svg>
      <Slider label="Divisions" value={n} min={0} max={14} step={1} onChange={setN} color={5} />
      <p className={note}>{n === 0 ? 'Every B cell has ITS OWN receptor, made at random BEFORE the germ comes. Only one fits.' : 'The germ doesn’t teach the cell anything. It CHOOSES the one that already fits. That’s clonal selection.'} At two divisions a day, {n} divisions take about {n / 2} days. That’s why you’re ill for a week the first time.</p>
    </div>
  )
}

export function AnswerLab() {
  const [d, setD] = useState(10)
  return (
    <div className="space-y-3">
      <Chart title="Antibodies after contact" xLabel="days after contact" yLabel="amount (relative)" x={[0, 40]} y={[0, 110]} vLines={[{ at: d }]} series={[{ id: '1', label: 'first contact', tint: 12, points: sample((x) => answer(x, false), 0, 40, 160) }, { id: '2', label: 'second contact', tint: 5, points: sample((x) => answer(x, true), 0, 40, 160) }]} />
      <Slider label="Day" value={d} min={0} max={40} step={1} onChange={setD} color={5} />
      <p className={note}>Day {d}: first time <b>{Math.round(answer(d, false))}</b>, second time <b>{Math.round(answer(d, true))}</b>. The first time mostly <b>IgM</b>, later <b>IgG</b>. The second time memory cells start: faster, more, better fitting, and mostly <b>IgG</b>. A vaccine is the first contact without the illness. <span className="text-muted">A typical shape, not measured values.</span></p>
    </div>
  )
}

export function AntibodyLab() {
  const [k, setK] = useState<string>('tip')
  const p = PARTS.find((x) => x.id === k)!, o = (i: string) => (k === i ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <Chips label="Part" value={k} onChange={setK} options={PARTS.map((x, i) => ({ id: x.id, label: x.id, color: [7, 1, 5, 6, 2][i] }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={p.line}>
        <g opacity={o('heavy')}><Line d="M250 236 V146 L176 62 M270 236 V146 L344 62" c="stroke-tint-1" w={15} /></g><g opacity={o('stem')}><Line d="M250 236 V160 M270 236 V160" c="stroke-tint-2" w={15} /></g>
        <g opacity={o('light')}><Line d="M206 132 L150 68 M314 132 L370 68" c="stroke-tint-5" w={13} /></g>
        <g opacity={o('tip')}><Line d="M176 62 L158 42 M344 62 L362 42 M150 68 L134 50 M370 68 L386 50" c="stroke-tint-7" w={14} /></g>
        <g opacity={o('bridge')}><Line d="M250 164 H270 M250 180 H270 M212 126 L222 116 M308 126 L298 116" c="stroke-tint-6" w={5} /></g>
        {[[130, 30, 40], [390, 30, -40]].map(([x, y, r]) => <path key={x} d="M-14 -12 H14 L0 12 Z" transform={`translate(${x} ${y}) rotate(${r > 0 ? -42 : 42})`} className="fill-tint-4" />)}<text x="60" y="26" className={small}>antigen</text>
        <text x="420" y="196" className={label}>{k}</text>
      </svg>
      <p className={note}>{p.line}</p>
    </div>
  )
}

export function MixLab() {
  const [v, setV] = useState(40)
  const [d, setD] = useState(23)
  const [j, setJ] = useState(6)
  const n = joined(v, d, j)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`${n} combinations`}>{([['V', v, 8, 'fill-tint-7'], ['D', d, 5, 'fill-tint-6'], ['J', j, 3, 'fill-tint-5']] as const).map(([t, , m, c], i) => <g key={t}>{Array.from({ length: m }, (_, q) => <rect key={q} x={[20, 236, 378][i] + q * 25} y="24" width="20" height="26" rx="5" className={c} opacity={q === [5, 1, 1][i] ? 1 : 0.35} />)}<text x={[120, 298, 415][i]} y="16" textAnchor="middle" className={small}>{t}</text></g>)}<path d="M155 56 L230 88 M271 56 L258 88 M413 56 L288 88" strokeWidth="2.5" className="stroke-tint-12" /><rect x="212" y="90" width="32" height="26" rx="5" className="fill-tint-7" /><rect x="244" y="90" width="28" height="26" className="fill-tint-6" /><rect x="272" y="90" width="32" height="26" rx="5" className="fill-tint-5" /><text x="320" y="109" className={label}>{n.toLocaleString('en-US')} heavy chains</text></svg>
      <Slider label="V pieces" value={v} min={5} max={50} step={5} onChange={setV} color={7} /><Slider label="D pieces" value={d} min={1} max={27} step={1} onChange={setD} color={6} /><Slider label="J pieces" value={j} min={1} max={6} step={1} onChange={setJ} color={5} />
      <p className={note}>Each B cell cuts one V, one D and one J together <b>in the DNA</b>. The light chains use only V and J. Multiply the two, add random letters at the seams: many millions of different grips from a few hundred gene pieces.</p>
    </div>
  )
}

export function SchoolSteps({ step }: { step: number }) {
  const say = ['born in the bone marrow', 'thymus: can you read our MHC?', 'do you attack our own pieces?', 'only about 2 in 100 pass', 'on duty in the nodes'][step]
  const x = [60, 200, 280, 370, 462][step], alive = [8, 8, 5, 2, 2][step], P = [[-22, -26], [14, -26], [-22, 0], [14, 0], [-22, 26], [14, 26], [-4, -13], [-4, 13]]
  return (
    <Frame say={say} h={270}>
      <rect x="14" y="60" width="96" height="140" rx="26" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><text x="62" y="48" textAnchor="middle" className={label}>marrow</text><rect x="150" y="60" width="264" height="140" rx="26" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><text x="282" y="48" textAnchor="middle" className={label}>thymus</text><ellipse cx="464" cy="130" rx="44" ry="66" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" /><text x="464" y="48" textAnchor="middle" className={label}>node</text>
      <path d="M242 72 V188 M328 72 V188" strokeWidth="4" strokeDasharray="8 8" className="stroke-tint-2" />
      {P.map(([a, b], i) => <circle key={i} r="11" className={`learn-move ${i < 2 ? 'fill-tint-1' : i < 5 ? 'fill-tint-7' : 'fill-tint-12'}`} opacity={i < alive ? 1 : 0} style={{ transform: `translate(${x + a}px, ${128 + b}px)` }} />)}
      {step >= 2 && <text x="194" y="224" textAnchor="middle" className={small}>can’t read: die</text>}{step >= 3 && <text x="258" y="224" className={small}>attack us: die or become regulators</text>}
    </Frame>
  )
}

export function LysisTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Target cells killed after 5 hours (%). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Target cells', 'Killed'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{LYSIS.map((l) => <tr key={l.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{l.id}</th><td className="px-1 py-1.5">{l.kill}</td></tr>)}</tbody></table>
    </figure>
  )
}
