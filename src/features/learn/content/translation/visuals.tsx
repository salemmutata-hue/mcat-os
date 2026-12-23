import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { ACIDS, CODONS, cost, CYCLE, DRUGS, EXTRACT, PTM } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const FILL: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', U: 'fill-tint-4' }
const ACID = ['fill-tint-2', 'fill-tint-3', 'fill-tint-5']
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function ChargeSteps({ step }: { step: number }) {
  const say = ['the synthetase takes amino acid and ATP', 'the amino acid is activated with AMP', 'the matching tRNA docks', 'charged: amino acid on the 3′ end'][step]
  return (
    <Frame say={say} h={300}>
      <path d="M150 60 Q80 60 80 150 Q80 236 170 238 Q260 238 262 176 L214 158 L262 120 Q246 60 150 60 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><text x="140" y="222" textAnchor="middle" className={small}>synthetase</text>
      <g className="learn-move" style={{ transform: step >= 3 ? 'translate(222px, -52px)' : undefined }}><circle cx="150" cy="112" r="24" className="fill-tint-3" /><text x="150" y="117" textAnchor="middle" className={mark}>Ala</text></g>
      {step === 0 && <g className="learn-in">{[132, 162, 192].map((x) => <g key={x}><circle cx={x} cy="168" r="15" className="fill-tint-4" /><text x={x} y="173" textAnchor="middle" className={mark}>P</text></g>)}<text x="108" y="173" textAnchor="middle" className={label}>A</text></g>}
      {(step === 1 || step === 2) && <g className="learn-in"><circle cx="162" cy="150" r="15" className="fill-tint-4" /><text x="162" y="155" textAnchor="middle" className={mark}>P</text><text x="140" y="156" textAnchor="middle" className={label}>A</text></g>}{step === 1 && <g className="learn-in">{[330, 362].map((x) => <g key={x}><circle cx={x} cy="100" r="15" className="fill-tint-4" /><text x={x} y="105" textAnchor="middle" className={mark}>P</text></g>)}<text x="346" y="138" textAnchor="middle" className={small}>two bonds spent</text></g>}
      {step >= 2 && <g className="learn-in"><Line d="M372 84 V110 Q316 88 316 126 Q316 160 366 138 V176 Q346 206 376 208 Q406 206 386 176 V138 Q436 160 436 126 Q436 88 386 110 V100" c="stroke-tint-5" w={8} />{[['C', 356], ['G', 376], ['A', 396]].map(([b, x]) => <g key={x}><rect x={(x as number) - 9} y="212" width="18" height="20" rx="4" className={FILL[b as string]} /><text x={x} y="227" textAnchor="middle" className="fill-surface text-[12px] font-bold">{b}</text></g>)}<text x="376" y="254" textAnchor="middle" className={small}>anticodon 3′-CGA-5′</text></g>}
    </Frame>
  )
}

export function CycleLab() {
  const [i, setI] = useState(0)
  const s = CYCLE[i]
  const X = { E: 122, P: 218, A: 314 }
  const codonX = (k: number) => 218 + (k - s.shift) * 96
  const tRNA = (site: 'E' | 'P' | 'A', n: number) => <g key={n} className="learn-move" style={{ transform: `translateX(${X[site]}px)` }}><Line d="M0 192 V130" c={['stroke-tint-2', 'stroke-tint-3', 'stroke-tint-5'][n - 1]} w={12} /><path d="M-16 196 h32" strokeWidth="9" strokeLinecap="round" className={['stroke-tint-2', 'stroke-tint-3', 'stroke-tint-5'][n - 1]} />{site === 'A' && s.chain < n && <><circle cy="110" r="21" className={ACID[n - 1]} /><text y="115" textAnchor="middle" className={mark}>{ACIDS[n - 1]}</text></>}</g>
  const holder = s.chain ? (s.A === s.chain ? 'A' : 'P') : null
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={s.say}>
        <path d="M66 172 Q56 58 218 52 Q380 58 370 172 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><path d="M66 208 H370 Q374 262 218 262 Q62 262 66 208 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />
        {(['E', 'P', 'A'] as const).map((k) => <text key={k} x={X[k]} y="248" textAnchor="middle" className="fill-tint-1 text-[20px] font-bold">{k}</text>)}
        <text x="16" y="216" className={small}>5′</text>{CODONS.map((c, k) => <g key={k} className="learn-move" style={{ transform: `translateX(${codonX(k)}px)` }}>{[...c].map((b, j) => <g key={j}><rect x={(j - 1) * 28 - 13} y="200" width="26" height="24" rx="6" className={FILL[b]} /><text x={(j - 1) * 28} y="217" textAnchor="middle" className="fill-surface text-[14px] font-bold">{b}</text></g>)}</g>)}
        {(['E', 'P', 'A'] as const).map((k) => typeof s[k] === 'number' ? tRNA(k, s[k] as number) : null)}
        {s.A === 'RF' && <g className="learn-in"><rect x="284" y="120" width="60" height="74" rx="18" className="fill-tint-7" /><text x="314" y="162" textAnchor="middle" className={mark}>stop!</text></g>}
        {holder ? Array.from({ length: s.chain }, (_, k) => { const n = s.chain - k; const y = 110 - k * 40; return <g key={n}>{k > 0 && <path d={`M${X[holder]} ${y + 18} v6`} strokeWidth="6" className="stroke-ink" />}<circle cx={X[holder]} cy={y} r="21" className={ACID[n - 1]} /><text x={X[holder]} y={y + 5} textAnchor="middle" className={mark}>{ACIDS[n - 1]}</text></g> }) : <g className="learn-in">{ACIDS.map((a, k) => <g key={a}>{k > 0 && <path d={`M${376 + k * 48} 40 h-8`} strokeWidth="6" className="stroke-ink" />}<circle cx={394 + k * 48} cy="40" r="20" className={ACID[k]} /><text x={394 + k * 48} y="45" textAnchor="middle" className={mark}>{a}</text></g>)}<text x="442" y="82" textAnchor="middle" className={small}>N end first</text></g>}
        <text x="446" y="130" textAnchor="middle" className={small}>GTP spent</text><text x="446" y="162" textAnchor="middle" className="fill-ink text-[28px] font-bold">{s.gtp}</text>
      </svg>
      <div className="flex gap-2"><button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} className="rounded-full border-2 border-line px-5 py-2 font-semibold text-ink disabled:opacity-40">Back one</button><button type="button" onClick={() => setI((i + 1) % CYCLE.length)} className="flex-1 rounded-full bg-tint-1 px-5 py-2 font-semibold text-white dark:text-bg">{i === CYCLE.length - 1 ? 'Again from the start' : 'Go on'}</button></div>
      <p className={note}>{s.say}</p>
    </div>
  )
}

export function CostLab() {
  const [n, setN] = useState(100)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={`${cost(n)} high-energy bonds`}><text x="260" y="58" textAnchor="middle" className="fill-ink text-[34px] font-bold">{cost(n)}</text><text x="260" y="84" textAnchor="middle" className={small}>high-energy bonds</text><rect x="60" y="100" width={cost(n) / 10} height="14" className="learn-move fill-tint-4" /><rect x={60 + cost(n) / 10} y="100" width={cost(n) / 10} height="14" className="learn-move fill-tint-1" /></svg>
      <Slider label="Amino acids" value={n} min={10} max={400} step={10} onChange={setN} color={4} />
      <p className={note}>4 per amino acid: 2 to charge the tRNA (ATP to AMP), 1 GTP for entering at A, 1 GTP for moving on. Protein is the most expensive thing a cell makes.</p>
    </div>
  )
}

export function DrugLab() {
  const [id, setId] = useState('tetra')
  const d = DRUGS.find((x) => x.id === id)!
  const at = { tetra: [342, 160], chlor: [264, 118], macro: [218, 44], strep: [218, 232] }[id]!
  return (
    <div className="space-y-3">
      <Chips label="Antibiotic" value={id} onChange={setId} options={DRUGS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={`${d.name} ${d.blocks}`}><path d="M66 172 Q56 48 196 44 V96 H240 V44 Q380 48 370 172 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><path d="M66 194 H370 Q374 256 218 256 Q62 256 66 194 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><Line d="M20 184 H416" c="stroke-tint-4" />{[['E', 122], ['P', 218], ['A', 314]].map(([k, x]) => <text key={k} x={x} y="150" textAnchor="middle" className="fill-tint-1 text-[22px] font-bold">{k}</text>)}<text x="388" y="80" className={small}>50S</text><text x="388" y="240" className={small}>30S</text><text x="218" y="32" textAnchor="middle" className={small}>exit tunnel</text><g key={id} className="learn-in"><circle cx={at[0]} cy={at[1]} r="22" className="fill-tint-7" /><path d={`M${at[0] - 9} ${at[1] - 9} l18 18 m0 -18 l-18 18`} strokeWidth="6" strokeLinecap="round" className="stroke-surface" /></g></svg>
      <p className={note}><strong>{d.name}</strong> {d.blocks}. Our 80S ribosomes are shaped differently, so they are largely spared. Those in our mitochondria resemble the bacterial ones, which explains some side effects.</p>
    </div>
  )
}

export function SignalSteps({ step }: { step: number }) {
  const say = ['the start of the chain: a greasy signal', 'SRP grabs it, translation pauses', 'docked at the rough ER, the chain threads in', 'the signal is cut off, the protein folds inside'][step]
  const y = step >= 2 ? 128 : 74
  return (
    <Frame say={say} h={310}>
      <path d="M20 178 H232 M288 178 H500" strokeWidth="16" className="stroke-tint-6" /><rect x="236" y="162" width="48" height="34" rx="10" className="fill-tint-6" opacity=".6" /><text x="60" y="270" className={small}>inside the ER</text><text x="60" y="30" className={small}>cytosol</text>
      <g className="learn-move" style={{ transform: `translate(${step >= 2 ? 260 : 220}px, ${y}px)` }}><ellipse cx="0" cy="-22" rx="52" ry="24" className="fill-tint-1" /><ellipse cx="0" cy="12" rx="60" ry="28" className="fill-tint-1" opacity=".8" /><path d="M-90 -6 H96" strokeWidth="6" className="stroke-tint-4" /></g>
      {step < 2 && <g className="learn-in"><Line d="M262 98 Q286 128 314 116" c="stroke-tint-5" /><Line d="M314 116 Q340 104 352 118" c="stroke-tint-7" w={13} /></g>}{step === 1 && <g className="learn-in"><circle cx="362" cy="118" r="28" className="fill-tint-2" opacity=".85" /><text x="362" y="123" textAnchor="middle" className={mark}>SRP</text></g>}
      {step === 2 && <g className="learn-in"><Line d="M260 160 V214 Q262 236 286 228" c="stroke-tint-5" /><Line d="M286 228 Q304 220 314 236" c="stroke-tint-7" w={13} /></g>}
      {step === 3 && <g className="learn-in"><Line d="M260 212 q-26 10 -8 26 q30 8 20 -14 q26 -12 34 8 q-4 26 -30 24" c="stroke-tint-5" /><Line d="M380 236 q18 -14 32 2" c="stroke-tint-7" w={13} /><text x="396" y="214" textAnchor="middle" className={small}>signal, cut off</text></g>}
    </Frame>
  )
}

export function PtmLab() {
  const [id, setId] = useState('phos')
  const p = PTM.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Change" value={id} onChange={setId} options={PTM.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={p.name}><Line d="M120 100 q20 -56 56 -26 q34 30 60 -10 q30 -34 58 6 q22 36 60 6 q34 -24 50 24" c="stroke-tint-12" w={16} />{id === 'cut' ? <path d="M250 20 L272 104 M290 24 L262 104" strokeWidth="8" strokeLinecap="round" className="learn-in stroke-tint-1" /> : id === 'ss' ? <path d="M176 78 Q236 150 320 84" fill="none" strokeWidth="8" strokeDasharray="12 7" className="learn-in stroke-tint-2" /> : <g key={id} className="learn-in"><path d="M262 58 V36" strokeWidth="6" className="stroke-ink" /><circle cx="262" cy="28" r="20" className={{ phos: 'fill-tint-4', glyco: 'fill-tint-5', lipid: 'fill-tint-6', ubi: 'fill-tint-7' }[id]} />{id === 'ubi' && [306, 350].map((x) => <circle key={x} cx={x} cy="28" r="20" className="fill-tint-7" />)}{id === 'lipid' && <Line d="M280 28 l16 -10 l16 14 l16 -14 l16 14 l16 -10" c="stroke-tint-6" w={6} />}{id === 'glyco' && [[296, 14], [300, 42]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="11" className="fill-tint-5" />)}</g>}<text x="260" y="156" textAnchor="middle" className={label}>{p.name}: {p.on}</text></svg>
      <p className={note}>{p.effect}</p>
    </div>
  )
}

export function ExtractTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Protein made in extracts, in percent of the control. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Ribosomes from', 'Without X', 'With X'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{EXTRACT.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.none}</td><td className="px-1 py-1.5">{s.x}</td></tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink">In bacterial ribosomes with X the researchers find the first two amino acids linked, on a tRNA that stays in the A site.</p>
    </figure>
  )
}
