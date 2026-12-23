import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { BANDS, EXONS, GENE, RNAS, spliced, transcribe } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', U: 'fill-tint-4', T: 'fill-tint-5' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function TranscribeSteps({ step }: { step: number }) {
  const say = ['a gene with its promoter', 'polymerase finds the promoter', 'it opens the helix, no primer needed', 'RNA grows 5′ to 3′', 'at the terminator all let go'][step]
  const px = [0, 118, 176, 330, 470][step]
  const open = step === 2 || step === 3
  return (
    <Frame say={say} h={270}>
      {open ? <><Line d={`M20 90 H${px - 66} Q${px - 40} 60 ${px} 60 Q${px + 40} 60 ${px + 62} 90 H500`} c="stroke-tint-1" /><Line d={`M20 108 H${px - 66} Q${px - 40} 138 ${px} 138 Q${px + 40} 138 ${px + 62} 108 H500`} c="stroke-tint-12" /></> : <><Line d="M20 90 H500" c="stroke-tint-1" /><Line d="M20 108 H500" c="stroke-tint-12" /></>}
      <rect x="82" y="150" width="76" height="24" rx="8" className="fill-tint-6" /><text x="120" y="167" textAnchor="middle" className="fill-surface text-[13px] font-bold">promoter</text><rect x="426" y="150" width="82" height="24" rx="8" className="fill-tint-12" /><text x="467" y="167" textAnchor="middle" className="fill-surface text-[13px] font-bold">terminator</text>
      {step >= 1 && step < 4 && <g className="learn-move"><ellipse cx={px} cy="99" rx="62" ry="54" className="fill-tint-2" opacity=".35" /><text x={px} y="34" textAnchor="middle" className={label}>RNA polymerase</text></g>}
      {step === 2 && <Line d="M166 124 H192" c="learn-in stroke-tint-4" w={8} />}{step === 3 && <><Line d="M348 124 H296 Q250 126 224 190 H186" c="learn-in stroke-tint-4" w={8} /><text x="168" y="196" textAnchor="middle" className={small}>5′</text></>}
      {step === 4 && <g className="learn-in"><Line d="M130 212 H400" c="stroke-tint-4" w={8} /><text x="112" y="217" textAnchor="middle" className={small}>5′</text><text x="418" y="217" textAnchor="middle" className={small}>3′</text><text x="265" y="202" textAnchor="middle" className={small}>finished RNA</text></g>}
      {step < 1 && <><text x="260" y="78" textAnchor="middle" className={small}>coding strand (blue)</text><text x="290" y="132" textAnchor="middle" className={small}>template strand (gray)</text></>}
    </Frame>
  )
}

const CODING = 'ATGCACTGGA'
const TEMPLATE = 'TACGTGACCT'
export function StrandLab() {
  const [n, setN] = useState(0)
  const [bad, setBad] = useState(false)
  const rna = transcribe([...TEMPLATE].reverse().join(''))
  const done = n === rna.length
  const row = (s: string, y: number, l: string, r: string) => <><text x="22" y={y + 6} textAnchor="middle" className={small}>{l}</text>{[...s].map((b, i) => <g key={i}><rect x={44 + i * 43} y={y - 16} width="36" height="32" rx="8" className={FILL[b]} /><text x={62 + i * 43} y={y + 6} textAnchor="middle" className="fill-surface text-[16px] font-bold">{b}</text></g>)}<text x="492" y={y + 6} textAnchor="middle" className={small}>{r}</text></>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label="Transcribe the template"><text x="44" y="18" className={small}>coding strand</text>{row(CODING, 40, '5′', '3′')}<text x="44" y="84" className={small}>template strand: read this one</text>{row(TEMPLATE, 106, '3′', '5′')}<text x="44" y="150" className={small}>RNA</text>{row(rna.slice(0, n), 172, '5′', '')}</svg>
      <div className="flex gap-2">{['A', 'U', 'G', 'C'].map((b) => <button key={b} type="button" aria-label={`Add ${b}`} onClick={() => { if (done) return; if (rna[n] === b) { setN(n + 1); setBad(false) } else setBad(true) }} className={`h-12 flex-1 rounded-2xl text-lg font-bold text-white dark:text-bg ${{ A: 'bg-tint-7', U: 'bg-tint-4', G: 'bg-tint-1', C: 'bg-tint-6' }[b]}`}>{b}</button>)}</div>
      <p className={note}>{done ? 'Compare the RNA with the CODING strand: the same, only U in place of T. That is the shortcut for the exam.' : bad ? 'Not that one. Opposite A in the template goes U.' : `Read the template: opposite ${TEMPLATE[n]} goes…`}</p>
    </div>
  )
}

export function RnaLab() {
  const [id, setId] = useState('m')
  const r = RNAS.find((x) => x.id === id)!
  const shape = { m: 'M40 80 q30 -34 60 0 t60 0 t60 0 t60 0 t60 0 t60 0', t: 'M250 24 V66 Q196 40 196 82 Q196 118 250 92 V128 Q228 160 260 162 Q292 160 270 128 V92 Q324 118 324 82 Q324 40 270 66 V18', r: 'M150 90 q0 -60 56 -46 q20 -30 50 0 q40 -26 60 14 q50 0 40 46 q0 46 -56 36 q-26 30 -60 4 q-50 20 -64 -20 q-26 -8 -26 -34', sn: 'M200 130 V60 q24 -40 48 0 V130 q30 26 50 -6 V70 q22 -34 40 0 V130', mi: 'M200 90 q14 -20 28 0 t28 0 t28 0 t28 0' }[id]!
  return (
    <div className="space-y-3">
      <Chips label="RNA" value={id} onChange={setId} options={RNAS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={r.name}><g key={id} className="learn-in"><Line d={shape} c={{ m: 'stroke-tint-4', t: 'stroke-tint-5', r: 'stroke-tint-1', sn: 'stroke-tint-2', mi: 'stroke-tint-7' }[id]!} w={8} />{id === 't' && <><circle cx="284" cy="16" r="13" className="fill-tint-2" /><text x="306" y="22" className={small}>3′ end: amino acid</text><text x="300" y="166" className={small}>anticodon</text></>}</g></svg>
      <div className={note}><p><strong>{r.job}</strong></p><p>{r.share} Made by: {r.pol}.</p></div>
    </div>
  )
}

const X = { e1: 20, i1: 110, e2: 210, i2: 290, e3: 390 }
export function ProcessSteps({ step }: { step: number }) {
  const say = ['pre-mRNA: exons and introns', '5′ end: a cap', '3′ end: a tail of A’s', 'introns out, exons joined', 'finished: out to the ribosome'][step]
  const cut = step >= 3
  const sh = cut ? [90, 0, 0, 0, -90] : [0, 0, 0, 0, 0]
  const ex = (x: number, n: string, c: string, d: number) => <g key={n} className="learn-move" style={{ transform: `translateX(${d}px)` }}><rect x={x} y="90" width={x === 210 ? 80 : 90} height="38" className={c} /><text x={x + (x === 210 ? 40 : 45)} y="114" textAnchor="middle" className={mark}>exon {n}</text></g>
  return (
    <Frame say={say} h={260}>
      {!cut && <>{[[X.i1, 100], [X.i2, 100]].map(([x, w], i) => <g key={x}><rect x={x} y="100" width={w} height="18" className="fill-tint-12" opacity=".6" /><text x={x + w / 2} y="84" textAnchor="middle" className={small}>intron {i + 1}</text></g>)}</>}
      {ex(X.e1, '1', 'fill-tint-1', cut ? 100 : 0)}{ex(X.e2, '2', 'fill-tint-5', 0)}{ex(X.e3, '3', 'fill-tint-2', cut ? -100 : 0)}
      {step >= 1 && <g className="learn-in"><g className="learn-move" style={{ transform: `translateX(${sh[0] + (cut ? 10 : 0)}px)` }}><circle cx="16" cy="109" r="14" className="fill-tint-7" /><text x="34" y="156" textAnchor="middle" className={small}>cap (m⁷G)</text></g></g>}
      {step >= 2 && <g className="learn-in"><g className="learn-move" style={{ transform: `translateX(${cut ? -100 : 0}px)` }}><text x="482" y="115" className="fill-tint-4 text-[14px] font-bold">AAA</text><text x="470" y="156" textAnchor="middle" className={small}>poly-A tail</text></g></g>}
      {step === 3 && [150, 360].map((x) => <path key={x} d={`M${x} 222 q-26 -34 6 -40 q34 4 14 34 q-6 12 20 14`} fill="none" strokeWidth="8" className="learn-in stroke-tint-12" />)}
      {step === 4 && <path d="M200 176 H320 m-15 -11 l16 11 l-16 11" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-ink" />}
    </Frame>
  )
}

export function SpliceSteps({ step }: { step: number }) {
  const say = ['snRNPs find the edges of the intron', 'the branch point A attacks the 5′ edge: a loop', 'exon 1 attacks the 3′ edge', 'exons joined, the lariat falls off'][step]
  return (
    <Frame say={say} h={290}>
      <rect x={step >= 3 ? 150 : 30} y="110" width="110" height="36" rx="4" className="learn-move fill-tint-1" /><text x={step >= 3 ? 205 : 85} y="133" textAnchor="middle" className={mark}>exon 1</text><rect x={step >= 3 ? 260 : 380} y="110" width="110" height="36" rx="4" className="learn-move fill-tint-5" /><text x={step >= 3 ? 315 : 435} y="133" textAnchor="middle" className={mark}>exon 2</text>
      {step === 0 && <><Line d="M144 128 H376" c="stroke-tint-12" /><text x="152" y="104" className={label}>GU</text><text x="370" y="104" textAnchor="end" className={label}>AG</text><circle cx="316" cy="128" r="13" className="fill-tint-7" /><text x="316" y="133" textAnchor="middle" className={mark}>A</text>{[[176, 170, 'U1'], [316, 170, 'U2']].map(([x, y, n]) => <g key={n} className="learn-in"><circle cx={x} cy={y} r="24" className="fill-tint-2" /><text x={x} y={(y as number) + 5} textAnchor="middle" className={mark}>{n}</text></g>)}</>}
      {(step === 1 || step === 2) && <><Line d="M316 128 H376" c="stroke-tint-12" /><path d="M316 128 Q208 116 216 60 Q230 16 282 34 Q326 56 316 118" fill="none" strokeWidth="9" className="learn-in stroke-tint-12" /><circle cx="316" cy="128" r="13" className="fill-tint-7" /><text x="316" y="133" textAnchor="middle" className={mark}>A</text><text x="150" y="104" className={small}>free 3′-OH</text></>}
      {step === 2 && <path d="M146 156 Q260 214 366 154 m-20 0 l21 0 l-9 18" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-7" />}
      {step === 3 && <g className="learn-in"><path d="M300 226 Q216 236 212 196 Q220 160 268 170 Q312 180 300 220 H350" fill="none" strokeWidth="8" className="stroke-tint-12" /><text x="380" y="214" className={small}>lariat</text></g>}
    </Frame>
  )
}

export function AltLab() {
  const [k2, setK2] = useState(true)
  const [k3, setK3] = useState(true)
  const keep = [1, ...(k2 ? [2] : []), ...(k3 ? [3] : []), 4]
  const len = spliced(keep)
  let x = 30
  const c = ['fill-tint-1', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2']
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{([['exon 2', k2, setK2], ['exon 3', k3, setK3]] as const).map(([n, on, set]) => <button key={n} type="button" aria-pressed={on} onClick={() => set(!on)} className={`rounded-full px-4 py-2 font-semibold ${on ? 'bg-tint-2 text-white dark:text-bg' : 'border-2 border-dashed border-line text-muted'}`}>{n} {on ? 'stays in' : 'cut out'}</button>)}</div>
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`mRNA of ${len} letters`}><text x="30" y="26" className={small}>the gene</text>{EXONS.map((e, i) => <g key={e.id}><rect x={30 + i * 124} y="36" width="84" height="32" rx="6" className={c[i]} opacity={keep.includes(e.id) ? 1 : 0.25} /><text x={72 + i * 124} y="57" textAnchor="middle" className={mark}>{e.id}</text>{i < 3 && <path d={`M${114 + i * 124} 52 h40`} strokeWidth="5" className="stroke-line" />}</g>)}<text x="30" y="108" className={small}>the mRNA: {len} letters, {len / 3} amino acids</text>{EXONS.filter((e) => keep.includes(e.id)).map((e) => { const w = e.len * 0.42, at = x; x += w; return <g key={e.id} className="learn-in"><rect x={at} y="120" width={w} height="36" className={c[e.id - 1]} /><text x={at + w / 2} y="143" textAnchor="middle" className={mark}>{e.id}</text></g> })}</svg>
      <p className={note}>{k2 && k3 ? 'All in: the long protein.' : k2 || k3 ? 'A different protein from the same gene, perhaps for another tissue.' : 'The shortest version.'} Two optional exons already give 2² = 4 proteins. (All lengths here are divisible by 3, so the frame stays.)</p>
    </div>
  )
}

export function GeneTable() {
  let x = 0
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Figure 1. The gene (lengths in letters) and the size of its mRNA. Practice data made for this passage.</figcaption>
      <svg viewBox="0 0 520 90" className={SVG} role="img" aria-label="Gene map">{GENE.map(([n, l]) => { const w = l * 0.192, at = 15 + x; x += w; const e = n.startsWith('exon'); return <g key={n}><rect x={at} y={e ? 30 : 40} width={w} height={e ? 36 : 16} className={e ? 'fill-tint-1' : 'fill-tint-12'} opacity={e ? 1 : 0.5} /><text x={at + w / 2} y="22" textAnchor="middle" className="fill-muted text-[12px]">{n}</text><text x={at + w / 2} y="84" textAnchor="middle" className="fill-ink text-[13px]">{l}</text></g> })}</svg>
      <table className="mt-3 w-full text-sm text-ink"><tbody>{BANDS.map((b) => <tr key={b.id} className="border-b border-line/60"><td className="px-1 py-1.5">{b.id}</td><td className="px-1 py-1.5">mRNA of {b.band} letters (tail not counted)</td></tr>)}</tbody></table>
    </figure>
  )
}
