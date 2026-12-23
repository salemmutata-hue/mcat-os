import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { chiSquare, CRITICAL, FLIES, gameteShares, hardy, middle, missed, ORDERS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Pea = ({ x, y, tall = true, s = 1, unknown }: { x: number; y: number; tall?: boolean; s?: number; unknown?: boolean }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d={`M0 0 V${tall ? -72 : -30}`} strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" />{(tall ? [-22, -44, -64] : [-22]).map((h, i) => <path key={h} d={`M0 ${h} q${i % 2 ? -18 : 18} -14 ${i % 2 ? -26 : 26} 2 q${i % 2 ? 14 : -14} 10 ${i % 2 ? 26 : -26} -2`} className="fill-tint-5" />)}<circle cy={tall ? -78 : -36} r="9" className="fill-tint-3" />{unknown && <text x="22" y="-74" className="fill-ink text-[26px] font-bold">?</text>}</g>

export function TestLab() {
  const [hid, setHid] = useState('Tt')
  const [n, setN] = useState(4)
  const het = hid === 'Tt'
  const kids = Array.from({ length: n }, (_, i) => !het || [1, 1, 0, 1, 0, 0, 1, 0, 1, 0][i] === 1)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What is secretly in the tall plant?</p><Chips label="Genotype" value={hid} onChange={setHid} options={[{ id: 'TT', label: 'TT', color: 5 }, { id: 'Tt', label: 'Tt', color: 6 }]} /></div>
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${kids.filter(Boolean).length} tall, ${kids.filter((k) => !k).length} short`}><Pea x={190} y={104} unknown /><text x="260" y="76" textAnchor="middle" className="fill-ink text-[24px]">×</text><Pea x={330} y={104} tall={false} /><text x="372" y="100" className={label}>tt</text><path d="M30 126 H490" strokeWidth="2" className="stroke-line" />{kids.map((t, i) => <Pea key={i} x={44 + i * 48} y={218} tall={t} s={0.85} />)}</svg>
      <Slider label="Offspring looked at" value={n} min={1} max={10} step={1} onChange={setN} color={3} />
      <p className={note}>{kids.some((k) => !k) ? 'A single short child gives it away: the tall parent carries t.' : het ? 'So far all tall, although it’s Tt! Look at more.' : 'All tall. With many offspring that speaks for TT.'} If it were Tt, {n} tall in a row would happen by chance in {missed(n) < 1 ? missed(n).toFixed(1) : Math.round(missed(n))}% of cases.</p>
    </div>
  )
}

export function MapLab() {
  const [d, setD] = useState(10)
  const g = gameteShares(d), N = ['AB', 'ab', 'Ab', 'aB'], x2 = 90 + d * 6.6
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${d} map units apart`}><path d="M50 50 H470" strokeWidth="16" strokeLinecap="round" className="stroke-tint-1" /><path d="M90 38 V62" strokeWidth="9" className="stroke-tint-7" /><path className="learn-move stroke-tint-7" d={`M${x2} 38 V62`} strokeWidth="9" /><text x="90" y="28" textAnchor="middle" className={label}>A</text><text x={x2} y="28" textAnchor="middle" className={label}>B</text>{N.map((t, i) => <g key={t}><rect x={74 + i * 106} y={212 - g[i] * 2.2} width="56" height={g[i] * 2.2} rx="6" className={`learn-move ${i < 2 ? 'fill-tint-5' : 'fill-tint-4'}`} /><text x={102 + i * 106} y={204 - g[i] * 2.2} textAnchor="middle" className={small}>{g[i]}%</text><text x={102 + i * 106} y="234" textAnchor="middle" className={label}>{t}</text></g>)}</svg>
      <Slider label="Distance (map units)" value={d} min={0} max={50} step={1} onChange={setD} color={4} />
      <p className={note}>{d === 0 ? 'Side by side: never separated.' : d === 50 ? 'All four equally often. Now nobody can tell whether they are far apart or on different chromosomes.' : `Teal: like the parents. Orange: recombinant, together ${d}%.`} <span className="text-muted">At larger distances double crossovers would hide some.</span></p>
    </div>
  )
}

export function OrderLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState('')
  const { d } = ORDERS[i], m = middle(d), ends = ['A', 'B', 'C'].filter((g) => g !== m)
  const key = (a: string, b: string) => d[[a, b].sort().join('')], X = 90 + (340 * key(ends[0], m)) / (key(ends[0], m) + key(m, ends[1]))
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center text-ink">{Object.entries(d).map(([k, v]) => <div key={k} className="rounded-2xl bg-tint-1-soft p-3"><p className="text-sm">{k[0]} to {k[1]}</p><p className="text-xl font-bold">{v}%</p></div>)}</div>
      <p className={q}>Which gene is in the middle?</p>
      <div className="flex gap-2">{['A', 'B', 'C'].map((g) => <button key={g} type="button" aria-pressed={pick === g} onClick={() => setPick(g)} className={`h-12 w-16 rounded-2xl border-2 text-lg font-bold text-ink ${pick && g === m ? 'border-tint-5 bg-tint-5-soft' : pick === g ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{g}</button>)}</div>
      {pick && <><svg viewBox="0 0 520 90" className={`learn-in ${SVG}`} role="img" aria-label={`order ${ends[0]} ${m} ${ends[1]}`}><path d="M70 56 H450" strokeWidth="14" strokeLinecap="round" className="stroke-tint-1" />{[[ends[0], 90], [m, X], [ends[1], 430]].map(([g, x]) => <g key={g}><path d={`M${x} 44 V68`} strokeWidth="8" className="stroke-tint-7" /><text x={x} y="34" textAnchor="middle" className={label}>{g}</text></g>)}</svg><p className={note}><strong>{m}.</strong> {ends.join(' and ')} are the farthest apart, so they’re the ends. The two short pieces add up to a little MORE than the long one: there double crossovers go unseen.</p></>}
      <button type="button" onClick={() => { setI((i + 1) % ORDERS.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next map</button>
    </div>
  )
}

export function HardyLab() {
  const [v, setV] = useState(40)
  const Q = v / 100, h = hardy(Q), W = 200, p = 1 - Q
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`AA ${h.AA.toFixed(0)}, Aa ${h.Aa.toFixed(0)}, aa ${h.aa.toFixed(0)} percent`}><g transform="translate(70 34)"><rect width={W * p} height={W * p} className="learn-move fill-tint-5" /><rect x={W * p} width={W * Q} height={W * p} className="learn-move fill-tint-6" /><rect y={W * p} width={W * p} height={W * Q} className="learn-move fill-tint-6" /><rect x={W * p} y={W * p} width={W * Q} height={W * Q} className="learn-move fill-tint-7" /><text x={(W * p) / 2} y="-9" textAnchor="middle" className={small}>p</text><text x={W * p + (W * Q) / 2} y="-9" textAnchor="middle" className={small}>q</text></g>{[['AA = p²', h.AA, 'fill-tint-5'], ['Aa = 2pq', h.Aa, 'fill-tint-6'], ['aa = q²', h.aa, 'fill-tint-7']].map(([t, n, c], i) => <g key={String(t)}><circle cx="312" cy={78 + i * 48} r="10" className={String(c)} /><text x="332" y={83 + i * 48} className={label}>{t}</text><text x="488" y={83 + i * 48} textAnchor="end" className={label}>{Number(n).toFixed(0)}%</text></g>)}</svg>
      <Slider label="q, frequency of allele a" value={v} min={1} max={99} step={1} unit="%" onChange={setV} color={7} />
      <p className={note}>p = {p.toFixed(2)}, q = {Q.toFixed(2)}. {v <= 10 ? `The rarer a is, the more of it hides: here there are ${Math.round(h.Aa / h.aa)} carriers for every affected person.` : 'The square always adds up to 100%.'}</p>
    </div>
  )
}

export function HardyChart() {
  return <Chart title="Hardy-Weinberg" x={[0, 1]} y={[0, 100]} xLabel="q (allele a)" yLabel="people (%)" series={[{ id: 'AA', label: 'AA', points: sample((x) => hardy(x).AA, 0, 1), tint: 5 }, { id: 'Aa', label: 'Aa (carriers)', points: sample((x) => hardy(x).Aa, 0, 1), tint: 4 }, { id: 'aa', label: 'aa', points: sample((x) => hardy(x).aa, 0, 1), tint: 7 }]} />
}

export function SolveSteps({ step }: { step: number }) {
  const say = ['given: 9 of 100 people have aa', 'q² = 0.09, so q = 0.3', 'p = 1 − 0.3 = 0.7', 'carriers: 2 × 0.7 × 0.3 = 42%'][step]
  return <Frame say={say} h={270}>{Array.from({ length: 100 }, (_, i) => { const c = i < 9 ? 'fill-tint-7' : step === 3 && i < 51 ? 'fill-tint-6' : 'fill-tint-12'; return <circle key={i} cx={112 + (i % 20) * 15.6} cy={46 + Math.floor(i / 20) * 26} r="6.5" className={`learn-move ${c}`} opacity={i < 9 || (step === 3 && i < 51) ? 1 : 0.5} /> })}<g className="fill-ink text-[17px] font-bold">{['q²', 'q', 'p', '2pq'].map((t, i) => i <= step && <g key={t} className="learn-in"><text x={110 + i * 100} y="196" textAnchor="middle">{t}</text><text x={110 + i * 100} y="222" textAnchor="middle" className="fill-tint-2 text-[17px] font-bold">{['0.09', '0.30', '0.70', '0.42'][i]}</text></g>)}</g></Frame>
}

export function ChiLab() {
  const [o, setO] = useState(75)
  const [big, setBig] = useState('1')
  const k = Number(big), obs = [o * k, (100 - o) * k], exp = [75 * k, 25 * k], c = chiSquare(obs, exp), sig = c > CRITICAL[0]
  return (
    <div className="space-y-3">
      <p className={q}>You expect 3 : 1. How far off may the result be?</p>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`chi-square ${c.toFixed(1)}`}>{[['tall', obs[0], exp[0]], ['short', obs[1], exp[1]]].map(([t, a, b], i) => <g key={t}><text x="28" y={40 + i * 50} className={label}>{t}</text><rect x="90" y={22 + i * 50} width={(Number(a) / k) * 3.4} height="15" rx="5" className="learn-move fill-tint-1" /><rect x="90" y={40 + i * 50} width={(Number(b) / k) * 3.4} height="9" rx="4" className="fill-tint-12" /><text x={98 + Math.max(Number(a), Number(b)) / k * 3.4} y={36 + i * 50} className={small}>{a}</text></g>)}<text x="260" y="140" textAnchor="middle" className={label}>χ² = {c.toFixed(2)} {sig ? '>' : '<'} 3.84</text><text x="260" y="160" textAnchor="middle" className={small}>blue: counted, gray: expected</text></svg>
      <Slider label="Tall plants" value={o} min={55} max={95} step={1} unit="%" onChange={setO} color={1} />
      <div className="space-y-1.5"><p className={q}>How many plants in all?</p><Chips label="Number" value={big} onChange={setBig} options={[{ id: '1', label: '100', color: 2 }, { id: '10', label: '1,000', color: 2 }]} /></div>
      <p className={note}>{sig ? 'Too far off for chance alone (p below 5%). The assumption of 3 : 1 probably doesn’t hold.' : 'Chance can explain that. We keep the assumption, which doesn’t PROVE it.'} The same percentages weigh more with more plants.</p>
    </div>
  )
}

export function FlyTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. 1,000 offspring. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{FLIES.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5 text-right font-semibold">{s.n}</td></tr>)}</tbody></table>
    </figure>
  )
}
