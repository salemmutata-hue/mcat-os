import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { coil, crossings, GENOME, LEVELS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const wave = (y: number, amp: number, phase: number) => Array.from({ length: 111 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 4} ${(y + amp * Math.sin((i * 4) / 26 + phase)).toFixed(1)}`).join('')
const Bead = ({ x, y, r = 24 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} className="fill-tint-6" /><path d={`M${x - r} ${y - r * 0.35} Q${x} ${y - r * 0.05} ${x + r} ${y - r * 0.5} M${x - r} ${y + r * 0.5} Q${x} ${y + r * 0.7} ${x + r} ${y + r * 0.2}`} fill="none" strokeWidth={r / 5} strokeLinecap="round" className="stroke-tint-1" /></g>
export const Chromosome = ({ x = 260, y = 125, ends = false }: { x?: number; y?: number; ends?: boolean }) => <g>{[-1, 1].map((s) => <g key={s}><path d={`M${x + s * 34} ${y - 84} Q${x + s * 6} ${y - 40} ${x + s * 11} ${y - 14} Q${x + s * 4} ${y + 40} ${x + s * 38} ${y + 92}`} fill="none" strokeWidth="24" strokeLinecap="round" className="stroke-tint-1" />{ends && <><circle cx={x + s * 34} cy={y - 86} r="12" className="fill-tint-7" /><circle cx={x + s * 38} cy={y + 94} r="12" className="fill-tint-7" /></>}</g>)}<ellipse cx={x} cy={y - 14} rx="24" ry="13" className="fill-tint-6" /></g>

export function ZoomLab() {
  const [id, setId] = useState('0')
  const l = LEVELS[Number(id)]
  return (
    <div className="space-y-3">
      <Chips label="How dense" value={id} onChange={setId} options={LEVELS.map((x) => ({ id: x.id, label: x.name, color: 1 }))} />
      <Frame say={`${l.name}: about ${l.width} wide`} h={270}>
        <g key={id} className="learn-in">
          {id === '0' && <><Line d={wave(120, 34, 0)} c="stroke-tint-1" /><Line d={wave(120, 34, 2.4)} c="stroke-tint-5" /></>}
          {id === '1' && <><Line d="M20 126 H500" c="stroke-tint-1" w={6} />{[90, 175, 260, 345, 430].map((x) => <Bead key={x} x={x} y={122} />)}</>}
          {id === '2' && Array.from({ length: 13 }, (_, i) => <Bead key={i} x={50 + i * 35} y={i % 2 ? 146 : 100} r={27} />)}
          {id === '3' && <><path d="M30 196 H490" strokeWidth="12" className="stroke-tint-12" />{[70, 146, 222, 298, 374, 450].map((x) => <Line key={x} d={`M${x - 9} 192 C${x - 60} 20 ${x + 60} 20 ${x + 9} 192`} c="stroke-tint-1" w={13} />)}</>}
          {id === '4' && <Chromosome />}
        </g>
      </Frame>
      <p className={note}>{l.say}</p>
    </div>
  )
}

export function CoilLab() {
  const [n, setN] = useState(0)
  const c = crossings(n)
  const strand = (s: number) => Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${50 + i * 3.5} ${(95 + s * 48 * (Math.sin(((c + 1) * Math.PI * i) / 120))).toFixed(1)}`).join('')
  return (
    <div className="space-y-3">
      <Frame say={`${coil(n)}, ${c} ${c === 1 ? 'crossing' : 'crossings'}`} h={210}><Line d={strand(1)} c={n > 0 ? 'stroke-tint-7' : 'stroke-tint-1'} /><Line d={strand(-1)} c={n > 0 ? 'stroke-tint-4' : 'stroke-tint-5'} /></Frame>
      <Slider label="Turns too few (−) or too many (+)" value={n} min={-6} max={6} step={1} onChange={setN} color={1} />
      <p className={note}>{n < 0 ? 'Underwound DNA wants to come apart a little. That helps with copying and reading. Cells keep their DNA like this.' : n > 0 ? 'Overwound DNA is hard to open. This happens ahead of the fork. Topoisomerases take the strain away.' : 'A relaxed ring lies flat. Take a few turns out.'}</p>
    </div>
  )
}

export function GenomeLab() {
  const [id, setId] = useState('code')
  const g = GENOME.find((x) => x.id === id)!
  let x = 20
  const fill: Record<number, string> = { 7: 'fill-tint-7', 1: 'fill-tint-1', 5: 'fill-tint-5', 6: 'fill-tint-6' }
  return (
    <div className="space-y-3">
      <Chips label="Part of the genome" value={id} onChange={setId} options={GENOME.map((o) => ({ id: o.id, label: o.name, color: o.tint }))} />
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`${g.name}: about ${g.share} percent`}>{GENOME.map((o) => { const w = o.share * 4.8; const at = x; x += w; return <rect key={o.id} x={at} y={o.id === id ? 22 : 32} width={w} height={o.id === id ? 54 : 34} className={`learn-move ${fill[o.tint]}`} opacity={o.id === id ? 1 : 0.45} /> })}<text x="260" y="112" textAnchor="middle" className={label}>about {g.share}%, {g.kind}</text></svg>
      <p className={note}>{g.say} <span className="text-muted">Rounded; the shares depend on how one counts.</span></p>
    </div>
  )
}

const PARTS = [
  { id: 'telo', name: 'Telomere', say: 'The cap at the end: TTAGGG, repeated thousands of times. Keeps ends from being mistaken for breaks, and gives something to lose (1B.2).' },
  { id: 'centro', name: 'Centromere', say: 'The waist. Repetitive DNA that holds sister chromatids together. The kinetochore, a protein plate, forms on it, and the spindle pulls there.' },
  { id: 'arm', name: 'Arms', say: 'Short arm p (petit), long arm q. Here lie the genes, in lighter and denser stretches.' },
]
export function PartsLab() {
  const [id, setId] = useState('telo')
  const p = PARTS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map((x) => ({ id: x.id, label: x.name, color: 7 }))} />
      <Frame say={p.name} h={290}><Chromosome ends />{(id === 'telo' ? [[226, 39], [294, 39], [222, 219], [298, 219]] : id === 'centro' ? [[260, 111]] : [[272, 74], [276, 172]]).map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="29" fill="none" strokeWidth="5" className="learn-in stroke-ink" />)}<text x="350" y="72" className={small}>short arm p</text><text x="350" y="180" className={small}>long arm q</text></Frame>
      <p className={note}>{p.say}</p>
    </div>
  )
}

export function OpenSteps({ step }: { step: number }) {
  const say = ['euchromatin: loose, readable', 'heterochromatin: dense, silent', 'constitutive: always dense', 'facultative: dense by choice'][step]
  const open = step === 0
  return (
    <Frame say={say} h={250}>
      {step < 2 ? <>{open && <Line d="M20 126 H500" c="stroke-tint-1" w={6} />}{Array.from({ length: 6 }, (_, i) => <g key={i} className="learn-move" style={{ transform: `translate(${open ? 60 + i * 80 : 175 + i * 34}px, ${open ? 122 : i % 2 ? 140 : 98}px)` }}><Bead x={0} y={0} r={24} /></g>)}{open ? <g className="learn-in"><ellipse cx="180" cy="80" rx="44" ry="21" className="fill-tint-5" /><text x="180" y="85" textAnchor="middle" className={mark}>polymerase</text></g> : <g className="learn-in"><ellipse cx="90" cy="60" rx="44" ry="21" className="fill-tint-5" /><text x="90" y="65" textAnchor="middle" className={mark}>polymerase</text><text x="90" y="98" textAnchor="middle" className={small}>no way in</text></g>}</> : step === 2 ? <g className="learn-in" transform="translate(52 20) scale(.8)"><Chromosome ends /><text x="340" y="50" className={small}>telomeres</text><text x="340" y="114" className={small}>centromere</text></g> : <g className="learn-in"><circle cx="260" cy="112" r="92" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><Line d="M206 90 q26 -34 40 0 t40 0 t20 34 q-30 24 -52 0" c="stroke-tint-1" w={6} /><circle cx="318" cy="160" r="15" className="fill-tint-3" /><text x="366" y="190" className={small}>Barr body: one X</text><text x="366" y="96" className={small}>the other X</text></g>}
    </Frame>
  )
}

export function LadderGel() {
  const y = (bp: number) => 262 - Math.log2(bp / 100) * 58
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Figure 1. DNA on a gel after cutting. Simplified drawing in the style of classic experiments.</figcaption>
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label="Lane 1 smear, lane 2 bands at 200, 400, 600 and 800 base pairs, lane 3 one band at 147">
        {[['1', 170], ['2', 290], ['3', 410]].map(([n, x]) => <g key={n}><rect x={Number(x) - 40} y="34" width="80" height="244" rx="6" className="fill-surface" /><text x={x} y="24" textAnchor="middle" className={label}>{n}</text></g>)}
        {Array.from({ length: 21 }, (_, i) => <rect key={i} x="138" y={56 + i * 9.5} width="64" height="9.5" className="fill-tint-1" opacity={0.12 + 0.32 * Math.sin((Math.PI * i) / 20)} />)}
        {[200, 400, 600, 800].map((b) => <g key={b}><rect x="258" y={y(b)} width="64" height="8" rx="2" className="fill-tint-1" /><text x="112" y={y(b) + 9} textAnchor="end" className={small}>{b}</text></g>)}
        <rect x="378" y={y(147)} width="64" height="10" rx="2" className="fill-tint-1" /><text x="112" y={y(147) + 10} textAnchor="end" className={small}>147</text><text x="60" y="26" className={small}>base pairs</text>
      </svg>
      <p className="mt-2 text-sm text-ink">1: DNA without protein, cut. 2: chromatin, cut briefly. 3: chromatin, cut for a long time.</p>
    </figure>
  )
}
