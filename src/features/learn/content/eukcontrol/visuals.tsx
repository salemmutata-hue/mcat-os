import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { GENES, growth, isOn, reading, TUMOR } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const q = 'text-sm font-semibold text-ink'
const Pill = ({ x, y, t, c, w = 100 }: { x: number; y: number; t: string; c: string; w?: number }) => <g><rect x={x - w / 2} y={y - 17} width={w} height="34" rx="17" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>

export function LoopSteps({ step }: { step: number }) {
  const say = ['far away: an enhancer, just DNA', 'an activator binds to it', 'DNA makes a loop, a bridge connects them', 'polymerase starts, again and again'][step]
  const loop = step >= 2
  return (
    <Frame say={say} h={290}>
      <path d={loop ? 'M150 60 C40 60 30 214 150 214 H500' : 'M20 214 H500'} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />{loop && <path d="M150 60 H250" strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />}
      <g className="learn-move" style={{ transform: loop ? 'translate(170px, -154px)' : undefined }}><rect x="28" y="200" width="76" height="28" rx="6" className="fill-tint-6" /><text x="66" y="219" textAnchor="middle" className={mark}>enhancer</text></g>
      <rect x="198" y="200" width="82" height="28" rx="6" className="fill-tint-7" /><text x="239" y="219" textAnchor="middle" className={mark}>promoter</text><rect x="318" y="200" width="150" height="28" rx="6" className="fill-tint-2" /><text x="393" y="219" textAnchor="middle" className={mark}>gene</text>
      {!loop && <text x="150" y="250" textAnchor="middle" className={small}>thousands of letters between</text>}
      {step === 1 && <g className="learn-in"><Pill x={66} y={178} t="activator" c="fill-tint-4" w={92} /></g>}
      {loop && <g className="learn-in"><Pill x={236} y={96} t="activator" c="fill-tint-4" w={92} /><Pill x={236} y={132} t="mediator" c="fill-tint-12" w={92} /></g>}
      {loop && <g className="learn-move" style={{ transform: step === 3 ? 'translateX(110px)' : undefined }}><Pill x={242} y={174} t="polymerase II" c="fill-tint-5" w={116} /></g>}
      {step === 3 && <g className="learn-in">{[0, 1, 2].map((i) => <Line key={i} d={`M400 ${132 - i * 18} q20 -9 40 0 t40 0`} c="stroke-tint-4" w={5} />)}<text x="440" y="72" textAnchor="middle" className={small}>mRNA</text></g>}
    </Frame>
  )
}

export function ComboLab() {
  const [on, setOn] = useState<string[]>(['A', 'B'])
  const flip = (k: string) => setOn(on.includes(k) ? on.filter((x) => x !== k) : [...on, k])
  return (
    <div className="space-y-3">
      <p className={q}>Which activators does the cell have?</p>
      <div className="flex gap-2">{['A', 'B', 'C'].map((k) => <button key={k} type="button" aria-pressed={on.includes(k)} onClick={() => flip(k)} className={`h-12 flex-1 rounded-full border-2 text-lg font-bold ${on.includes(k) ? 'border-tint-4 bg-tint-4 text-white dark:text-bg' : 'border-line text-ink'}`}>{k}</button>)}</div>
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={GENES.map((g) => `${g.name} ${isOn(g.needs, on) ? 'on' : 'off'}`).join(', ')}>
        {GENES.map((g, i) => { const lit = isOn(g.needs, on); const y = 46 + i * 74; return <g key={g.id}><path d={`M20 ${y + 14} H500`} strokeWidth="5" className="stroke-tint-12" />{g.needs.map((n, j) => <g key={n}><rect x={34 + j * 50} y={y} width="42" height="28" rx="6" className="fill-tint-6" /><text x={55 + j * 50} y={y + 19} textAnchor="middle" className={mark}>{n}</text>{on.includes(n) && <circle cx={55 + j * 50} cy={y - 10} r="11" className="learn-in fill-tint-4" />}</g>)}<rect x="170" y={y} width="210" height="28" rx="6" className={`learn-move ${lit ? 'fill-tint-5' : 'fill-tint-12'}`} opacity={lit ? 1 : 0.45} /><text x="275" y={y + 19} textAnchor="middle" className={mark}>{g.name}</text><text x="446" y={y - 6} textAnchor="middle" className={label}>{lit ? 'ON' : 'off'}</text></g> })}
      </svg>
      <p className={note}>{isOn(['A', 'B'], on) && isOn(['B', 'C'], on) ? 'With all three, both special genes are on. Such a cell would be a muddle, and that’s why cells don’t make all factors.' : 'Each gene waits for its combination, like a lock with several keys. A few hundred factors are enough for thousands of patterns.'} <span className="text-muted">A, B and C are invented.</span></p>
    </div>
  )
}

export function ChromatinLab() {
  const [ac, setAc] = useState('no')
  const [me, setMe] = useState('no')
  const r = reading(ac === 'yes', me === 'yes')
  const open = ac === 'yes' && me === 'no'
  const yn = [{ id: 'no', label: 'No', color: 12 }, { id: 'yes', label: 'Yes', color: 5 }]
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><p className={q}>Acetyl on histones?</p><Chips label="Acetyl on histones?" value={ac} onChange={setAc} options={yn} /></div><div className="space-y-1.5"><p className={q}>Methyl on DNA?</p><Chips label="Methyl on DNA?" value={me} onChange={setMe} options={yn} /></div></div>
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`read to about ${r} percent`}>
        <path className="learn-move stroke-tint-1" d={open ? 'M20 104 H500' : 'M20 104 H500'} strokeWidth="6" />
        {[0, 1, 2, 3, 4].map((i) => <g key={i} className="learn-move" style={{ transform: `translate(${open ? 70 + i * 95 : 156 + i * 52}px, 100px)` }}><circle r="27" className="fill-tint-6" /><path d="M-27 -9 Q0 0 27 -13 M-27 13 Q0 20 27 5" fill="none" strokeWidth="5" className="stroke-tint-1" /><path d="M8 24 q12 14 4 28" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-6" />{ac === 'yes' ? <><circle cx="12" cy="58" r="11" className="fill-tint-5" /><text x="12" y="62" textAnchor="middle" className="fill-surface text-[11px] font-bold">Ac</text></> : <text x="12" y="66" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">+</text>}{me === 'yes' && <><path d="M0 -24 V-40" strokeWidth="4" className="stroke-tint-7" /><circle cy="-48" r="12" className="fill-tint-7" /><text y="-44" textAnchor="middle" className="fill-surface text-[10px] font-bold">CH₃</text></>}</g>)}
        <text x="260" y="206" textAnchor="middle" className={label}>read to about {r}%</text>
      </svg>
      <p className={note}>{me === 'yes' ? 'Methyl on the C of CpG attracts proteins that remove acetyl and pack tightly. Here acetyl alone doesn’t win.' : ac === 'yes' ? 'Acetyl takes away the plus of Lys. Histones hold DNA less tightly, and it lies open.' : 'The plus charges hold DNA tightly. Little gets through.'} <span className="text-muted">Percentages are schematic.</span></p>
    </div>
  )
}

export function MiSteps({ step }: { step: number }) {
  const say = ['the cell copies a small gene: a hairpin', 'Dicer cuts: about 22 letters', 'RISC keeps one strand as its search picture', 'it finds a fitting mRNA: blocked or cut'][step]
  const rungs = (a: number, b: number) => Array.from({ length: Math.floor((b - a) / 14) }, (_, i) => <path key={i} d={`M${a + i * 14} 112 V136`} strokeWidth="4" className="stroke-tint-12" />)
  return (
    <Frame say={say} h={260}>
      {step === 0 && <g className="learn-in">{rungs(150, 340)}<Line d="M130 110 H344 Q396 80 396 124 Q396 168 344 138 H130" c="stroke-tint-4" /></g>}
      {step === 1 && <g className="learn-in">{rungs(190, 330)}<Line d="M184 110 H330 M184 138 H330" c="stroke-tint-4" /><Pill x={390} y={124} t="Dicer" c="fill-tint-7" w={80} /></g>}
      {step >= 2 && <g className="learn-move" style={{ transform: step === 3 ? 'translateY(-4px)' : undefined }}><ellipse cx="260" cy="108" rx="112" ry="58" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><text x="260" y="84" textAnchor="middle" className={label}>RISC</text><Line d="M186 128 H334" c="stroke-tint-4" /></g>}
      {step === 3 && <g className="learn-in">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${194 + i * 14} 128 V152`} strokeWidth="4" className="stroke-tint-12" />)}<Line d="M30 158 H490" c="stroke-tint-1" /><text x="60" y="188" className={small}>mRNA</text><path d="M424 140 l24 36 m0 -36 l-24 36" strokeWidth="7" strokeLinecap="round" className="stroke-tint-7" /><text x="436" y="206" textAnchor="middle" className={small}>no protein</text></g>}
    </Frame>
  )
}

export function PedalLab() {
  const [gas, setGas] = useState(0)
  const [brake, setBrake] = useState(0)
  const s = growth(gas, brake)
  const a = [-62, 45, 72][s.speed - 1]
  const Pair = ({ x, bad, good, wrong, name }: { x: number; bad: number; good: string; wrong: string; name: string }) => <g>{[0, 1].map((i) => <g key={i}><rect x={x + i * 42} y="46" width="34" height="96" rx="14" className={`learn-move ${i < bad ? wrong : good}`} />{i < bad && <path d={`M${x + i * 42 + 8} 84 l18 20 m0 -20 l-18 20`} strokeWidth="5" strokeLinecap="round" className="learn-in stroke-surface" />}</g>)}<text x={x + 38} y="170" textAnchor="middle" className={small}>{name}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={s.say}><Pair x={34} bad={gas} good="fill-tint-5" wrong="fill-tint-7" name="gas, 2 alleles" /><Pair x={410} bad={brake} good="fill-tint-1" wrong="fill-tint-7" name="brake, 2 alleles" /><path d="M180 142 A80 80 0 0 1 340 142" fill="none" strokeWidth="16" className="stroke-tint-12" opacity=".5" /><path d="M300 73 A80 80 0 0 1 340 142" fill="none" strokeWidth="16" className="stroke-tint-7" /><g className="learn-move" style={{ transform: `translate(260px, 142px) rotate(${a}deg)` }}><path d="M0 0 V-62" strokeWidth="8" strokeLinecap="round" className="stroke-ink" /></g><circle cx="260" cy="142" r="11" className="fill-ink" /><text x="260" y="206" textAnchor="middle" className={label}>division: {s.say}</text></svg>
      <Slider label="Gas alleles mutated (stuck down)" value={gas} min={0} max={2} step={1} onChange={setGas} color={5} />
      <Slider label="Brake alleles lost" value={brake} min={0} max={2} step={1} onChange={setBrake} color={1} />
      <p className={note}>{brake === 1 && !s.gas ? 'One brake still holds. But only one more hit is missing. Someone who inherits this has a higher risk.' : s.gas && s.noBrake ? 'Real tumors usually need several such hits. That takes years, so the risk rises with age.' : s.gas ? 'One stuck gas pedal is enough, no matter how good the other one is: gain of function.' : s.noBrake ? 'Both alleles have to go: loss of function.' : 'Everything healthy.'}</p>
    </div>
  )
}

export function CopyLab() {
  const [n, setN] = useState(2)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${n} copies of the gene`}>{Array.from({ length: n }, (_, i) => <rect key={i} x={28 + (i % 12) * 39} y={24 + Math.floor(i / 12) * 26} width="32" height="16" rx="4" className="learn-in fill-tint-7" />)}{Array.from({ length: n }, (_, i) => <path key={i} d={`M${30 + i * 19.5} 116 v-16 m0 0 l-6 -9 m6 9 l6 -9`} strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-2" />)}<path d="M20 120 H500" strokeWidth="8" className="stroke-tint-6" /><text x="260" y="156" textAnchor="middle" className={label}>{n} copies, {n / 2} × the receptor (idealized)</text></svg>
      <Slider label="Copies of the gene" value={n} min={2} max={24} step={2} onChange={setN} color={7} />
      <p className={note}>The gene itself is healthy. There’s just too much of it. In some breast cancers the gene HER2 is amplified. The antibody trastuzumab is aimed at exactly this receptor.</p>
    </div>
  )
}

export function TumorTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. mRNA of gene T, percent of healthy cells. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{TUMOR.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5 font-semibold">{s.mrna}</td></tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink">The DNA sequence of gene T and its promoter is the same in tumor and healthy cells. When T protein is made again, the tumor cells divide more slowly.</p>
    </figure>
  )
}
