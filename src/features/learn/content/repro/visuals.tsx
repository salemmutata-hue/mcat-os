import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { estrogen, fsh, GLANDS, lh, lining, PATH, phase, progesterone, RATS, SEX, SHUNTS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const GlandLab = () => <SortLab label="Job" cards={GLANDS} options={['Seminal vesicles', 'Prostate', 'Bulbourethral glands', 'Leydig cells', 'Sertoli cells']} />
export const SexLab = () => <SortLab label="Step" cards={SEX} options={['Testis', 'Ovary']} />

export function SpermPath({ step }: { step: number }) {
  const p = PATH[step], o = (i: number) => (i === step ? '' : 'opacity-40')
  const [x, y] = [[250, 232], [292, 196], [330, 90], [212, 122], [152, 146], [74, 226]][step]
  return (
    <Frame say={`${step + 1}. ${p.id}`} h={310}>
      <ellipse cx="250" cy="84" rx="46" ry="36" className="fill-tint-6-soft stroke-tint-6" strokeWidth="4" /><text x="250" y="89" textAnchor="middle" className={small}>bladder</text>
      <Line d="M180 128 Q152 140 138 170 Q120 206 60 230" c={`stroke-tint-4 ${step === 4 || step === 5 ? '' : 'opacity-40'}`} w={13} /><path d="M250 120 Q226 126 180 128" fill="none" strokeWidth="9" className="stroke-tint-6 opacity-40" />
      <ellipse cx="190" cy="136" rx="26" ry="18" className="fill-tint-2 opacity-60" /><text x="190" y="168" textAnchor="middle" className={small}>prostate</text>
      <path d="M296 126 q22 -18 30 0 q-6 14 -30 8 Z" className="fill-tint-5" /><text x="336" y="134" className={small}>seminal vesicle</text>
      <circle cx="250" cy="236" r="34" className={`fill-tint-1-soft stroke-tint-1 ${o(0)}`} strokeWidth="5" /><path d="M230 226 q10 -12 20 0 t20 0 M230 242 q10 -12 20 0 t20 0" fill="none" strokeWidth="4" className={`stroke-tint-1 ${o(0)}`} />
      <Line d="M274 260 q18 -8 6 -20 q20 -6 6 -18 q18 -8 2 -20" c={`stroke-tint-3 ${o(1)}`} w={8} /><Line d="M288 202 Q340 150 330 84 Q320 34 284 34 Q200 26 196 60 Q200 110 262 124 L236 128" c={`stroke-tint-7 ${o(2)}`} w={7} /><Line d="M236 128 L196 134" c={`stroke-tint-7 ${o(3)}`} w={9} />
      <circle r="15" fill="none" strokeWidth="6" className="learn-move stroke-ink" style={{ transform: `translate(${x}px, ${y}px)` }} />
    </Frame>
  )
}

export function EggPath({ step }: { step: number }) {
  const [x, y] = [[96, 132], [122, 98], [132, 70], [164, 57], [262, 118]][step]
  return (
    <Frame say={['ovary: a follicle ripens', 'ovulation: the egg jumps', 'cilia sweep it into the oviduct', 'fertilized here, if a sperm is there', 'uterus: settles in, or passes by'][step]} h={310}>
      <path d="M196 82 Q214 66 260 66 Q306 66 324 82 Q330 130 292 190 L286 226 H234 L228 190 Q190 130 196 82 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="13" /><path d="M222 98 Q260 84 298 98 Q296 136 266 178 H254 Q224 136 222 98 Z" className={step === 4 ? 'fill-tint-7' : 'fill-tint-7 opacity-50'} />
      <Line d="M200 80 Q170 44 128 72 M128 72 l-14 14 M128 72 l-4 20 M128 72 l-18 4" c="stroke-tint-3" w={9} /><Line d="M320 80 Q350 44 392 72 M392 72 l14 14 M392 72 l4 20 M392 72 l18 4" c="stroke-tint-3" w={9} />
      <ellipse cx="88" cy="130" rx="38" ry="26" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" /><ellipse cx="432" cy="130" rx="38" ry="26" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" /><Line d="M242 236 V276 M278 236 V276" c="stroke-tint-4" w={7} />
      <text x="70" y="178" textAnchor="middle" className={small}>ovary</text><text x="150" y="34" textAnchor="middle" className={small}>oviduct</text><text x="342" y="180" className={small}>uterus</text><text x="298" y="222" className={small}>cervix</text><text x="298" y="264" className={small}>vagina</text>
      <circle r="11" style={{ transform: `translate(${x}px, ${y}px)` }} className="learn-move fill-tint-5 stroke-surface" strokeWidth="3" />
    </Frame>
  )
}

export function AxisLab() {
  const [k, setK] = useState('0')
  const add = k === '2'
  const say = ['LH reaches Leydig cells, FSH Sertoli cells. Testosterone holds back the top two, inhibin only FSH.', 'Inhibin alone lowers FSH and leaves LH as it is.', 'Testosterone from outside holds back hypothalamus and pituitary. LH and FSH fall, the testis makes little of its own, and sperm production drops. That’s why anabolic steroids can make people infertile.'][+k]
  const w = (on: boolean, b = 5) => (on ? b : 1.5)
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">What’s added?</p>
      <Chips label="Added" value={k} onChange={setK} options={[{ id: '0', label: 'nothing', color: 5 }, { id: '1', label: 'inhibin', color: 2 }, { id: '2', label: 'testosterone', color: 7 }]} />
      <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={say}>
        {([[260, 28, 'hypothalamus', 'fill-tint-2'], [260, 112, 'anterior pituitary', 'fill-tint-3'], [150, 214, 'Leydig', 'fill-tint-1'], [370, 214, 'Sertoli', 'fill-tint-5']] as const).map(([x, y, n, c]) => <g key={n}><rect x={x - 84} y={y - 20} width="168" height="40" rx="20" className={c} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">{n}</text></g>)}
        <path d="M260 50 V88 m-7 -8 l7 8 l7 -8" fill="none" strokeWidth={w(!add)} className="learn-move stroke-ink" /><text x="272" y="74" className={small}>GnRH</text>
        <path d="M220 134 L166 190 m1 -11 l-1 11 l11 -1" fill="none" strokeWidth={w(!add)} className="learn-move stroke-ink" /><text x="172" y="156" textAnchor="end" className={label}>LH</text><path d="M300 134 L354 190 m-11 -1 l11 1 l-1 -11" fill="none" strokeWidth={w(k === '0')} className="learn-move stroke-ink" /><text x="348" y="156" className={label}>FSH</text>
        <path d="M62 214 H30 V28 H170 M30 112 H170" fill="none" strokeWidth={add ? 9 : 4} strokeDasharray="8 7" className="learn-move stroke-tint-7" /><path d="M458 214 H492 V112 H350" fill="none" strokeWidth={k === '1' ? 9 : k === '2' ? 1.5 : 4} strokeDasharray="8 7" className="learn-move stroke-tint-7" />
        <text x="150" y="258" textAnchor="middle" className={label}>testosterone</text><text x="370" y="258" textAnchor="middle" className={label}>inhibin</text><text x="260" y="282" textAnchor="middle" className={small}>dashed: holds back</text>
      </svg>
      <p className={note}>{say}</p>
    </div>
  )
}

export function CycleLab() {
  const [d, setD] = useState(13), [p, setP] = useState('0')
  const preg = p === '1', S = (f: (x: number) => number) => sample(f, 1, 28, 108)
  return (
    <div className="space-y-3">
      <Chips label="Outcome" value={p} onChange={setP} options={[{ id: '0', label: 'no pregnancy', color: 7 }, { id: '1', label: 'implantation', color: 5 }]} />
      <Chart title="28 days" xLabel="day" yLabel="level (relative)" x={[1, 28]} y={[0, 110]} vLines={[{ at: d }]} series={[{ id: 'l', label: 'LH', tint: 1, points: S(lh) }, { id: 'f', label: 'FSH', tint: 5, points: S(fsh) }, { id: 'e', label: 'estrogen', tint: 3, points: S((x) => estrogen(x, preg)) }, { id: 'p', label: 'progesterone', tint: 4, points: S((x) => progesterone(x, preg)) }]} />
      <Slider label="Day" value={d} min={1} max={28} step={1} onChange={setD} color={3} />
      <p className={note}><b>Ovary:</b> {phase(d)}. <b>Lining:</b> {lining(d)}. {d <= 5 ? 'Progesterone is gone, so the lining is shed.' : d <= 10 ? 'FSH lets follicles grow. Their estrogen rebuilds the lining and still holds LH back.' : d <= 13 ? 'So much estrogen for so long that the brake becomes an accelerator: the LH surge!' : d === 14 ? 'The follicle bursts, about a day after the surge.' : d <= 22 ? 'What’s left of the follicle, the corpus luteum, makes progesterone: the lining becomes soft and full of nutrients.' : preg ? 'hCG from the embryo replaces LH. The corpus luteum stays, progesterone stays high, no bleeding.' : 'Nobody has reported in. The corpus luteum dies, progesterone falls.'} <span className="text-muted">Typical shapes. Real cycles vary a lot in length, mostly before ovulation.</span></p>
    </div>
  )
}

export function FetalLab() {
  const [i, setI] = useState('0'), [born, setBorn] = useState('0')
  const b = born === '1', s = SHUNTS[+i], o = (k: number) => (k === +i ? 1 : 0.35)
  const gate = b ? 'stroke-tint-12' : 'stroke-tint-5'
  return (
    <div className="space-y-3">
      <Chips label="When" value={born} onChange={setBorn} options={[{ id: '0', label: 'before birth', color: 5 }, { id: '1', label: 'after the first breath', color: 7 }]} /><Chips label="Shortcut" value={i} onChange={setI} options={SHUNTS.map((x, k) => ({ id: String(k), label: x.id, color: [1, 4, 2][k] }))} />
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={`${s.id}, ${b ? 'closed' : 'open'}`}>
        <rect x="196" y="16" width="128" height="44" rx="18" className={b ? 'fill-tint-3' : 'fill-tint-3 opacity-50'} /><text x="260" y="43" textAnchor="middle" className="fill-surface text-[15px] font-bold">lungs</text>
        <path d="M170 104 H350 V176 Q260 226 170 176 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="6" /><path d={b ? 'M260 104 V200' : 'M260 104 V126 M260 150 V200'} strokeWidth="6" className="stroke-tint-7" /><text x="214" y="166" textAnchor="middle" className={small}>right</text><text x="306" y="166" textAnchor="middle" className={small}>left</text>
        <g opacity={o(1)}>{b ? <path d="M260 122 V154" strokeWidth="9" className={gate} /> : <path d="M228 138 H292 m-10 -8 l10 8 l-10 8" fill="none" strokeWidth="6" className={gate} />}</g>
        <path d="M200 104 V66" strokeWidth={b ? 14 : 5} className="stroke-tint-1" /><path d="M320 66 V104" strokeWidth={b ? 14 : 5} className="stroke-tint-7" /><path d="M350 124 H440 V262" fill="none" strokeWidth="14" className="stroke-tint-7" /><text x="454" y="180" className={small}>aorta</text>
        <g opacity={o(2)}><path d="M200 84 H440 V116" fill="none" strokeWidth={b ? 3 : 9} strokeDasharray={b ? '4 7' : undefined} className={gate} /></g>
        <path d="M100 262 V140 H168" fill="none" strokeWidth="14" className="stroke-tint-1" /><text x="90" y="160" textAnchor="end" className={small}>vena cava</text><rect x="140" y="222" width="76" height="40" rx="14" className="fill-tint-4" /><text x="178" y="247" textAnchor="middle" className="fill-surface text-[15px] font-bold">liver</text>
        <g opacity={o(0)}><path d="M260 282 H100 V240" fill="none" strokeWidth={b ? 3 : 9} strokeDasharray={b ? '4 7' : undefined} className={gate} /></g><text x="272" y="287" className={small}>{b ? 'cord cut' : 'from the placenta'}</text>
      </svg>
      <p className={note}><b>{s.id}:</b> {s.x}, {s.why} {b ? ['Without the cord no more blood comes from the placenta. It narrows and closes within days.', 'With the first breath the lungs open, more blood returns from them, and pressure on the left rises: the flap is pushed shut.', 'The first breaths bring more oxygen, and fewer prostaglandins hold it open: its muscle squeezes it shut within hours to days.'][+i] : 'Open.'}</p>
    </div>
  )
}

export function MilkSteps({ step }: { step: number }) {
  return (
    <Frame say={['the baby sucks', 'nerves report it to the hypothalamus', 'prolactin (front): MAKE milk', 'oxytocin (back): LET milk OUT', 'milk flows, the baby sucks on: positive'][step]} h={260}>
      <text x="80" y="176" textAnchor="middle" style={{ fontSize: 64 }}>👶</text><circle cx="250" cy="154" r="52" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><text x="250" y="159" textAnchor="middle" className={label}>{step === 2 ? 'makes milk' : step >= 3 ? 'squeezes' : 'breast'}</text><path d="M134 156 H190 m-9 -8 l9 8 l-9 8" fill="none" strokeWidth="5" className="stroke-ink" />
      <ellipse cx="420" cy="60" rx="78" ry="34" className="fill-tint-2" /><text x="420" y="56" textAnchor="middle" className="fill-surface text-[14px] font-bold">hypothalamus</text><text x="420" y="74" textAnchor="middle" className="fill-surface text-[14px] font-bold">+ pituitary</text>
      {step >= 1 && <path className="learn-in stroke-tint-6" d="M298 134 L346 80 m-2 12 l2 -12 l-11 3" fill="none" strokeWidth="5" />}{step >= 2 && <g className="learn-in" key={step}><path d="M420 100 V170 H312 m10 -8 l-10 8 l10 8" fill="none" strokeWidth="7" className={step === 2 ? 'stroke-tint-1' : 'stroke-tint-7'} /><text x="366" y="196" textAnchor="middle" className={label}>{step === 2 ? 'prolactin' : 'oxytocin'}</text></g>}{step === 4 && <path className="learn-in fill-tint-1" d="M150 196 q14 20 0 26 q-14 -6 0 -26" />}
    </Frame>
  )
}

export function RatTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Hormones in percent of the untreated group. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Testosterone', 'LH', 'FSH'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{RATS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.t}</td><td className="px-1 py-1.5">{t.lh}</td><td className="px-1 py-1.5">{t.fsh}</td></tr>)}</tbody></table>
    </figure>
  )
}
