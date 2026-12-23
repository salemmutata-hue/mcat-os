import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { aorta, beat, blood, EDEMA, fits, leak, map, PIPES, sat, SHIFT, SPARK, speed, TYPES, VALVES, ventricle } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const ValveLab = () => <SortLab label="Moment" cards={VALVES} options={['AV valves close', 'AV valves open', 'Semilunar valves close', 'Semilunar valves open']} />

/** Right heart is on the left of the picture, as when someone faces you. */
export function HeartSteps({ step }: { step: number }) {
  const say = ['from the body: used blood, little O₂', 'right atrium, through the tricuspid valve', 'right ventricle: to the lungs, softly', 'lungs: CO₂ off, O₂ on', 'left atrium, through the mitral valve', 'left ventricle: hard, through the aorta', 'to the whole body'][step]
  const [x, y] = [[150, 272], [214, 122], [214, 190], [260, 34], [306, 122], [306, 190], [370, 272]][step]
  return (
    <Frame say={say} h={330}>
      <Line d="M196 34 H132 V190 H178" c="stroke-tint-1" w={13} /><Line d="M200 272 H96 V118 H178" c="stroke-surface-2" w={22} /><Line d="M200 272 H96 V118 H178" c="stroke-tint-1" w={13} />
      <Line d="M324 34 H384 V118 H342" c="stroke-tint-7" w={13} /><Line d="M342 194 H428 V272 H320" c="stroke-tint-7" w={13} />
      <rect x="190" y="10" width="140" height="48" rx="24" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><text x="260" y="40" textAnchor="middle" className={label}>lungs</text>
      <rect x="190" y="248" width="140" height="46" rx="23" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><text x="260" y="277" textAnchor="middle" className={label}>body</text>
      <path d="M176 104 Q176 84 200 84 H320 Q344 84 344 104 V196 Q344 230 306 234 H214 Q176 230 176 196 Z" className="fill-tint-12" />
      <rect x="184" y="92" width="70" height="54" rx="12" className="fill-tint-1" /><rect x="184" y="158" width="66" height="64" rx="12" className="fill-tint-1" /><rect x="266" y="92" width="70" height="54" rx="12" className="fill-tint-7" /><rect x="276" y="160" width="50" height="52" rx="12" className="fill-tint-7" />
      <path d="M200 146 V158 M234 146 V158 M284 146 V160 M318 146 V160" strokeWidth="4" className="stroke-surface" />
      {([['RA', 219, 124], ['RV', 217, 196], ['LA', 301, 124], ['LV', 301, 192]] as const).map(([t, a, b]) => <text key={t} x={a} y={b} textAnchor="middle" className={mark}>{t}</text>)}
      <circle r="15" fill="none" strokeWidth="6" style={{ transform: `translate(${x}px, ${y}px)` }} className="learn-move stroke-ink" />
      <text x="40" y="100" className={small}>vena</text><text x="40" y="116" className={small}>cava</text><text x="122" y="38" textAnchor="end" className={small}>pulmonary</text><text x="122" y="54" textAnchor="end" className={small}>artery</text><text x="396" y="60" className={small}>pulmonary</text><text x="396" y="76" className={small}>veins</text><text x="440" y="236" className={small}>aorta</text>
    </Frame>
  )
}

export function BeatLab() {
  const [t, setT] = useState(0.1)
  const b = beat(t), leaf = (x: number, y: number, open: boolean, up: number) => <path d={open ? `M${x - 24} ${y} l10 ${18 * up} M${x + 24} ${y} l-10 ${18 * up}` : `M${x - 24} ${y} L${x} ${y + 8 * up} L${x + 24} ${y}`} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-6" />
  const s = b.phase === 'ejecting' || b.phase === 'relaxing' ? 0.72 : 1
  return (
    <div className="space-y-3">
      <Chart title="Pressure in one beat" xLabel="seconds" yLabel="mm Hg" x={[0, 0.8]} y={[0, 130]} vLines={[{ at: t }]} series={[{ id: 'a', label: 'aorta', tint: 7, points: sample(aorta, 0, 0.8, 160) }, { id: 'v', label: 'left ventricle', tint: 1, points: sample(ventricle, 0, 0.8, 160) }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${b.phase}, AV valve ${b.av ? 'open' : 'shut'}`}>
        <rect x="90" y="10" width="90" height="46" rx="14" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><text x="135" y="38" textAnchor="middle" className={label}>atrium</text>{leaf(135, 64, b.av, 1)}<text x="176" y="76" className={small}>AV valve: {b.av ? 'open' : 'shut'}</text>
        <g className="learn-move" style={{ transform: `translate(135px, 128px) scale(${s})` }}><rect x="-52" y="-42" width="104" height="90" rx="26" className="fill-tint-7 stroke-tint-12" strokeWidth="10" /></g><text x="135" y="136" textAnchor="middle" className="fill-surface text-[14px] font-bold">ventricle</text>
        <rect x="350" y="10" width="90" height="46" rx="14" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><text x="395" y="38" textAnchor="middle" className={label}>aorta</text><path d="M196 128 H395 V96" fill="none" strokeWidth="10" className={b.semilunar ? 'stroke-tint-7' : 'stroke-tint-12'} opacity={b.semilunar ? 1 : 0.35} />
        {leaf(395, 88, b.semilunar, -1)}<text x="330" y="160" textAnchor="middle" className={small}>aortic valve: {b.semilunar ? 'open' : 'shut'}</text>
        <text x="330" y="180" textAnchor="middle" className="fill-ink text-[17px] font-bold">{b.phase}</text>
      </svg>
      <Slider label="Time" value={t} min={0} max={0.78} step={0.02} unit=" s" onChange={setT} color={7} />
      <p className={note}>{{ filling: 'Ventricle relaxed (diastole). The AV valve is open, blood runs in.', tensing: 'Both valves shut: the ventricle builds up pressure, no blood moves yet.', ejecting: 'Higher than in the aorta: the valve springs open. The peak is systolic pressure, about 120.', relaxing: 'Pressure falls. Both shut again. Aortic pressure sinks slowly to about 80: diastolic.' }[b.phase]}</p>
    </div>
  )
}

export function SparkSteps({ step }: { step: number }) {
  const on = (i: number) => (step === i ? 'stroke-tint-6' : step > i ? 'stroke-tint-4' : 'stroke-tint-12')
  return (
    <Frame say={['SA node fires', 'the atria squeeze', 'AV node: wait', 'bundle of His and branches', 'Purkinje: ventricles squeeze'][step]} h={300}>
      <path d="M150 90 Q150 30 214 38 Q260 44 260 60 Q260 44 306 38 Q370 30 370 90 V120 Q370 220 262 262 Q150 220 150 120 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth={5} /><path d="M260 60 V246 M150 128 H370" strokeWidth="7" className="stroke-tint-7" opacity=".45" />
      <Line d="M190 70 Q210 100 250 122 M190 70 Q260 40 330 80" c={on(1)} w={6} /><Line d="M260 134 V168 M260 168 Q240 200 228 226 M260 168 Q280 200 292 226" c={on(3)} w={7} /><Line d="M228 226 Q196 200 182 156 M212 212 L196 214 M292 226 Q324 200 338 156 M308 212 L324 214" c={on(4)} w={6} />
      <circle cx="188" cy="70" r="13" className={step === 0 ? 'fill-tint-6' : 'fill-tint-4'} /><circle cx="256" cy="128" r="12" className={step === 2 ? 'fill-tint-6' : step > 2 ? 'fill-tint-4' : 'fill-tint-12'} />
      <text x="136" y="66" textAnchor="end" className={small}>SA node</text><path d="M140 62 L172 68" strokeWidth="2" className="stroke-tint-12" /><text x="388" y="130" className={small}>AV node</text><path d="M384 126 L270 128" strokeWidth="2" className="stroke-tint-12" />
    </Frame>
  )
}
export function SparkLab() {
  const [i, setI] = useState('0')
  const s = SPARK[+i]
  return <div className="space-y-3"><Chips label="Station" value={i} onChange={setI} options={SPARK.map((x, k) => ({ id: String(k), label: x.id, color: [6, 7, 1, 4, 5][k] }))} /><SparkSteps step={+i} /><p className={note}><b>{s.id}.</b> {s.line}</p></div>
}

export function PipeLab() {
  const [i, setI] = useState('0')
  const p = PIPES[+i], v = speed(p.area), W = [[16, 20], [18, 9], [3, 5], [5, 12], [7, 34]][+i]
  return (
    <div className="space-y-3">
      <Chips label="Vessel" value={i} onChange={setI} options={PIPES.map((x, k) => ({ id: String(k), label: x.id, color: [7, 4, 2, 5, 1][k] }))} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${p.id}: ${p.p} mm Hg`}>
        <circle cx="106" cy="100" r={W[1] + W[0] / 2 + 24} strokeWidth={W[0]} className={`learn-move fill-tint-7-soft ${+i > 2 ? 'stroke-tint-1' : 'stroke-tint-7'}`} /><text x="106" y="190" textAnchor="middle" className={small}>cut through (not to scale)</text>
        {([['pressure', `${p.p} mm Hg`, p.p / 100, 'fill-tint-7'], ['all together, area', `${p.area} cm²`, Math.log10(p.area) / 3.5, 'fill-tint-2'], ['speed', `${v < 1 ? v.toFixed(2) : v.toFixed(1)} cm/s`, Math.max(0.02, v / 4.2), 'fill-tint-5']] as const).map(([t, s, f, c], k) => <g key={t}><text x="220" y={36 + k * 56} className={small}>{t}</text><text x="490" y={36 + k * 56} textAnchor="end" className={label}>{s}</text><rect x="220" y={44 + k * 56} width="270" height="14" rx="7" className="fill-tint-12-soft" /><rect x="220" y={44 + k * 56} width={270 * f} height="14" rx="7" className={`learn-move ${c}`} /></g>)}
      </svg>
      <p className={note}>{p.wall} <span className="text-muted">Typical values at rest. The area bar has a log scale.</span></p>
    </div>
  )
}

export function SkinHeatLab() {
  const [k, setK] = useState('hot')
  const hot = k === 'hot'
  return (
    <div className="space-y-3">
      <Chips label="Outside" value={k} onChange={setK} options={[{ id: 'hot', label: 'after a run', color: 7 }, { id: 'cold', label: 'in the snow', color: 1 }]} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={hot ? 'wide skin vessels' : 'narrow skin vessels'}><rect x="0" y="0" width="520" height="54" className={hot ? 'fill-tint-6-soft' : 'fill-tint-1-soft'} /><rect x="0" y="54" width="520" height="26" className="fill-tint-4-soft" /><text x="16" y="72" className={small}>skin</text><Line d="M40 178 H480" c="stroke-tint-7" w={26} /><Line d="M150 178 V120 Q150 98 190 98 H330 Q370 98 370 120 V178" c="stroke-tint-7" w={hot ? 22 : 5} />{hot && [180, 230, 280, 330].map((x) => <path key={x} d={`M${x} 48 q-8 -10 0 -18 q8 -8 0 -18`} fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-7" />)}<text x="260" y="134" textAnchor="middle" className={label}>{hot ? 'arterioles open' : 'arterioles tight'}</text></svg>
      <p className={note}>{hot ? 'Warm blood close to the surface gives off heat. That’s why you get red.' : 'The blood stays deep inside, the heat too. That’s why fingers turn pale.'} In arms and legs, artery and vein lie side by side: the warm one heats the cold one coming back (<b>countercurrent</b>).</p>
    </div>
  )
}

export function CapLab() {
  const [p, setP] = useState(24)
  const [e, setE] = useState(0)
  const l = leak(p, e)
  return (
    <div className="space-y-3">
      <Chart title="Along a capillary" xLabel="from the artery end (0) to the vein end (1)" yLabel="mm Hg" x={[0, 1]} y={[0, 60]} series={[{ id: 'b', label: 'blood pressure pushes out', tint: 7, points: sample((x) => blood(x, e), 0, 1, 20) }, { id: 'o', label: 'proteins pull in', tint: 5, points: [[0, p], [1, p]] }]} />
      <Slider label="Pull of the blood proteins" value={p} min={10} max={30} step={1} unit=" mm Hg" onChange={setP} color={5} />
      <Slider label="Back-up in the veins" value={e} min={0} max={20} step={2} unit=" mm Hg" onChange={setE} color={7} />
      <p className={note}>Red above green: water goes out. Green above red: it comes back. {l < 0 ? 'Now more is pulled in than pushed out: the tissue dries out.' : l <= 2 ? 'Nearly even. The small rest goes into the lymph.' : l < 7 ? 'More goes out. The lymph has to work hard.' : 'More leaks out than the lymph can carry away: edema.'} <span className="text-muted">Typical values, tissue pressures left out.</span></p>
    </div>
  )
}

export function ClotSteps({ step }: { step: number }) {
  const say = ['a cut: collagen lies bare', 'platelets stick and call more', 'prothrombin becomes thrombin', 'thrombin: fibrinogen becomes fibrin', 'the net catches red cells: a clot'][step]
  return (
    <Frame say={say} h={270}>
      <rect x="0" y="40" width="520" height="160" className="fill-tint-7-soft" /><path d="M0 40 H190 M330 40 H520 M0 200 H520" strokeWidth="16" className="stroke-tint-3" /><path d="M190 30 H330" strokeWidth="5" strokeDasharray="5 5" className="stroke-tint-12" />
      {[[60, 90], [110, 150], [420, 100], [470, 160], [380, 160], [40, 160]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="20" ry="13" className="fill-tint-7" /><ellipse cx={x} cy={y} rx="8" ry="4" className="fill-tint-7-soft" /></g>)}
      {step >= 1 && [[204, 56], [226, 50], [250, 54], [274, 50], [298, 54], [318, 52], [216, 74], [240, 76], [264, 74], [288, 76]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="10" className="learn-in fill-tint-6 stroke-surface" strokeWidth="2" />)}
      {step === 2 && <g className="learn-in"><rect x="150" y="120" width="96" height="28" rx="10" className="fill-tint-12" /><text x="198" y="139" textAnchor="middle" className={mark}>prothrombin</text><path d="M252 134 H288 m-9 -7 l9 7 l-9 7" fill="none" strokeWidth="5" className="stroke-ink" /><rect x="296" y="120" width="76" height="28" rx="10" className="fill-tint-2" /><text x="334" y="139" textAnchor="middle" className={mark}>thrombin</text></g>}
      {step >= 3 && <Line d="M196 60 Q230 110 262 62 Q290 110 326 60 M200 88 Q260 120 322 86 M214 50 L300 104 M306 50 L220 106" c="learn-in stroke-tint-5" w={4} />}
      {step === 4 && [[232, 92], [262, 104], [292, 92]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx="17" ry="11" className="learn-in fill-tint-7" />)}
    </Frame>
  )
}

export function TypeLab() {
  const [d, setD] = useState('O−')
  const [r, setR] = useState('A+')
  const ok = fits(d, r), onlyD = !ok && fits(d.replace('+', '−'), r), O = (c: number) => TYPES.map((t) => ({ id: t, label: t, color: c }))
  const cell = (x: number, t: string, own: boolean) => <g><circle cx={x} cy="86" r="42" className="fill-tint-7-soft stroke-tint-7" strokeWidth="5" />{t.includes('A') && [0, 2.1, 4.2].map((a) => <rect key={a} x={x + 46 * Math.cos(a) - 6} y={80 + 46 * Math.sin(a)} width="12" height="12" className="fill-tint-1" />)}{t.includes('B') && [1, 3.1, 5.2].map((a) => <circle key={a} cx={x + 46 * Math.cos(a)} cy={86 + 46 * Math.sin(a)} r="7" className="fill-tint-5" />)}{t.includes('+') && <text x={x} y="54" textAnchor="middle" className="fill-ink text-[16px] font-bold">D</text>}<text x={x} y="94" textAnchor="middle" className="fill-ink text-[20px] font-bold">{t}</text><text x={x} y="158" textAnchor="middle" className={small}>{own ? 'receives' : 'donates'}</text></g>
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Donor</p><Chips label="Donor" value={d} onChange={setD} options={O(7)} />
      <p className="text-sm font-semibold text-ink">Recipient</p><Chips label="Recipient" value={r} onChange={setR} options={O(1)} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={ok ? 'fits' : 'does not fit'}>{cell(120, d, false)}{cell(400, r, true)}<path d="M186 86 H330 m-14 -11 l14 11 l-14 11" fill="none" strokeWidth="7" className={ok ? 'stroke-tint-5' : 'stroke-tint-7'} /><text x="256" y="64" textAnchor="middle" className="fill-ink text-[22px] font-bold">{ok ? '✓' : '✕'}</text></svg>
      <p className={note}>{ok ? 'The recipient sees nothing foreign on the red cells.' : onlyD ? 'Only D is foreign. Antibodies against it come only AFTER a contact: the first time may go well, the next can be dangerous. So it’s avoided.' : 'The recipient has antibodies against something on these cells. They’d clump and burst: life-threatening.'} Blue square = A, green dot = B, D = Rh.</p>
    </div>
  )
}

export function CurveLab() {
  const [k, setK] = useState('at rest')
  const s = SHIFT.find((x) => x.id === k)!, up = Math.round(sat(100, s.p50)), left = Math.round(sat(s.t, s.p50))
  return (
    <div className="space-y-3">
      <Chips label="Situation" value={k} onChange={setK} options={SHIFT.map((x, i) => ({ id: x.id, label: x.id, color: [12, 7, 3, 4][i] }))} />
      <Chart title="How full is the hemoglobin?" xLabel="O₂ pressure (mm Hg)" yLabel="% loaded" x={[0, 100]} y={[0, 110]} vLines={[{ at: s.t, label: k === 'fetal' ? 'placenta' : 'tissue' }]} series={[{ id: 'r', label: 'at rest', tint: 12, points: sample((x) => sat(x), 0, 100, 100), dashed: true, faded: k !== 'at rest' }, { id: 'n', label: k, tint: 7, points: sample((x) => sat(x, s.p50), 0, 100, 100) }]} />
      <p className={note}>{k === 'carbon monoxide' ? 'CO takes the seats and makes the rest hold on tighter. Left shift, and fewer seats (not drawn): O₂ doesn’t get out.' : k === 'fetal' ? <>At the placenta (30 mm Hg) the mother’s hemoglobin holds {Math.round(sat(30))}%, the baby’s <b>{left}%</b>. Left shift: the baby’s holds tighter and pulls O₂ over.</> : <>Lung: {up}% full. Tissue: {left}%. Handed over: <b>{up - left}%</b>. {k === 'at rest' ? 'Three quarters stay on board as a reserve.' : 'Right shift: acid, CO₂, heat and 2,3-BPG loosen the grip. O₂ goes where the work is.'}</>}</p>
    </div>
  )
}

export function CarbonSteps({ step }: { step: number }) {
  const say = ['CO₂ slips into the red cell', 'carbonic anhydrase makes carbonic acid', 'it splits: H⁺ stays with hemoglobin', 'bicarbonate goes out, chloride comes in', 'in the lung everything runs backward'][step]
  const tag = (x: number, y: number, t: string, c: string, w = 58) => <g className="learn-in"><rect x={x - w / 2} y={y - 15} width={w} height="30" rx="10" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  const L = step === 4
  return (
    <Frame say={say} h={280}>
      <text x="20" y="26" className={small}>{L ? 'plasma, in the lung' : 'plasma, in the tissue'}</text><ellipse cx="270" cy="134" rx="170" ry="96" className="fill-tint-7-soft stroke-tint-7" strokeWidth="6" />
      {tag(step === 0 ? 60 : 160, 100, 'CO₂', 'fill-tint-5')}{L && <path d="M126 100 H50 m12 -9 l-12 9 l12 9" fill="none" strokeWidth="6" className="learn-in stroke-tint-5" />}{step === 0 && <path d="M94 100 H132 m-11 -8 l11 8 l-11 8" fill="none" strokeWidth="5" className="stroke-tint-5" />}
      {(step === 1 || step === 2 || L) && <>{tag(268, 100, 'H₂CO₃', 'fill-tint-6', 66)}<path d={L ? 'M230 100 H194 m9 -7 l-9 7 l9 7' : 'M194 100 H230 m-9 -7 l9 7 l-9 7'} fill="none" strokeWidth="4" className="stroke-ink" /><text x="212" y="82" textAnchor="middle" className={small}>enzyme</text></>}
      {step >= 2 && <>{tag(268, 176, 'H⁺ + Hb', 'fill-tint-7', 78)}{tag(step === 3 ? 476 : 372, step === 3 ? 104 : 100, 'HCO₃⁻', 'fill-tint-1', 66)}</>}
      {step === 3 && <><path d="M380 104 H434 m-11 -8 l11 8 l-11 8" fill="none" strokeWidth="5" className="stroke-tint-1" />{tag(376, 160, 'Cl⁻', 'fill-tint-2')}<path d="M478 160 H414 m11 -8 l-11 8 l11 8" fill="none" strokeWidth="5" className="stroke-tint-2" /></>}
    </Frame>
  )
}

export function PressureLab() {
  const [h, setH] = useState(70)
  const [v, setV] = useState(70)
  const [r, setR] = useState(19)
  const m = map(h, v, r), co = (h * v) / 1000
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`mean pressure ${m}`}><text x="260" y="34" textAnchor="middle" className="fill-ink text-[18px] font-bold">{co.toFixed(1)} L/min × {r} = {m} mm Hg</text><rect x="40" y="54" width="440" height="24" rx="12" className="fill-tint-7-soft" /><rect x={40 + 70 * 2.4} y="54" width={35 * 2.4} height="24" className="fill-tint-5-soft" /><path d={`M${40 + Math.min(440, m * 2.4)} 46 V86`} strokeWidth="7" strokeLinecap="round" className="learn-move stroke-ink" /><text x={40 + 87 * 2.4} y="108" textAnchor="middle" className={small}>typical mean: 70 to 105</text></svg>
      <Slider label="Heart rate" value={h} min={40} max={180} step={5} unit=" /min" onChange={setH} color={7} />
      <Slider label="Volume per beat" value={v} min={30} max={120} step={5} unit=" mL" onChange={setV} color={1} />
      <Slider label="Resistance of the arterioles" value={r} min={6} max={30} step={1} onChange={setR} color={4} />
      <p className={note}>{m < 65 ? 'Too low: you’d get dizzy. The baroreceptors fire less, so pulse and resistance go up.' : m > 110 ? 'Too high: the baroreceptors fire hard. The vagus slows the heart, vessels widen.' : 'Fine.'} In a run, pulse and volume rise and resistance <b>falls</b>, because the muscles open their arterioles. Try 150, 110, 6.</p>
    </div>
  )
}

export function EdemaTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean capillary values (mm Hg). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Person', 'Blood pressure in capillary', 'Pull of blood proteins', 'Swelling'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{EDEMA.map((e) => <tr key={e.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{e.id}</th><td className="px-1 py-1.5">{e.cap}</td><td className="px-1 py-1.5">{e.prot}</td><td className="px-1 py-1.5">{e.swell}</td></tr>)}</tbody></table>
    </figure>
  )
}
