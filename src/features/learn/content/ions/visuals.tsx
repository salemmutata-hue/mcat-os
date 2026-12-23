import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CONDUCT, HEAT, IONS, ionsMM, LADDER, LAMP, SHELL } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Ball = ({ x, y, r = 22, t, c }: { x: number; y: number; r?: number; t: string; c: string }) => <g transform={`translate(${x} ${y})`} className="learn-move"><circle r={r} className={c} /><text y="5" textAnchor="middle" className={mark}>{t}</text></g>
/** Water with its O toward `deg` = 0 (right). */
const Water = ({ x, y, deg, k = 1 }: { x: number; y: number; deg: number; k?: number }) => <g transform={`translate(${x} ${y}) rotate(${deg}) scale(${k})`}><circle cx="-13" cy="-9" r="7" className="fill-tint-12" /><circle cx="-13" cy="9" r="7" className="fill-tint-12" /><circle r="12" className="fill-tint-7" /></g>
/** Six waters around an ion; toward a cation with O, toward an anion with H. */
const Shell = ({ x, y, d, anion, k = 1, four }: { x: number; y: number; d: number; anion?: boolean; k?: number; four?: boolean }) => <g className="learn-in">{(four ? [0, 90, 180, 270] : [0, 60, 120, 180, 240, 300]).map((a) => <Water key={a} x={x + d * Math.cos((a * Math.PI) / 180)} y={y + d * Math.sin((a * Math.PI) / 180)} deg={anion ? a : a + 180} k={k} />)}</g>

export function LadderLab() {
  const [i, setI] = useState('3')
  const l = LADDER[Number(i)]
  const at = [[260, 34], [182, 96], [338, 96], [260, 158]]
  return (
    <div className="space-y-3">
      <Chips label="Number of oxygens" value={i} onChange={setI} options={LADDER.map((x) => ({ id: String(x.o), label: `${x.o} O`, color: 7 }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${l.f}, ${l.name}`}>
        {at.slice(0, l.o).map(([x, y]) => <g key={`${x}${y}`} className="learn-in"><path d={`M260 96 L${x} ${y}`} strokeWidth="6" className="stroke-muted" /><circle cx={x} cy={y} r="24" className="fill-tint-7" /><text x={x} y={y + 5} textAnchor="middle" className={mark}>O</text></g>)}
        <circle cx="260" cy="96" r="32" className="fill-tint-5" /><text x="260" y="102" textAnchor="middle" className={mark}>Cl</text><text x="312" y="54" className="fill-ink text-[26px] font-bold">−</text>
        <text x="260" y="222" textAnchor="middle" className="fill-ink text-[20px] font-bold">{l.f}: {l.name}</text>
      </svg>
      <p className={note}>(Drawn flat.) The charge is <strong>always −1</strong>, however many O there are. {['No O: ending -ide.', 'The least O: hypo…ite (hypo = under).', 'Less O: -ite.', 'More O: -ate. This is the one to start from.', 'The most O: per…ate.'][l.o]}</p>
    </div>
  )
}

export function IonCards() {
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const x = IONS[i]
  const go = (d: number) => { setI((i + d + IONS.length) % IONS.length); setOpen(false) }
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOpen(!open)} className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-3xl bg-tint-1-soft p-4 text-center">
        <span className="text-4xl font-bold text-ink">{x.f}</span>
        {open ? <span className="learn-in"><strong className="block text-lg text-ink">{x.name}, charge {x.q > 0 ? '+' : '−'}{Math.abs(x.q)}</strong><span className="text-sm text-muted">{x.more}</span></span> : <span className="text-sm text-muted">Say its name, then tap to check.</span>}
      </button>
      <div className="flex items-center justify-between"><button type="button" onClick={() => go(-1)} className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-ink">Before</button><span className="text-sm text-muted">{i + 1} of {IONS.length}</span><button type="button" onClick={() => go(1)} className="rounded-full bg-tint-1 px-4 py-2 text-sm font-semibold text-white dark:text-bg">Next ion</button></div>
    </div>
  )
}

export function DissolveSteps({ step }: { step: number }) {
  const say = ['a crystal: plus and minus, held tight', 'water turns its O to Na⁺, its H to Cl⁻', 'the ions leave, each in a coat of water', 'far apart and free: the solution conducts'][step]
  return (
    <Frame say={say} h={290}>
      {[[60, 200, 20], [130, 214, 140], [470, 200, 200], [420, 220, 80], [60, 60, 300], [470, 60, 100]].map(([x, y, d]) => step < 2 && <Water key={x + y} x={x} y={y} deg={d} />)}
      {step < 2 ? <>{Array.from({ length: 12 }, (_, k) => { const na = (k + Math.floor(k / 4)) % 2 === 0; return <Ball key={k} x={194 + (k % 4) * 44} y={86 + Math.floor(k / 4) * 44} t={na ? 'Na⁺' : 'Cl⁻'} c={na ? 'fill-tint-2' : 'fill-tint-5'} /> })}{step === 1 && <g className="learn-in"><Water x={156} y={86} deg={0} /><Water x={194} y={48} deg={90} /><Water x={366} y={86} deg={0} /><Water x={326} y={48} deg={-90} /></g>}</>
        : <><Ball x={step === 2 ? 160 : 120} y={130} r={24} t="Na⁺" c="fill-tint-2" /><Ball x={step === 2 ? 356 : 400} y={130} r={28} t="Cl⁻" c="fill-tint-5" /><Shell key={`a${step}`} x={step === 2 ? 160 : 120} y={130} d={44} /><Shell key={`b${step}`} x={step === 2 ? 356 : 400} y={130} d={58} anion />{step === 3 && <g className="learn-in"><Water x={260} y={60} deg={70} /><Water x={252} y={200} deg={200} /></g>}</>}
    </Frame>
  )
}

export function ShellLab() {
  const [f, setF] = useState('Na⁺')
  const s = SHELL.find((x) => x.f === f)!
  const r = s.r / 3.6
  return (
    <div className="space-y-3">
      <Chips label="Ion" value={f} onChange={setF} options={SHELL.map((x) => ({ id: x.f, label: x.f, color: [0, 2, 4, 7][x.q] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${f} with its water molecules`}>
        <Shell key={f} x={140} y={104} d={r + 16 + 8 / s.q} k={1.1} four={f === 'Li⁺'} /><circle cx="140" cy="104" r={r} className={['', 'fill-tint-2', 'fill-tint-4', 'fill-tint-7'][s.q]} /><text x="140" y="109" textAnchor="middle" className="fill-surface text-[13px] font-bold">{f}</text>
        <text x="270" y="54" className={small}>radius {s.r} pm, charge {s.q}+</text><text x="270" y="92" className={label}>heat set free with water</text><rect x="270" y="104" width="220" height="24" rx="8" className="fill-surface" /><rect x="270" y="104" width={(-s.h / 4660) * 220} height="24" rx="8" className="learn-move fill-tint-4" /><text x="270" y="154" className={label}>{(-s.h).toLocaleString('en-US')} kJ/mol</text>
      </svg>
      <p className={note}>{s.q > 1 ? 'Small and highly charged: it holds its water extremely tightly.' : 'Compare Li⁺, Na⁺ and K⁺: the smaller the ion, the closer the water, the tighter the hold.'} Li⁺ usually has room for four waters, the others for about six. (Rounded reference values.)</p>
    </div>
  )
}

export function HeatLab() {
  const [id, setId] = useState('NH₄NO₃')
  const s = HEAT.find((x) => x.id === id)!
  const cold = s.dH > 0
  return (
    <div className="space-y-3">
      <Chips label="Dissolve" value={id} onChange={setId} options={HEAT.map((x) => ({ id: x.id, label: x.id, color: x.dH > 0 ? 1 : 7 }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${id}: ${s.dH} kJ per mole`}>
        <path d="M30 150 H150" strokeWidth="6" strokeLinecap="round" className="stroke-ink" /><text x="90" y="176" textAnchor="middle" className={small}>crystal + water</text><path d="M200 40 H320" strokeWidth="6" strokeLinecap="round" className="stroke-ink" /><text x="260" y="28" textAnchor="middle" className={small}>all pulled apart</text>
        <g style={{ transform: `translateY(${-s.dH * 0.7}px)` }} className="learn-move"><path d="M370 150 H490" strokeWidth="6" strokeLinecap="round" className={cold ? 'stroke-tint-1' : 'stroke-tint-7'} /></g><text x="430" y={150 - s.dH * 0.7 + (cold ? -12 : 24)} textAnchor="middle" className={small}>solution</text>
        <path d="M150 140 L198 56 m-14 8 l15 -10 l3 17" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-1" /><path d={`M322 54 L368 ${138 - s.dH * 0.7} m-14 -9 l15 11 l2 -17`} fill="none" strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-7" />
        <text x="112" y="92" textAnchor="middle" className={small}>costs</text><text x="404" y="84" textAnchor="middle" className={small}>pays back</text><path d="M160 150 H360" strokeWidth="2" strokeDasharray="5 6" className="stroke-muted" />
        <text x="190" y="216" textAnchor="middle" className={label}>{s.what}: {cold ? '+' : '−'}{Math.abs(s.dH)} kJ/mol</text>
      </svg>
      <p className={note}>{cold ? `Pulling apart costs more than water pays back. The missing heat is taken from the beaker: it gets ${s.dH > 10 ? 'COLD' : 'a tiny bit cooler'}.` : 'Water pays back more than it costs. The beaker gets HOT.'} (The height of the middle step isn’t to scale.)</p>
    </div>
  )
}

export function LampLab() {
  const [id, setId] = useState('NaCl')
  const [c, setC] = useState(10)
  const n = ionsMM(id, 10) * (c / 10)
  const glow = Math.min(1, n / 60)
  return (
    <div className="space-y-3">
      <Chips label="In the water" value={id} onChange={setId} options={LAMP.map((x) => ({ id: x.id, label: x.id, color: 5 }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Lamp at ${Math.round(glow * 100)} percent`}>
        <circle cx="260" cy="48" r={26 + glow * 18} className="learn-move fill-tint-6" opacity={glow * 0.35} /><circle cx="260" cy="48" r="24" className="fill-tint-6" opacity={0.12 + glow * 0.88} /><circle cx="260" cy="48" r="24" fill="none" strokeWidth="4" className="stroke-ink" />
        <path d="M236 48 H180 V180 M284 48 H340 V180" fill="none" strokeWidth="5" className="stroke-ink" /><path d="M110 100 V190 Q110 214 134 214 H386 Q410 214 410 190 V100" className="fill-tint-1-soft stroke-line" strokeWidth="6" strokeLinecap="round" /><path d="M180 112 V184 M340 112 V184" strokeWidth="12" strokeLinecap="round" className="stroke-tint-12" />
        {Array.from({ length: Math.min(40, Math.ceil(n / 2)) }, (_, k) => <circle key={k} cx={198 + ((k * 47) % 125)} cy={118 + ((k * k * 17 + k * 31) % 82)} r="5" className={k % (id === 'MgCl₂' ? 3 : 2) === 0 ? 'fill-tint-7' : 'fill-tint-1'} />)}
      </svg>
      <Slider label="Concentration" value={c} min={0} max={20} step={1} unit="mM" onChange={setC} color={1} />
      <p className={note}><strong>{n.toFixed(1)} mM ions</strong> in all. {id === 'sugar' ? 'Sugar dissolves well, but its molecules stay whole: a nonelectrolyte.' : id === 'acetic acid' ? 'Only about 4% splits: a weak electrolyte. (Taken as constant here.)' : id === 'MgCl₂' ? 'Three ions each: Mg²⁺ and two Cl⁻.' : 'All of it splits, two ions each.'}</p>
    </div>
  )
}

export function ConductTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Conductivity of 0.010 M solutions (mS/cm). Practice data made for this passage, close to real values.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Solution', 'Conductivity'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{CONDUCT.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-2 py-1.5">{s.id}</td><td className="px-2 py-1.5">{s.v === 0 ? 'about 0' : s.v}</td></tr>)}</tbody></table>
    </figure>
  )
}
