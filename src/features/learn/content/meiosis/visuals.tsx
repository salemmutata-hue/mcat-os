import { useState, type ReactNode } from 'react'
import { Chart } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { AMES, CHANGES, combos, COUNTS, drift, gametes, strands, xKids, xState, type XF, type XM } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

/** One chromosome: a single thread or two sisters joined at the centromere. The tip can carry a swapped piece. */
export const Chr = ({ x, y, h, c, two = true, tip, r = 0 }: { x: number; y: number; h: number; c: string; two?: boolean; tip?: string; r?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` }}>{(two ? [-6, 6] : [0]).map((d) => <g key={d}><path d={`M${d} ${-h} L${two ? d / 3 : 0} 0 L${d} ${h}`} fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" className={c} />{tip && (d === 6 || (!two && d === 0)) && <path d={`M${d * 0.8} ${h * 0.55} L${d} ${h}`} strokeWidth="9" strokeLinecap="round" className={tip} />}</g>)}<circle r="5" className="fill-ink" /></g>
export const Cell = ({ x, y, r, ry = r }: { x: number; y: number; r: number; ry?: number }) => <ellipse cx={x} cy={y} rx={r} ry={ry} strokeWidth="4" className="learn-in fill-tint-6-soft stroke-tint-6" />
const MA = 'stroke-tint-3', PA = 'stroke-tint-1'

export function MeiosisSteps({ step }: { step: number }) {
  const say = ['S phase: every chromosome is copied', 'prophase I: homologues pair up and swap pieces', 'metaphase I: the pairs line up in the middle', 'anaphase I: the homologues part', 'two haploid cells, still doubled', 'meiosis II: the sisters part. Four different cells'][step]
  const swap = step >= 1
  return (
    <Frame say={say} h={300}>
      {step < 3 && <Cell x={260} y={135} r={118} />}
      {step === 3 && <Cell x={260} y={135} r={172} ry={104} />}
      {step === 4 && <><Cell x={150} y={135} r={92} /><Cell x={370} y={135} r={92} /></>}
      {step === 5 && [66, 194, 326, 454].map((x) => <Cell key={x} x={x} y={135} r={58} />)}
      {step === 2 && <path d="M260 24 V246" strokeWidth="3" strokeDasharray="6 7" className="stroke-ink" opacity=".5" />}
      {step < 5 ? <>
        <Chr x={[200, 246, 246, 150, 120][step]} y={[90, 92, 80, 92, 118][step]} h={34} c={MA} tip={swap ? PA : undefined} />
        <Chr x={[312, 274, 274, 370, 340][step]} y={[180, 92, 80, 92, 118][step]} h={34} c={PA} tip={swap ? MA : undefined} />
        <Chr x={[290, 246, 246, 150, 178][step]} y={[88, 186, 188, 186, 150][step]} h={20} c={PA} />
        <Chr x={[214, 274, 274, 370, 398][step]} y={[186, 186, 188, 186, 150][step]} h={20} c={MA} />
      </> : <g className="learn-in">
        <Chr x={50} y={125} h={30} c={MA} two={false} /><Chr x={86} y={145} h={18} c={PA} two={false} />
        <Chr x={178} y={125} h={30} c={MA} tip={PA} two={false} /><Chr x={214} y={145} h={18} c={PA} two={false} />
        <Chr x={310} y={125} h={30} c={PA} two={false} /><Chr x={346} y={145} h={18} c={MA} two={false} />
        <Chr x={438} y={125} h={30} c={PA} tip={MA} two={false} /><Chr x={474} y={145} h={18} c={MA} two={false} />
      </g>}
    </Frame>
  )
}

export function CountLab() {
  const [id, setId] = useState('g1')
  const c = COUNTS.find((x) => x.id === id)!
  const dbl = id === 's' || id === 'm1', pair = c.chrom === 46
  return (
    <div className="space-y-3">
      <Chips label="Stage" value={id} onChange={setId} options={COUNTS.map((x) => ({ id: x.id, label: x.label, color: 2 }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${c.chrom} chromosomes, ${c.tids} chromatids`}><g key={id} className="learn-in"><Chr x={pair ? 110 : 140} y={84} h={44} c={MA} two={dbl} />{pair && <Chr x={170} y={84} h={44} c={PA} two={dbl} />}</g><text x="140" y="158" textAnchor="middle" className={small}>one of 23 kinds</text><text x="260" y="62" className="fill-ink text-[26px] font-bold">{c.chrom}</text><text x="304" y="62" className={label}>chromosomes</text><text x="260" y="98" className="fill-ink text-[26px] font-bold">{c.tids}</text><text x="304" y="98" className={label}>chromatids (DNA threads)</text><text x="260" y="134" className="fill-tint-2 text-[18px] font-bold">{c.ploidy}</text></svg>
      <p className={note}>{c.line}</p>
    </div>
  )
}

export function FailLab() {
  const [e, setE] = useState('none')
  const g = gametes(e as 'none' | 'I' | 'II')
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Where does the separation go wrong?</p><Chips label="Error" value={e} onChange={setE} options={[{ id: 'none', label: 'nowhere', color: 5 }, { id: 'I', label: 'in meiosis I', color: 7 }, { id: 'II', label: 'in one cell of meiosis II', color: 4 }]} /></div>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`gametes with ${g.join(', ')} copies`}>{g.map((n, i) => <g key={e + i}><Cell x={70 + i * 126} y={66} r={52} />{Array.from({ length: n }, (_, k) => <Chr key={k} x={70 + i * 126 + (n === 2 ? k * 30 - 15 : 0)} y={66} h={28} c={e === 'I' ? (k ? PA : MA) : i < 2 ? MA : PA} two={false} />)}<text x={70 + i * 126} y="144" textAnchor="middle" className={n === 1 ? small : label}>{n === 1 ? '1 copy' : n === 2 ? '2 copies' : 'none'}</text></g>)}</svg>
      <p className={note}>{e === 'none' ? 'Each gamete gets exactly one.' : e === 'I' ? 'ALL four gametes are wrong. The two copies are HOMOLOGUES: one from each grandparent.' : 'Two are wrong, two are fine. The two copies are SISTERS, so nearly alike.'} {e !== 'none' && 'With a normal gamete, 2 copies give a trisomy and none gives a monosomy.'}</p>
    </div>
  )
}

export function MixLab() {
  const [f, setF] = useState([false, false, false])
  const [n, setN] = useState(3)
  return (
    <div className="space-y-3">
      <p className={q}>Tap a pair to turn it around. Who goes left, who goes right?</p>
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label="Three pairs lined up"><path d="M260 14 V176" strokeWidth="3" strokeDasharray="6 7" className="stroke-ink" opacity=".5" />{f.map((on, i) => <g key={i} role="button" tabIndex={0} aria-label={`Turn pair ${i + 1}`} aria-pressed={on} className="cursor-pointer" onClick={() => setF(f.map((v, k) => (k === i ? !v : v)))} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setF(f.map((v, k) => (k === i ? !v : v))) } }}><rect x="190" y={12 + i * 56} width="140" height="52" rx="14" className="fill-surface" opacity=".6" /><Chr x={on ? 292 : 228} y={38 + i * 56} h={[19, 15, 11][i]} c={MA} /><Chr x={on ? 228 : 292} y={38 + i * 56} h={[19, 15, 11][i]} c={PA} /></g>)}<text x="90" y="60" textAnchor="middle" className={small}>gamete left:</text><text x="430" y="60" textAnchor="middle" className={small}>gamete right:</text>{f.map((on, i) => <g key={i}><Chr x={60 + i * 30} y={100} h={[19, 15, 11][i]} c={on ? PA : MA} two={false} /><Chr x={400 + i * 30} y={100} h={[19, 15, 11][i]} c={on ? MA : PA} two={false} /></g>)}<text x="260" y="200" textAnchor="middle" className={small}>pink from the mother, blue from the father</text></svg>
      <Slider label="Pairs of chromosomes" value={n} min={1} max={23} step={1} onChange={setN} color={2} />
      <p className={note}>2 to the power of {n} = <strong>{combos(n).toLocaleString('en-US')}</strong> different gametes, even without crossing over.{n === 23 && ' That’s a human.'}</p>
    </div>
  )
}

export function ZipSteps({ step }: { step: number }) {
  const say = ['two homologues, each with two sisters', 'synapsis: a protein zipper holds them. A tetrad', 'crossing over between NON-sisters', 'chiasma: where they still hang together', 'two chromatids are new, two are as before'][step]
  const near = step > 0 && step < 4, X = near ? [212, 240, 280, 308] : [160, 188, 332, 360]
  return <Frame say={say} h={280}>{X.map((x, i) => { const base = i < 2 ? MA : PA, other = i < 2 ? PA : MA, sw = step >= 2 && (i === 1 || i === 2); return <g key={i}><path d={`M${x} 28 V${sw ? 150 : 232}`} strokeWidth="14" strokeLinecap="round" className={`learn-move ${base}`} />{sw && <path d={step === 4 ? `M${x} 150 V232` : `M${x} 150 L${i === 1 ? 280 : 240} 186 V232`} fill="none" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${step === 4 ? other : base}`} />}</g> })}{[near ? 226 : 174, near ? 294 : 346].map((x) => <ellipse key={x} cx={x} cy="84" rx="23" ry="11" className="learn-move fill-ink" />)}{step === 1 && <g className="learn-in">{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M249 ${40 + i * 23} H271`} strokeWidth="5" strokeLinecap="round" className="stroke-tint-6" />)}<text x="350" y="130" className={small}>synaptonemal</text><text x="350" y="148" className={small}>complex</text></g>}{step === 3 && <g className="learn-in"><circle cx="260" cy="168" r="30" fill="none" strokeWidth="4" className="stroke-tint-6" /><text x="350" y="173" className={label}>chiasma</text></g>}</Frame>
}

export function CrossLab() {
  const [n, setN] = useState('0')
  const s = strands(Number(n)), Y = [60, 120]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How many crossovers between A and C?</p><Chips label="Crossovers" value={n} onChange={setN} options={[{ id: '0', label: 'none', color: 5 }, { id: '1', label: 'one', color: 4 }, { id: '2', label: 'two', color: 7 }]} /></div>
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`strands ${s.join(' and ')}`}>{s.map((t, r) => <g key={r}>{[...t].map((l, i) => { const up = l === l.toUpperCase(); return <g key={i}><path d={`M${[60, 193, 327][i]} ${Y[r]} H${[193, 327, 460][i]}`} strokeWidth="22" className={`learn-move ${up ? MA : PA}`} /><text x={[126, 260, 394][i]} y={Y[r] + 6} textAnchor="middle" className="fill-surface text-[17px] font-bold">{l}</text></g> })}</g>)}<text x="260" y="164" textAnchor="middle" className={small}>only the two chromatids that take part are shown</text></svg>
      <p className={note}>{n === '0' ? 'A, B and C stay together.' : n === '1' ? 'A has parted from B and C: recombinant.' : 'A and C are together again, as if nothing had happened! Only the middle gene B gives it away. That’s why distant genes look closer than they are.'}</p>
    </div>
  )
}

export function XLab() {
  const [m, setM] = useState('Xx')
  const [f, setF] = useState('XY')
  const kids = xKids(m as XM, f as XF), sons = kids.filter((k) => k.sex === 'm')
  const pc = (l: typeof kids) => (100 * l.filter((k) => xState(k.g) === 'affected').length) / l.length
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Mother</p><Chips label="Mother" value={m} onChange={setM} options={[{ id: 'XX', label: 'no allele', color: 5 }, { id: 'Xx', label: 'carrier', color: 6 }, { id: 'xx', label: 'affected', color: 7 }]} /></div>
      <div className="space-y-1.5"><p className={q}>Father</p><Chips label="Father" value={f} onChange={setF} options={[{ id: 'XY', label: 'unaffected', color: 5 }, { id: 'xY', label: 'affected', color: 7 }]} /></div>
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={kids.map((k) => xState(k.g)).join(', ')}>{kids.map((k, i) => { const st = xState(k.g), x = 80 + i * 120, c = `stroke-ink learn-move ${st === 'affected' ? 'fill-tint-7' : 'fill-surface'}`; return <g key={i}>{k.sex === 'f' ? <circle cx={x} cy="54" r="29" strokeWidth="3" className={c} /> : <rect x={x - 27} y="27" width="54" height="54" strokeWidth="3" className={c} />}{st === 'carrier' && <circle cx={x} cy="54" r="8" className="fill-tint-7" />}<text x={x} y="110" textAnchor="middle" className={label}>{k.sex === 'f' ? 'daughter' : 'son'}</text><text x={x} y="132" textAnchor="middle" className={small}>{st}</text></g> })}</svg>
      <p className={note}><strong>{pc(kids)}%</strong> of all children and <strong>{pc(sons)}%</strong> of the sons are affected. Read the question closely: which of the two does it want?</p>
    </div>
  )
}

const PATCH = 'M150 60 h44 v40 h-44 Z M194 60 h50 v40 h-50 Z M244 60 h46 v40 h-46 Z M290 60 h44 v40 h-44 Z M150 100 h44 v36 h-44 Z M194 100 h50 v36 h-50 Z M244 100 h46 v36 h-46 Z M290 100 h44 v36 h-44 Z'.split(' M').map((p, i) => (i ? `M${p}` : p))
export function CatLab() {
  const [k, setK] = useState(1)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label="Cat with orange and black patches"><defs><clipPath id="catbody"><path d="M150 98 Q150 60 200 60 H300 Q334 60 334 98 Q334 136 300 136 H200 Q150 136 150 98 Z" /></clipPath></defs><path d="M176 128 v46 M212 130 v44 M276 130 v44 M312 128 v46" strokeWidth="17" strokeLinecap="round" className="stroke-tint-4" /><path d="M154 88 Q104 76 116 26" fill="none" strokeWidth="15" strokeLinecap="round" className="stroke-tint-12" /><g clipPath="url(#catbody)">{PATCH.map((d, i) => <path key={i} d={d} className={`learn-move ${(((i + 3) * (k * 7 + 5)) % 11) % 2 ? 'fill-tint-4' : 'fill-tint-12'}`} />)}</g><path d="M330 38 l6 -26 l20 18 Z" className="fill-tint-12" /><path d="M392 38 l-6 -26 l-20 18 Z" className="fill-tint-4" /><circle cx="361" cy="56" r="33" className={k % 2 ? 'fill-tint-4' : 'fill-tint-12'} /><circle cx="350" cy="52" r="4.5" className="fill-surface" /><circle cx="372" cy="52" r="4.5" className="fill-surface" /><path d="M357 65 h8 l-4 5 Z" className="fill-surface" /></svg>
      <button type="button" onClick={() => setK(k + 1)} className="rounded-full bg-tint-4 px-5 py-2 font-semibold text-white dark:text-bg">Another kitten, same genes</button>
      <p className={note}>Early in the embryo each cell switches off <strong>one X at random</strong>. All its descendants keep that choice. So even with the same genes, each cat has its own patches.</p>
    </div>
  )
}

export function ChangeLab() {
  const [id, setId] = useState('none')
  const c = CHANGES[id]
  const Row = ({ t, y }: { t: string; y: number }) => <g>{[...t].map((l, i) => { const own = 'ABCDEF'.includes(l); return <g key={i} className="learn-in"><rect x={60 + i * 56} y={y} width="52" height="38" rx="10" className={!own ? 'fill-tint-12' : l === 'C' ? 'fill-tint-3' : l === 'D' || l === 'E' ? 'fill-tint-2' : 'fill-tint-1'} /><text x={86 + i * 56} y={y + 25} textAnchor="middle" className="fill-surface text-[17px] font-bold">{l}</text></g> })}</g>
  return (
    <div className="space-y-3">
      <Chips label="Change" value={id} onChange={setId} options={Object.entries(CHANGES).map(([k, v]) => ({ id: k, label: v.label, color: 7 }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={c.top}><g key={id}><Row t={c.top} y={c.bottom ? 28 : 62} />{c.bottom && <Row t={c.bottom} y={92} />}</g></svg>
      <p className={note}>{c.line}</p>
    </div>
  )
}

export function BlockSteps({ step }: { step: number }) {
  const say = ['an enzyme turns A into B, day after day', 'a mutation breaks the enzyme', 'A piles up, and B runs short', 'the diet: less A, and B from outside'][step]
  const a = [3, 4, 10, 4][step], b = [4, 2, 0, 3][step]
  return <Frame say={say} h={240}><rect x="40" y="50" width="130" height="130" rx="20" className="fill-tint-7-soft" /><rect x="350" y="50" width="130" height="130" rx="20" className="fill-tint-5-soft" />{Array.from({ length: a }, (_, i) => <circle key={`a${i}`} cx={65 + (i % 4) * 27} cy={82 + Math.floor(i / 4) * 30} r="11" className="learn-in fill-tint-7" />)}{Array.from({ length: b }, (_, i) => <rect key={`b${i}`} x={366 + (i % 4) * 27} y={74 + Math.floor(i / 4) * 30} width="20" height="20" rx="5" className="learn-in fill-tint-5" />)}<path d="M186 116 H330 m-16 -13 l16 13 l-16 13" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" opacity={step ? 0.25 : 1} /><ellipse cx="256" cy="84" rx="38" ry="20" className={step ? 'fill-tint-12' : 'fill-tint-2'} /><text x="256" y="89" textAnchor="middle" className={mark}>enzyme</text>{step > 0 && <path d="M238 98 l36 36 M274 98 l-36 36" strokeWidth="7" strokeLinecap="round" className="learn-in stroke-tint-7" />}<text x="105" y="38" textAnchor="middle" className={label}>A</text><text x="415" y="38" textAnchor="middle" className={label}>B</text></Frame>
}

export function DriftLab() {
  const [n, setN] = useState('10')
  const [run, setRun] = useState(1)
  const N = Number(n), T = [1, 3, 4, 5, 7] as const
  const lines = T.map((tint, i) => ({ id: `${i}`, label: `island ${i + 1}`, points: drift(N, run * 5 + i), tint }))
  const done = lines.filter((l) => [0, 100].includes(l.points[l.points.length - 1][1])).length
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How many animals live on each island?</p><Chips label="Animals" value={n} onChange={setN} options={['10', '50', '500'].map((id) => ({ id, label: id, color: 1 }))} /></div>
      <Chart title="Five islands, pure chance (simulation)" x={[0, 50]} y={[0, 100]} xLabel="generation" yLabel="allele A (%)" series={lines} />
      <button type="button" onClick={() => setRun(run + 1)} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Roll the dice again</button>
      <p className={note}>{done ? `On ${done} of 5 islands the allele has been lost or has taken over, without being good or bad.` : 'No island has lost the allele yet.'} The smaller the population, the wilder the ride.</p>
    </div>
  )
}

export function AmesTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Colonies per plate. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Alone', 'With liver extract'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{AMES.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.plain}</td><td className="px-1 py-1.5">{s.liver}</td></tr>)}</tbody></table>
    </figure>
  )
}
