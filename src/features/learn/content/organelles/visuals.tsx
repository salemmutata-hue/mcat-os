import { useState, type ReactNode } from 'react'
import { Chart } from '@/features/lab/Chart'
import { Chips } from '@/features/lab/Controls'
import { ORGANELLES, PULSE, ROUTES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Head = ({ x, y, a = 0, c = 'stroke-ink' }: { x: number; y: number; a?: number; c?: string }) => <path transform={`translate(${x} ${y}) rotate(${a})`} d="M-20 0 H16 M6 -8 L17 0 L6 8" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />

/** Mitochondrion centered on (x, y), about 150 wide at s = 1. */
const Mito = ({ x, y, s = 1, a = 0 }: { x: number; y: number; s?: number; a?: number }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><rect x="-75" y="-38" width="150" height="76" rx="38" className="fill-tint-7-soft stroke-tint-7" strokeWidth="5" /><path d="M-62 0 Q-62 -26 -40 -27 V8 Q-34 14 -28 8 V-28 H-14 V10 Q-8 16 -2 10 V-28 H12 V10 Q18 16 24 10 V-28 H36 Q62 -26 62 0 Q62 26 38 27 V-6 Q32 -12 26 -6 M26 27 H12 Q6 30 0 27 H-14 Q-20 30 -26 27 H-40 Q-62 26 -62 0" fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-tint-7" /></g>

// ---------- Lesson 1 ----------

export function CellMap() {
  const [id, setId] = useState('nucleus')
  const p = ORGANELLES.find((x) => x.id === id)!
  const o = (k: string) => (k === id ? 1 : 0.32)
  const pick = (k: string) => ({ onClick: () => setId(k), opacity: o(k), className: 'cursor-pointer' })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 350" className={SVG} role="img" aria-label={`A cell with the ${p.name} highlighted`}>
        <path d="M60 60 Q150 10 300 22 Q470 30 498 140 Q516 280 400 326 Q220 350 90 312 Q10 270 20 170 Q24 90 60 60 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" />
        <g {...pick('nucleus')}><circle cx="170" cy="180" r="74" className="fill-tint-2-soft stroke-tint-2" strokeWidth="9" strokeDasharray="38 8" /><path d="M130 160 q14 -18 28 0 t28 0 M136 205 q14 -18 28 0 t28 0 M184 140 q10 -12 20 0" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-2" /></g>
        <g {...pick('nucleolus')}><circle cx="196" cy="180" r="19" className="fill-tint-7" /></g>
        <g {...pick('rer')}><path d="M262 120 Q292 180 262 240 M282 112 Q314 180 282 250 M302 118 Q334 180 302 244" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-5" />{[[270, 130], [279, 160], [280, 196], [271, 228], [296, 132], [303, 164], [303, 200], [294, 236], [317, 142], [324, 178], [318, 216]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" className="fill-ink" />)}</g>
        <g {...pick('ser')}><path d="M250 282 q14 -22 30 0 t30 0 t30 0 M262 304 q14 -20 28 0 t28 0" fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-tint-4" /></g>
        <g {...pick('golgi')}><path d="M352 150 Q384 180 352 212 M368 140 Q408 180 368 222 M386 136 Q430 180 386 226" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-6" /><circle cx="424" cy="150" r="8" className="fill-tint-6" /><circle cx="432" cy="206" r="8" className="fill-tint-6" /></g>
        <g {...pick('mito')}><Mito x={370} y={76} s={0.72} a={12} /><Mito x={98} y={280} s={0.5} a={24} /></g>
        <g {...pick('lyso')}><circle cx="410" cy="272" r="25" className="fill-tint-12-soft stroke-tint-12" strokeWidth="5" />{[[402, 264], [418, 268], [406, 282], [420, 282]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" className="fill-tint-12" />)}</g>
        <g {...pick('perox')}><circle cx="242" cy="62" r="20" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" /><rect x="234" y="54" width="16" height="16" rx="2" className="fill-tint-1" /></g>
      </svg>
      <Chips label="Organelle" value={id} onChange={setId} options={ORGANELLES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <p className={note}><strong>{p.name}, the {p.job.toLowerCase()}:</strong> {p.more}</p>
    </div>
  )
}

export function TwoCellsSteps({ step }: { step: number }) {
  const say = ['a bacterium: one room for everything', 'our cell: many rooms, and ten times as long'][step]
  return (
    <Frame say={say}>
      {step === 0 ? <g className="learn-in"><rect x="120" y="70" width="280" height="130" rx="65" className="fill-tint-5-soft stroke-tint-5" strokeWidth="10" /><rect x="132" y="82" width="256" height="106" rx="53" fill="none" strokeWidth="3" className="stroke-tint-1" /><path d="M200 130 q20 -30 40 0 t40 0 q20 30 -10 30 h-60 q-30 0 -10 -30" fill="none" strokeWidth="5" className="stroke-tint-2" /><circle cx="330" cy="120" r="12" fill="none" strokeWidth="4" className="stroke-tint-2" />{[[170, 110], [180, 160], [300, 100], [310, 165], [350, 150], [250, 100], [160, 135]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" className="fill-ink" />)}<path d="M400 140 q16 -20 32 0 t32 0 t32 0" fill="none" strokeWidth="4" className="stroke-tint-12" /><text x="260" y="50" textAnchor="middle" className={small}>ring of DNA, 70S ribosomes, cell wall, no nucleus</text></g>
        : <g className="learn-in"><ellipse cx="290" cy="130" rx="200" ry="104" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" /><circle cx="250" cy="130" r="52" className="fill-tint-2-soft stroke-tint-2" strokeWidth="6" />{[[236, 116], [262, 126], [246, 146]].map(([x, y]) => <path key={x} d={`M${x - 9} ${y - 9} l18 18 M${x + 9} ${y - 9} l-18 18`} strokeWidth="5" strokeLinecap="round" className="stroke-tint-2" />)}<Mito x={390} y={90} s={0.5} /><Mito x={380} y={176} s={0.5} a={-16} /><path d="M314 96 q14 34 0 68 M330 92 q16 38 0 76" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" /><rect x="24" y="190" width="26" height="12" rx="6" className="fill-tint-5" /><text x="16" y="222" className={small}>bacterium</text></g>}
    </Frame>
  )
}

// ---------- Lesson 2 ----------

export function NucleusSteps({ step }: { step: number }) {
  const say = ['two membranes, full of pores', 'the nucleolus makes rRNA and builds the subunits', 'out: mRNA and ribosome subunits', 'in: folded proteins with an entry signal'][step]
  return (
    <Frame say={say}>
      <circle cx="260" cy="124" r="108" className="fill-tint-2-soft" /><circle cx="260" cy="124" r="108" fill="none" strokeWidth="5" strokeDasharray="98 15" className="stroke-tint-2" /><circle cx="260" cy="124" r="96" fill="none" strokeWidth="5" strokeDasharray="86.5 14" className="stroke-tint-2" />
      <path d="M200 90 q14 -20 28 0 t28 0 M196 170 q14 -20 28 0 t28 0 M280 70 q12 -16 24 0" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-1" />
      <circle cx="280" cy="140" r="30" className={step === 1 ? 'learn-in fill-tint-7' : 'fill-tint-7'} opacity={step === 1 ? 1 : 0.5} />
      {step === 1 && <><path d="M396 100 L314 132" strokeWidth="2.5" className="learn-in stroke-ink" /><text x="400" y="92" className={label}>nucleolus</text><text x="400" y="110" className={small}>no membrane</text></>}
      {step === 2 && <><path d="M366 126 q14 -16 28 0 t28 0 t28 0" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-4" /><Head x={470} y={126} c="stroke-tint-4" /><text x="380" y="100" className={small}>mRNA</text><ellipse cx="136" cy="118" rx="17" ry="11" className="learn-in fill-tint-7" /><ellipse cx="136" cy="138" rx="12" ry="8" className="learn-in fill-tint-7" /><Head x={96} y={126} a={180} c="stroke-tint-7" /><text x="40" y="94" className={small}>subunits</text></>}
      {step === 3 && <><circle cx="444" cy="126" r="16" className="learn-in fill-tint-5" /><Head x={402} y={126} a={180} c="stroke-tint-5" /><text x="394" y="78" className={small}>histones,</text><text x="394" y="94" className={small}>polymerases</text></>}
    </Frame>
  )
}

export function MitoSteps({ step }: { step: number }) {
  const say = ['a hungry cell swallows an aerobic bacterium', 'it isn’t digested: they live together', 'today: two membranes, own DNA, own ribosomes', 'and it still divides by itself, like a bacterium'][step]
  const Germ = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 38} y={y - 20} width="76" height="40" rx="20" className="fill-tint-7-soft stroke-tint-7" strokeWidth="5" /><circle cx={x} cy={y} r="9" fill="none" strokeWidth="3" className="stroke-tint-2" /></g>
  return (
    <Frame say={say}>
      {step === 0 && <g className="learn-in"><path d="M350 30 Q290 26 236 48 Q160 62 158 78 Q166 92 236 90 Q226 126 236 162 Q166 160 158 176 Q160 192 236 206 Q290 226 350 222 Q486 210 486 126 Q486 40 350 30 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" /><Germ x={174} y={126} /><circle cx="390" cy="126" r="36" className="fill-tint-2-soft stroke-tint-2" strokeWidth="5" /><Head x={96} y={126} /></g>}
      {step === 1 && <g className="learn-in"><ellipse cx="260" cy="126" rx="200" ry="100" className="fill-tint-1-soft stroke-tint-1" strokeWidth="5" /><rect x="164" y="90" width="112" height="72" rx="36" fill="none" strokeWidth="5" className="stroke-tint-1" /><Germ x={220} y={126} /><circle cx="360" cy="120" r="40" className="fill-tint-2-soft stroke-tint-2" strokeWidth="5" /></g>}
      {step === 2 && <g className="learn-in"><Mito x={230} y={126} s={2.2} /><circle cx="336" cy="126" r="10" fill="none" strokeWidth="4" className="stroke-tint-2" /><text x="414" y="70" className={small}>outer: smooth</text><text x="414" y="100" className={small}>inner: folds</text><text x="414" y="116" className={small}>(cristae)</text><text x="414" y="150" className={small}>ring of DNA</text></g>}
      {step === 3 && <g className="learn-in"><Mito x={150} y={126} s={1.1} /><Head x={262} y={126} /><Mito x={380} y={80} s={0.9} /><Mito x={380} y={170} s={0.9} /></g>}
    </Frame>
  )
}

// ---------- Lesson 3 ----------

export function RouteLab() {
  const [id, setId] = useState('out')
  const r = ROUTES[id]
  const at: Record<string, [number, number]> = { ribosome: [70, 60], rer: [150, 170], golgi: [280, 170], membrane: [446, 170], lyso: [380, 80], nucleus: [200, 60], mito: [290, 60], perox: [466, 60] }
  const on = (k: string) => (r.stops.includes(k) ? 1 : 0.25)
  const name: Record<string, string> = { ribosome: 'ribosome', rer: 'rough ER', golgi: 'Golgi', membrane: 'membrane', lyso: 'lysosome', nucleus: 'nucleus', perox: 'peroxisome', mito: 'mitochondrion' }
  return (
    <div className="space-y-3">
      <Chips label="Where should the protein go?" value={id} onChange={setId} options={Object.entries(ROUTES).map(([k, v]) => ({ id: k, label: v.label, color: 5 }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Way: ${r.stops.map((s) => name[s]).join(', ')}`}>
        {r.stops.slice(1).map((s, i) => { const [x1, y1] = at[r.stops[i]]; const [x2, y2] = at[s]; return <path key={s + id} d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth="6" strokeDasharray="3 12" strokeLinecap="round" className="learn-in stroke-tint-7" /> })}
        <g opacity={on('ribosome')}><ellipse cx="70" cy="52" rx="24" ry="14" className="fill-ink" /><ellipse cx="70" cy="72" rx="17" ry="9" className="fill-ink" /></g>
        <g opacity={on('rer')}><path d="M112 156 Q150 140 188 156 M112 172 Q150 156 188 172 M112 188 Q150 172 188 188" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-5" /></g>
        <g opacity={on('golgi')}><path d="M262 140 Q290 170 262 200 M278 136 Q312 170 278 204 M294 132 Q334 170 294 208" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-6" /></g>
        <g opacity={on('membrane')}><path d="M446 132 V216" strokeWidth="14" strokeLinecap="round" className="stroke-tint-1" /></g>
        <g opacity={on('lyso')}><circle cx="380" cy="80" r="24" className="fill-tint-12" /></g>
        <g opacity={on('nucleus')}><circle cx="200" cy="60" r="30" className="fill-tint-2" /></g>
        <g opacity={on('perox')}><circle cx="466" cy="60" r="20" className="fill-tint-1" /></g>
        <g opacity={on('mito')}><Mito x={290} y={60} s={0.45} /></g>
        {Object.entries(at).map(([k, [x, y]]) => <text key={k} x={x} y={['rer', 'golgi', 'membrane'].includes(k) ? 230 : y + (k === 'mito' ? 34 : 44)} textAnchor="middle" opacity={on(k)} className="fill-ink text-[13px] font-semibold">{name[k]}</text>)}
      </svg>
      <p className={note}>{r.why}</p>
    </div>
  )
}

export function ExportSteps({ step }: { step: number }) {
  const say = ['the signal sequence takes the ribosome to the ER', 'the chain is threaded in, cut, folded, given sugar', 'a bubble carries it to the Golgi, cis side', 'the Golgi sorts and ships: out it goes'][step]
  return (
    <Frame say={say}>
      <path d="M20 60 H150 Q176 60 176 86 V150 Q176 176 150 176 H20" className="fill-tint-5-soft stroke-tint-5" strokeWidth="7" /><text x="30" y="212" className={small}>rough ER</text>
      <path d="M288 78 Q322 122 288 166 M308 70 Q346 122 308 174 M328 64 Q372 122 328 180" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-6" /><text x="286" y="212" className={small}>Golgi</text>
      <path d={step === 3 ? 'M486 20 V92 Q486 100 476 100 Q450 104 450 124 Q450 146 476 148 Q486 148 486 158 V226' : 'M486 20 V226'} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />
      {step < 2 && <g className="learn-in"><ellipse cx="96" cy="32" rx="26" ry="14" className="fill-ink" /><ellipse cx="96" cy="50" rx="18" ry="7" className="fill-ink" /></g>}
      {step === 0 && <><path d="M70 34 q-22 -14 -40 6" fill="none" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" /><text x="150" y="30" className={small}>signal sequence, pink</text></>}
      {step === 1 && <><path d="M96 58 V90 q-22 8 0 20 q24 10 0 24" fill="none" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-4" /><path d="M132 106 l8 5 v9 l-8 5 l-8 -5 v-9 Z" className="learn-in fill-tint-2" /></>}
      {step === 2 && <><circle cx="232" cy="122" r="18" className="learn-in fill-tint-5-soft stroke-tint-5" strokeWidth="5" /><circle cx="232" cy="122" r="7" className="fill-tint-4" /><Head x={206} y={86} /></>}
      {step === 3 && <><circle cx="406" cy="122" r="18" className="learn-in fill-tint-6-soft stroke-tint-6" strokeWidth="5" /><circle cx="406" cy="122" r="7" className="fill-tint-4" /><circle cx="476" cy="124" r="7" className="fill-tint-4" /><circle cx="506" cy="110" r="7" className="fill-tint-4" /><Head x={410} y={84} /></>}
    </Frame>
  )
}

export function PulseChart() {
  const s = (id: 'rer' | 'golgi' | 'granule' | 'out', l: string, t: number) => ({ id, label: l, tint: t, points: PULSE.map((p) => [p.t, p[id]] as [number, number]) })
  return <Chart title="Figure 1. Where the radioactivity is after the pulse. Practice data made for this passage." x={[0, 100]} y={[0, 100]} xLabel="time after the pulse began (min)" yLabel="share of the label (%)" series={[s('rer', 'Rough ER', 5), s('golgi', 'Golgi', 6), s('granule', 'Granules', 7), s('out', 'Outside', 1)]} />
}

// ---------- Lesson 4 ----------

export function AcidSteps({ step }: { step: number }) {
  const say = ['a proton pump makes it sour inside, about pH 5', 'it fuses with a worn-out part and takes it to pieces', 'one leaks: the enzymes hardly work at pH 7'][step]
  return (
    <Frame say={say}>
      <circle cx="260" cy="122" r="86" className={`${step === 2 ? 'fill-tint-12-soft' : 'fill-tint-6-soft'} stroke-tint-12`} strokeWidth="8" strokeDasharray={step === 2 ? '480 60' : undefined} />
      <text x="260" y="110" textAnchor="middle" className="fill-ink text-[19px] font-bold">pH 5</text>
      {[[214, 90], [306, 92], [216, 154], [300, 158], [260, 172]].map(([x, y]) => <path key={x} d={`M${x} ${y} m-10 0 a10 10 0 1 1 6 9 l4 -9 Z`} className="fill-tint-5" />)}
      {step === 0 && <><rect x="158" y="102" width="34" height="40" rx="10" className="fill-tint-7" />{[110, 78].map((x) => <g key={x} className="learn-in"><circle cx={x} cy="122" r="12" className="fill-tint-4" /><text x={x} y="126" textAnchor="middle" className="fill-surface text-[11px] font-bold">H⁺</text></g>)}<Head x={140} y={122} /><text x="140" y="172" textAnchor="middle" className={small}>costs ATP</text></>}
      {step === 1 && <g className="learn-in"><Mito x={260} y={136} s={0.42} /><path d="M356 122 H410 m-12 -9 l13 9 l-13 9" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-ink" /><text x="420" y="118" className={small}>building</text><text x="420" y="134" className={small}>blocks</text></g>}
      {step === 2 && <g className="learn-in">{[[376, 90], [396, 126], [372, 150]].map(([x, y]) => <path key={x} d={`M${x} ${y} m-10 0 a10 10 0 1 1 6 9 l4 -9 Z`} className="fill-tint-5" opacity=".45" />)}<text x="420" y="110" className={small}>cytosol</text><text x="420" y="128" className={small}>pH 7.2</text></g>}
    </Frame>
  )
}
