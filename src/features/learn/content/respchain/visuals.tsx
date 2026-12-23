import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { atpPer, bill, fall, mito, motive, pumped, STATIONS, ZTAB, type Poison } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

const tip = (x: number, y: number, len: number) => len > 0 ? `M${x} ${y} v${len} m-10 -13 l10 13 l10 -13` : `M${x} ${y} v${len} m-10 13 l10 -13 l10 13`
const BOX = [{ n: 'I', x: 60, c: 'fill-tint-4' }, { n: 'II', x: 158, c: 'fill-tint-3' }, { n: 'III', x: 262, c: 'fill-tint-2' }, { n: 'IV', x: 388, c: 'fill-tint-7' }]
const Membrane = ({ on, h = 0 }: { on: string[]; h?: number }) => <><rect x="0" y={104 + h} width="520" height="52" className="fill-tint-6" opacity=".25" />{BOX.map((b) => <g key={b.n} opacity={on.includes(b.n) ? 1 : 0.35}><rect x={b.x - 32} y={(b.n === 'II' ? 128 : 92) + h} width="64" height={b.n === 'II' ? 42 : 76} rx="16" className={b.c} /><text x={b.x} y={(b.n === 'II' ? 154 : 135) + h} textAnchor="middle" className={mark}>{b.n}</text></g>)}<circle cx="210" cy={120 + h} r="17" className="fill-tint-5" opacity={on.includes('Q') ? 1 : 0.35} /><text x="210" y={125 + h} textAnchor="middle" className={mark}>Q</text><circle cx="325" cy={92 + h} r="17" className="fill-tint-1" opacity={on.includes('c') ? 1 : 0.35} /><text x="325" y={97 + h} textAnchor="middle" className={mark}>c</text></>

export function ChainSteps({ step }: { step: number }) {
  const say = ['NADH gives 2 electrons to complex I', 'FADH₂ comes in further on, at II', 'Q carries them to complex III', 'cytochrome c takes them one by one', 'O₂ takes them all and becomes water'][step]
  const on = [['I'], ['II'], ['I', 'II', 'Q', 'III'], ['III', 'c', 'IV'], ['IV']][step], H = [[60], [], [262], [], [388]][step], hop = [[60, 176], [158, 176], [236, 116], [325, 76], [388, 180]][step]
  return <Frame say={say} h={280}><text x="506" y="28" textAnchor="end" className={small}>between the membranes</text><text x="506" y="236" textAnchor="end" className={small}>matrix</text><Membrane on={on} />{H.map((x) => <g key={x} className="learn-in"><Line d={tip(x - 18, 84, -34)} c="stroke-tint-1" w={5} /><text x={x + 14} y="66" textAnchor="middle" className={label}>{x === 388 ? '2 H⁺' : '4 H⁺'}</text></g>)}<g className="learn-move" style={{ transform: `translate(${hop[0]}px, ${hop[1]}px)` }}><circle cx="-9" r="8" className="fill-tint-6 stroke-surface" strokeWidth="2" /><circle cx="9" r="8" className="fill-tint-6 stroke-surface" strokeWidth="2" /></g>{step === 0 && <text x="60" y="214" textAnchor="middle" className={label}>NADH → NAD⁺</text>}{step === 1 && <text x="158" y="214" textAnchor="middle" className={label}>FADH₂ → FAD</text>}{step === 4 && <text x="388" y="214" textAnchor="middle" className={label}>½ O₂ + 2 H⁺ → H₂O</text>}</Frame>
}

export function LadderLab() {
  const [a, setA] = useState<'NADH' | 'FADH₂'>('NADH')
  const y = (e: number) => 40 + (e + 0.32) * 176
  const st = STATIONS.filter((s) => a === 'NADH' || !['NADH', 'complex I'].includes(s.id))
  return (
    <div className="space-y-3">
      <p className={q}>Who brings the electrons?</p>
      <Chips label="Carrier" value={a} onChange={(v) => setA(v as typeof a)} options={[{ id: 'NADH', label: 'NADH', color: 4 }, { id: 'FADH₂', label: 'FADH₂', color: 3 }]} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={`${pumped(a)} protons pumped`}>{STATIONS.map((s, i) => { const on = st.includes(s); return <g key={s.id} opacity={on ? 1 : 0.2}><rect x={20 + i * 70} y={y(s.e)} width="60" height="10" rx="5" className={s.pump ? 'fill-tint-1' : 'fill-tint-12'} /><text x={50 + i * 70} y={y(s.e) + (i === 6 ? -8 : 28)} textAnchor="middle" className="fill-ink text-[11px] font-semibold">{s.id}</text>{s.pump > 0 && <text x={50 + i * 70} y={y(s.e) - 8} textAnchor="middle" className={small}>{s.pump} H⁺</text>}</g> })}<text x="26" y="236" className={small}>↓ higher reduction potential, lower energy</text></svg>
      <p className={note}>{a === 'NADH' ? `From −0.32 V to +0.82 V: ${fall(-0.32, 0.82).toFixed(0)} kJ/mol. ` : 'FADH₂ skips complex I and joins at coenzyme Q. '}<b>{pumped(a)} H⁺ per electron pair, about {atpPer(a)} ATP.</b> <span className="text-muted">Standard values. Those inside the complexes are rounded.</span></p>
    </div>
  )
}

export function TurbineSteps({ step }: { step: number }) {
  const say = ['H⁺ are dammed up outside', 'one H⁺ after another enters F₀', 'the rotor turns', 'F₁ is squeezed: ADP + Pᵢ becomes ATP'][step]
  return <Frame say={say} h={310}><rect x="0" y="104" width="520" height="48" className="fill-tint-6" opacity=".25" />{[[40, 40], [90, 66], [140, 36], [196, 60], [320, 56], [374, 34], [430, 64], [480, 38]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="13" className="fill-tint-1" /><text x={x} y={y + 4} textAnchor="middle" className="fill-surface text-[11px] font-bold">H⁺</text></g>)}<rect x="224" y="98" width="72" height="60" rx="14" className={step >= 1 ? 'fill-tint-5' : 'fill-tint-12'} />{[0, 1, 2, 3].map((i) => <rect key={i} x={232 + i * 15} y="102" width="9" height="52" rx="4" className="learn-move fill-surface" opacity={step >= 2 && i % 2 === 0 ? 0.65 : 0.25} />)}<rect x="253" y="156" width="14" height="38" className="fill-tint-12" /><ellipse cx="260" cy="222" rx="58" ry="36" className={step === 3 ? 'fill-tint-4' : 'fill-tint-12'} /><text x="260" y="227" textAnchor="middle" className={mark}>F₁</text><text x="206" y="134" textAnchor="end" className={label}>F₀</text>{step >= 1 && <Line d={tip(285, 84, 88)} c="stroke-tint-1" w={5} />}{step >= 2 && <Line d="M226 176 a40 12 0 0 0 68 0 m-14 2 l14 -2 l2 13" c="stroke-tint-7" w={5} />}{step === 3 && <g className="learn-in"><rect x="350" y="206" width="84" height="34" rx="12" className="fill-tint-6" /><text x="392" y="228" textAnchor="middle" className={mark}>ATP</text></g>}<text x="506" y="272" textAnchor="end" className={small}>matrix</text></Frame>
}

export function DamLab() {
  const [v, setV] = useState(150)
  const [p, setP] = useState(0.8)
  const f = motive(v, p)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${f.toFixed(0)} millivolts`}><text x="20" y="40" className={small}>charge</text><rect x="110" y="22" width={v * 1.5} height="26" rx="8" className="learn-move fill-tint-4" /><text x="20" y="80" className={small}>pH</text><rect x={110 + v * 1.5} y="62" width={61.5 * p * 1.5} height="26" rx="8" className="learn-move fill-tint-1" /><text x="260" y="128" textAnchor="middle" className={label}>proton motive force: {f.toFixed(0)} mV</text></svg>
      <Slider label="Charge difference" value={v} min={0} max={180} step={10} unit="mV" onChange={setV} color={4} />
      <Slider label="pH difference (matrix higher)" value={p} min={0} max={1.4} step={0.1} onChange={setP} color={1} />
      <p className={note}>{f < 120 ? 'Too little to make ATP.' : 'Enough to turn the turbine.'} Two forces add up: outside is more POSITIVE and more ACIDIC. Each pH unit counts about 60 mV. <span className="text-muted">Threshold simplified.</span></p>
    </div>
  )
}

export function BillLab() {
  const [s, setS] = useState<'glycerol' | 'malate'>('glycerol')
  const b = bill(s)
  return (
    <div className="space-y-3">
      <p className={q}>How does NADH from the cytosol get in?</p>
      <Chips label="Shuttle" value={s} onChange={(v) => setS(v as typeof s)} options={[{ id: 'glycerol', label: 'glycerol phosphate shuttle', color: 3 }, { id: 'malate', label: 'malate-aspartate shuttle', color: 4 }]} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${b.total} ATP per glucose`}>{b.rows.map((r, i) => <g key={r.id}><text x="16" y={32 + i * 32} className={small}>{r.id}</text><rect x="276" y={16 + i * 32} width={r.atp * 13} height="22" rx="7" className={`learn-move ${i < 2 ? 'fill-tint-1' : i === 2 ? 'fill-tint-2' : 'fill-tint-5'}`} /><text x={284 + r.atp * 13} y={32 + i * 32} className={label}>{r.atp}</text></g>)}<text x="260" y="232" textAnchor="middle" className="fill-ink text-[20px] font-bold">{b.total} ATP per glucose</text></svg>
      <p className={note}>{s === 'glycerol' ? 'Hands its electrons to FAD: 1.5 ATP each. In muscle, fast.' : 'Makes new NADH inside: 2.5 ATP each. In heart and liver.'} NADH itself never passes the inner membrane, only its electrons do.</p>
    </div>
  )
}

export function PoisonLab() {
  const [p, setP] = useState<Poison>('none')
  const [f, setF] = useState<'NADH' | 'succinate'>('NADH')
  const m = mito(p, f)
  const why: Record<Poison, string> = {
    none: 'Everything runs. The dam is filled as fast as it empties.', rotenone: f === 'succinate' ? 'Rotenone blocks complex I. Electrons from succinate come in at II: they don’t care.' : 'Rotenone blocks complex I. NADH can’t unload.',
    antimycin: 'Blocks complex III. Everyone must pass there, from NADH and from succinate.', cyanide: 'Blocks complex IV (carbon monoxide too). O₂ can’t take electrons: everything backs up.',
    oligomycin: 'Blocks the turbine. The dam fills to the brim. Soon the pumps can’t push against it, and O₂ use falls too.', uncoupler: 'DNP makes a hole in the dam. The pumps race and use MORE O₂, but no ATP comes. All becomes HEAT.',
    noadp: 'No ADP: nothing to charge. The turbine stands still, the dam fills, breathing slows. This is how rest saves fuel.',
  }
  return (
    <div className="space-y-3">
      <Chips label="Added" value={p} onChange={(v) => setP(v as Poison)} options={[{ id: 'none', label: 'nothing', color: 12 }, { id: 'rotenone', label: 'rotenone', color: 7 }, { id: 'antimycin', label: 'antimycin A', color: 7 }, { id: 'cyanide', label: 'cyanide', color: 7 }, { id: 'oligomycin', label: 'oligomycin', color: 2 }, { id: 'uncoupler', label: 'DNP', color: 4 }, { id: 'noadp', label: 'no ADP', color: 1 }]} />
      <Chips label="Fuel" value={f} onChange={(v) => setF(v as typeof f)} options={[{ id: 'NADH', label: 'fuel: NADH', color: 5 }, { id: 'succinate', label: 'fuel: succinate', color: 5 }]} />
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={`oxygen ${m.o2}, gradient ${m.gradient}, ATP ${m.atp}`}>{([['O₂ use', m.o2, 'fill-tint-1'], ['the dam (H⁺)', m.gradient, 'fill-tint-2'], ['ATP made', m.atp, 'fill-tint-6']] as const).map(([n, v, c], i) => <g key={n}><text x="20" y={34 + i * 40} className={small}>{n}</text><rect x="140" y={14 + i * 40} width="352" height="28" rx="8" className="fill-surface" /><rect x="140" y={14 + i * 40} width={Math.max(3, v * 2.2)} height="28" rx="8" className={`learn-move ${c}`} /></g>)}</svg>
      <p className={note}>{why[p]} <span className="text-muted">Rough values.</span></p>
    </div>
  )
}

export function LeakSteps({ step }: { step: number }) {
  const say = ['an electron slips off to O₂ too early', 'superoxide dismutase makes H₂O₂', 'catalase makes it harmless', 'too much damage: cytochrome c gets out', 'caspases take the cell down in order'][step]
  const B = ({ x, t, c }: { x: number; t: string; c: string }) => <g className="learn-in"><circle cx={x} cy="106" r="38" className={c} /><text x={x} y="111" textAnchor="middle" className={mark}>{t}</text></g>
  return <Frame say={say} h={240}>{step < 3 ? <><B x={90} t="O₂⁻" c="fill-tint-7" />{step >= 1 && <><Line d="M140 106 h62 m-13 -10 l13 10 l-13 10" c="stroke-tint-12" w={6} /><B x={256} t="H₂O₂" c="fill-tint-4" /></>}{step >= 2 && <><Line d="M306 106 h62 m-13 -10 l13 10 l-13 10" c="stroke-tint-12" w={6} /><B x={424} t="H₂O + O₂" c="fill-tint-1" /></>}</> : <><ellipse cx="130" cy="106" rx="100" ry="58" className="fill-tint-4-soft stroke-tint-4" strokeWidth="5" strokeDasharray="22 16" /><text x="120" y="112" textAnchor="middle" className={small}>mitochondrion</text>{[[212, 60], [248, 104], [214, 150]].map(([x, y]) => <g key={y} className="learn-in"><circle cx={x} cy={y} r="14" className="fill-tint-1" /><text x={x} y={y + 5} textAnchor="middle" className={mark}>c</text></g>)}{step === 4 && <g className="learn-in"><Line d="M274 106 h40 m-13 -10 l13 10 l-13 10" c="stroke-tint-12" w={6} /><rect x="330" y="84" width="150" height="44" rx="16" className="fill-tint-7" /><text x="405" y="111" textAnchor="middle" className={mark}>caspase 9, then 3</text></g>}</>}</Frame>
}

export function ZTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. O₂ use of mitochondria (nmol/min), with ADP. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Added', 'With pyruvate', 'With succinate'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ZTAB.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.pyr, s.suc].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
