import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { AA, anticodon, classify, codon, ORDER, synonyms, SYNTH, translate } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', U: 'fill-tint-4', T: 'fill-tint-5' }
const TINT: Record<string, number> = { A: 7, G: 1, C: 6, U: 4 }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Letters = ({ s, x0, y, d = 32 }: { s: string; x0: number; y: number; d?: number }) => <>{[...s].map((b, i) => <g key={i}><rect x={x0 + i * d - 14} y={y - 15} width="28" height="30" rx="7" className={FILL[b]} /><text x={x0 + i * d} y={y + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">{b}</text></g>)}</>

export function DogmaSteps({ step }: { step: number }) {
  const say = ['DNA: the archive in the nucleus', 'transcription: a working copy, mRNA', 'translation: three letters, one amino acid', 'the protein does the work'][step]
  return (
    <Frame say={say} h={310}>
      <text x="30" y="34" className={small}>DNA</text><Letters s="ATGCACTGG" x0={132} y={30} /><Letters s="TACGTGACC" x0={132} y={64} />
      {step >= 1 && <g className="learn-in"><path d="M260 86 V112 m-10 -10 l10 11 l10 -11" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" /><text x="30" y="142" className={small}>mRNA</text><Letters s="AUGCACUGG" x0={132} y={136} /></g>}
      {step >= 2 && <g className="learn-in">{[0, 1, 2].map((i) => <path key={i} d={`M${120 + i * 96} 162 h88`} strokeWidth="4" strokeLinecap="round" className="stroke-ink" />)}{['Met', 'His', 'Trp'].map((a, i) => <g key={a}>{i > 0 && <path d={`M${164 + i * 96 - 70} 214 h44`} strokeWidth="7" className="stroke-ink" />}<circle cx={164 + i * 96} cy="214" r="27" className={['fill-tint-2', 'fill-tint-3', 'fill-tint-5'][i]} /><text x={164 + i * 96} y="219" textAnchor="middle" className={mark}>{a}</text></g>)}<text x="24" y="219" className={small}>protein</text></g>}
      {step >= 3 && <text x="450" y="226" textAnchor="middle" className="learn-in text-[40px]">⚙️</text>}
    </Frame>
  )
}

export function WordLab() {
  const [n, setN] = useState(2)
  const w = 4 ** n
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${w} words`}><text x="260" y="66" textAnchor="middle" className="fill-ink text-[32px] font-bold">4{['', '¹', '²', '³', '⁴'][n]} = {w} words</text><rect x="60" y="92" width="400" height="22" rx="10" className="fill-surface" /><rect x="60" y="92" width={Math.min(400, w * 4)} height="22" rx="10" className={`learn-move ${w >= 20 ? 'fill-tint-5' : 'fill-tint-7'}`} /><path d="M140 84 V124" strokeWidth="4" className="stroke-ink" /><text x="140" y="146" textAnchor="middle" className={small}>20 amino acids</text></svg>
      <Slider label="Letters per word" value={n} min={1} max={4} step={1} onChange={setN} color={4} />
      <p className={note}>{w < 20 ? 'Too few words for 20 amino acids.' : n === 3 ? 'Enough, with room to spare: 61 words for 20 amino acids, 3 for “stop”.' : 'It would work, but wastes letters.'}</p>
    </div>
  )
}

export function CodonLab() {
  const [c, setC] = useState('CAU')
  const a = codon(c)
  const syn = synonyms(c)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((p) => <div key={p} className="grid grid-cols-2 gap-1.5 rounded-2xl bg-surface-2 p-2">{ORDER.map((b) => <button key={b} type="button" aria-label={`Position ${p + 1}: ${b}`} aria-pressed={c[p] === b} onClick={() => setC(c.slice(0, p) + b + c.slice(p + 1))} className={`h-11 rounded-xl font-bold ${c[p] === b ? `text-white dark:text-bg ${{ 7: 'bg-tint-7', 1: 'bg-tint-1', 6: 'bg-tint-6', 4: 'bg-tint-4' }[TINT[b]]}` : 'bg-surface text-ink'}`}>{b}</button>)}</div>)}</div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${c} means ${AA[a]}`}>
        <text x="40" y="146" className={small}>mRNA 5′</text><Letters s={c} x0={150} y={140} d={40} /><text x="258" y="146" className={small}>3′</text>
        {a !== '*' && <><text x="22" y="104" className={small}>anticodon 3′</text><Letters s={[...anticodon(c)].reverse().join('')} x0={150} y={98} d={40} /><text x="258" y="104" className={small}>5′</text><path d="M190 82 V52" strokeWidth="6" className="stroke-ink" /></>}
        <circle cx="190" cy="34" r="29" className={a === '*' ? 'fill-tint-7' : 'fill-tint-2'} /><text x="190" y="39" textAnchor="middle" className={mark}>{AA[a]}</text>
        <text x="400" y="50" textAnchor="middle" className={small}>same meaning:</text>{syn.map((s, i) => <text key={s} x={syn.length > 3 ? 360 + (i % 2) * 80 : 400} y={78 + (syn.length > 3 ? Math.floor(i / 2) : i) * 26} textAnchor="middle" className={label}>{s}</text>)}
      </svg>
      <p className={note}>{a === '*' ? 'A stop codon: no tRNA fits. A release factor comes instead.' : c === 'AUG' ? 'The start codon, and the only word for methionine.' : syn.length === 1 ? 'Only one word: tryptophan (UGG) and methionine are the exceptions.' : `${syn.length} words for ${AA[a]}. Usually only the THIRD letter differs.`} {a !== '*' && <>Anticodon written properly: <strong>5′-{anticodon(c)}-3′</strong>.</>}</p>
    </div>
  )
}

const WILD = 'AUGGAGUACCCAAAAUGA'
const SAY = { none: 'The original. Tap a letter to change it.', silent: 'SILENT: another codon, same amino acid. Nobody notices.', missense: 'MISSENSE: one amino acid is exchanged. Harmless or serious, depending on where.', 'start lost': 'START LOST: the ribosome finds no AUG here. Usually no normal protein is made.', 'stop lost': 'STOP LOST: the ribosome reads on, the protein gets a tail.', nonsense: 'NONSENSE: a stop too early. The protein is cut short.', frameshift: 'FRAMESHIFT: from here on every word is read wrongly.', 'in frame': 'Three letters more or fewer: the reading frame stays, one amino acid too many or missing.' }
export function BreakLab() {
  const [m, setM] = useState(WILD)
  const [i, setI] = useState(5)
  const prot = translate(m)
  const kind = classify(WILD, m)
  const j = Math.min(i, m.length - 1)
  const next = ORDER[(ORDER.indexOf(m[j]) + 1) % 4]
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-3 gap-y-2 rounded-3xl bg-surface-2 p-3">{Array.from({ length: Math.ceil(m.length / 3) }, (_, w) => { const a = prot[w]; return <div key={w} className="text-center"><div className="flex gap-0.5">{[...m.slice(w * 3, w * 3 + 3)].map((b, k) => { const p = w * 3 + k; return <button key={k} type="button" aria-label={`Letter ${p + 1}: ${b}`} aria-pressed={p === j} onClick={() => setI(p)} className={`h-10 w-7 rounded-lg text-sm font-bold text-white dark:text-bg ${{ A: 'bg-tint-7', G: 'bg-tint-1', C: 'bg-tint-6', U: 'bg-tint-4' }[b]} ${p === j ? 'ring-4 ring-ink' : ''}`}>{b}</button> })}</div><p className="mt-1 text-sm font-semibold text-ink">{a ? AA[a] : '–'}</p></div> })}</div>
      <div className="flex flex-wrap gap-2">{([['Swap to ' + next, () => setM(m.slice(0, j) + next + m.slice(j + 1))], ['Insert C here', () => m.length < 24 && setM(m.slice(0, j) + 'C' + m.slice(j))], ['Delete it', () => m.length > 9 && setM(m.slice(0, j) + m.slice(j + 1))], ['Reset', () => { setM(WILD); setI(5) }]] as [string, () => void][]).map(([t, f], k) => <button key={k} type="button" onClick={f} className={`rounded-full px-4 py-2 text-sm font-semibold ${k === 3 ? 'border-2 border-line text-ink' : 'bg-tint-2 text-white dark:text-bg'}`}>{t}</button>)}</div>
      <p className={note}>{SAY[kind]}</p>
    </div>
  )
}

export function SickleSteps({ step }: { step: number }) {
  const say = ['the usual β-globin', 'one letter: A becomes U', 'Glu (charged) becomes Val (greasy)', 'without O₂ the hemoglobins stick into fibers'][step]
  return (
    <Frame say={say} h={280}>
      <Letters s={step === 0 ? 'CCUGAGGAG' : 'CCUGUGGAG'} x0={80} y={50} d={38} />{step >= 1 && <rect x="212" y="28" width="40" height="44" rx="10" fill="none" strokeWidth="4" className="learn-in stroke-ink" />}
      {['Pro', step >= 2 ? 'Val' : 'Glu', 'Glu'].map((a, i) => <g key={i}><circle cx={118 + i * 114} cy="116" r="28" className={a === 'Val' ? 'fill-tint-7' : ['fill-tint-2', 'fill-tint-5', 'fill-tint-5'][i]} /><text x={118 + i * 114} y="121" textAnchor="middle" className={mark}>{step === 1 && i === 1 ? '?' : a}</text></g>)}
      {step < 3 ? <ellipse cx="450" cy="190" rx="46" ry="46" className="fill-tint-7" /> : <path d="M392 214 Q440 130 506 176 Q446 172 420 226 Q400 236 392 214 Z" className="learn-in fill-tint-7" />}<text x="450" y="254" textAnchor="middle" className={small}>red blood cell</text>
      {step >= 3 && <g className="learn-in">{[0, 1, 2, 3, 4].map((i) => <g key={i}><circle cx={90 + i * 54} cy={194 + (i % 2) * 8} r="25" className="fill-tint-3" /><circle cx={117 + i * 54} cy="198" r="7" className="fill-tint-6" /></g>)}</g>}
    </Frame>
  )
}

export function SynthTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Synthetic RNA and what was made from it (results of the classic experiments).</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['RNA', 'Protein'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{SYNTH.map((s) => <tr key={s.rna} className="border-b border-line/60"><td className="px-1 py-1.5">{s.rna}</td><td className="px-1 py-1.5">{s.made}</td></tr>)}</tbody></table>
    </figure>
  )
}
