import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { copies, ct, digest, KNOCK, NEW, PEOPLE, POTENCY, run, stops } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const q = 'text-sm font-semibold text-ink'
const BASE: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', T: 'fill-tint-5' }
const Letters = ({ s, x, y, bar }: { s: string; x: number; y: number; bar: string }) => <g>{[...s].map((b, i) => <g key={i}><rect x={x + i * 30} y={y} width="26" height="28" rx="6" className={BASE[b]} /><text x={x + i * 30 + 13} y={y + 20} textAnchor="middle" className="fill-surface text-[15px] font-bold">{b}</text>{bar !== 'none' && <rect x={x + i * 30 - 2} y={bar === 'top' ? y - 7 : y + 30} width="30" height="5" className="fill-tint-12" />}</g>)}</g>
const Pill = ({ x, y, t, c, w = 100 }: { x: number; y: number; t: string; c: string; w?: number }) => <g><rect x={x - w / 2} y={y - 17} width={w} height="34" rx="17" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>

export function CutSteps({ step }: { step: number }) {
  const say = ['EcoRI finds GAATTC, on both strands', 'it cuts between G and A: sticky ends', 'foreign DNA with the same ends fits in', 'ligase closes the backbone'][step]
  const gap = step === 0 ? 0 : 100
  return (
    <Frame say={say} h={230}>
      <g transform="translate(39 14) scale(.85)">
        <g className="learn-move" style={{ transform: `translateX(${-gap}px)` }}><Letters s="CTG" x={125} y={62} bar="top" /><Letters s="GACTTAA" x={125} y={98} bar="bottom" /></g>
        <g className="learn-move" style={{ transform: `translateX(${gap}px)` }}><Letters s="AATTCAG" x={215} y={62} bar="top" /><Letters s="GTC" x={335} y={98} bar="bottom" /></g>
        {step === 0 && <><text x="104" y="82" textAnchor="middle" className={small}>5′</text><text x="104" y="118" textAnchor="middle" className={small}>3′</text><path d="M213 40 V94 H333 V142" fill="none" strokeWidth="4" strokeDasharray="7 6" className="stroke-ink" /></>}
        {step >= 2 && <g className="learn-in"><rect x="113" y="53" width="200" height="8" className="fill-tint-3" /><rect x="233" y="127" width="200" height="8" className="fill-tint-3" /><Letters s="AATT" x={115} y={62} bar="none" /><Letters s="TTAA" x={315} y={98} bar="none" /><rect x="235" y="62" width="76" height="64" rx="6" className="fill-tint-3" /><text x="273" y="90" textAnchor="middle" className={mark}>foreign</text><text x="273" y="107" textAnchor="middle" className={mark}>gene</text></g>}
        {step === 3 && <g className="learn-in">{[[113, 57], [313, 57], [233, 131], [433, 131]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="9" className="fill-tint-2" />)}<Pill x={273} y={164} t="ligase" c="fill-tint-2" w={80} /></g>}
      </g>
    </Frame>
  )
}

const GelLane = ({ x, w, sizes, top, height, tint = 'fill-tint-1' }: { x: number; w: number; sizes: number[]; top: number; height: number; tint?: string }) => <>{sizes.map((s, i) => <rect key={i} x={x} y={top + run(s) * height} width={w} height={sizes.filter((o) => o === s).length > 1 ? 9 : 6} rx="2" className={`learn-move ${tint}`} />)}</>

export function DigestLab() {
  const [v, setV] = useState('E')
  const enzymes = v.split('').filter((c): c is 'E' | 'H' => c === 'E' || c === 'H')
  const f = digest(enzymes)
  const at = (bp: number, r: number) => { const a = (bp / 6000) * 2 * Math.PI - Math.PI / 2; return [130 + r * Math.cos(a), 125 + r * Math.sin(a)] }
  const site = (bp: number, name: string, on: boolean) => { const [x, y] = at(bp, 78), [tx, ty] = at(bp, 106); return <g key={bp} opacity={on ? 1 : 0.4}><circle cx={x} cy={y} r={on ? 12 : 7} className={`learn-move ${name === 'E' ? 'fill-tint-7' : 'fill-tint-2'}`} /><text x={tx} y={ty + 5} textAnchor="middle" className={label}>{name}</text></g> }
  return (
    <div className="space-y-3">
      <Chips label="Enzymes" value={v} onChange={setV} options={[{ id: 'E', label: 'EcoRI (E)', color: 7 }, { id: 'H', label: 'HindIII (H)', color: 2 }, { id: 'EH', label: 'Both', color: 1 }]} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`pieces: ${f.join(', ')} base pairs`}>
        <circle cx="130" cy="125" r="78" fill="none" strokeWidth="12" className="stroke-tint-5" /><text x="130" y="122" textAnchor="middle" className={label}>6,000</text><text x="130" y="142" textAnchor="middle" className={small}>base pairs</text>{site(1000, 'E', enzymes.includes('E'))}{site(0, 'H', enzymes.includes('H'))}{site(2000, 'H', enzymes.includes('H'))}
        <rect x="330" y="18" width="150" height="224" rx="8" className="fill-surface" /><GelLane x={350} w={48} sizes={[10000, 5000, 3000, 2000, 1000, 500]} top={26} height={210} tint="fill-tint-12" /><GelLane x={416} w={48} sizes={f} top={26} height={210} />{[10000, 5000, 3000, 2000, 1000, 500].map((s) => <text key={s} x="322" y={34 + run(s) * 210} textAnchor="end" className={small}>{s.toLocaleString('en-US')}</text>)}
      </svg>
      <p className={note}>Pieces: {f.map((s) => s.toLocaleString('en-US')).join(' + ')}. {v === 'E' ? 'One cut opens a ring into ONE piece.' : v === 'H' ? 'Two cuts in a ring: two pieces.' : 'Three pieces, but two are the same size. On the gel you see only two bands, one of them stronger. Always add up!'}</p>
    </div>
  )
}

export function PlateLab() {
  const [amp, setAmp] = useState('no')
  const [gal, setGal] = useState('no')
  const yn = [{ id: 'no', label: 'No', color: 12 }, { id: 'yes', label: 'Yes', color: 5 }]
  const kinds = Array.from({ length: 28 }, (_, i) => (i % 7 === 3 ? 'insert' : i % 4 === 1 ? 'empty' : 'none'))
  const left = kinds.filter((k) => amp === 'no' || k !== 'none')
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><p className={q}>Ampicillin in the plate?</p><Chips label="Ampicillin in the plate?" value={amp} onChange={setAmp} options={yn} /></div><div className="space-y-1.5"><p className={q}>X-gal in the plate?</p><Chips label="X-gal in the plate?" value={gal} onChange={setGal} options={yn} /></div></div>
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${left.length} colonies`}><circle cx="260" cy="122" r="114" className="fill-tint-6-soft stroke-tint-12" strokeWidth="5" />{kinds.map((k, i) => { const r = 16 + 17.2 * Math.sqrt(i), a = i * 2.4; const gone = amp === 'yes' && k === 'none'; return gone ? null : <circle key={i} cx={260 + r * Math.cos(a)} cy={122 + r * Math.sin(a)} r="8.5" strokeWidth="2.5" className={`learn-move stroke-tint-12 ${gal === 'yes' && k === 'empty' ? 'fill-tint-1' : 'fill-surface'}`} /> })}</svg>
      <p className={note}>{amp === 'no' ? gal === 'yes' ? 'Everyone grows. Cells without any plasmid are white too, so white alone proves nothing. Add ampicillin.' : 'Everyone grows, even cells that took up no plasmid. Add ampicillin.' : gal === 'no' ? 'Only cells with a plasmid survive: it carries the resistance. But does the plasmid carry your gene? Add X-gal.' : 'Blue: lacZ is whole, so the plasmid is empty. WHITE: your gene sits in the middle of lacZ. Pick the white ones.'}</p>
    </div>
  )
}

export function PcrSteps({ step }: { step: number }) {
  const say = ['95 °C: the strands come apart', 'about 60 °C: primers find their places', '72 °C: polymerase copies', 'two from one, and again'][step]
  const open = step > 0 || step === 0 ? 34 : 0
  return (
    <Frame say={say} h={270}>
      {step < 3 ? <><Line d={`M60 ${128 - open * 1.6} H460`} c="stroke-tint-1" /><Line d={`M60 ${128 + open * 1.6} H460`} c="stroke-tint-5" /><text x="38" y={133 - open * 1.6} textAnchor="middle" className={small}>5′</text><text x="482" y={133 - open * 1.6} textAnchor="middle" className={small}>3′</text><text x="38" y={133 + open * 1.6} textAnchor="middle" className={small}>3′</text><text x="482" y={133 + open * 1.6} textAnchor="middle" className={small}>5′</text>
        {step >= 1 && <g className="learn-in"><Line d="M390 92 H446" c="stroke-tint-7" /><Line d="M74 164 H130" c="stroke-tint-7" />{step === 1 && <><text x="418" y="116" textAnchor="middle" className={small}>primer</text><text x="102" y="150" textAnchor="middle" className={small}>primer</text></>}</g>}
        {step === 2 && <g className="learn-in"><Line d="M170 92 H384" c="stroke-tint-4" /><Line d="M136 164 H350" c="stroke-tint-4" /><ellipse cx="160" cy="92" rx="22" ry="15" className="fill-tint-2" /><ellipse cx="360" cy="164" rx="22" ry="15" className="fill-tint-2" /></g>}</> : <g className="learn-in">{[52, 160].map((y, i) => <g key={y}><Line d={`M60 ${y} H460`} c={i ? 'stroke-tint-4' : 'stroke-tint-1'} /><Line d={`M60 ${y + 34} H460`} c={i ? 'stroke-tint-5' : 'stroke-tint-4'} /></g>)}</g>}
    </Frame>
  )
}

export function PcrLab() {
  const [n, setN] = useState(10)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`${copies(1, n)} copies`}><text x="260" y="58" textAnchor="middle" className="fill-ink text-[32px] font-bold">{copies(1, n).toLocaleString('en-US')}</text><text x="260" y="86" textAnchor="middle" className={small}>copies from a single molecule, 2 to the power of {n}</text></svg>
      <Slider label="Cycles" value={n} min={0} max={30} step={1} onChange={setN} color={4} />
      <p className={note}>Remember: 10 cycles make about a thousand, 20 a million, 30 a billion. In practice it slows down at the end, when building blocks and primers run short.</p>
    </div>
  )
}

export function CdnaSteps({ step }: { step: number }) {
  const say = ['finished mRNA: no introns, but a tail', 'a primer of T’s sits on the tail', 'reverse transcriptase writes DNA', 'RNA is removed, the second strand made'][step]
  return (
    <Frame say={say} h={210}>
      {step < 3 && <><Line d="M60 80 H400" c="stroke-tint-4" />{[0, 1, 2, 3].map((i) => <text key={i} x={416 + i * 18} y="86" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">A</text>)}<text x="40" y="85" textAnchor="middle" className={small}>5′</text></>}
      {(step === 1 || step === 2) && <g className="learn-in">{[0, 1, 2, 3].map((i) => <text key={i} x={416 + i * 18} y="116" textAnchor="middle" className="fill-tint-5 text-[17px] font-bold">T</text>)}</g>}
      {step === 2 && <g className="learn-in"><Line d="M150 110 H400" c="stroke-tint-5" /><ellipse cx="138" cy="106" rx="26" ry="17" className="fill-tint-2" /><text x="138" y="146" textAnchor="middle" className={small}>reverse transcriptase</text></g>}
      {step === 3 && <g className="learn-in"><Line d="M60 80 H470" c="stroke-tint-1" /><Line d="M60 112 H470" c="stroke-tint-5" /><text x="260" y="146" textAnchor="middle" className={small}>cDNA: double-stranded, only exons</text></g>}
    </Frame>
  )
}

export function GelLab() {
  const [t, setT] = useState(40)
  const lanes = [[8000, 1500], [3000], [600, 300]]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label="gel with three lanes"><rect x="120" y="24" width="280" height="226" rx="8" className="fill-surface" />{lanes.map((l, i) => <g key={i}><rect x={146 + i * 86} y="32" width="54" height="8" rx="2" className="fill-tint-12" />{l.map((s) => <g key={s}><rect x={146 + i * 86} y={34 + run(s) * 200 * (t / 60)} width="54" height="8" rx="2" className="learn-move fill-tint-1" /></g>)}</g>)}<text x="66" y="40" textAnchor="middle" className="fill-tint-1 text-[30px] font-bold">−</text><text x="66" y="248" textAnchor="middle" className="fill-tint-7 text-[30px] font-bold">+</text><text x="456" y="46" textAnchor="middle" className={small}>large</text><text x="456" y="240" textAnchor="middle" className={small}>small</text></svg>
      <Slider label="Time" value={t} min={0} max={60} step={5} unit=" min" onChange={setT} color={1} />
      <p className={note}>DNA is negative and runs to the plus pole. Small pieces slip through the net faster. The charge per letter is always the same, so only size sorts here.</p>
    </div>
  )
}

export function SouthernSteps({ step }: { step: number }) {
  const say = ['cut DNA, sorted on a gel: a smear', 'split into single strands, moved to a membrane', 'a marked probe searches', 'only the fitting piece lights up'][step]
  return (
    <Frame say={say} h={260}>
      <rect x="150" y="24" width="220" height="196" rx="8" className={`learn-move ${step ? 'fill-tint-6-soft' : 'fill-surface'}`} />{step < 3 && [0, 1, 2].map((l) => Array.from({ length: 12 }, (_, i) => <rect key={`${l}-${i}`} x={170 + l * 64} y={36 + i * 14.5} width="50" height="14.5" className="fill-tint-1" opacity={0.15 + 0.25 * Math.sin((Math.PI * i) / 11)} />))}
      {step === 2 && <g className="learn-in">{[[60, 60], [90, 130], [420, 80], [450, 150], [230, 92], [300, 134]].map(([x, y]) => <g key={`${x}${y}`}><Line d={`M${x} ${y} h30`} c="stroke-tint-4" w={7} /><path d={`M${x + 34} ${y} m-6 -9 l5 9 l-5 9 m-4 -9 h18`} strokeWidth="3" fill="none" className="stroke-tint-7" /></g>)}</g>}
      {step === 3 && <g className="learn-in">{[[0, 92], [2, 92], [2, 150]].map(([l, y]) => <rect key={`${l}${y}`} x={170 + l * 64} y={y} width="50" height="10" rx="3" className="fill-tint-7" />)}<text x="444" y="102" textAnchor="middle" className={small}>found!</text></g>}
    </Frame>
  )
}

export function SangerLab() {
  const [n, setN] = useState(0)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={`read so far: ${NEW.slice(0, n)}`}><rect x="110" y="34" width="230" height="250" rx="8" className="fill-surface" />{['A', 'T', 'G', 'C'].map((b, l) => <g key={b}><text x={146 + l * 54} y="26" textAnchor="middle" className={label}>dd{b}</text>{stops(b).map((k) => <rect key={k} x={126 + l * 54} y={274 - k * 23} width="40" height="10" rx="3" className={`learn-move ${k <= n ? BASE[b] : 'fill-tint-12'}`} />)}</g>)}<text x="66" y="60" textAnchor="middle" className={small}>long</text><text x="66" y="268" textAnchor="middle" className={small}>short</text>{[...NEW].slice(0, n).map((b, i) => <g key={i} className="learn-in"><circle cx="400" cy={260 - i * 23} r="11" className={BASE[b]} /><text x="400" y={265 - i * 23} textAnchor="middle" className={mark}>{b}</text></g>)}<text x="444" y="264" className={small}>5′ end</text>{n === NEW.length && <text x="444" y="57" className={small}>3′ end</text>}</svg>
      <Slider label="Read from the bottom" value={n} min={0} max={NEW.length} step={1} unit=" letters" onChange={setN} color={5} />
      <p className={note}>{n === NEW.length ? <>You have read <strong>5′-{NEW}-3′</strong>. That is the NEW strand. The template is its partner.</> : 'Go up rung by rung. In which lane is the next band?'}</p>
    </div>
  )
}

export function QpcrLab() {
  const [e, setE] = useState(3)
  const a = 1e4, b = a / 2 ** e
  const lg = (s: number) => sample((n) => Math.min(10.5, Math.log10(copies(s, n))), 0, 30)
  return (
    <div className="space-y-3">
      <Chart title="qPCR (ideal doubling)" x={[0, 30]} y={[0, 12]} xLabel="cycles" yLabel="copies, power of 10" series={[{ id: 'a', label: `sample 1, Ct ${ct(a).toFixed(1)}`, points: lg(a), tint: 5 }, { id: 'b', label: `sample 2, Ct ${ct(b).toFixed(1)}`, points: lg(b), tint: 7 }]} hLines={[{ at: 9, label: 'threshold', tint: 12 }]} markers={[{ x: ct(a), y: 9, tint: 5 }, { x: ct(b), y: 9, tint: 7 }]} />
      <Slider label="Sample 2 crosses later by" value={e} min={0} max={8} step={1} unit=" cycles" onChange={setE} color={7} />
      <p className={note}>{e === 0 ? 'Both cross at the same time: the same amount at the start.' : `${e} ${e === 1 ? 'cycle' : 'cycles'} later means ${2 ** e} times less at the start: it doubles with each cycle.`}  Late = little.</p>
    </div>
  )
}

export function CrisprSteps({ step }: { step: number }) {
  const say = ['guide RNA and Cas9 search', 'found: the letters pair', 'Cas9 cuts both strands', 'repair: broken gene, or a new piece'][step]
  return (
    <Frame say={say} h={270}>
      {step < 2 ? <><Line d="M20 128 H500" c="stroke-tint-1" /><Line d="M20 152 H500" c="stroke-tint-5" /></> : step === 2 ? <g className="learn-in"><Line d="M20 128 H238 M282 128 H500" c="stroke-tint-1" /><Line d="M20 152 H238 M282 152 H500" c="stroke-tint-5" /></g> : <g className="learn-in"><Line d="M20 66 H226 M286 66 H500" c="stroke-tint-1" /><Line d="M20 88 H226 M286 88 H500" c="stroke-tint-5" /><path d="M226 77 H286" strokeWidth="30" className="stroke-tint-7" /><text x="260" y="124" textAnchor="middle" className={small}>glued in a hurry: letters lost, gene broken</text><Line d="M20 166 H226 M286 166 H500" c="stroke-tint-1" /><Line d="M20 188 H226 M286 188 H500" c="stroke-tint-5" /><path d="M226 177 H286" strokeWidth="30" className="stroke-tint-6" /><text x="260" y="224" textAnchor="middle" className={small}>with a template: the wanted text</text></g>}
      {step < 3 && <g className="learn-move" style={{ transform: step === 0 ? 'translate(-130px, -52px)' : undefined }}><ellipse cx="260" cy="126" rx="92" ry="60" className="fill-tint-2" opacity=".35" /><Line d="M210 108 H310 q24 -4 14 -24 t18 -22" c="stroke-tint-4" w={7} /><text x="260" y="92" textAnchor="middle" className={label}>Cas9</text></g>}{step === 0 && <text x="330" y="60" className={small}>guide RNA: about 20 letters</text>}
    </Frame>
  )
}

export function PotencyLab() {
  const [id, setId] = useState('toti')
  const p = POTENCY.find((x) => x.id === id)!
  const n = { toti: 6, pluri: 5, multi: 3, none: 1 }[id]!
  const T = ['placenta', 'nerve', 'muscle', 'gut', 'skin', 'blood']
  const show = id === 'toti' ? T : id === 'pluri' ? T.slice(1) : id === 'multi' ? ['red cells', 'white cells', 'platelets'] : ['itself']
  const fills = ['fill-tint-3', 'fill-tint-1', 'fill-tint-7', 'fill-tint-6', 'fill-tint-4', 'fill-tint-2']
  return (
    <div className="space-y-3">
      <Chips label="Potency" value={id} onChange={setId} options={POTENCY.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${p.name}: ${show.join(', ')}`}><circle cx="110" cy="112" r="46" className="fill-tint-5" /><circle cx="110" cy="112" r="18" className="fill-surface" opacity=".7" /><g key={id} className="learn-in">{show.map((s, i) => { const y = 112 + (i - (n - 1) / 2) * 36; return <g key={s}><path d={`M162 112 Q230 ${y} 296 ${y}`} fill="none" strokeWidth="4" className="stroke-line" /><circle cx="312" cy={y} r="14" className={fills[i]} /><text x="338" y={y + 5} className={label}>{s}</text></g> })}</g></svg>
      <p className={note}><strong>Where:</strong> {p.from}. <strong>Can become:</strong> {p.can}</p>
    </div>
  )
}

export function ForensicLab() {
  const [pick, setPick] = useState<string | null>(null)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label="bands of the trace and three people at three places">{PEOPLE.map((p, i) => <g key={p.id}><rect x={74 + i * 110} y="34" width="84" height="232" rx="6" className="fill-surface" /><text x={116 + i * 110} y="24" textAnchor="middle" className={label}>{p.id}</text>{p.at.map((pair, k) => [...new Set(pair)].map((r) => <rect key={`${k}${r}`} x={88 + i * 110} y={36 + k * 78 + (16 - r) * 6} width="56" height={pair[0] === pair[1] ? 7 : 5} rx="2" className={['fill-tint-7', 'fill-tint-1', 'fill-tint-5'][k]} />))}</g>)}{['1', '2', '3'].map((k, i) => <text key={k} x="36" y={82 + i * 78} textAnchor="middle" className={small}>place {k}</text>)}</svg>
      <p className={q}>Who fits the trace?</p>
      <div className="flex gap-2">{['Ana', 'Ben', 'Chris'].map((p) => <button key={p} type="button" onClick={() => setPick(p)} className={`flex-1 rounded-full border-2 py-2 font-semibold ${pick === p ? 'border-tint-1 bg-tint-1 text-white dark:text-bg' : 'border-line text-ink'}`}>{p}</button>)}</div>
      <p className={note} role="status">{!pick ? 'Compare every band at all three places. Two bands per place: one from each parent.' : pick === 'Ben' ? 'Right, all bands match. At place 3 there’s only one band: the same length from both parents.' : pick === 'Ana' ? 'Place 2 fits, but places 1 and 3 don’t. One mismatch is enough to rule someone out.' : 'Some bands match by chance. That’s why one looks at many places.'} <span className="text-muted">Practice data. Real profiles use about 20 places.</span></p>
    </div>
  )
}

export const PlasmidTable = () => (
  <figure>
    <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Bands on the gel, in base pairs. Practice data made for this passage.</figcaption>
    <table className="w-full text-sm text-ink"><tbody>{[['EcoRI', digest(['E'])], ['HindIII', digest(['H'])], ['EcoRI + HindIII', [...new Set(digest(['E', 'H']))]]].map(([k, f]) => <tr key={String(k)} className="border-b border-line/60"><td className="px-1 py-1.5">{String(k)}</td><td className="px-1 py-1.5">{(f as number[]).map((x) => x.toLocaleString('en-US')).join(', ')}</td></tr>)}</tbody></table>
  </figure>
)
export const KnockTable = () => (
  <figure>
    <figcaption className="mb-2 text-xs font-semibold text-muted">Table 2. Practice data made for this passage. Ct = cycle at which the threshold is crossed.</figcaption>
    <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Control', 'With siRNA'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{([['Ct of gene G', KNOCK.gene], ['Ct of actin', KNOCK.steady], ['G protein, western blot (%)', KNOCK.protein]] as [string, number[]][]).map(([k, v]) => <tr key={k} className="border-b border-line/60"><td className="px-1 py-1.5">{k}</td>{v.map((x, i) => <td key={i} className="px-1 py-1.5">{x}</td>)}</tr>)}</tbody></table>
  </figure>
)
