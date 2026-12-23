import { useState, type ReactNode } from 'react'
import { DAMAGE, CREWS, typos, UV } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', T: 'fill-tint-5', U: 'fill-tint-4' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Bases = ({ s, y, x0 = 60, skip = [], bar, dy = 0 }: { s: string; y: number; x0?: number; skip?: number[]; bar: string; dy?: number }) => <g>{[...s].map((b, i) => !skip.includes(i) && <g key={i}><rect x={x0 + i * 42 - 21} y={dy > 0 ? y + 32 : y - 12} width="42" height="10" className={bar} />{b !== '_' && <><rect x={x0 + i * 42 - 17} y={y} width="34" height="30" rx="7" className={FILL[b]} /><text x={x0 + i * 42} y={y + 21} textAnchor="middle" className="fill-surface text-[16px] font-bold">{b}</text></>}</g>)}</g>
const Tool = ({ x, y, t, c }: { x: number; y: number; t: string; c: string }) => <g className="learn-in"><rect x={x - t.length * 4.6 - 12} y={y - 17} width={t.length * 9.2 + 24} height="34" rx="17" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>

export function TypoLab() {
  const [p, setP] = useState(true)
  const [m, setM] = useState(true)
  const n = typos(p, m)
  const shown = n < 1 ? 'fewer than 1' : `about ${Math.round(n).toLocaleString('en-US')}`
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center text-sm font-semibold">
        <div className="rounded-2xl bg-tint-1 p-3 text-white dark:text-bg">1. right letter chosen</div>
        <button type="button" aria-pressed={p} onClick={() => setP(!p)} className={`rounded-2xl p-3 ${p ? 'bg-tint-5 text-white dark:text-bg' : 'border-2 border-dashed border-line text-muted'}`}>2. proofread {p ? 'on' : 'off'}</button>
        <button type="button" aria-pressed={m} onClick={() => setM(!m)} className={`rounded-2xl p-3 ${m ? 'bg-tint-2 text-white dark:text-bg' : 'border-2 border-dashed border-line text-muted'}`}>3. mismatch {m ? 'on' : 'off'}</button>
      </div>
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${shown} typos per division`}><text x="260" y="66" textAnchor="middle" className="fill-ink text-[34px] font-bold">{shown}</text><text x="260" y="94" textAnchor="middle" className={small}>typos in 6 billion letters per division</text><rect x="60" y="112" width="400" height="14" rx="7" className="fill-surface" /><rect x="60" y="112" width={Math.max(8, ((Math.log10(n) + 1) / 7) * 400)} height="14" rx="7" className="learn-move fill-tint-7" /></svg>
      <p className={note}>{p && m ? 'All three together: about 1 error in 10 billion letters. Like one typo in several thousand thick books.' : 'Tap the layers on and off. Each one makes it roughly a thousand times better.'} (Orders of magnitude.)</p>
    </div>
  )
}

export function ProofSteps({ step }: { step: number }) {
  const say = ['a wrong letter slips in', 'it doesn’t fit, the polymerase stalls', 'it goes back and bites it off (3′ to 5′)', 'the right one, and on it goes'][step]
  return (
    <Frame say={say} h={270}>
      <Bases s="TACGGATCCT" y={150} bar="fill-tint-12" dy={1} /><g><Bases s={['ATGCT', 'ATGCT', 'ATGC', 'ATGCCTAG'][step]} y={step === 1 ? 110 : 114} bar="fill-tint-1" /></g>
      {step === 1 && <path d="M208 92 l40 40 M248 92 l-40 40" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" opacity=".85" />}
      {step === 2 && <g className="learn-in"><rect x="232" y="36" width="34" height="30" rx="7" className="fill-tint-5" /><text x="249" y="57" textAnchor="middle" className="fill-surface text-[16px] font-bold">T</text><path d="M232 100 Q236 82 244 72 m-13 6 l13 -7 l4 14" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" /></g>}
      <text x="26" y="136" className={small}>5′</text><text x="26" y="172" className={small}>3′</text><Tool x={[330, 330, 330, 440][step]} y={64} t="polymerase" c="fill-tint-1" />
    </Frame>
  )
}

export function MismatchSteps({ step }: { step: number }) {
  const say = ['after copying: G opposite T', 'which one is wrong? the strand without a tag is new', 'a stretch of the new strand is cut out', 'filled in and joined'][step]
  const top = 'ATGCCTGATG', bot = ['TACGGGCTAC', 'TACGGGCTAC', 'TACG__CTAC', 'TACGGACTAC'][step]
  return (
    <Frame say={say} h={270}>
      <Bases s={top} y={96} bar="fill-tint-12" /><Bases s={bot} y={130} skip={step === 2 ? [4, 5] : []} bar="fill-tint-4" dy={1} />
      {step < 2 && <rect x="248" y="78" width="44" height="90" rx="10" fill="none" strokeWidth="4" className="learn-in stroke-tint-7" />}
      {step >= 1 && <g className="learn-in">{[60, 354].map((x) => <g key={x}><path d={`M${x} 84 V64`} strokeWidth="4" className="stroke-tint-5" /><circle cx={x} cy="54" r="13" className="fill-tint-5" /><text x={x} y="58" textAnchor="middle" className="fill-surface text-[11px] font-bold">CH₃</text></g>)}<text x="250" y="50" textAnchor="middle" className={small}>old strand: tagged</text><text x="250" y="198" textAnchor="middle" className={small}>new strand: no tag yet</text></g>}
      {step === 3 && <Tool x={420} y={214} t="ligase" c="fill-tint-5" />}
    </Frame>
  )
}

export function BaseSteps({ step }: { step: number }) {
  const say = ['C has turned into U', 'glycosylase plucks out the base', 'AP endonuclease cuts the backbone', 'polymerase and ligase: C again'][step]
  return (
    <Frame say={say} h={260}>
      <Bases s={['ATGUCTGATG', 'ATG_CTGATG', 'ATG_CTGATG', 'ATGCCTGATG'][step]} y={100} skip={step === 2 ? [3] : []} bar="fill-tint-12" /><Bases s="TACGGACTAC" y={134} bar="fill-tint-12" dy={1} />
      {step === 1 && <g className="learn-in"><rect x="169" y="34" width="34" height="30" rx="7" className="fill-tint-4" /><text x="186" y="55" textAnchor="middle" className="fill-surface text-[16px] font-bold">U</text></g>}
      {step === 1 && <Tool x={300} y={48} t="glycosylase" c="fill-tint-7" />}{step === 2 && <Tool x={290} y={48} t="AP endonuclease" c="fill-tint-2" />}{step === 3 && <Tool x={300} y={48} t="polymerase, ligase" c="fill-tint-5" />}
    </Frame>
  )
}

export function DimerSteps({ step }: { step: number }) {
  const say = ['UV welds two neighboring thymines', 'the helix has a kink, and is found by it', 'two cuts: 12 to 30 letters come out', 'filled in, joined, straight again'][step]
  const bent = step < 2
  return (
    <Frame say={say} h={280}>
      <g><Bases s={bent ? 'GACT' : 'GAC'} y={112} bar="fill-tint-12" />{step >= 2 ? (step === 3 && <g className="learn-in"><Bases s="TTCAG" y={112} x0={186} bar="fill-tint-1" /></g>) : <g>{['T', 'C', 'A', 'G'].map((b, i) => <g key={i} transform={i === 0 ? 'translate(0,-12)' : undefined}><rect x={228 + i * 42 - 21} y="100" width="42" height="10" className="fill-tint-12" /><rect x={228 + i * 42 - 17} y="112" width="34" height="30" rx="7" className={FILL[b]} /><text x={228 + i * 42} y="133" textAnchor="middle" className="fill-surface text-[16px] font-bold">{b}</text></g>)}</g>}<Bases s="CA" y={112} x0={396} bar="fill-tint-12" /></g>
      <Bases s="CTGAAGTCGT" y={150} bar="fill-tint-12" dy={1} />
      {step < 2 && <g className="learn-in"><path d="M186 108 Q207 86 228 98" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-7" />{step === 0 && <path d="M150 20 l26 26 l-12 4 l30 32" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-2" />}</g>}
      {step === 1 && <Tool x={340} y={64} t="scanner proteins" c="fill-tint-2" />}{step === 2 && <g className="learn-in"><g transform="translate(20,-74)"><Bases s="TTCAG" y={112} x0={186} bar="fill-tint-7" /></g></g>}
    </Frame>
  )
}

export function CrewQuiz() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState('')
  const d = DAMAGE[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-7-soft p-5"><p className="text-xs font-semibold text-muted">Emergency call {i + 1} of {DAMAGE.length}</p><p className="mt-1 text-lg text-ink">🚨 {d.name}</p></div>
      <div className="grid grid-cols-2 gap-2">{CREWS.map((c) => <button key={c.id} type="button" aria-pressed={pick === c.id} onClick={() => setPick(c.id)} className={`rounded-2xl border-2 px-3 py-3 font-semibold text-ink ${pick && c.id === d.crew ? 'border-tint-5 bg-tint-5-soft' : pick === c.id ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{c.name}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}>{pick === d.crew ? 'Right crew. ' : 'Wrong crew. '}{d.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % DAMAGE.length); setPick('') }} className="rounded-full bg-tint-7 px-5 py-2 font-semibold text-white dark:text-bg">Next call</button>
    </div>
  )
}

export function UvTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Surviving bacteria in percent. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Strain', 'No UV', '10 J/m²', '20 J/m²'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{UV.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td>{s.d.map((v) => <td key={v} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink">Without UV, mutant B has about 300 times as many new mutations per division as the normal strain. Mutant A has as many as the normal strain.</p>
    </figure>
  )
}
