import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { bloodType, coat, cross, FAMILIES, litter, LOOK, MODES, PUPS, share, type Dom, type Member } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
type Color = 'red' | 'white' | 'pink' | 'spots'
const Flower = ({ x, y, c, s = 1 }: { x: number; y: number; c: Color; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 14 V46" strokeWidth="5" className="stroke-tint-5" />{[0, 72, 144, 216, 288].map((a, i) => <g key={a}><circle cx={15 * Math.sin((a * Math.PI) / 180)} cy={-15 * Math.cos((a * Math.PI) / 180)} r="11.5" className="fill-white stroke-line" strokeWidth="2" />{c !== 'white' && !(c === 'spots' && i % 2) && <circle cx={15 * Math.sin((a * Math.PI) / 180)} cy={-15 * Math.cos((a * Math.PI) / 180)} r="12" className="fill-tint-7" opacity={c === 'pink' ? 0.4 : 1} />}</g>)}<circle r="8" className="fill-tint-6" /></g>

export function LocusSteps({ step }: { step: number }) {
  const say = ['a pair of homologues: one from each parent', 'the locus: the same address on both', 'two alleles: two versions of the gene', 'here heterozygous: Aa'][step]
  return <Frame say={say} h={260}>{[190, 330].map((x, i) => <g key={x}><rect x={x - 17} y="26" width="34" height="190" rx="17" className={i ? 'fill-tint-3' : 'fill-tint-1'} opacity=".75" />{step >= 1 && <rect x={x - 17} y="84" width="34" height="26" className={`learn-in ${step >= 2 && i ? 'fill-tint-6' : 'fill-tint-4'}`} />}{step >= 2 && <text x={i ? x + 30 : x - 30} y="105" textAnchor={i ? 'start' : 'end'} className="learn-in fill-ink text-[22px] font-bold">{i ? 'a' : 'A'}</text>}<text x={x} y="20" textAnchor="middle" className={small}>{i ? 'father' : 'mother'}</text></g>)}{step === 1 && <g className="learn-in"><path d="M215 97 H305" strokeWidth="3" strokeDasharray="6 6" className="stroke-ink" /><text x="260" y="88" textAnchor="middle" className={small}>locus</text></g>}</Frame>
}

export function PeaSteps({ step }: { step: number }) {
  const say = ['P: two pure-bred parents', 'F1: all red. Is the white gone?', 'F1 crossed with itself', 'F2: white is back! 3 red to 1 white'][step]
  return <Frame say={say} h={260}>{step === 0 && <g className="learn-in"><Flower x={170} y={100} c="red" s={1.7} /><Flower x={350} y={100} c="white" s={1.7} /><text x="260" y="110" textAnchor="middle" className="fill-ink text-[26px]">×</text><text x="170" y="212" textAnchor="middle" className={label}>RR</text><text x="350" y="212" textAnchor="middle" className={label}>rr</text></g>}{step === 1 && <g className="learn-in">{[110, 210, 310, 410].map((x) => <g key={x}><Flower x={x} y={100} c="red" s={1.3} /><text x={x} y="192" textAnchor="middle" className={label}>Rr</text></g>)}</g>}{step >= 2 && <g><path d="M170 60 H350 V230 H170 Z M260 60 V230 M170 145 H350" fill="none" strokeWidth="3" className="stroke-line" />{['R', 'r'].map((t, i) => <g key={t}><text x={215 + i * 90} y="50" textAnchor="middle" className={label}>{t}</text><text x="150" y={108 + i * 85} textAnchor="middle" className={label}>{t}</text></g>)}{step === 3 && cross('Rr', 'Rr').map((g, i) => <g key={i} className="learn-in"><Flower x={200 + (i % 2) * 90} y={88 + Math.floor(i / 2) * 85} c={g === 'rr' ? 'white' : 'red'} s={0.8} /><text x={240 + (i % 2) * 90} y={106 + Math.floor(i / 2) * 85} textAnchor="middle" className={small}>{g}</text></g>)}</g>}</Frame>
}

export function SquareLab() {
  const [a, setA] = useState('Aa')
  const [b, setB] = useState('Aa')
  const kids = cross(a, b), o = ['AA', 'Aa', 'aa'].map((id) => ({ id, label: id, color: 1 as const }))
  const aff = share(kids, 'aa')
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Mother</p><Chips label="Mother" value={a} onChange={setA} options={o} /></div>
      <div className="space-y-1.5"><p className={q}>Father</p><Chips label="Father" value={b} onChange={setB} options={o} /></div>
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={kids.join(', ')}>{[...b].map((t, i) => <text key={i} x={215 + i * 90} y="26" textAnchor="middle" className={label}>{t}</text>)}{[...a].map((t, i) => <text key={i} x="148" y={82 + i * 88} textAnchor="middle" className={label}>{t}</text>)}{kids.map((g, i) => <g key={i}><rect x={172 + (i % 2) * 90} y={36 + Math.floor(i / 2) * 88} width="86" height="84" rx="12" className={`learn-move ${g === 'aa' ? 'fill-tint-7' : g === 'Aa' ? 'fill-tint-6' : 'fill-tint-5'}`} /><text x={215 + (i % 2) * 90} y={85 + Math.floor(i / 2) * 88} textAnchor="middle" className="fill-surface text-[20px] font-bold">{g}</text></g>)}</svg>
      <p className={note}>For a recessive condition: <strong>{aff * 100}%</strong> affected (aa), {share(kids, 'Aa') * 100}% carriers (Aa), {share(kids, 'AA') * 100}% AA. Each child is a new throw of the dice.</p>
    </div>
  )
}

export function DomLab() {
  const [d, setD] = useState<string>('complete')
  const het: Color = d === 'complete' ? 'red' : d === 'incomplete' ? 'pink' : 'spots'
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Red RR × white rr. What does Rr look like?</p><Chips label="Kind of dominance" value={d} onChange={setD} options={[{ id: 'complete', label: 'complete dominance', color: 7 }, { id: 'incomplete', label: 'incomplete', color: 3 }, { id: 'codominant', label: 'codominant', color: 2 }]} /></div>
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Rr is ${LOOK[d as Dom]}`}><text x="30" y="66" className={label}>F1</text><Flower x={260} y={52} c={het} s={1.3} /><text x="300" y="66" className={small}>Rr: {LOOK[d as Dom]}</text><path d="M30 126 H490" strokeWidth="2" className="stroke-line" /><text x="30" y="184" className={label}>F2</text>{(['red', het, het, 'white'] as Color[]).map((c, i) => <g key={i}><Flower x={130 + i * 95} y={166} c={c} s={1.1} /><text x={130 + i * 95} y="238" textAnchor="middle" className={small}>{['RR', 'Rr', 'Rr', 'rr'][i]}</text></g>)}</svg>
      <p className={note}>{d === 'complete' ? 'Phenotypes 3 : 1. RR and Rr look the same.' : d === 'incomplete' ? 'Phenotypes 1 : 2 : 1. ONE new color in between.' : 'Phenotypes 1 : 2 : 1. BOTH show at the same time, side by side.'}</p>
    </div>
  )
}

const GT = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO']
export function BloodLab() {
  const [a, setA] = useState('AO')
  const [b, setB] = useState('BO')
  const kids = cross(a, b).map(bloodType), o = GT.map((id) => ({ id, label: id, color: 7 as const }))
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Mother’s alleles (type {bloodType(a)})</p><Chips label="Mother" value={a} onChange={setA} options={o} /></div>
      <div className="space-y-1.5"><p className={q}>Father’s alleles (type {bloodType(b)})</p><Chips label="Father" value={b} onChange={setB} options={o} /></div>
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`children: ${kids.join(', ')}`}>{['A', 'B', 'AB', 'O'].map((t, i) => { const p = share(kids, t); return <g key={t} className="learn-move" opacity={p ? 1 : 0.25}><circle cx={86 + i * 116} cy="54" r="34" className="fill-tint-7" /><text x={86 + i * 116} y="62" textAnchor="middle" className="fill-surface text-[22px] font-bold">{t}</text><text x={86 + i * 116} y="114" textAnchor="middle" className={label}>{p * 100}%</text></g> })}</svg>
      <p className={note}>Three alleles in the population, but only <strong>two</strong> in each person. A and B are codominant, O is recessive.</p>
    </div>
  )
}

export function DogLab() {
  const [b, setB] = useState('Bb')
  const [e, setE] = useState('Ee')
  const c = coat(b, e), n = litter(b, e, b, e)
  const fill = { black: 'fill-tint-12', brown: 'fill-tint-4', yellow: 'fill-tint-6' }[c]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Gene B: which pigment is made?</p><Chips label="Gene B" value={b} onChange={setB} options={['BB', 'Bb', 'bb'].map((id) => ({ id, label: id === 'bb' ? 'bb (brown)' : `${id} (black)`, color: 4 }))} /></div>
      <div className="space-y-1.5"><p className={q}>Gene E: does it get into the hair?</p><Chips label="Gene E" value={e} onChange={setE} options={['EE', 'Ee', 'ee'].map((id) => ({ id, label: id === 'ee' ? 'ee (no)' : `${id} (yes)`, color: 6 }))} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${c} dog`}><g className={`learn-move ${fill}`}><ellipse cx="240" cy="104" rx="84" ry="38" /><circle cx="342" cy="70" r="34" /><path d="M362 66 h34 q8 14 -8 20 h-30 Z" /><path d="M318 44 q-22 6 -16 48 q16 0 26 -30 Z" /><path d="M176 128 v42 h16 v-34 M216 138 v32 h16 v-32 M270 138 v32 h16 v-32 M298 128 v42 h16 v-52" /></g><path d="M162 92 q-34 -10 -40 -44" fill="none" strokeWidth="14" strokeLinecap="round" className={`learn-move ${fill.replace('fill', 'stroke')}`} /><circle cx="350" cy="62" r="5" className="fill-surface" /><text x="440" y="150" textAnchor="middle" className={label}>{c}</text></svg>
      <p className={note}>{c === 'yellow' ? 'ee masks everything: gene B can say what it likes. This is epistasis.' : 'E lets the pigment through, so gene B decides.'} Two such dogs together: {n.black} black : {n.brown} brown : {n.yellow} yellow out of 16.</p>
    </div>
  )
}

export function PenLab() {
  const [p, setP] = useState(70)
  const [v, setV] = useState('varied')
  const n = Math.round(p / 5)
  return (
    <div className="space-y-3">
      <Slider label="Penetrance" value={p} min={0} max={100} step={5} unit="%" onChange={setP} color={7} />
      <div className="space-y-1.5"><p className={q}>Expressivity: how strongly do they show it?</p><Chips label="Expressivity" value={v} onChange={setV} options={[{ id: 'same', label: 'all alike', color: 2 }, { id: 'varied', label: 'varied', color: 3 }]} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${n} of 20 show the trait`}>{Array.from({ length: 20 }, (_, i) => { const x = 62 + (i % 10) * 44, y = 52 + Math.floor(i / 10) * 72, on = (i * 7) % 20 < n; return <g key={i}><circle cx={x} cy={y - 18} r="10" className="fill-tint-12" /><path d={`M${x - 15} ${y + 24} Q${x - 15} ${y - 5} ${x} ${y - 5} Q${x + 15} ${y - 5} ${x + 15} ${y + 24} Z`} className="fill-tint-12" />{on && <circle cx={x} cy={y + 11} r={v === 'same' ? 7 : 3 + ((i * 3) % 4) * 2.4} className="learn-in fill-tint-7" />}</g> })}<text x="260" y="178" textAnchor="middle" className={label}>all 20 have the genotype, {n} show it</text></svg>
      <p className={note}><strong>Penetrance</strong> counts how MANY show a red spot. <strong>Expressivity</strong> asks how LARGE each spot is.</p>
    </div>
  )
}

const Sym = ({ x, y, m }: { x: number; y: number; m: Member }) => m.s === 'm' ? <rect x={x - 15} y={y - 15} width="30" height="30" strokeWidth="3" className={`stroke-ink ${m.a ? 'fill-tint-7' : 'fill-surface'}`} /> : <circle cx={x} cy={y} r="16" strokeWidth="3" className={`stroke-ink ${m.a ? 'fill-tint-7' : 'fill-surface'}`} />
export function PedigreeLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState('')
  const f = FAMILIES[i]
  const K = f.kids.map((_, k) => 180 + k * 85), G = f.grand.map((_, k) => 80 + k * 70)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label="Family tree, three generations">
        <g fill="none" strokeWidth="3" className="stroke-ink"><path d="M260 34 H356 M308 34 V80 M180 80 H435" />{K.map((x) => <path key={x} d={`M${x} 80 V124`} />)}<path d={`M116 124 H180 M148 124 V176 M80 176 H${G[G.length - 1]}`} />{G.map((x) => <path key={x} d={`M${x} 176 V222`} />)}</g>
        <Sym x={260} y={34} m={f.first[0]} /><Sym x={356} y={34} m={f.first[1]} />{f.kids.map((m, k) => <Sym key={k} x={K[k]} y={124} m={m} />)}<Sym x={106} y={124} m={f.spouse} />{f.grand.map((m, k) => <Sym key={k} x={G[k]} y={222} m={m} />)}
        <g className={small}><text x="300" y="206">square: male</text><text x="300" y="226">circle: female</text><text x="300" y="246">red: affected</text></g>
      </svg>
      <div className="grid grid-cols-2 gap-2">{MODES.map((m) => <button key={m} type="button" aria-pressed={pick === m} onClick={() => setPick(m)} className={`rounded-2xl border-2 px-2 py-2.5 text-sm font-semibold text-ink ${pick && m === f.answer ? 'border-tint-5 bg-tint-5-soft' : pick === m ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{m}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{f.answer} fits best.</strong> {f.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % FAMILIES.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next family</button>
    </div>
  )
}

export function PupTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. 160 puppies from matings of black, double heterozygous dogs. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{PUPS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5 text-right font-semibold">{s.n}</td></tr>)}</tbody></table>
    </figure>
  )
}
