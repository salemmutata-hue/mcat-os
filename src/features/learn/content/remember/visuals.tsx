import { useEffect, useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { DUEL, FETCH, GLASS, glow, GROUPS, hits, keep, LETTERS, LOSS, NET, PLANS, recall, ROOM, TYPES, VERBS, WORDS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const go = 'min-h-11 rounded-full bg-tint-2 px-5 text-sm font-semibold text-white dark:text-bg'

export const TypeLab = () => <SortLab label="Memory" cards={TYPES} options={['Episodic', 'Semantic', 'Procedural', 'Priming']} />
export const FetchLab = () => <SortLab label="Situation" cards={FETCH} options={['Free recall', 'Cued recall', 'Recognition', 'Relearning']} />
export const DuelLab = () => <SortLab label="Mix-up" cards={DUEL} options={['Proactive', 'Retroactive']} />

export function StoreSteps({ step }: { step: number }) {
  const say = ['sensory memory: everything, but only briefly', 'attention lifts a little out', 'working memory: about 7 things, some seconds', 'rehearse, or it falls off', 'long-term memory: no known limit'][step]
  return (
    <Frame say={say} h={270}>
      <g opacity={step >= 0 ? 1 : 0.2}><rect x="20" y="60" width="120" height="110" rx="16" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={36 + (i % 6) * 17} cy={76 + Math.floor(i / 6) * 25} r="5" className="fill-tint-1" opacity={step > 0 ? 0.3 : 1} />)}<text x="80" y="192" textAnchor="middle" className={label}>sensory</text><text x="80" y="210" textAnchor="middle" className={small}>eye ½ s, ear 3 to 4 s</text></g>
      <path d="M146 115 H188 M328 115 H372" strokeWidth="6" className="stroke-tint-12" />
      <g opacity={step >= 2 ? 1 : 0.25}><rect x="196" y="60" width="126" height="110" rx="16" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><text x="259" y="192" textAnchor="middle" className={label}>working</text><text x="259" y="210" textAnchor="middle" className={small}>7 ± 2, seconds</text></g>
      <g opacity={step >= 4 ? 1 : 0.25}><rect x="380" y="40" width="122" height="150" rx="16" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><path d="M380 90 H502 M380 140 H502" strokeWidth="3" className="stroke-tint-2" /><text x="441" y="210" textAnchor="middle" className={label}>long-term</text></g>
      {step === 1 && <text x="167" y="100" textAnchor="middle" className="learn-in" style={{ fontSize: 24 }}>🔦</text>}
      {step >= 1 && Array.from({ length: 7 }, (_, i) => <circle key={i} r="8" style={{ transform: step === 1 ? `translate(${130}px, ${80 + i * 12}px)` : step === 4 && i < 4 ? `translate(${400 + i * 27}px, 76px)` : step >= 3 && i >= 4 ? `translate(${280 + (i - 4) * 18}px, 158px)` : `translate(${216 + (i % 4) * 28}px, ${88 + Math.floor(i / 4) * 30}px)` }} opacity={step >= 3 && i >= 4 ? 0.25 : 1} className="learn-move fill-tint-4 stroke-surface" strokeWidth="2" />)}
      {step === 3 && <path d="M214 56 q44 -34 88 -4 m-12 -8 l13 9 l-14 6" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-5" />}
    </Frame>
  )
}

export function ChunkLab() {
  const [m, setM] = useState('letters')
  const [on, setOn] = useState(false)
  const [t, setT] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => { if (!on) return; const k = setTimeout(() => setOn(false), 4000); return () => clearTimeout(k) }, [on])
  const got = t.toUpperCase().replace(/[^A-Z]/g, ''), n = [...LETTERS].filter((c, i) => got[i] === c).length
  return (
    <div className="space-y-3">
      <Chips label="How shown" value={m} onChange={(v) => { setM(v); setDone(false); setT('') }} options={[{ id: 'letters', label: '12 letters', color: 12 }, { id: 'chunks', label: '4 chunks', color: 5 }]} />
      <div className="rounded-3xl bg-tint-6-soft p-6 text-center"><p className="min-h-9 text-2xl font-bold tracking-[0.2em] text-ink">{on || done ? (m === 'chunks' ? GROUPS.join('  ') : LETTERS.split('').join(' ')) : '• • •'}</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" className={go} onClick={() => { setOn(true); setDone(false); setT('') }}>Show for 4 seconds</button><input aria-label="What you remember" value={t} onChange={(e) => setT(e.target.value)} placeholder="Type them in order" autoComplete="off" className="min-h-11 w-full rounded-2xl sm:w-auto sm:flex-1 border border-line bg-surface px-4 text-ink" /><button type="button" className={go} disabled={!got} onClick={() => setDone(true)}>Compare</button></div>
      <p className={note}>{done ? <><b>{n} of 12</b> in the right place. {m === 'letters' ? 'Now try the chunks.' : ''}</> : 'Twelve single letters are too many. FBI CIA NBA USA are only four things.'} It’s the same 12 letters. <b>Chunking</b> doesn’t widen the counter; it packs more onto each spot.</p>
    </div>
  )
}

export function ListLab() {
  const [i, setI] = useState(-1)
  const [t, setT] = useState('')
  const [show, setShow] = useState(false)
  const [d, setD] = useState('now')
  const n = WORDS.length, done = i >= n, h = hits(t)
  useEffect(() => { if (i < 0 || i >= n) return; const k = setTimeout(() => setI(i + 1), 1000); return () => clearTimeout(k) }, [i, n])
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-2-soft p-5 text-center"><p className="text-xs font-semibold text-muted">12 words, one a second</p><p className="mt-1 min-h-9 text-3xl font-bold text-ink">{i >= 0 && !done ? WORDS[i] : done ? 'Now type!' : '…'}</p></div>
      <div className="flex flex-wrap gap-2"><button type="button" className={go} onClick={() => { setI(0); setT(''); setShow(false) }}>{i < 0 ? 'Start' : 'Start again'}</button>{done && <button type="button" className={go} onClick={() => setShow(true)}>Compare</button>}</div>
      {done && <textarea aria-label="Words you remember" value={t} onChange={(e) => setT(e.target.value)} rows={2} placeholder="All words you remember, in any order" className="w-full rounded-2xl border border-line bg-surface p-3 text-ink" />}
      <Chart title="Chance of recall by place in the list" xLabel="place in the list" yLabel="%" x={[1, 12]} y={[0, 110]} series={[{ id: 'n', label: 'asked at once', tint: 2, points: sample((x) => recall(x, false), 1, 12, 44), faded: d !== 'now' }, { id: 'd', label: 'asked after 30 s of counting', tint: 4, points: sample((x) => recall(x, true), 1, 12, 44), faded: d === 'now' }]} />
      <Chips label="When asked" value={d} onChange={setD} options={[{ id: 'now', label: 'at once', color: 2 }, { id: 'later', label: 'after a pause', color: 4 }]} />
      {show && <p className={note}>You had <b>{h.filter(Boolean).length} of 12</b>: {WORDS.map((w, k) => <span key={w} className={h[k] ? 'font-bold' : 'text-muted'}>{w}{k < 11 ? ', ' : '. '}</span>)}</p>}
      <p className={note}>{d === 'now' ? 'Start (primacy): rehearsed most often, already in long-term memory. End (recency): still in working memory.' : 'Counting clears the counter: the recency bump is gone. The start remains.'} <span className="text-muted">The curves are a typical pattern, not your data.</span></p>
    </div>
  )
}

export function SpaceLab() {
  const [p, setP] = useState<keyof typeof PLANS>('none')
  return (
    <div className="space-y-3">
      <Chips label="Review" value={p} onChange={(v) => setP(v as keyof typeof PLANS)} options={[{ id: 'none', label: 'never again', color: 12 }, { id: 'crammed', label: '3 times on day 1', color: 7 }, { id: 'spaced', label: 'days 1, 4, 11', color: 5 }]} />
      <Chart title="What’s left after a month" xLabel="day" yLabel="% remembered" x={[0, 30]} y={[0, 110]} series={[{ id: 'k', label: p === 'none' ? 'no review' : 'with 3 reviews', tint: p === 'spaced' ? 5 : 7, points: sample((x) => keep(x, PLANS[p]), 0, 30, 240) }]} />
      <p className={note}>On day 30: <b>{keep(30, PLANS[p])}%</b>. {p === 'none' ? 'Most is lost in the first days, then it levels off (Ebbinghaus).' : p === 'crammed' ? 'Three reviews in a row feel great and add little.' : 'The same three reviews, just spread out. Each time forgetting slows down. That’s why this app shows you cards again later.'} <span className="text-muted">A model, not a measurement.</span></p>
    </div>
  )
}

export function NetLab() {
  const [f, setF] = useState(0)
  const g = glow(f)
  return (
    <div className="space-y-3">
      <Chips label="Start word" value={String(f)} onChange={(v) => setF(+v)} options={NET.map((n, i) => ({ id: String(i), label: n[0], color: 6 }))} />
      <svg viewBox="0 0 520 236" className={SVG} role="img" aria-label={`from ${NET[f][0]}`}>{NET.flatMap((n, i) => n[3].filter((j) => j > i).map((j) => <path key={`${i}-${j}`} d={`M${n[1]} ${n[2]} L${NET[j][1]} ${NET[j][2]}`} strokeWidth="4" className="stroke-tint-12" opacity={Math.min(g[i], g[j]) > 20 ? 1 : 0.35} />))}{NET.map((n, i) => <g key={n[0]}><ellipse cx={n[1]} cy={n[2]} rx={i === 0 ? 50 : 36} ry="22" strokeWidth="4" className="fill-surface stroke-tint-12" /><ellipse cx={n[1]} cy={n[2]} rx={i === 0 ? 50 : 36} ry="22" className="learn-move fill-tint-6" opacity={(g[i] / 100) * 0.75} /><text x={n[1]} y={n[2] + 5} textAnchor="middle" className={label}>{n[0]}</text></g>)}</svg>
      <p className={note}>From “{NET[f][0]}” the activation spreads along the lines and gets weaker with each step. That’s why a neighbor comes to you faster: <b>priming</b>.</p>
    </div>
  )
}

export function VerbLab() {
  const [v, setV] = useState('smashed into')
  const x = VERBS.find((k) => k.id === v)!
  return (
    <div className="space-y-3">
      <p className={note}>Everyone sees the <b>same</b> film. Then: “How fast were the cars going when they <b>{v}</b> each other?”</p>
      <Chips label="Verb" value={v} onChange={setV} options={VERBS.map((k, i) => ({ id: k.id, label: k.id, color: [7, 4, 6, 5, 1][i] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${x.mph} miles per hour`}>
        <text x="120" y="76" textAnchor="middle" style={{ fontSize: 44 }}>🚗{v === 'smashed into' ? '💥' : '·'}🚙</text>
        <text x="380" y="52" textAnchor="middle" className="fill-ink text-[26px] font-bold">{x.mph} mph</text><rect x="260" y="66" width="240" height="18" rx="9" className="fill-tint-12-soft" /><rect x="260" y="66" width={x.mph * 5} height="18" rx="9" className="learn-move fill-tint-7" />
        <text x="20" y="130" className={label}>A week later: “Did you see broken glass?”</text>
        {([['smashed', GLASS.smashed], ['hit', GLASS.hit]] as const).map(([t, p], i) => <g key={t}><text x="20" y={160 + i * 28} className={small}>{t}</text><rect x="96" y={148 + i * 28} width={p * 8} height="16" rx="8" className={i ? 'fill-tint-5' : 'fill-tint-7'} /><text x={104 + p * 8} y={161 + i * 28} className={small}>{p}% say yes</text></g>)}
      </svg>
      <p className={note}>There was <b>no</b> glass. One word in the question got built into the memory. <span className="text-muted">Numbers from the original study (Loftus and Palmer, 1974).</span></p>
    </div>
  )
}

export function LossLab() {
  const [id, setId] = useState<string>('retrograde')
  const l = LOSS.find((x) => x.id === id)!, X = (y: number) => 30 + y * 23
  return (
    <div className="space-y-3">
      <Chips label="Type of loss" value={id} onChange={setId} options={LOSS.map((x, i) => ({ id: x.id, label: x.id, color: [1, 4, 2][i] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={l.line}><rect x="30" y="66" width="460" height="38" rx="19" className="fill-tint-5" /><rect x={X(l.from)} y="62" width={(l.to - l.from) * 23} height="46" rx="10" className="learn-move fill-surface stroke-tint-12" strokeWidth="4" strokeDasharray="8 7" /><text x={X((l.from + l.to) / 2)} y="91" textAnchor="middle" className={label}>gone</text><path d={`M${X(10)} 44 V126`} strokeWidth="5" className="stroke-tint-7" /><text x={X(10)} y="34" textAnchor="middle" className={label}>injury or illness</text><text x="34" y="144" className={small}>past</text><text x="488" y="144" textAnchor="end" className={small}>afterward</text></svg>
      <p className={note}>{l.line}</p>
    </div>
  )
}

export function LtpSteps({ step }: { step: number }) {
  const say = ['one weak signal: a small answer', 'fires again and again: strong depolarization', 'the magnesium plug pops out, calcium flows in', 'more receptors move into the membrane', 'the same signal, a bigger answer'][step]
  const am = step >= 3 ? [130, 180, 230, 290, 340, 390] : [180, 340], glu = step === 0 || step === 4 ? 5 : 14
  return (
    <Frame say={say} h={312}>
      <path d="M170 0 H350 V60 Q350 92 316 92 H204 Q170 92 170 60 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><text x="364" y="44" className={small}>sender</text>
      {[200, 240, 280, 320].map((x) => <circle key={x} cx={x} cy="62" r="12" className="fill-surface stroke-tint-6" strokeWidth="3" />)}
      {Array.from({ length: glu }, (_, i) => <circle key={i} cx={176 + ((i * 53) % 170)} cy={106 + ((i * 13) % 26)} r="5" className="learn-in fill-tint-6" />)}
      <path d="M60 262 V196 Q60 158 100 158 H420 Q460 158 460 196 V262 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" />
      {am.map((x) => <rect key={x} x={x - 9} y="144" width="18" height="30" rx="5" className="learn-in fill-tint-5" />)}
      <rect x="248" y="142" width="24" height="36" rx="5" className="fill-tint-4" /><circle r="8" cx="260" style={{ transform: step >= 2 ? 'translate(44px, 124px)' : 'translate(0px, 152px)' }} className="learn-move fill-tint-12 stroke-surface" strokeWidth="2" />
      {step === 2 && [[260, 190], [250, 206], [270, 214], [258, 230]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="6" className="learn-in fill-tint-7" />)}
      <text x="70" y="216" className={small}>receiver</text><text x="70" y="248" className={small}>answer:</text><rect x="130" y="236" width={[40, 90, 110, 110, 150][step]} height="14" rx="7" className="learn-move fill-tint-7" />
      <g className={small}><text x="478" y="126" textAnchor="end">orange: NMDA</text><text x="478" y="108" textAnchor="end">green: AMPA</text></g>
    </Frame>
  )
}

export function RoomTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Words recalled out of 30 (mean). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Test in the same condition', 'Test in the other condition'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{ROOM.map((d) => <tr key={d.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{d.id}</th><td className="px-1 py-1.5">{d.same}</td><td className="px-1 py-1.5">{d.other}</td></tr>)}</tbody></table>
    </figure>
  )
}

export function PersonLoop() {
  const [k, setK] = useState('loop')
  const P: Record<string, [string, string]> = { loop: ['phonological loop', 'The inner voice. You repeat a phone number to yourself.'], pad: ['visuospatial sketchpad', 'The inner eye. You picture the way to the kitchen.'], buffer: ['episodic buffer', 'Puts words and pictures into one scene and links it with long-term memory.'], boss: ['central executive', 'The boss: divides attention among the others.'] }
  return (
    <div className="space-y-3">
      <Chips label="Part" value={k} onChange={setK} options={Object.keys(P).map((i, n) => ({ id: i, label: P[i][0], color: [1, 5, 6, 7][n] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={P[k][0]}><path d="M260 60 L110 138 M260 60 V138 M260 60 L410 138" strokeWidth="5" className="stroke-tint-12" />{([['boss', 260, 48, '👩‍💼'], ['loop', 110, 140, '🗣️'], ['buffer', 260, 140, '🎬'], ['pad', 410, 140, '🗺️']] as const).map(([i, x, y, e]) => <g key={i} opacity={i === k ? 1 : 0.4}><circle cx={x} cy={y} r="38" strokeWidth="5" className={`fill-surface ${i === k ? 'stroke-tint-4' : 'stroke-tint-12'}`} /><text x={x} y={y + 12} textAnchor="middle" style={{ fontSize: 32 }}>{e}</text></g>)}<text x="260" y="202" textAnchor="middle" className={label}>{P[k][0]}</text></svg>
      <p className={note}>{P[k][1]} That’s why talking while drawing works, but not two texts at once.</p>
    </div>
  )
}
