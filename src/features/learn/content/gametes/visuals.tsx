import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { Cell, Chr } from '../meiosis/visuals'
import { COUNTS, EGG, labor, PARTS, TESTIS, WEEK, WHO } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const A = 'stroke-tint-3', B = 'stroke-tint-1'

export const WhoLab = () => <SortLab label="Egg or sperm" cards={WHO} options={['Egg', 'Sperm', 'Both']} />

const Sperm = ({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})` }}><path d="M0 14 V22" strokeWidth="6" className="stroke-tint-4" /><path d="M0 22 q8 12 0 22 t0 22" fill="none" strokeWidth="3" strokeLinecap="round" className="stroke-tint-1" /><ellipse rx="9" ry="14" className="fill-tint-1" /><path d="M-9 -2 a9 13 0 0 1 18 0 z" className="fill-tint-7" /></g>

export function SpermSteps({ step }: { step: number }) {
  const say = ['spermatogonium: a stem cell (2n)', 'mitosis: one stays a stem cell, one goes on', 'meiosis I: two secondary spermatocytes (n)', 'meiosis II: four spermatids (n)', 'remodeling: four sperm'][step]
  const node = (x: number, y: number, r: number, t: string, c = 'fill-tint-6-soft stroke-tint-6') => <g key={`${x}${y}`} className="learn-in"><circle cx={x} cy={y} r={r} strokeWidth="4" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={small}>{t}</text></g>
  return (
    <Frame say={say} h={330}>
      <g className="stroke-tint-12" strokeWidth="3">{step > 0 && <path d="M260 56 L140 74 M260 56 L300 74" />}{step > 1 && <path d="M312 118 L190 142 M312 118 L410 142" />}{step > 2 && <path d="M178 186 L120 214 M178 186 L236 214 M422 186 L364 214 M422 186 L480 214" />}</g>
      {node(260, 34, 22, '2n')}
      {step > 0 && <>{node(116, 86, 22, '2n')}<text x="116" y="126" textAnchor="middle" className={small}>stays a stem cell</text>{node(312, 92, 28, '2n', 'fill-tint-3-soft stroke-tint-3')}<text x="350" y="88" className={small}>primary spermatocyte</text></>}
      {step > 1 && <>{node(178, 164, 23, 'n', 'fill-tint-4-soft stroke-tint-4')}{node(422, 164, 23, 'n', 'fill-tint-4-soft stroke-tint-4')}</>}
      {step === 3 && [120, 236, 364, 480].map((x) => node(x, 236, 20, 'n', 'fill-tint-1-soft stroke-tint-1'))}
      {step === 4 && [120, 236, 364, 480].map((x) => <Sperm key={x} x={x} y={228} s={0.95} />)}
    </Frame>
  )
}

export function DialLab() {
  const [i, setI] = useState(0)
  const c = COUNTS[i], two = c.tids > c.chrom
  const D = [['chromosomes', c.chrom, 92, 'fill-tint-1'], ['chromatids', c.tids, 92, 'fill-tint-3'], ['DNA (sperm = 1)', c.dna, 4, 'fill-tint-4']] as const
  return (
    <div className="space-y-3">
      <Chips label="Cell" value={String(i)} onChange={(v) => setI(+v)} options={COUNTS.map((x, k) => ({ id: String(k), label: x.id, color: [6, 3, 4, 1, 1][k] }))} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${c.id}: ${c.chrom} chromosomes, ${c.tids} chromatids`}>
        {c.id === 'sperm' ? <Sperm x={96} y={66} s={1.7} /> : <><Cell x={96} y={98} r={i === 1 ? 72 : i === 3 ? 46 : 60} /><Chr x={c.ploidy === '2n' ? 78 : 96} y={98} h={26} c={A} two={two} />{c.ploidy === '2n' && <Chr x={114} y={98} h={26} c={B} two={two} />}</>}
        {D.map(([t, v, m, f], k) => <g key={t}><text x="206" y={36 + k * 52} className={small}>{t}</text><rect x="206" y={44 + k * 52} width="240" height="16" rx="8" className="fill-tint-12-soft" /><rect x="206" y={44 + k * 52} width={(240 * v) / m} height="16" rx="8" className={`learn-move ${f}`} /><text x="462" y={58 + k * 52} className={label}>{v}</text></g>)}
        <text x="206" y="190" className={label}>ploidy: {c.ploidy}</text>
      </svg>
      <p className={note}><b>{c.id[0].toUpperCase() + c.id.slice(1)}{i === 1 || i === 2 ? ' spermatocyte' : ''}:</b> {c.line}</p>
    </div>
  )
}

export function EggLab() {
  const [i, setI] = useState(0)
  const e = EGG[i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`${e.cell}, ${e.stop}`}>
        <circle cx="200" cy="128" r="112" className="fill-tint-6-soft" /><circle cx="200" cy="128" r="112" fill="none" strokeWidth="9" className="stroke-tint-2" opacity=".5" /><circle cx="200" cy="128" r="92" strokeWidth="4" className="fill-surface stroke-tint-6" />
        {i < 2 && <><circle cx="200" cy="128" r="44" strokeWidth="4" className="fill-tint-3-soft stroke-tint-3" /><Chr x={191} y={128} h={24} c={A} /><Chr x={210} y={128} h={24} c={B} /></>}
        {i === 2 && <g className="learn-in"><Chr x={200} y={92} h={18} c={A} /></g>}
        {i === 3 && <g className="learn-in"><circle cx="176" cy="128" r="26" strokeWidth="4" className="fill-tint-3-soft stroke-tint-3" /><circle cx="236" cy="128" r="26" strokeWidth="4" className="fill-tint-1-soft stroke-tint-1" /><Chr x={176} y={128} h={14} c={A} two={false} /><Chr x={236} y={128} h={14} c={B} two={false} /></g>}
        {e.polar > 0 && <circle cx="200" cy="28" r="11" className="learn-in fill-tint-4" />}{e.polar > 1 && <circle cx="226" cy="31" r="9" className="learn-in fill-tint-4" />}
        {e.polar > 0 && <text x="246" y="22" className={small}>{e.polar > 1 ? 'polar bodies' : 'polar body'}</text>}
        <text x="334" y="100" className={label}>{e.cell}</text><text x="334" y="126" className={small}>{e.stop}</text><text x="334" y="152" className={small}>{e.chrom} chromosomes{i === 3 ? ' + 23' : ''}</text>
      </svg>
      <Slider label={`Time: ${e.age}`} value={i + 1} min={1} max={4} step={1} onChange={(v) => setI(v - 1)} color={3} />
      <p className={note}>{e.line}</p>
    </div>
  )
}

export function PartsLab() {
  const [id, setId] = useState<string>('acrosome')
  const p = PARTS.find((x) => x.id === id)!, on = (k: string) => (k === id ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map((x, i) => ({ id: x.id, label: x.id, color: [7, 1, 4, 5][i] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={p.line}>
        <ellipse cx="94" cy="84" rx="62" ry="40" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><path d="M76 46 a62 40 0 0 0 0 76 q-18 -38 0 -76 z" className="fill-tint-7" opacity={on('acrosome')} /><ellipse cx="108" cy="84" rx="38" ry="25" className="fill-tint-1" opacity={on('nucleus')} />
        <g opacity={on('midpiece')}><rect x="158" y="66" width="104" height="36" rx="12" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" />{[172, 192, 212, 232].map((x) => <path key={x} d={`M${x} 98 L${x + 16} 70`} strokeWidth="8" strokeLinecap="round" className="stroke-tint-4" />)}</g>
        <path d="M264 84 q30 -34 60 0 t60 0 t60 0 t50 0" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-5" opacity={on('tail')} />
        {[['acrosome', 40], ['nucleus', 116], ['midpiece', 210], ['tail', 384]].map(([t, x]) => <text key={t} x={x} y="152" textAnchor="middle" className={t === id ? label : small}>{t}</text>)}
      </svg>
      <p className={note}><b>{id[0].toUpperCase() + id.slice(1)}:</b> {p.line}</p>
    </div>
  )
}

export function FertSteps({ step }: { step: number }) {
  const say = ['many arrive, ripened on the way', 'acrosome reaction: enzymes open the coat', 'fusion: the membranes join', 'the coat hardens, all others stay outside', 'meiosis II finishes, two pronuclei'][step]
  const shut = step >= 3
  return (
    <Frame say={say} h={280}>
      <circle cx="300" cy="128" r="112" fill="none" strokeWidth={shut ? 22 : 16} className="learn-move stroke-tint-2" opacity={shut ? 1 : 0.4} />
      <circle cx="300" cy="128" r="88" strokeWidth="5" className="fill-tint-6-soft stroke-tint-6" />
      {step < 4 ? <Chr x={300} y={72} h={13} c={A} /> : <g className="learn-in"><circle cx="276" cy="128" r="24" strokeWidth="4" className="fill-tint-3-soft stroke-tint-3" /><circle cx="332" cy="128" r="24" strokeWidth="4" className="fill-tint-1-soft stroke-tint-1" /></g>}
      <circle cx="300" cy="32" r="8" className="fill-tint-4" />{step === 4 && <circle cx="322" cy="34" r="7" className="learn-in fill-tint-4" />}
      {step === 1 && [[198, 116], [204, 128], [198, 140]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="4" className="learn-in fill-tint-7" />)}
      {step < 4 && <Sperm x={[110, 172, 208, 236][step]} y={128} s={0.9} r={90} />}
      <Sperm x={shut ? 100 : 124} y={62} s={0.8} r={70} /><Sperm x={shut ? 92 : 116} y={196} s={0.8} r={112} />
      {shut && Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <circle key={i} cx={300 + 96 * Math.cos(a)} cy={128 + 96 * Math.sin(a)} r="4" className="learn-in fill-tint-5" /> })}
    </Frame>
  )
}

const WAY = [[96, 66], [126, 52], [156, 50], [190, 62], [232, 92], [262, 124], [292, 140], [306, 152]]
export function WeekLab() {
  const [d, setD] = useState(0)
  const w = WEEK[d], [x, y] = WAY[d], n = [1, 2, 4, 9][d] ?? 0
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`day ${d}: ${w.what}`}>
        <path d="M84 76 Q150 28 214 82" fill="none" strokeWidth="38" strokeLinecap="round" className="stroke-tint-3-soft" /><path d="M200 74 Q270 46 340 74 Q346 150 300 202 L296 236 H244 L240 202 Q194 150 200 74 Z" strokeWidth="16" strokeLinejoin="round" className="fill-tint-3-soft stroke-tint-3" /><path d="M224 88 Q270 76 316 88 Q314 146 278 190 H262 Q226 146 224 88 Z" className="fill-surface" />
        <ellipse cx="62" cy="128" rx="34" ry="22" className="fill-tint-6" /><text x="62" y="172" textAnchor="middle" className={small}>ovary</text><text x="270" y="30" textAnchor="middle" className={small}>uterus</text>
        <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><circle r="17" strokeWidth="3" className="fill-surface stroke-tint-1" />{d < 4 ? Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / Math.max(1, n - (n === 9 ? 1 : 0)), r = n === 1 || (n === 9 && i === 8) ? 0 : n === 2 ? 6 : n === 4 ? 7 : 9; return <circle key={i} cx={r * Math.cos(a)} cy={r * Math.sin(a)} r={[11, 7, 6, 4][d]} className="fill-tint-1" /> }) : <><circle r="13" fill="none" strokeWidth="5" className="stroke-tint-5" /><circle cx="-5" cy="6" r="6" className="fill-tint-1" /></>}</g>
        <text x="364" y="112" className="fill-ink text-[22px] font-bold">day {d}</text><text x="364" y="142" className={small}>cells: {w.cells}</text>{d === 3 && <text x="364" y="166" className={small}>(not all drawn)</text>}
      </svg>
      <Slider label="Day" value={d} min={0} max={7} step={1} onChange={setD} color={1} />
      <p className={note}><b>{w.what[0].toUpperCase() + w.what.slice(1)}</b>, {w.where}. <span className="text-muted">Days are approximate.</span></p>
    </div>
  )
}

export function BirthLab() {
  const [n, setN] = useState(2)
  const P = labor(n), now = P[P.length - 1]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`strength ${now} percent`}>{P.map((v, i) => <rect key={i} x={40 + i * 54} y={170 - v * 1.4} width="38" height={v * 1.4} rx="7" className={v >= 100 ? 'learn-in fill-tint-7' : 'learn-in fill-tint-3'} />)}<path d="M30 170 H500" strokeWidth="4" className="stroke-tint-12" /><text x="260" y="192" textAnchor="middle" className={small}>strength of the contractions, round by round</text></svg>
      <Slider label="Rounds: push, stretch, oxytocin" value={n} min={0} max={8} step={1} onChange={setN} color={3} />
      <p className={note}>{now < 40 ? 'The head presses on the cervix. The stretch calls for oxytocin. Oxytocin makes the uterus press harder.' : now < 100 ? 'More pressure, more stretch, more oxytocin: positive feedback.' : 'It ends only when the baby is out and nothing is stretching anymore.'} <span className="text-muted">A picture of the idea.</span></p>
    </div>
  )
}

export function TestisTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Testis cells by DNA content (%, sperm = 1). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Sample', 'DNA 1', 'DNA 2', 'DNA 4'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{TESTIS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.c1}</td><td className="px-1 py-1.5">{t.c2}</td><td className="px-1 py-1.5">{t.c4}</td></tr>)}</tbody></table>
    </figure>
  )
}
