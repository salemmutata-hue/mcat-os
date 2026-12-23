import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { atPH, inAmmonia, left, POWDERS, salt, SALTS, solubility, units } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Glass = ({ x = 150, w = 220, h = 170, y = 40 }: { x?: number; w?: number; h?: number; y?: number }) => <><rect x={x} y={y + 24} width={w} height={h - 24} rx="16" className="fill-tint-1-soft" /><path d={`M${x} ${y} V${y + h - 18} Q${x} ${y + h} ${x + 18} ${y + h} H${x + w - 18} Q${x + w} ${y + h} ${x + w} ${y + h - 18} V${y}`} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-line" /></>
const DIG = '⁰¹²³⁴⁵⁶⁷⁸⁹'
/** 0.000013 as "1.3 × 10⁻⁵"; plain numbers when they read well. */
const sci = (v: number) => {
  if (v >= 0.01 && v < 1000) return String(+v.toPrecision(2))
  const e = Math.floor(Math.log10(v))
  return `${(v / 10 ** e).toFixed(1)} × 10${[...String(e)].map((c) => (c === '-' ? '⁻' : DIG[Number(c)])).join('')}`
}

export function UnitsLab() {
  const [g, setG] = useState(9)
  const [v, setV] = useState(1000)
  const u = units(g, 58.44, v)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${g} grams of salt in ${v} milliliters`}>
        <rect x="50" y={190 - v / 7} width="130" height={v / 7} rx="12" className="learn-move fill-tint-1" opacity={0.25 + Math.min(0.75, u.percent / 12)} /><path d="M50 30 V178 Q50 192 64 192 H166 Q180 192 180 178 V30" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-line" />
        {[['molarity', `${u.molarity.toPrecision(3)} M`, 'mol per L solution'], ['molality', `${u.molality.toPrecision(3)} m`, 'mol per kg water'], ['mass percent', `${u.percent.toFixed(2)}%`, 'g per 100 g'], ['ppm', Math.round(u.ppm).toLocaleString('en-US'), 'mg per kg'], ['mole fraction', u.fraction.toFixed(4), 'share of all moles']].map(([a, b, c], i) => <g key={a}><text x="214" y={42 + i * 35} className={label}>{a}</text><text x="326" y={42 + i * 35} className="fill-tint-7 text-[16px] font-bold">{b}</text><text x="214" y={57 + i * 35} className="fill-muted text-[12px]">{c}</text></g>)}
      </svg>
      <Slider label="Table salt" value={g} min={1} max={40} step={1} unit="g" onChange={setG} color={7} />
      <Slider label="Solution" value={v} min={200} max={1000} step={100} unit="mL" onChange={setV} color={1} />
      <p className={note}>{g === 9 && v === 1000 ? 'This is saline, as in a drip: 0.9%, 0.154 M.' : 'In thin solutions molarity and molality are almost equal, because 1 L of water weighs 1 kg.'} (Density taken as 1 g/mL.)</p>
    </div>
  )
}

export function SaturateSteps({ step }: { step: number }) {
  const say = ['few ions: everything dissolves, Q < Ksp', 'saturated: as many leave as return, Q = Ksp', 'too many ions: a solid falls out, Q > Ksp'][step]
  const n = [4, 9, 9][step]
  const P = [[180, 96], [330, 110], [230, 130], [290, 84], [200, 160], [260, 104], [326, 162], [300, 146], [166, 128]]
  return (
    <Frame say={say}>
      <Glass />{P.slice(0, n).map(([x, y]) => <g key={x} className="learn-in"><circle cx={x} cy={y} r="9" className="fill-tint-2" /><circle cx={x + 22} cy={y + 12} r="9" className="fill-tint-5" /></g>)}
      {step > 0 && <g className="learn-in">{Array.from({ length: step === 1 ? 6 : 14 }, (_, k) => <circle key={k} cx={(step === 1 ? 218 : 190) + (k % 7) * 18} cy={198 - Math.floor(k / 7) * 18} r="9" className={(k + Math.floor(k / 7)) % 2 ? 'fill-tint-5' : 'fill-tint-2'} />)}</g>}
      {step === 1 && <g fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="learn-in"><path d="M400 190 V130 m-9 11 l9 -12 l9 12" className="stroke-tint-7" /><path d="M430 130 V190 m-9 -11 l9 12 l9 -12" className="stroke-tint-1" /><text x="415" y="220" textAnchor="middle" strokeWidth="0" className={small}>same speed</text></g>}
      {step === 2 && <path d="M426 110 V190 m-11 -13 l11 14 l11 -14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-1" />}
    </Frame>
  )
}

export function KspLab() {
  const [id, setId] = useState('AgCl')
  const s = salt(id)
  const x = solubility(id)
  return (
    <div className="space-y-3">
      <Chips label="Salt" value={id} onChange={setId} options={SALTS.map((k) => ({ id: k.id, label: k.id, color: k.b === 1 ? 1 : 7 }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${id}: solubility ${sci(x)} M`}>
        <text x="260" y="38" textAnchor="middle" className="fill-ink text-[18px] font-bold">{id} ⇌ {s.cat} + {s.b > 1 ? '2 ' : ''}{s.an}</text>
        <text x="260" y="78" textAnchor="middle" className={label}>Ksp = [{s.cat}][{s.an}]{s.b > 1 ? '²' : ''} = {s.b > 1 ? '(x)(2x)² = 4x³' : '(x)(x) = x²'}</text>
        <rect x="40" y="100" width="210" height="70" rx="16" className="fill-tint-6-soft" /><text x="145" y="126" textAnchor="middle" className={small}>Ksp</text><text x="145" y="153" textAnchor="middle" className="fill-ink text-[19px] font-bold">{sci(s.Ksp)}</text>
        <rect x="270" y="100" width="210" height="70" rx="16" className="fill-tint-5-soft" /><text x="375" y="126" textAnchor="middle" className={small}>solubility x</text><text x="375" y="153" textAnchor="middle" className="fill-ink text-[19px] font-bold">{sci(x)} M</text>
      </svg>
      <p className={note}>{id === 'Mg(OH)₂' || id === 'CaF₂' ? 'Its Ksp is SMALLER than that of AgCl, and yet more of it dissolves! Compare Ksp values only between salts of the same pattern.' : 'Compare AgCl with Mg(OH)₂: which has the smaller Ksp, and which dissolves better?'}</p>
    </div>
  )
}

export function CommonLab() {
  const [id, setId] = useState('AgCl')
  const [e, setE] = useState(-5)
  const s = salt(id)
  const c = e <= -5 ? 0 : 10 ** e
  const x = solubility(id, c)
  const x0 = solubility(id)
  return (
    <div className="space-y-3">
      <Chips label="Salt" value={id} onChange={setId} options={SALTS.slice(0, 4).map((k) => ({ id: k.id, label: k.id, color: 5 }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Solubility ${sci(x)} M`}>
        <Glass x={40} w={190} h={150} y={24} />{Array.from({ length: Math.round(12 * (x / x0)) }, (_, k) => <circle key={k} cx={64 + ((k * 53) % 140)} cy={66 + ((k * k * 13 + k * 19) % 60)} r="8" className="fill-tint-2" />)}
        {Array.from({ length: 7 - Math.round(4 * (x / x0)) }, (_, k) => <rect key={k} x={66 + k * 20} y="148" width="17" height="17" rx="4" className="fill-tint-12" />)}
        <text x="135" y="200" textAnchor="middle" className={small}>purple: dissolved {s.cat}</text>
        <text x="370" y="62" textAnchor="middle" className={small}>dissolves</text><text x="370" y="90" textAnchor="middle" className="fill-ink text-[21px] font-bold">{sci(x)} M</text><text x="370" y="128" textAnchor="middle" className={small}>in pure water {sci(x0)} M</text><text x="370" y="160" textAnchor="middle" className={label}>Ksp still {sci(s.Ksp)}</text>
      </svg>
      <Slider label={`Added ${s.an} (power of ten)`} value={e} min={-5} max={0} step={0.5} onChange={setE} color={7} hint={c === 0 ? 'none added' : `${sci(c)} M`} />
      <p className={note}>{c === 0 ? 'Now add the ion that the salt already contains.' : `${(x0 / x) >= 1.5 ? `${Math.round(x0 / x).toLocaleString('en-US')} times less dissolves.` : 'Still little effect.'} The balance is pushed back toward the solid.`}</p>
    </div>
  )
}

export function SeparateLab() {
  const [e, setE] = useState(-9)
  const cl = 10 ** e
  const [ag, pb] = [left('AgCl', cl), left('PbCl₂', cl)]
  return (
    <div className="space-y-3">
      <Chart title="Still dissolved" x={[-9, 0]} y={[0, 110]} xLabel="log of [Cl⁻]" yLabel="% in solution" series={[{ id: 'ag', label: 'Ag⁺', points: sample((x) => left('AgCl', 10 ** x) * 1e4, -9, 0), tint: 12 }, { id: 'pb', label: 'Pb²⁺', points: sample((x) => left('PbCl₂', 10 ** x) * 1e4, -9, 0), tint: 7 }]} vLines={[{ at: e, label: 'now', tint: 5 }]} />
      <Slider label="Chloride (power of ten)" value={e} min={-9} max={0} step={0.25} onChange={setE} color={5} hint={`${sci(cl)} M`} />
      <p className={note}>Ag⁺ {(ag * 1e4).toFixed(ag > 1e-4 ? 0 : 2)}%, Pb²⁺ {(pb * 1e4).toFixed(0)}% still dissolved. {ag < 1e-5 && pb >= 0.01 ? <strong>A perfect moment to filter: silver is solid, lead still swims.</strong> : pb < 0.01 ? 'Too far: lead is falling out too.' : 'Go on until silver is out, but lead isn’t.'}</p>
    </div>
  )
}

export function AcidLab() {
  const [p, setP] = useState(9)
  return (
    <div className="space-y-3">
      <Chart title="How much dissolves at a held pH" x={[2, 12]} y={[-8, 0.3]} xLabel="pH" yLabel="log of solubility (M)" series={[['Mg(OH)₂', 1], ['CaF₂', 5], ['AgCl', 7]].map(([id, t]) => ({ id: String(id), label: String(id), points: sample((x) => Math.log10(atPH(String(id), x)), 2, 12), tint: Number(t) }))} vLines={[{ at: p, label: `pH ${p}`, tint: 12 }]} />
      <Slider label="pH of the water" value={p} min={2} max={12} step={0.5} onChange={setP} color={7} />
      <p className={note}>At pH {p}: Mg(OH)₂ {atPH('Mg(OH)₂', p) >= 1 ? 'over 1' : sci(atPH('Mg(OH)₂', p))} M, CaF₂ {sci(atPH('CaF₂', p))} M, AgCl {sci(atPH('AgCl', p))} M. (Cut off at 1 M.)</p>
    </div>
  )
}

export function ComplexSteps({ step }: { step: number }) {
  const say = ['AgCl: only a trace of Ag⁺ swims free', 'NH₃ comes: two of them grab each Ag⁺', 'free Ag⁺ is missing, so more AgCl dissolves', 'the solid is gone, Ksp is the same'][step]
  const pairs = [0, 1, 2, 4][step]
  const N = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r="15" className="fill-tint-1" /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[12px] font-bold">NH₃</text></g>
  return (
    <Frame say={say}>
      <Glass x={110} w={300} />
      {[[190, 96], [330, 96], [190, 146], [330, 146]].slice(0, pairs).map(([x, y]) => <g key={`${x}${y}`} className="learn-in"><N x={x - 31} y={y} /><N x={x + 31} y={y} /><circle cx={x} cy={y} r="17" className="fill-tint-2" /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[12px] font-bold">Ag⁺</text></g>)}
      {step === 0 && <><circle cx="260" cy="110" r="17" className="fill-tint-2" /><text x="260" y="115" textAnchor="middle" className="fill-surface text-[12px] font-bold">Ag⁺</text></>}
      {step === 1 && <g className="learn-in"><N x={300} y={150} /><N x={350} y={100} /><N x={260} y={84} /></g>}
      {step < 3 && Array.from({ length: [16, 12, 8][step] }, (_, k) => <rect key={k} x={196 + (k % 8) * 17} y={188 - Math.floor(k / 8) * 17} width="15" height="15" rx="3" className="fill-tint-12" />)}
      <text x="426" y="196" className={small}>{step < 3 ? 'AgCl' : ''}</text>
    </Frame>
  )
}

export function ComplexLab() {
  const [c, setC] = useState(0.5)
  const s = inAmmonia(c)
  return (
    <div className="space-y-3">
      <Chart title="AgCl in ammonia" x={[0, 2]} y={[0, 110]} xLabel="NH₃ (M)" yLabel="AgCl dissolved (mM)" series={[{ id: 's', label: 'AgCl', points: sample((x) => inAmmonia(x) * 1000, 0, 2), tint: 2 }]} markers={[{ x: c, y: s * 1000, tint: 7, label: `${(s * 1000).toFixed(s < 0.001 ? 3 : 0)} mM` }]} />
      <Slider label="Ammonia" value={c} min={0} max={2} step={0.1} unit="M" onChange={setC} color={1} />
      <p className={note}>{c === 0 ? 'Without ammonia: 0.013 mM.' : `${Math.round(s / inAmmonia(0)).toLocaleString('en-US')} times more than in pure water.`} The ligand hides the Ag⁺, so the balance keeps dissolving to replace it.</p>
    </div>
  )
}

export function PowderTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Solubility in mM. Practice data, calculated from Ksp without side reactions.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Powder', 'Water', 'Held at pH 3', '0.10 M NaCl', '1 M NH₃'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{POWDERS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.water, s.acid, s.salt, s.ammonia].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
