import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { LOOP, score, strength, TEST, WHICH } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const WhichLab = () => <SortLab label="Case" cards={WHICH} options={['Prophecy', 'Threat', 'Boost']} />

export function ClassSteps({ step }: { step: number }) {
  return (
    <Frame say={['a note says: “Ada is gifted” (it’s made up)', 'more smiles, more time, harder tasks', 'Ada tries more, asks more', 'Ada’s marks rise', '“I knew it from the start!”'][step]} h={290}>
      <Person x={110} y={190} c="fill-tint-2" s={2} /><text x="110" y="252" textAnchor="middle" className={small}>teacher</text><Person x={400} y={200} c="fill-tint-4" s={1.5 + step * 0.1} /><text x="400" y="252" textAnchor="middle" className={small}>Ada</text>
      <g opacity={step === 0 || step === 4 ? 1 : 0.4}><rect x="40" y="26" width="140" height="56" rx="18" className="fill-tint-6-soft" /><text x="110" y="60" textAnchor="middle" className={label}>{step === 4 ? '“I knew it!”' : '“gifted”'}</text></g>
      {step === 1 && <g className="learn-in"><path d="M176 160 H330 m-15 -12 l15 12 l-15 12" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-5" /><text x="252" y="140" textAnchor="middle" style={{ fontSize: 30 }}>😊 ⏳ 📚</text></g>}
      {step === 2 && <text x="400" y="100" textAnchor="middle" className="learn-in" style={{ fontSize: 44 }}>🙋 💡</text>}
      {step >= 3 && <g className="learn-in">{[24, 40, 62, 88].map((v, i) => <rect key={i} x={218 + i * 28} y={200 - v} width="20" height={v} rx="6" className="fill-tint-5" />)}</g>}
      {step === 4 && <path d="M330 96 Q256 30 192 52 m16 -11 l-16 11 l17 10" fill="none" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" />}
    </Frame>
  )
}

export function LoopLab() {
  const [n, setN] = useState(0), [cut, setCut] = useState('-1')
  const c = +cut, x = strength(n, c), P = [[260, 44], [410, 120], [260, 196], [110, 120]] as const
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Belief ${x} of 100`}>
        {['M330 52 Q392 58 404 88', 'M404 152 Q392 184 334 190', 'M186 190 Q128 184 116 152', 'M116 88 Q128 58 190 52'].map((d, i) => <path key={i} d={d} fill="none" strokeWidth={c === i ? 3 : 4 + x / 14} strokeDasharray={c === i ? '4 9' : undefined} className={`learn-move ${c === i ? 'stroke-tint-12' : 'stroke-tint-7'}`} />)}
        {LOOP.map((t, i) => <g key={t}><rect x={P[i][0] - 72} y={P[i][1] - 22} width="144" height="44" rx="16" className={['fill-tint-2', 'fill-tint-4', 'fill-tint-1', 'fill-tint-7'][i]} /><text x={P[i][0]} y={P[i][1] + 5} textAnchor="middle" className={mark}>{t}</text></g>)}
        <text x="260" y="116" textAnchor="middle" className="fill-ink text-[24px] font-bold">{x}</text><text x="260" y="138" textAnchor="middle" className={small}>strength of the belief</text>{c >= 0 && <text x={[380, 380, 140, 140][c]} y={[62, 194, 194, 62][c]} textAnchor="middle" style={{ fontSize: 28 }}>✂️</text>}
      </svg>
      <Slider label="Rounds" value={n} min={0} max={5} step={1} onChange={setN} color={7} />
      <Chips label="Where to cut" value={cut} onChange={(v) => { setCut(v); setN(0) }} options={[{ id: '-1', label: 'don’t cut', color: 7 }, { id: '0', label: 'act fairly anyway', color: 4 }, { id: '2', label: 'ask: what did I add?', color: 5 }, { id: '3', label: 'look for counterexamples', color: 1 }]} />
      <p className={note}>{c < 0 ? (n === 0 ? 'A false belief, still weak. Let it turn.' : 'Every round supplies “proof”, and the belief gets stronger.') : n === 0 ? 'Cut. Now let it turn.' : 'The loop is broken: no new proof, and the belief fades.'} <span className="text-muted">A simple model.</span></p>
    </div>
  )
}

export function WorryLab() {
  const [w, setW] = useState(0), [k, setK] = useState('hard')
  const x = score(w, k === 'hard')
  return (
    <div className="space-y-3">
      <Chips label="Task" value={k} onChange={setK} options={[{ id: 'hard', label: 'hard task', color: 7 }, { id: 'easy', label: 'easy task', color: 5 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Score ${x}`}>{[0, 1, 2, 3].map((i) => { const bad = i >= 4 - w, used = !bad && (k === 'hard' || i === 0); return <g key={i}><rect x={20 + i * 88} y="30" width="78" height="78" rx="18" className={bad ? 'fill-tint-7' : used ? 'fill-tint-5' : 'fill-tint-12-soft'} /><text x={59 + i * 88} y="80" textAnchor="middle" style={{ fontSize: 34 }}>{bad ? '😟' : used ? '🧮' : ''}</text></g> })}<text x="194" y="142" textAnchor="middle" className={small}>places in working memory</text><text x="444" y="84" textAnchor="middle" className="fill-ink text-[34px] font-bold">{x}</text><text x="444" y="108" textAnchor="middle" className={small}>score</text></svg>
      <Slider label="“What if I confirm it?”" value={w} min={0} max={3} step={1} onChange={setW} color={7} />
      <p className={note}>{w === 0 ? 'All places are free for the task.' : k === 'hard' ? 'Worry takes up places that the task needs. Ability is the same, performance falls.' : 'An easy task still fits. That’s why the threat shows mainly with hard ones.'} <span className="text-muted">A simplified drawing: working memory holds more than four small things (6B.4), but a hard task uses up its room.</span></p>
    </div>
  )
}

export function TestTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean score, 0 to 100. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Told: the test…', 'Score'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{TEST.map((t) => <tr key={t.g + t.said} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.g}</th><td className="px-1 py-1.5">{t.said}</td><td className="px-1 py-1.5">{t.x}</td></tr>)}</tbody></table>
    </figure>
  )
}
