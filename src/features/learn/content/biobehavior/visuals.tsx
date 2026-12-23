import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { DRUGS, estimate, HORMONES, limbic, METHODS, pku, prefrontal, REGIONS, SHY, TRANSMITTERS, twins } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7', 12: 'fill-tint-12' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Go = ({ d, c = 'stroke-ink' }: { d: string; c?: string }) => <path d={d} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />

export function ReflexSteps({ step }: { step: number }) {
  const say = ['ouch: a receptor in the skin fires', 'a sensory neuron runs INTO the cord', 'one interneuron between, no brain yet', 'a motor neuron runs OUT to the muscle', 'only now does the brain feel it'][step]
  return (
    <Frame say={say} h={300}>
      <ellipse cx="400" cy="150" rx="84" ry="66" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><path d="M362 126 Q400 150 438 126 M362 174 Q400 150 438 174 M400 120 V180" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-tint-2" opacity=".35" /><text x="400" y="238" textAnchor="middle" className={small}>spinal cord</text>
      <path d="M52 232 Q46 196 70 168 L88 120 M88 120 q8 -12 17 -3 L98 172 Q120 190 118 232" fill="none" strokeWidth="13" strokeLinecap="round" className="stroke-tint-4" /><path d="M92 92 q-13 -16 0 -34 q2 12 11 16 q9 10 -1 20 Z" className="fill-tint-7" /><text x="126" y="80" className={small}>hot</text>
      <path d="M100 118 Q220 60 364 124" fill="none" strokeWidth="5" className="stroke-line" /><path d="M366 176 Q230 244 116 200" fill="none" strokeWidth="5" className="stroke-line" />
      {step >= 1 && <Go d="M100 118 Q220 60 364 124 m-16 -14 l16 14 l-21 3" c="stroke-tint-1" />}{step >= 1 && <text x="232" y="72" textAnchor="middle" className={small}>sensory, in</text>}
      {step >= 2 && <Go d="M368 128 L372 170 m-9 -10 l9 11 l8 -12" c="stroke-tint-6" />}
      {step >= 3 && <><Go d="M366 176 Q230 244 120 202 m13 16 l-14 -17 l21 -4" c="stroke-tint-7" /><text x="244" y="240" textAnchor="middle" className={small}>motor, out</text></>}
      {step >= 4 && <><Go d="M400 122 V34 m-11 13 l11 -14 l11 14" c="stroke-tint-5" /><text x="414" y="44" className={small}>to the brain</text></>}
    </Frame>
  )
}

export function TransmitterLab() {
  const [id, setId] = useState('dopamine')
  const t = TRANSMITTERS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Transmitter" value={id} onChange={setId} options={TRANSMITTERS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={t.name}>
        <path d="M0 30 H150 Q196 30 196 85 Q196 140 150 140 H0 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><path d="M520 30 H330 Q300 85 330 140 H520 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" />
        {[[120, 64], [150, 96], [108, 112]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="18" className="fill-surface stroke-tint-2" strokeWidth="3" />{[[-5, -4], [5, -3], [0, 6]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + b} r="4" className={FILL[t.tint]} />)}</g>)}
        <g key={id} className="learn-in">{[[216, 60], [234, 90], [218, 112], [258, 72], [266, 104], [290, 86]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" className={FILL[t.tint]} />)}</g>{[56, 85, 114].map((y) => <path key={y} d={`M${318 - Math.abs(y - 85) / 4} ${y - 9} h-14 v18 h14`} fill="none" strokeWidth="6" className="stroke-tint-5" />)}
        <text x="430" y="92" textAnchor="middle" className="fill-ink text-[17px] font-bold">{t.name}</text>
      </svg>
      <div className={note}><p><strong>Job:</strong> {t.job}</p><p className="mt-1"><strong>Out of balance:</strong> {t.off}</p></div>
    </div>
  )
}

export function DrugLab() {
  const [id, setId] = useState('none')
  const d = DRUGS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="What is in the gap?" value={id} onChange={setId} options={DRUGS.map((x, i) => ({ id: x.id, label: x.name, color: [12, 5, 7, 4][i] }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${d.name}: signal ${d.signal} percent`}>
        <path d="M40 0 V46 Q40 82 90 82 H300 Q350 82 350 46 V0 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><path d="M20 184 H370 V240 H20 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" />
        <rect x="288" y="58" width="30" height="42" rx="8" className={id === 'reuptake' ? 'fill-tint-7' : 'fill-tint-12'} /><text x="303" y="48" textAnchor="middle" className="fill-muted text-[12px]">pump</text>{id === 'reuptake' ? <path d="M294 106 l18 14 M312 106 l-18 14" strokeWidth="5" className="stroke-tint-7" /> : <Go d="M303 130 V108 m-7 8 l7 -9 l7 9" />}
        <g key={id} className="learn-in">{[[90, 110], [128, 128], [170, 106], [212, 132], [248, 112], [150, 146], [226, 154], [106, 152]].slice(0, id === 'reuptake' ? 8 : 5).map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" className="fill-tint-4" />)}</g>
        {[80, 160, 240, 320].map((x, i) => <g key={x}><path d={`M${x - 14} 170 v14 h28 v-14`} fill="none" strokeWidth="7" className="stroke-tint-5" />{id === 'agonist' && i % 2 === 1 && <rect x={x - 9} y="164" width="18" height="16" rx="3" className="learn-in fill-tint-1" />}{id === 'antagonist' && i !== 0 && <rect x={x - 9} y="164" width="18" height="16" rx="3" className="learn-in fill-tint-7" />}{(i === 0 || (id !== 'antagonist' && (i === 2 || id === 'reuptake'))) && <circle cx={x} cy="174" r="7" className="learn-in fill-tint-4" />}</g>)}
        <rect x="410" y="24" width="50" height="180" rx="10" className="fill-surface" /><rect x="410" y={204 - d.signal} width="50" height={d.signal} rx="10" className="learn-move fill-tint-6" /><text x="435" y="226" textAnchor="middle" className={small}>signal</text>
      </svg>
      <p className={note}>{d.say} (The height of the bar is only an example.)</p>
    </div>
  )
}

export function BrainMap() {
  const [view, setView] = useState('out')
  const [id, setId] = useState('frontal')
  const list = REGIONS.filter((r) => r.side === view || r.side === 'both')
  const r = list.find((x) => x.id === id) ?? list[0]
  const P = (k: string, d: string, c: string) => <path key={k} d={d} onClick={() => setId(k)} className={`cursor-pointer stroke-surface ${c}`} strokeWidth="4" opacity={r.id === k ? 1 : 0.4} />
  return (
    <div className="space-y-3">
      <Chips label="View" value={view} onChange={(v) => { setView(v); setId(v === 'out' ? 'frontal' : 'thalamus') }} options={[{ id: 'out', label: 'From outside', color: 12 }, { id: 'in', label: 'Cut in half', color: 12 }]} />
      <svg viewBox="0 0 520 330" className={SVG} role="img" aria-label={`Brain, ${r.name} highlighted`}>
        {view === 'out' ? <>
          {P('frontal', 'M236 40 Q120 36 84 116 Q64 168 104 190 Q150 200 206 178 Q222 110 236 40 Z', 'fill-tint-1')}
          {P('parietal', 'M236 40 Q330 34 382 92 Q360 130 344 166 Q276 156 206 178 Q222 110 236 40 Z', 'fill-tint-5')}
          {P('occipital', 'M382 92 Q438 150 418 214 Q382 224 340 214 Q340 190 344 166 Q360 130 382 92 Z', 'fill-tint-7')}
          {P('temporal', 'M206 178 Q276 156 344 166 Q340 190 340 214 Q290 250 212 246 Q140 240 134 200 Q150 200 206 178 Z', 'fill-tint-4')}
        </> : <>
          <path d="M260 34 Q120 34 84 126 Q70 190 122 208 Q150 214 176 200 Q210 246 300 232 Q420 226 424 160 Q412 44 260 34 Z" className="fill-tint-12-soft" /><path d="M170 160 Q180 104 262 104 Q344 104 350 160" fill="none" strokeWidth="16" strokeLinecap="round" className="stroke-tint-12" opacity=".5" />
          {P('thalamus', 'M222 158 Q226 128 266 128 Q306 130 306 158 Q290 176 262 176 Q232 176 222 158 Z', 'fill-tint-5')}
          {P('hypothalamus', 'M206 170 Q226 180 246 182 Q246 204 226 206 Q204 200 206 170 Z', 'fill-tint-7')}
          {P('amygdala', 'M180 214 q18 -14 34 2 q4 20 -16 22 q-20 -2 -18 -24 Z', 'fill-tint-4')}
          {P('hippocampus', 'M222 226 Q270 244 318 212 Q334 196 326 180 Q342 186 338 208 Q318 254 246 250 Q220 246 222 226 Z', 'fill-tint-1')}
          {P('midbrain', 'M264 180 Q290 180 304 168 L318 190 Q304 208 276 212 Q262 200 264 180 Z', 'fill-tint-3')}
        </>}
        {P('cerebellum', 'M340 220 Q382 228 418 218 Q430 268 380 284 Q330 284 320 244 Z', 'fill-tint-2')}{P('brainstem', view === 'out' ? 'M262 250 Q292 250 318 244 Q322 262 334 276 Q318 292 316 318 H280 Q286 280 262 250 Z' : 'M276 216 Q304 210 318 196 Q322 250 334 276 Q318 292 316 318 H280 Q290 262 276 216 Z', 'fill-tint-6')}
        <text x="20" y="318" className={small}>front is left</text>
      </svg>
      <Chips label="Region" value={r.id} onChange={setId} options={list.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <div className={note}><p><strong>Does:</strong> {r.job}</p><p className="mt-1"><strong>If it is hurt:</strong> {r.hurt}</p></div>
    </div>
  )
}

export function SplitLab() {
  const [side, setSide] = useState('left')
  const [how, setHow] = useState('say')
  const left = side === 'left'
  const works = left ? how === 'drawL' : how !== 'drawL'
  return (
    <div className="space-y-3">
      <Chips label="Flash a key" value={side} onChange={setSide} options={[{ id: 'left', label: 'in the left half', color: 7 }, { id: 'right', label: 'in the right half', color: 1 }]} />
      <Chips label="Ask the person to" value={how} onChange={setHow} options={[{ id: 'say', label: 'say it', color: 5 }, { id: 'drawL', label: 'draw it, left hand', color: 5 }, { id: 'drawR', label: 'draw it, right hand', color: 5 }]} />
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={works ? 'It works' : 'It does not work'}>
        <rect x="120" y="14" width="280" height="58" rx="10" className="fill-surface stroke-line" strokeWidth="3" /><path d="M260 18 V68" strokeWidth="3" strokeDasharray="5 5" className="stroke-muted" /><text key={side} x={left ? 190 : 330} y="54" textAnchor="middle" className="learn-in text-[32px]">🔑</text>
        <path d="M250 130 Q150 124 140 200 Q142 262 250 262 Z" className="fill-tint-1" opacity={left ? 0.3 : 1} /><path d="M270 130 Q370 124 380 200 Q378 262 270 262 Z" className="fill-tint-7" opacity={left ? 1 : 0.3} /><path d="M260 124 V270" strokeWidth="4" strokeDasharray="8 7" className="stroke-ink" />
        <text x="198" y="192" textAnchor="middle" className={left ? label : mark}>left brain</text><text x="196" y="212" textAnchor="middle" className={left ? small : mark}>speech</text><text x="322" y="192" textAnchor="middle" className={left ? mark : label}>right brain</text><text x="322" y="212" textAnchor="middle" className={left ? mark : small}>left hand</text>
        <Go key={`g${side}`} d={left ? 'M196 76 Q230 100 318 122 m-17 -13 l18 13 l-20 7' : 'M324 76 Q290 100 202 122 m17 -13 l-18 13 l20 7'} c={left ? 'stroke-tint-7' : 'stroke-tint-1'} />
        <text x="260" y="292" textAnchor="middle" className={label}>{works ? 'It works' : how === 'say' ? '“I saw nothing.”' : 'The hand doesn’t know'}</text>
      </svg>
      <p className={note}>{left ? 'The left half of what you see goes to the RIGHT brain. It knows the key, but can’t speak.' : 'The right half goes to the LEFT brain, the one that speaks and steers the right hand.'} The bridge between them (corpus callosum) has been cut. (Classic pattern, simplified: most people have speech on the left.)</p>
    </div>
  )
}

export function MethodLab() {
  const [id, setId] = useState('eeg')
  const m = METHODS.find((x) => x.id === id)!
  const act = METHODS.filter((x) => x.kind === 'activity')
  return (
    <div className="space-y-3">
      <Chips label="Method" value={id} onChange={setId} options={METHODS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${m.name}: ${m.shows}`}>
        <path d="M80 20 V170 H490" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-muted" /><text x="285" y="202" textAnchor="middle" className={small}>slow ← time → fast</text><text x="24" y="98" transform="rotate(-90 24 98)" textAnchor="middle" className={small}>place: rough → sharp</text>
        {act.map((x) => { const cx = 130 + ((Math.log10(60) - Math.log10(x.time)) / 4.78) * 300, cy = 146 - ((Math.log10(20) - Math.log10(x.place)) / 1.0) * 96; return <g key={x.id} opacity={m.kind === 'activity' && x.id !== id ? 0.35 : 1}><circle cx={cx} cy={cy} r="29" className={FILL[x.tint]} /><text x={cx} y={cy + 5} textAnchor="middle" className={mark}>{x.name}</text></g> })}
        {m.kind !== 'activity' && <text x="400" y="50" textAnchor="middle" className={label}>{m.kind === 'structure' ? 'a still picture' : 'no scanner needed'}</text>}
      </svg>
      <p className={note}><strong>{m.name}</strong> shows {m.shows}. {{ activity: 'It shows ACTIVITY, but only that an area is busy, not that it is needed.', structure: 'It shows STRUCTURE, not what the brain is doing.', cause: 'It shows what an area is NEEDED for. But accidents don’t keep to borders.' }[m.kind]}</p>
    </div>
  )
}

export function StressSteps({ step }: { step: number }) {
  const say = ['the alarm: a dog jumps at you', 'nerve path: epinephrine in seconds', 'hormone path: hypothalamus, pituitary, adrenal', 'cortisol brakes its own start'][step]
  const box = (x: number, y: number, t: string, c: string, on: boolean, w = 132) => <g opacity={on ? 1 : 0.25}><rect x={x - w / 2} y={y - 21} width={w} height="42" rx="13" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  return (
    <Frame say={say} h={310}>
      <text x="70" y="70" textAnchor="middle" className="text-[42px]">🐕</text>{box(250, 56, 'hypothalamus', 'fill-tint-2', true)}<Go d="M108 58 H172 m-13 -9 l14 9 l-14 9" />
      {box(130, 170, 'adrenal medulla', 'fill-tint-7', step >= 1, 140)}{step >= 1 && <><Go d="M200 82 L146 140 m2 -19 l-3 20 l20 -4" c="stroke-tint-7" /><text x="130" y="212" textAnchor="middle" className={small}>epinephrine</text><text x="130" y="230" textAnchor="middle" className={small}>seconds</text></>}
      {box(380, 130, 'pituitary', 'fill-tint-3', step >= 2, 110)}{box(380, 212, 'adrenal cortex', 'fill-tint-4', step >= 2)}{step >= 2 && <><Go d="M300 80 L356 104 m-17 3 l18 -3 l-9 -16" c="stroke-tint-2" /><text x="352" y="82" className={small}>CRH</text><Go d="M380 154 V186 m-9 -10 l9 11 l9 -11" c="stroke-tint-3" /><text x="394" y="176" className={small}>ACTH</text><text x="380" y="256" textAnchor="middle" className={small}>cortisol, minutes to days</text></>}
      {step >= 3 && <g className="learn-in"><path d="M312 212 Q250 200 250 90 M236 88 h28" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /></g>}
    </Frame>
  )
}

export function HormoneLab() {
  const [id, setId] = useState('oxytocin')
  const x = HORMONES.find((k) => k.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Hormone" value={id} onChange={setId} options={HORMONES.map((k) => ({ id: k.id, label: k.name, color: k.tint }))} />
      <div className="rounded-3xl bg-surface-2 p-5 text-center"><p className="text-4xl">{{ cortisol: '😰', epinephrine: '⚡', oxytocin: '🤱', testosterone: '🏆', melatonin: '🌙', thyroxine: '🔥' }[id]}</p><p className="mt-2 text-lg font-bold text-ink">{x.name}</p><p className="text-sm text-muted">from: {x.from}</p></div>
      <p className={note}>{x.acts}</p>
    </div>
  )
}

export function TwinLab() {
  const [g, setG] = useState(50)
  const [c, setC] = useState(10)
  const home = Math.min(c, 100 - g)
  const t = twins(g, home)
  const bars: [string, number, number][] = [['identical, together', t.identical, 5], ['identical, apart', t.apart, 1], ['fraternal, together', t.fraternal, 4], ['adopted siblings', t.adopted, 7]]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="How alike the pairs are">
        {bars.map(([n, v, tint], i) => <g key={n}><text x="14" y={36 + i * 42} className={small}>{n}</text><rect x="160" y={18 + i * 42} width="280" height="26" rx="8" className="fill-surface" /><rect x="160" y={18 + i * 42} width={Math.max(2, v * 280)} height="26" rx="8" className={`learn-move ${FILL[tint]}`} /><text x="450" y={37 + i * 42} className={label}>{v.toFixed(2)}</text></g>)}
      </svg>
      <Slider label="Differences due to genes" value={g} min={0} max={100} step={5} unit="%" onChange={setG} color={5} />
      <Slider label="Due to the shared home" value={home} min={0} max={100 - g} step={5} unit="%" onChange={setC} color={7} />
      <p className={note}>1 means exactly alike, 0 no more than strangers. The rest, {100 - g - home}%, is what each one lives through alone. From the twins you would estimate: 2 × ({t.identical.toFixed(2)} − {t.fraternal.toFixed(2)}) = <strong>{(estimate(t.identical, t.fraternal) * 100).toFixed(0)}%</strong> genes. (A simple model.)</p>
    </div>
  )
}

export function PkuLab() {
  const [gene, setGene] = useState('yes')
  const [diet, setDiet] = useState('no')
  const bad = pku(gene === 'yes', diet === 'yes') === 'harm'
  return (
    <div className="space-y-3">
      <Chips label="Two faulty gene copies" value={gene} onChange={setGene} options={[{ id: 'yes', label: 'gene copies faulty', color: 2 }, { id: 'no', label: 'gene healthy', color: 2 }]} />
      <Chips label="Diet" value={diet} onChange={setDiet} options={[{ id: 'yes', label: 'special diet', color: 5 }, { id: 'no', label: 'usual food', color: 5 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={bad ? 'Phenylalanine builds up' : 'Healthy development'}>
        <text x="80" y="36" textAnchor="middle" className={small}>phenylalanine</text><rect x="50" y="46" width="60" height="100" rx="10" className="fill-surface" /><rect x="50" y={bad ? 52 : 118} width="60" height={bad ? 94 : 28} rx="10" className={`learn-move ${bad ? 'fill-tint-7' : 'fill-tint-5'}`} />
        <Go d="M140 96 H226 m-13 -9 l14 9 l-14 9" c={gene === 'yes' ? 'stroke-line' : 'stroke-ink'} />{gene === 'yes' && <path d="M172 82 l22 28 M194 82 l-22 28" strokeWidth="6" strokeLinecap="round" className="stroke-tint-7" />}<text x="184" y="134" textAnchor="middle" className={small}>enzyme</text><text x="284" y="101" textAnchor="middle" className={label}>tyrosine</text>
        <text x="420" y="92" textAnchor="middle" className="text-[44px]">{bad ? '⚠️' : '🧠'}</text><text x="420" y="130" textAnchor="middle" className={label}>{bad ? 'harms the brain' : 'develops well'}</text>
      </svg>
      <p className={note}>{bad ? 'Only gene AND usual food together do harm.' : gene === 'yes' ? 'Same genes, other environment: the child develops well. Genes are not fate. That’s why newborns are tested.' : 'With a working enzyme the food doesn’t matter.'}</p>
    </div>
  )
}

export function WombSteps({ step }: { step: number }) {
  const say = ['weeks 1 and 2: germinal stage', 'weeks 3 to 8: embryo, organs form', 'week 9 to birth: fetus, it grows'][step]
  const risk = [0.35, 1, 0.5][step]
  return (
    <Frame say={say} h={290}>
      <ellipse cx="180" cy="124" rx="140" ry="100" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" />
      {step === 0 && <g className="learn-in">{[[162, 108], [190, 104], [174, 130], [200, 130]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="19" className="fill-tint-4 stroke-surface" strokeWidth="3" />)}</g>}
      {step === 1 && <g className="learn-in"><path d="M206 70 q-50 -10 -58 38 q-2 50 40 68 q20 4 18 -12 q-34 -14 -28 -48 q28 8 44 -14 q4 -26 -16 -32 Z" className="fill-tint-4" /><circle cx="200" cy="92" r="5" className="fill-ink" /><circle cx="172" cy="126" r="8" className="fill-tint-7" /></g>}
      {step === 2 && <g className="learn-in"><circle cx="216" cy="92" r="38" className="fill-tint-4" /><path d="M196 122 Q130 118 124 168 Q134 208 188 204 Q230 196 226 160 Q226 130 222 112 Z" className="fill-tint-4" /><path d="M186 146 Q220 150 226 124" fill="none" strokeWidth="13" strokeLinecap="round" className="stroke-tint-4" /><circle cx="230" cy="88" r="4" className="fill-ink" /></g>}
      <text x="424" y="42" textAnchor="middle" className={small}>danger of malformations</text><rect x="394" y="56" width="60" height="150" rx="12" className="fill-surface" /><rect x="394" y={206 - risk * 150} width="60" height={risk * 150} rx="12" className="learn-move fill-tint-7" /><text x="424" y="232" textAnchor="middle" className={small}>{['all or nothing', 'highest', 'lower, brain still'][step]}</text>
    </Frame>
  )
}

const BABY = [
  { id: 'rooting', name: 'Rooting', do: 'Touch the cheek', happens: 'The head turns there and the mouth opens.', why: 'Finds milk.', e: '🍼' },
  { id: 'moro', name: 'Moro', do: 'A loud bang or a sudden drop of the head', happens: 'The arms fly out, then close as in a hug.', why: 'Perhaps to hold on to the parent.', e: '🙌' },
  { id: 'grasp', name: 'Grasping', do: 'Lay a finger in the palm', happens: 'The hand closes tightly.', why: 'Holding on.', e: '✊' },
  { id: 'babinski', name: 'Babinski', do: 'Stroke the sole of the foot', happens: 'The toes spread out.', why: 'In adults it is a sign of nerve damage.', e: '🦶' },
]
export function BabyLab() {
  const [id, setId] = useState('rooting')
  const [on, setOn] = useState(false)
  const b = BABY.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Reflex" value={id} onChange={(x) => { setId(x); setOn(false) }} options={BABY.map((x, i) => ({ id: x.id, label: x.name, color: [4, 7, 5, 1][i] }))} />
      <button type="button" onClick={() => setOn(true)} className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-3xl bg-tint-3-soft p-4 text-center">
        <span className="text-5xl">{on ? b.e : '👶'}</span><span className="font-semibold text-ink">{on ? b.happens : `${b.do} (tap)`}</span>{on && <span className="learn-in text-sm text-muted">{b.why}</span>}
      </button>
      <p className={note}>These reflexes fade within the first months to a year or two, as the cortex takes over. If they stay, the doctor looks closer.</p>
    </div>
  )
}

export function TeenLab() {
  const [a, setA] = useState(15)
  return (
    <div className="space-y-3">
      <Chart title="Two systems, two speeds (schematic)" x={[5, 27]} y={[0, 110]} xLabel="age (years)" yLabel="maturity (%)" series={[{ id: 'l', label: 'limbic system: feeling, reward', points: sample(limbic, 5, 27), tint: 7 }, { id: 'p', label: 'prefrontal cortex: planning, brakes', points: sample(prefrontal, 5, 27), tint: 1 }]} vLines={[{ at: a, label: `${a}`, tint: 12 }]} />
      <Slider label="Age" value={a} min={5} max={27} step={1} unit="years" onChange={setA} color={4} />
      <p className={note}>{limbic(a) - prefrontal(a) > 35 ? 'The gas pedal is ready, the brake is still being built. More risk, above all when friends are watching.' : a < 11 ? 'Both are still growing.' : 'The brake is catching up. The prefrontal cortex is finished only in the mid-twenties.'}</p>
    </div>
  )
}

export function ShyTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. How alike the pairs are in shyness (correlation: 1 exactly alike, 0 not at all). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Pairs', 'Correlation'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{SHY.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.r.toFixed(2)}</td></tr>)}</tbody></table>
    </figure>
  )
}
