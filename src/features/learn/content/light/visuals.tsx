import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { bandOf, BANDS, bright, colorOf, film, filters, photon, spacing, WING, type Setup } from './models'

const TAU = 2 * Math.PI
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const sci = (x: number) => { const e = Math.floor(Math.log10(x)); return <>{(x / 10 ** e).toFixed(1)} × 10<sup>{e}</sup></> }

export function FieldSteps({ step }: { step: number }) {
  const say = ['the electric field swings up and down', 'the magnetic field swings across it', 'it travels at right angles to both', 'it needs no air, no water, nothing'][step]
  const wave = (a: number, dx: number, dy: number) => Array.from({ length: 90 }, (_, i) => { const s = Math.sin((TAU * i) / 45) * a; return `${i ? 'L' : 'M'}${60 + i * 4.2 + s * dx} ${120 + s * dy}` }).join(' ')
  return <Frame say={say} h={270}>{step === 3 && [70, 150, 250, 340, 460, 200, 410].map((x, i) => <circle key={x} cx={x} cy={24 + ((i * 53) % 190)} r="3" className="fill-tint-6" />)}<path d="M50 120 H460" strokeWidth="3" strokeDasharray="6 7" className="stroke-tint-12" />{step >= 1 && <><path d={wave(46, 0.25, 0.5)} fill="none" strokeWidth="6" className="learn-in stroke-tint-1" /><text x="300" y="222" className={small}>B, toward you and away</text></>}<path d={wave(74, 0, -1)} fill="none" strokeWidth="6" className="stroke-tint-7" /><text x="76" y="34" className={small}>E</text>{step >= 2 && <Line d="M440 120 h54 m-13 -10 l13 10 l-13 10" c="stroke-tint-4" w={7} />}</Frame>
}

export function SpectrumLab() {
  const [e, setE] = useState(2.75)
  const nm = 10 ** e, b = bandOf(nm), c = colorOf(nm), X = (v: number) => 20 + ((v + 3) / 14) * 480
  const f = 3e17 / nm
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${b.name}`}>{BANDS.map((x, i) => { const lo = i ? Math.log10(BANDS[i - 1].to) : -3, hi = Number.isFinite(x.to) ? Math.log10(x.to) : 11; return <rect key={x.id} x={X(lo) + 1} y="86" width={Math.max(3, X(hi) - X(lo) - 2)} height="26" rx="4" className={x.id === b.id ? (c ? FILL[c.tint] : 'fill-tint-4') : 'fill-tint-12'} opacity={x.id === b.id ? 1 : 0.35} /> })}<path d={`M${X(e)} 80 l-9 -14 h18 z`} className="learn-move fill-ink" /><text x="260" y="40" textAnchor="middle" className={label}>{b.name}{c ? `: ${c.name}` : ''}</text><text x="22" y="140" className={small}>short, high energy</text><text x="498" y="140" textAnchor="end" className={small}>long, low energy</text></svg>
      <Slider label="Wavelength (powers of ten)" value={e} min={-2.9} max={10.5} step={0.05} onChange={setE} color={7} />
      <p className={note}>λ = {nm < 1000 ? <>{nm < 1 ? nm.toPrecision(2) : nm.toFixed(0)} nm</> : nm < 1e6 ? <>{(nm / 1e3).toPrecision(2)} µm</> : nm < 1e9 ? <>{(nm / 1e6).toPrecision(2)} mm</> : <>{(nm / 1e9).toPrecision(2)} m</>}, f = {sci(f)} Hz, one photon has {photon(nm) > 0.1 && photon(nm) < 1000 ? photon(nm).toPrecision(2) : sci(photon(nm))} eV. {b.use[0].toUpperCase() + b.use.slice(1)}.</p>
    </div>
  )
}

export function SlitSteps({ step }: { step: number }) {
  const say = ['one wave meets two narrow slits', 'behind each one, a new round wave starts', 'path difference 0 or λ: bright', 'path difference λ/2: dark'][step]
  const P = step === 3 ? 82 : step === 2 ? 52 : 110
  return <Frame say={say} h={260}>{[40, 62, 84, 106].map((x) => <path key={x} d={`M${x} 26 V196`} strokeWidth="4" className="stroke-tint-1" opacity=".6" />)}<path d="M136 16 V76 M136 90 V130 M136 144 V206" strokeWidth="10" className="stroke-tint-12" />{step >= 1 && [83, 137].map((y) => [20, 38, 56, 74].map((r) => <path key={`${y}${r}`} d={`M${136 + r * 0.34} ${y - r * 0.94} A${r} ${r} 0 0 1 ${136 + r * 0.34} ${y + r * 0.94}`} fill="none" strokeWidth="2.5" className="stroke-tint-1" opacity=".35" />))}<rect x="452" y="16" width="14" height="190" rx="4" className="fill-tint-12-soft" />{step >= 2 && [52, 110, 168].map((y) => <rect key={y} x="450" y={y - 9} width="18" height="18" rx="5" className="fill-tint-6" />)}{step >= 2 && <g className="learn-in"><Line d={`M140 83 L450 ${P}`} c={step === 3 ? 'stroke-tint-12' : 'stroke-tint-4'} w={4} /><Line d={`M140 137 L450 ${P}`} c={step === 3 ? 'stroke-tint-12' : 'stroke-tint-4'} w={4} /><text x="478" y={P + 5} className={small}>{step === 3 ? 'dark' : 'λ'}</text></g>}</Frame>
}

export function ScreenLab({ only }: { only?: Setup }) {
  const [setup, setSetup] = useState<Setup>(only ?? 'double')
  const [nm, setNm] = useState(550)
  const [d, setD] = useState(0.15)
  const [L, setL] = useState(1.5)
  const c = colorOf(nm)!, s = spacing(nm, d, L)
  return (
    <div className="space-y-3">
      {!only && <Chips label="In the light’s way" value={setup} onChange={(v) => setSetup(v as Setup)} options={[{ id: 'double', label: 'two slits', color: 1 }, { id: 'grating', label: 'many slits (grating)', color: 5 }, { id: 'single', label: 'one slit', color: 4 }]} />}
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={`pattern with spacing ${s.toFixed(1)} millimetres`}><rect x="10" y="16" width="500" height="76" rx="10" className="fill-black" />{Array.from({ length: 250 }, (_, i) => <rect key={i} x={10 + i * 2} y="16" width="2" height="76" shapeRendering="crispEdges" className={FILL[c.tint]} opacity={[-0.07, 0, 0.07].reduce((t, e) => t + bright(setup, (i - 124.5) * 0.2 + e, nm, d, L) / 3, 0)} />)}<path d={`M260 104 h${Math.min(240, s * 10)} m0 -6 v12 M260 98 v12`} strokeWidth="3" fill="none" className="stroke-ink" /><text x="260" y="130" textAnchor="middle" className={label}>{setup === 'single' ? 'middle to first dark' : 'bright to bright'}: {s.toFixed(1)} mm</text></svg>
      <Slider label="Wavelength" value={nm} min={400} max={700} step={10} unit="nm" onChange={setNm} color={7} />
      <Slider label={setup === 'single' ? 'Slit width a' : 'Distance between slits d'} value={d} min={0.05} max={0.3} step={0.01} unit="mm" onChange={setD} color={1} />
      <Slider label="Distance to the screen L" value={L} min={0.5} max={3} step={0.1} unit="m" onChange={setL} color={5} />
      <p className={note}>{setup === 'double' ? 'Evenly spaced bands.' : setup === 'grating' ? 'Same places as with two slits, but narrow and sharp.' : `Middle band ${(2 * s).toFixed(1)} mm wide: twice as wide as the others, and much brighter.`} {c.name[0].toUpperCase() + c.name.slice(1)} light. λL/{setup === 'single' ? 'a' : 'd'} = {s.toFixed(1)} mm.</p>
    </div>
  )
}

export function FilmLab() {
  const [kind, setKind] = useState('soap')
  const [t, setT] = useState(470)
  const n = kind === 'soap' ? 1.33 : 1.38, flips = kind === 'soap' ? 1 : 2
  const list = [{ name: 'red', nm: 650, f: 'fill-tint-7' }, { name: 'green', nm: 530, f: 'fill-tint-5' }, { name: 'blue', nm: 460, f: 'fill-tint-1' }].map((x) => ({ ...x, r: film(x.nm, t, n, flips) }))
  const top = list.reduce((a, b) => (b.r > a.r ? b : a))
  return (
    <div className="space-y-3">
      <Chips label="Film" value={kind} onChange={setKind} options={[{ id: 'soap', label: 'soap film in air', color: 1 }, { id: 'coat', label: 'coating on glasses', color: 5 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`film ${t} nanometres thick`}><rect x="30" y="80" width="190" height={12 + t / 12} rx="3" className="learn-move fill-tint-1" opacity=".35" />{kind === 'coat' && <rect x="30" y={92 + t / 12} width="190" height={88 - t / 12} className="fill-tint-12" opacity=".5" />}<Line d="M60 20 L110 78 L160 20" c="stroke-tint-6" w={5} /><Line d={`M110 80 L126 ${90 + t / 12} L142 80 L192 20`} c="stroke-tint-4" w={5} /><text x="24" y="72" className={small}>air</text>{list.map((x, i) => <g key={x.name}><rect x={300 + i * 70} y={150 - 120 * x.r} width="44" height={2 + 120 * x.r} rx="6" className={`learn-move ${x.f}`} /><text x={322 + i * 70} y="174" textAnchor="middle" className={small}>{x.name}</text></g>)}</svg>
      <Slider label="Thickness" value={t} min={50} max={700} step={10} unit="nm" onChange={setT} color={1} />
      <p className={note}>{kind === 'soap' ? 'Front: a flip. Back: none. ' : 'Front: a flip. Back (onto a higher n): also a flip. They cancel. '}{list.every((x) => x.r < 0.25) ? 'Hardly any color comes back: a good anti-glare layer.' : list.every((x) => x.r > 0.75) ? 'All colors come back.' : `Mostly ${top.name} comes back.`} Path 2nt = {(2 * n * t).toFixed(0)} nm.</p>
    </div>
  )
}

export function PolSteps({ step }: { step: number }) {
  const say = ['lamp: swings in every direction', 'after a filter: one direction only', 'crossed filters: nothing gets through', 'circular: the direction itself goes around'][step]
  const arrow = (a: number, r = 62) => <Line key={a} d={`M${-r * Math.cos(a)} ${-r * Math.sin(a)} L${r * Math.cos(a)} ${r * Math.sin(a)}`} c="stroke-tint-6" w={6} />
  const bars = (x: number, up: boolean) => <g transform={`translate(${x} 100)`}><rect x="-62" y="-72" width="124" height="144" rx="14" className="fill-tint-12-soft" />{[-40, -20, 0, 20, 40].map((k) => <path key={k} d={up ? `M${k} -60 V60` : `M-50 ${k} H50`} strokeWidth="6" className="stroke-tint-12" />)}</g>
  return <Frame say={say} h={240}>{step === 0 && <g transform="translate(260 100)">{[0, 1, 2, 3, 4, 5].map((k) => arrow((k * Math.PI) / 6))}</g>}{step === 1 && <>{bars(170, true)}<g transform="translate(370 100)">{arrow(Math.PI / 2)}</g></>}{step === 2 && <>{bars(130, true)}{bars(300, false)}<circle cx="440" cy="100" r="42" className="fill-black" /></>}{step === 3 && <g transform="translate(260 100)"><circle r="70" fill="none" strokeWidth="4" strokeDasharray="7 7" className="stroke-tint-12" />{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Line key={k} d={`M0 0 L${68 * Math.cos((k * TAU) / 8)} ${68 * Math.sin((k * TAU) / 8)}`} c={k === 0 ? 'stroke-tint-7' : 'stroke-tint-6'} w={k === 0 ? 7 : 3} />)}<Line d="M84 -26 a90 90 0 0 1 0 52 m-12 -8 l12 8 l8 -12" c="stroke-tint-7" w={5} /></g>}</Frame>
}

export function FilterLab() {
  const [a, setA] = useState(30)
  const p = filters(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${p.toFixed(0)} percent gets through`}><rect x="30" y="30" width="110" height="110" rx="55" className="fill-tint-6" /><text x="85" y="168" textAnchor="middle" className={small}>lamp 100%</text>{[210, 340].map((x, i) => <g key={x} transform={`translate(${x} 85) rotate(${i ? a : 0})`} className="learn-move"><circle r="52" className="fill-tint-12-soft" />{[-30, -15, 0, 15, 30].map((k) => <path key={k} d={`M${k} ${-Math.sqrt(2000 - k * k)} V${Math.sqrt(2000 - k * k)}`} strokeWidth="5" className="stroke-tint-12" />)}</g>)}<text x="210" y="168" textAnchor="middle" className={small}>50%</text><rect x="410" y="30" width="96" height="110" rx="20" className="fill-black" /><rect x="410" y="30" width="96" height="110" rx="20" className="fill-tint-6" opacity={p / 50} /><text x="458" y="168" textAnchor="middle" className={small}>{p.toFixed(0)}%</text></svg>
      <Slider label="Turn the second filter" value={a} min={0} max={90} step={5} unit="°" onChange={setA} color={6} />
      <p className={note}>{a === 0 ? 'Aligned: everything from the first filter gets through.' : a === 90 ? 'Crossed: dark.' : 'In between.'} The first filter takes half of a lamp’s light. After that, I = I₀ cos²θ.</p>
    </div>
  )
}

export function WingTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Wavelength the wing reflects most. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Wing', 'Wavelength (nm)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{WING.map((s) => <tr key={s.what} className="border-b border-line/60">{[s.what, s.nm].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
