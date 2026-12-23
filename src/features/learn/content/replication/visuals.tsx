import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { bands, CREW, hours, LIMIT, PULSE, telomere, type Hypothesis } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function CopySteps({ step }: { step: number }) {
  const say = ['the parent helix', 'the strands part', 'each one is a template', 'two helices: each half old, half new'][step]
  const rung = (x: number, y1: number, y2: number, k: string) => <path key={k} d={`M${x} ${y1} V${y2}`} strokeWidth="5" className="stroke-muted" opacity=".6" />
  const gap = step === 0 ? 0 : 56
  const xs = Array.from({ length: 11 }, (_, i) => 70 + i * 38)
  return (
    <Frame say={say} h={290}>
      <g className="learn-move" style={{ transform: `translateY(${-gap}px)` }}><Line d="M50 116 H470" c="stroke-tint-1" w={12} />{xs.map((x) => rung(x, 122, 138, `a${x}`))}</g>
      <g className="learn-move" style={{ transform: `translateY(${gap}px)` }}><Line d="M50 160 H470" c="stroke-tint-1" w={12} />{xs.map((x) => rung(x, 138, 154, `b${x}`))}</g>
      {step >= 2 && <g className="learn-in"><Line d={step === 2 ? 'M50 104 H260' : 'M50 104 H470'} c="stroke-tint-4" w={12} />{xs.filter((x) => step > 2 || x < 260).map((x) => rung(x, 82, 98, `c${x}`))}<Line d={step === 2 ? 'M470 172 H260' : 'M470 172 H50'} c="stroke-tint-4" w={12} />{xs.filter((x) => step > 2 || x > 260).map((x) => rung(x, 178, 194, `d${x}`))}</g>}
      <text x="60" y="34" className={small}>blue: old</text>{step >= 2 && <text x="150" y="34" className="learn-in fill-tint-4 text-[13px] font-semibold">orange: new</text>}
    </Frame>
  )
}

const HYP = { semi: 'semiconservative', cons: 'conservative', disp: 'dispersive' }
export function BandLab() {
  const [n, setN] = useState(0)
  const [h, setH] = useState<Hypothesis>('cons')
  const real = bands('semi', n)
  const guess = bands(h, n)
  const same = JSON.stringify(real) === JSON.stringify(guess)
  const tube = (x: number, b: { heavy: number; share: number }[], t: string) => <g><path d={`M${x - 42} 30 V176 Q${x - 42} 216 ${x} 216 Q${x + 42} 216 ${x + 42} 176 V30`} className="fill-surface stroke-line" strokeWidth="4" />{b.map((k) => <rect key={k.heavy} x={x - 36} y={64 + k.heavy * 100 - 4 - k.share * 9} width="72" height={8 + k.share * 18} rx="5" className="learn-move fill-tint-1" opacity={0.35 + 0.65 * k.share} />)}<text x={x} y="240" textAnchor="middle" className={label}>{t}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="Hypothesis" value={h} onChange={(x) => setH(x as Hypothesis)} options={Object.entries(HYP).map(([id, l], i) => ({ id, label: l, color: [5, 7, 4][i] }))} />
      <svg viewBox="0 0 520 256" className={SVG} role="img" aria-label={`Bands after ${n} rounds`}>{tube(150, guess, 'your hypothesis')}{tube(370, real, 'the experiment')}<text x="260" y="70" textAnchor="middle" className={small}>light</text><text x="260" y="120" textAnchor="middle" className={small}>hybrid</text><text x="260" y="170" textAnchor="middle" className={small}>heavy</text></svg>
      <Slider label="Rounds in light medium (¹⁴N)" value={n} min={0} max={4} step={1} onChange={setN} color={1} />
      <p className={note}>{n === 0 ? 'All grown in heavy nitrogen (¹⁵N). Now let them divide in light medium.' : same ? (h === 'semi' && n > 1 ? 'It fits. The hybrid band never disappears, it only gets paler.' : 'It still fits. Another round will tell.') : h === 'cons' ? 'Doesn’t fit: conservative would always leave a heavy band. There is none.' : 'Doesn’t fit: dispersive would give ONE band that slowly drifts up. There are two.'}</p>
    </div>
  )
}

const POS: Record<string, [number, number]> = { topo: [482, 146], helicase: [396, 146], ssb: [336, 104], primase: [300, 226], pol3: [292, 74], pol1: [146, 226], ligase: [96, 226] }
function Fork({ step, off = '' }: { step: number; off?: string }) {
  const show = (id: string, at: number) => step >= at && off !== id
  const dot = (id: string, at: number, r = 23) => show(id, at) && <g key={id} className="learn-in"><circle cx={POS[id][0]} cy={POS[id][1]} r={r} className={{ topo: 'fill-tint-12', helicase: 'fill-tint-4', ssb: 'fill-tint-6', primase: 'fill-tint-7', pol3: 'fill-tint-1', pol1: 'fill-tint-2', ligase: 'fill-tint-5' }[id]} /><text x={POS[id][0]} y={POS[id][1] + 5} textAnchor="middle" className={mark}>{{ topo: 'topo', helicase: 'heli', ssb: 'SSB', primase: 'prim', pol3: 'pol III', pol1: 'pol I', ligase: 'lig' }[id]}</text></g>
  const open = step >= 1 && off !== 'helicase'
  const grow = open && step >= 4 && off !== 'primase' && off !== 'pol3' && off !== 'topo' && off !== 'ssb'
  const prime = open && step >= 3 && off !== 'primase'
  return <>
    {open ? <><Line d="M40 92 H330 L396 138 H516" c="stroke-tint-12" /><Line d="M40 200 H330 L396 154 H516" c="stroke-tint-12" /></> : <><Line d="M40 138 H516" c="stroke-tint-12" /><Line d="M40 154 H516" c="stroke-tint-12" /></>}
    <text x="20" y={open ? 97 : 135} className={small}>3′</text><text x="20" y={open ? 205 : 168} className={small}>5′</text>
    {prime && <><Line d="M44 74 H74" c="learn-in stroke-tint-7" /><Line d="M306 218 H278" c="learn-in stroke-tint-7" />{step >= 4 && <Line d="M186 218 H160" c="learn-in stroke-tint-7" />}</>}
    {grow && <><Line d="M82 74 H280 m-12 -9 l13 9 l-13 9" c="learn-in stroke-tint-1" />{step >= 4 && <><Line d="M268 218 H200 m12 -9 l-13 9 l13 9" c="learn-in stroke-tint-1" /><Line d={step >= 5 && off !== 'pol1' ? 'M186 218 H110' : 'M150 218 H110'} c="learn-in stroke-tint-1" /></>}<Line d={step >= 5 && off !== 'ligase' ? 'M110 218 H44' : 'M94 218 H44'} c="learn-in stroke-tint-1" /></>}
    {(['topo', 'helicase', 'ssb', 'primase', 'pol3', 'pol1', 'ligase'] as const).map((id) => dot(id, { topo: 2, helicase: 1, ssb: 2, primase: 3, pol3: 4, pol1: 5, ligase: 5 }[id]))}
    {step >= 4 && <><text x="150" y="58" textAnchor="middle" className={small}>leading strand</text><text x="216" y="262" textAnchor="middle" className={small}>lagging strand, in pieces</text></>}
  </>
}
export function ForkSteps({ step }: { step: number }) {
  return <Frame say={['the parent helix', 'helicase opens the fork', 'SSB holds, topoisomerase loosens', 'primase sets RNA primers (red)', 'polymerase III builds 5′ to 3′ (blue)', 'polymerase I swaps the RNA, ligase joins'][step]} h={308}><Fork step={step} /></Frame>
}
export function CrewLab() {
  const [id, setId] = useState('none')
  const c = CREW.find((x) => x.id === id)
  return (
    <div className="space-y-3">
      <Chips label="Send home" value={id} onChange={setId} options={[{ id: 'none', label: 'all are there', color: 5 }, ...CREW.map((x) => ({ id: x.id, label: `no ${x.name}`, color: x.tint }))]} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={c ? `Fork without ${c.name}` : 'Complete fork'}><Fork step={5} off={id} /></svg>
      <p className={note}>{c ? <><strong>{c.name}.</strong> {c.job} <strong>Without it:</strong> {c.off}</> : 'Everything runs. Now send someone home.'}</p>
    </div>
  )
}

export function OriginLab() {
  const [who, setWho] = useState('human')
  const [o, setO] = useState(1)
  const human = who === 'human'
  const [len, speed] = human ? [150e6, 50] : [4.6e6, 850]
  const n = human ? 10 ** o : 1
  const t = hours(len, n, speed)
  const eyes = Math.min(6, human ? 1 + Math.round(o * 1.7) : 1)
  return (
    <div className="space-y-3">
      <Chips label="Who?" value={who} onChange={setWho} options={[{ id: 'human', label: 'human chromosome', color: 1 }, { id: 'bact', label: 'E. coli', color: 5 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label="Replication bubbles">{human ? <><Line d="M20 80 H500" c="stroke-tint-12" />{Array.from({ length: eyes }, (_, i) => { const x = (520 / (eyes + 1)) * (i + 1); return <g key={i} className="learn-in"><ellipse cx={x} cy="80" rx={Math.min(40, 170 / eyes)} ry="26" className="fill-surface-2 stroke-tint-12" strokeWidth="8" /><ellipse cx={x} cy="80" rx={Math.min(40, 170 / eyes) - 10} ry="15" fill="none" strokeWidth="5" className="stroke-tint-4" /></g> })}</> : <><circle cx="260" cy="80" r="56" fill="none" strokeWidth="8" className="stroke-tint-12" /><path d="M214 48 Q260 74 306 48" fill="none" strokeWidth="8" className="stroke-tint-4" /></>}<text x="260" y="158" textAnchor="middle" className={label}>{t >= 48 ? `${(t / 24).toFixed(0)} days` : t >= 1 ? `${t.toFixed(1)} hours` : `${(t * 60).toFixed(0)} minutes`}</text></svg>
      {human && <Chips label="Origins" value={String(o)} onChange={(x) => setO(+x)} options={[0, 1, 2, 3].map((x) => ({ id: String(x), label: `${10 ** x} ${x ? 'origins' : 'origin'}`, color: 4 }))} />}
      <p className={note}>{human ? 'About 150 million pairs, 50 per second and fork. With a single origin the cell would wait for over two weeks. So it starts at very many places at once.' : 'Small, round, fast (about 850 per second): one origin is enough.'} Two forks run from each origin. (Real origins don’t all fire at the same time.)</p>
    </div>
  )
}

export function EndSteps({ step }: { step: number }) {
  const say = ['the end of a chromosome', 'the last primer lies at the very end', 'primer removed: nothing to hook onto', 'telomerase lengthens the OLD strand', 'now there is room to fill in'][step]
  return (
    <Frame say={say} h={250}>
      <text x="26" y="76" className={small}>5′</text><Line d={step >= 3 ? 'M50 70 H490' : 'M50 70 H380'} c="stroke-tint-12" w={12} />{step >= 3 && <g className="learn-in"><Line d="M386 70 H490" c="stroke-tint-6" w={12} /><ellipse cx="456" cy="96" rx="54" ry="24" className="fill-tint-2" /><text x="456" y="101" textAnchor="middle" className={mark}>telomerase</text></g>}
      <text x={step >= 3 ? 500 : 394} y="76" className={small}>3′</text>
      {step >= 1 && <g className="learn-in"><Line d="M340 134 H60 m14 -10 l-14 10 l14 10" c="stroke-tint-1" w={10} />{step < 2 ? <Line d="M380 134 H350" c="stroke-tint-7" w={10} /> : step < 4 ? <rect x="346" y="122" width="38" height="24" rx="6" fill="none" strokeWidth="3" strokeDasharray="6 5" className="stroke-tint-7" /> : <Line d="M440 134 H350" c="learn-in stroke-tint-1" w={10} />}</g>}
      {step === 2 && <text x="366" y="174" textAnchor="middle" className={small}>lost</text>}{step >= 3 && <text x="438" y="50" textAnchor="middle" className={small}>TTAGGG TTAGGG</text>}
      <text x="200" y="54" textAnchor="middle" className={small}>template</text>
    </Frame>
  )
}

export function TelomereLab() {
  const [n, setN] = useState(0)
  const [on, setOn] = useState('no')
  const y = telomere(n, on === 'yes')
  return (
    <div className="space-y-3">
      <Chips label="Telomerase" value={on} onChange={setOn} options={[{ id: 'no', label: 'body cell, no telomerase', color: 7 }, { id: 'yes', label: 'germ cell or cancer, active', color: 5 }]} />
      <Chart title="Length of a telomere (simple model)" x={[0, 80]} y={[0, 12]} xLabel="cell divisions" yLabel="thousand base pairs" series={[{ id: 't', label: 'telomere', points: sample((x) => telomere(x, on === 'yes'), 0, 80), tint: on === 'yes' ? 5 : 7 }]} hLines={[{ at: LIMIT, label: 'too short', tint: 12 }]} markers={[{ x: n, y, tint: 1, label: 'now' }]} />
      <Slider label="Divisions" value={n} min={0} max={80} step={5} onChange={setN} color={1} />
      <p className={note}>{on === 'yes' ? 'It is topped up again and again: the cell can divide without end. Good for germ cells, dangerous in cancer.' : y <= LIMIT ? 'Too short. The cell stops dividing (senescence). A brake against cancer, and a part of aging.' : 'With each division a little is lost. No gene is hit, only the repeats.'}</p>
    </div>
  )
}

export function PulseTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Share of the radioactivity found in short DNA pieces. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Cells', 'After 5 s', 'After 60 s'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{PULSE.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.s5}%</td><td className="px-1 py-1.5">{s.s60}%</td></tr>)}</tbody></table>
    </figure>
  )
}
