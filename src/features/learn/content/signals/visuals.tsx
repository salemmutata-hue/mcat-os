import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { avalanche, CAMP, G_PATHS, GATES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 300, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Sheet = ({ y = 92 }: { y?: number }) => <><rect x="0" y={y} width="520" height="46" className="fill-tint-12-soft" /><path d={`M0 ${y} H520 M0 ${y + 46} H520`} strokeWidth="4" className="stroke-tint-12" /></>
const Signal = ({ x, y, c = 'fill-tint-4' }: { x: number; y: number; c?: string }) => <path d={`M${x} ${y - 13} l13 13 l-13 13 l-13 -13 Z`} className={`learn-in ${c}`} />
const Seven = ({ x, y = 92 }: { x: number; y?: number }) => <path d={`M${x} ${y + 64} V${y - 12} q7 -14 14 0 v66 q7 14 14 0 v-66 q7 -14 14 0 v66 q7 14 14 0 v-66 q7 -14 14 0 v66 q7 14 14 0 v-66`} fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />
const Ball = ({ x, y, r = 17, t, c }: { x: number; y: number; r?: number; t: string; c: string }) => <g><circle cx={x} cy={y} r={r} className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
const Go = ({ d, c = 'stroke-ink' }: { d: string; c?: string }) => <path d={d} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />

// ---------- Lesson 1 ----------

export function DistanceSteps({ step }: { step: number }) {
  const say = ['endocrine: through the blood, to far away', 'paracrine: to the neighbors', 'autocrine: to itself', 'synaptic: across a tiny gap'][step]
  const cell = (x: number, y: number, c: string, r = 34) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={r} className={`${c}-soft ${c.replace('fill', 'stroke')}`} strokeWidth="4" /><circle cx={x} cy={y} r={r * 0.33} className={c} /></g>
  return (
    <Frame say={say} h={260}>
      <g className="learn-in">
        {step === 0 && <><rect x="0" y="104" width="520" height="46" className="fill-tint-7-soft" /><path d="M0 104 H520 M0 150 H520" strokeWidth="4" className="stroke-tint-7" />{cell(80, 60, 'fill-tint-4')}{cell(440, 194, 'fill-tint-1')}{[110, 170, 230, 290, 350, 410].map((x, i) => <Signal key={x} x={x} y={120 + (i % 2) * 14} />)}<Go d="M460 28 h36 m-11 -8 l11 8 l-11 8" c="stroke-tint-7" /><text x="450" y="34" textAnchor="end" className={small}>blood</text></>}
        {step === 1 && <>{cell(250, 120, 'fill-tint-4')}{cell(150, 80, 'fill-tint-1')}{cell(150, 170, 'fill-tint-1')}{cell(350, 80, 'fill-tint-1')}{cell(350, 170, 'fill-tint-1')}{[[202, 100], [202, 146], [300, 100], [300, 146]].map(([x, y]) => <Signal key={`${x}${y}`} x={x} y={y} />)}</>}
        {step === 2 && <>{cell(240, 124, 'fill-tint-4', 62)}<Signal x={360} y={90} /><Go d="M300 78 Q340 50 356 72" /><Go d="M360 108 Q352 140 310 136 m13 -8 l-14 8 l12 10" /></>}
        {step === 3 && <><path d="M0 96 H150 Q210 60 230 90 V154 Q210 184 150 150 H0 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><path d="M520 40 H330 Q280 60 280 122 Q280 190 330 204 H520 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />{[[250, 98], [262, 124], [248, 148]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="6" className="fill-tint-4" />)}</>}
      </g>
    </Frame>
  )
}

export function GateLab() {
  const [id, setId] = useState('voltage')
  const [on, setOn] = useState(false)
  const g = GATES.find((x) => x.id === id)!
  const open = on || id === 'leak'
  const go = useClock(open && wantsMotion())
  return (
    <div className="space-y-3">
      <Chips label="Channel" value={id} onChange={(x) => { setId(x); setOn(false) }} options={GATES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`${g.name} channel, ${open ? 'open' : 'closed'}`}>
        <Sheet /><path d={open ? 'M206 72 h22 q10 40 0 88 h-22 q-12 -44 0 -88 M314 72 h-22 q-10 40 0 88 h22 q12 -44 0 -88' : 'M222 72 h26 q8 40 4 60 l4 28 h-34 q-12 -44 0 -88 M298 72 h-26 q-8 40 -4 60 l-4 28 h34 q12 -44 0 -88'} className="fill-tint-1" />
        {open ? [0, 1, 2, 3].map((i) => { const y = ((go * 70 + i * 58) % 232) + 6; return <circle key={i} cx={260 + (y < 66 || y > 166 ? ((i * 31) % 60) - 30 : 0) * 0.5} cy={y} r="11" className="fill-tint-6" /> }) : [[226, 34], [262, 46], [300, 28], [340, 48]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" className="fill-tint-6" />)}
        {id === 'ligand' && (on ? <><Signal x={206} y={64} /><Signal x={314} y={64} /></> : <><Signal x={120} y={40} /><Signal x={420} y={36} /></>)}
        {id === 'voltage' && [90, 150, 370, 430].map((x) => <g key={x}><text x={x} y="84" textAnchor="middle" className="fill-ink text-[22px] font-bold">{on ? '−' : '+'}</text><text x={x} y="162" textAnchor="middle" className="fill-ink text-[22px] font-bold">{on ? '+' : '−'}</text></g>)}
        {id === 'touch' && <path d={on ? 'M214 72 Q170 50 120 30 M306 72 Q350 50 400 30' : 'M222 72 Q190 80 176 40 M298 72 Q330 80 344 40'} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" />}
        <text x="14" y="240" className={small}>opens when {g.stim}</text>
      </svg>
      {id !== 'leak' && <button type="button" onClick={() => setOn((x) => !x)} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Take the stimulus away' : 'Give the stimulus'}</button>}
      <p className={note}><strong>{g.name}.</strong> {g.where} The ions always flow DOWN their gradient. No ATP is needed.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function GpcrSteps({ step }: { step: number }) {
  const say = ['rest: Gα holds GDP', 'the signal binds, the receptor changes shape', 'Gα swaps GDP for GTP', 'Gα leaves and turns on adenylate cyclase', 'ATP becomes cAMP: the messenger inside', 'Gα cuts its GTP: off'][step]
  const away = step >= 3 && step < 5
  const gx = away ? 330 : 196
  return (
    <Frame say={say} h={310}>
      <Sheet /><text x="12" y="24" className={small}>outside</text><text x="12" y="270" className={small}>inside</text>
      <Seven x={110} />{step >= 1 && step < 5 ? <Signal x={152} y={66} /> : step === 0 ? <Signal x={230} y={34} /> : null}
      <path d="M352 86 q40 -16 78 0 v66 q-40 20 -78 0 Z" className={step >= 3 && step < 5 ? 'fill-tint-5' : 'fill-tint-12'} /><text x="391" y="122" textAnchor="middle" className={mark}>cyclase</text>
      <ellipse cx="150" cy="188" rx="30" ry="16" className="fill-tint-12" /><text x="150" y="193" textAnchor="middle" className={mark}>βγ</text>
      <g transform={`translate(${gx} ${away ? 176 : 182})`} className="learn-move"><circle r="24" className="fill-tint-2" /><text y="5" textAnchor="middle" className={mark}>Gα</text><rect x="14" y="12" width="44" height="22" rx="9" className={step >= 2 && step < 5 ? 'fill-tint-4' : 'fill-muted'} /><text x="36" y="28" textAnchor="middle" className={mark}>{step >= 2 && step < 5 ? 'GTP' : 'GDP'}</text></g>
      {step === 2 && <><Go d="M262 214 Q300 236 318 214 m-13 4 l14 -5 l2 14" c="stroke-muted" /><text x="326" y="212" className={small}>GDP out, GTP in</text></>}
      {step === 4 && <g className="learn-in">{[[420, 188], [468, 196], [402, 236], [452, 242], [496, 232]].map(([x, y]) => <Ball key={`${x}${y}`} x={x} y={y} r={22} t="cAMP" c="fill-tint-7" />)}</g>}
      {step === 5 && <g className="learn-in"><Ball x={286} y={226} r={13} t="P" c="fill-tint-6" /><Go d="M246 206 L266 218" /></g>}
    </Frame>
  )
}

export function AvalancheLab() {
  const [n, setN] = useState(1)
  const names = ['hormones bound', 'G proteins on', 'cyclases on', 'cAMP made', 'kinase A units free', 'proteins changed']
  const v = avalanche(n)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${v[5]} proteins changed`}>{v.map((x, i) => { const w = 24 + Math.log10(x) * 52; return <g key={names[i]}><text x="14" y={34 + i * 38} className={small}>{names[i]}</text><rect x="170" y={17 + i * 38} width={w} height="26" rx="8" className={`learn-move ${['fill-tint-4', 'fill-tint-2', 'fill-tint-5', 'fill-tint-7', 'fill-tint-1', 'fill-tint-6'][i]}`} /><text x={180 + w} y={35 + i * 38} className={label}>{x.toLocaleString('en-US')}</text></g> })}</svg>
      <Slider label="Hormone molecules bound" value={n} min={1} max={10} step={1} onChange={setN} color={4} />
      <p className={note}>From {n} to {v[5].toLocaleString('en-US')}. The bars grow by powers of ten. (Example numbers: 10 G proteins per receptor, 100 cAMP per cyclase, 4 cAMP free 2 kinase units, each changes 50 proteins.)</p>
    </div>
  )
}

export function PathLab() {
  const [id, setId] = useState('s')
  const p = G_PATHS.find((x) => x.id === id)!
  const c = p.tint === 5 ? 'fill-tint-5' : p.tint === 7 ? 'fill-tint-7' : 'fill-tint-2'
  const rows = [['receptor', 'fill-tint-1'], [`Gα${id === 's' ? 's' : id === 'i' ? 'i' : 'q'}`, c], [p.enzyme, 'fill-tint-12'], [p.messenger, 'fill-tint-4'], [p.kinase, 'fill-tint-1']]
  return (
    <div className="space-y-3">
      <Chips label="G protein" value={id} onChange={setId} options={G_PATHS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={`${p.name}: ${p.messenger}`}>{rows.map(([t, k], i) => <g key={t}><rect x="150" y={12 + i * 56} width="220" height="36" rx="12" className={k} /><text x="260" y={36 + i * 56} textAnchor="middle" className="fill-surface text-[15px] font-bold">{t}</text>{i < 4 && <Go d={`M260 ${50 + i * 56} v14 m-7 -7 l7 8 l7 -8`} />}</g>)}{['membrane', 'membrane', 'membrane', id === 'q' ? 'IP₃ swims, DAG stays' : 'swims in the cell', 'adds phosphates'].map((t, i) => <text key={i} x="382" y={35 + i * 56} className="fill-muted text-[12px]">{t}</text>)}</svg>
      <p className={note}><strong>For example:</strong> {p.eg}</p>
    </div>
  )
}

export function CalciumSteps({ step }: { step: number }) {
  const say = ['phospholipase C cuts a membrane lipid in two', 'IP₃ swims off, DAG stays in the membrane', 'IP₃ opens the Ca²⁺ store, the ER', 'Ca²⁺ and DAG switch on protein kinase C'][step]
  return (
    <Frame say={say} h={320}>
      <Sheet y={40} /><path d="M70 32 h64 v64 q-32 16 -64 0 Z" className="fill-tint-12" /><text x="102" y="70" textAnchor="middle" className={mark}>PLC</text>
      {step === 0 ? <g className="learn-in"><path d="M196 86 V52 M212 86 V52" strokeWidth="5" strokeLinecap="round" className="stroke-tint-2" /><Ball x={204} y={96} r={18} t="PIP₂" c="fill-tint-4" /><path d="M156 84 l22 0 m-9 -7 l10 7 l-10 7" fill="none" strokeWidth="4" className="stroke-ink" /></g> : <><path d="M196 84 V50 M212 84 V50 M196 84 h16" strokeWidth="6" strokeLinecap="round" className="stroke-tint-2" /><text x="222" y="72" className={label}>DAG</text></>}
      {step >= 1 && <g transform={`translate(${step === 1 ? 210 : 176} ${step === 1 ? 140 : 192})`} className="learn-move"><Ball x={0} y={0} r={17} t="IP₃" c="fill-tint-4" /></g>}
      <path d="M150 218 Q260 196 370 218 Q400 250 370 276 Q260 292 150 276 Q120 250 150 218 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="5" /><text x="146" y="252" className={small}>ER</text>
      {[[200, 246], [240, 262], [280, 240], [320, 258], [352, 244]].map(([x, y]) => <Ball key={x} x={x} y={y} r={11} t="" c="fill-tint-7" />)}
      {step >= 2 && <g className="learn-in">{[[260, 176], [300, 156], [340, 182], [290, 190]].map(([x, y]) => <Ball key={x} x={x} y={y} r={13} t="Ca" c="fill-tint-7" />)}<rect x="236" y="196" width="34" height="22" rx="6" className="fill-tint-1" /></g>}
      {step === 3 && <g className="learn-in"><rect x="340" y="94" width="126" height="40" rx="14" className="fill-tint-1" /><text x="403" y="119" textAnchor="middle" className={mark}>kinase C, on</text><Go d="M262 78 Q310 84 332 104 m-14 -3 l15 4 l-3 -15" /><Go d="M344 168 L362 146 m-13 3 l14 -4 l1 15" /></g>}
    </Frame>
  )
}

// ---------- Lesson 3 ----------

export function RtkSteps({ step }: { step: number }) {
  const say = ['two halves, asleep', 'the signal pulls them together', 'they put phosphates on each other', 'helpers dock on the phosphates', 'Ras wakes up: grow and divide!'][step]
  const [a, b] = step === 0 ? [150, 330] : [214, 270]
  const half = (x: number) => <g transform={`translate(${x} 0)`} className="learn-move"><rect x="-12" y="52" width="24" height="112" rx="10" className="fill-tint-7" /><path d="M-22 52 q0 -30 22 -30 q22 0 22 30 Z" className="fill-tint-7" /><rect x="-20" y="150" width="40" height="62" rx="12" className="fill-tint-7" /></g>
  return (
    <Frame say={say} h={310}>
      <Sheet y={78} />{half(a)}{half(b)}
      {step === 0 ? <Signal x={420} y={34} /> : <Signal x={242} y={26} />}
      {step >= 2 && <g className="learn-in">{[166, 190].map((y) => <g key={y}><Ball x={186} y={y} r={10} t="P" c="fill-tint-6" /><Ball x={298} y={y} r={10} t="P" c="fill-tint-6" /></g>)}</g>}
      {step >= 3 && <g className="learn-in"><rect x="314" y="170" width="70" height="36" rx="12" className="fill-tint-5" /><text x="349" y="193" textAnchor="middle" className={mark}>adaptor</text></g>}
      {step === 4 && <g className="learn-in"><Ball x={424} y={150} r={25} t="Ras" c="fill-tint-2" /><rect x="438" y="164" width="44" height="21" rx="9" className="fill-tint-4" /><text x="460" y="179" textAnchor="middle" className={mark}>GTP</text><Go d="M424 184 V226 m-9 -10 l9 11 l9 -11" /><text x="424" y="250" textAnchor="middle" className={label}>kinases, then genes</text></g>}
    </Frame>
  )
}

export function InsulinSteps({ step }: { step: number }) {
  const say = ['no insulin: the sugar doors wait inside', 'insulin binds: the signal runs', 'vesicles fuse, the doors reach the surface', 'glucose flows in'][step]
  const Door = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 13} y={y - 26} width="9" height="52" rx="4" className="fill-tint-5" /><rect x={x + 4} y={y - 26} width="9" height="52" rx="4" className="fill-tint-5" /></g>
  return (
    <Frame say={say}>
      <Sheet y={66} />{[80, 104].map((x) => <rect key={x} x={x - 9} y="40" width="18" height="116" rx="8" className="fill-tint-7" />)}
      {step === 0 ? <Signal x={180} y={26} /> : <Signal x={92} y={30} />}
      {step === 1 && <g className="learn-in"><Ball x={70} y={146} r={10} t="P" c="fill-tint-6" /><Ball x={114} y={146} r={10} t="P" c="fill-tint-6" /><Go d="M134 150 Q190 160 246 186 m-15 -1 l16 2 l-6 -15" /></g>}
      {step < 2 ? [[290, 200], [360, 216], [420, 190]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="30" fill="none" strokeWidth="5" className="stroke-tint-12" /><g transform={`translate(${x} ${y - 30}) scale(.6)`}><Door x={0} y={0} /></g></g>) : [250, 340, 430].map((x) => <Door key={x} x={x} y={89} />)}
      {[[260, 30], [310, 40], [360, 24], [410, 38], [460, 26]].map(([x, y]) => <path key={x} d={`M${x} ${y - 10} l9 5 v10 l-9 5 l-9 -5 v-10 Z`} className="fill-tint-4" />)}
      {step === 3 && <g className="learn-in">{[250, 340, 430].map((x) => <g key={x}><Go d={`M${x} 60 V146 m-8 -10 l8 11 l8 -11`} />{[170, 200].map((y) => <path key={y} d={`M${x} ${y - 10} l9 5 v10 l-9 5 l-9 -5 v-10 Z`} className="fill-tint-4" />)}</g>)}</g>}
      <text x="506" y="56" textAnchor="end" className={small}>glucose</text>
    </Frame>
  )
}

export function CampTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. cAMP, compared with untreated normal cells. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Treatment', 'Normal cells', 'Mutant cells'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{CAMP.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.normal, s.mutant].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
