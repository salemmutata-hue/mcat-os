import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { AGENTS, GENOMES, nearest, STRESS, survives, tool, type Coat } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function SizeLab() {
  const [e, setE] = useState(-1)
  const um = 10 ** e, n = nearest(um), t = tool(um)
  const X = (v: number) => 30 + ((Math.log10(v) + 2) / 4) * 460
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${n.name}, ${t}`}><rect x={X(0.01)} y="150" width={X(0.2) - X(0.01)} height="16" className="fill-tint-2" /><rect x={X(0.2)} y="150" width={X(100) - X(0.2)} height="16" className="fill-tint-5" /><text x={(X(0.01) + X(0.2)) / 2} y="190" textAnchor="middle" className={small}>electron microscope</text><text x={(X(0.2) + X(100)) / 2} y="190" textAnchor="middle" className={small}>light microscope</text><path d={`M${X(um)} 146 l-10 -16 h20 Z`} className="learn-move fill-tint-7" /><text x="260" y="78" textAnchor="middle" style={{ fontSize: 30 + (e + 2) * 9 }}>{n.icon}</text><text x="260" y="116" textAnchor="middle" className={label}>{n.name}</text></svg>
      <Slider label="Size (as a power of ten)" value={e} min={-2} max={2} step={0.1} onChange={setE} color={7} />
      <p className={note}>About <b>{um < 1 ? `${Math.round(um * 1000)} nm` : `${um < 10 ? um.toFixed(1) : Math.round(um)} µm`}</b>. You need: {t}.</p>
    </div>
  )
}

export function PhageSteps({ step }: { step: number }) {
  const say = ['head: protein capsid, DNA inside', 'fibers feel for the right cell', 'the sheath contracts like a syringe', 'only the DNA goes in, the coat stays out'][step]
  const y = step === 0 ? 22 : step === 1 ? 44 : 70, tail = step >= 2 ? 34 : 60
  const foot = y + 62 + tail
  return <Frame say={say} h={290}><rect x="0" y="166" width="520" height="16" className="fill-tint-5" /><rect x="0" y="182" width="520" height="74" className="fill-tint-5-soft" /><g className="learn-move" style={{ transform: `translate(260px, ${y}px)` }}><path d="M0 0 L36 16 V46 L0 62 L-36 46 V16 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="6" strokeLinejoin="round" />{step < 3 && <Line d="M-18 26 q9 -10 18 0 t18 0 M-18 38 q9 -10 18 0 t18 0" c="stroke-tint-7" w={4} />}<rect x="-9" y="62" width="18" height={tail} rx="4" className="fill-tint-4" /><Line d={`M-9 ${62 + tail - 4} l-34 -22 l-22 ${166 - foot + 22} M9 ${62 + tail - 4} l34 -22 l22 ${166 - foot + 22}`} c="stroke-tint-12" w={4} /></g>{step >= 2 && <Line d="M260 164 V196" c="stroke-tint-4" w={6} />}{step === 3 && <Line d="M260 198 q-46 14 -20 26 t50 0 t30 -18" c="learn-in stroke-tint-7" w={5} />}<text x="506" y="244" textAnchor="end" className={small}>bacterium</text></Frame>
}

export function CoatLab() {
  const [c, setC] = useState<Coat>('enveloped')
  const [s, setS] = useState<string>('')
  const ok = !s || survives(c)
  return (
    <div className="space-y-3">
      <Chips label="Virus" value={c} onChange={(v) => setC(v as Coat)} options={[{ id: 'enveloped', label: 'with envelope', color: 6 }, { id: 'naked', label: 'naked', color: 2 }]} />
      <Chips label="Treatment" value={s} onChange={(v) => setS(v === s ? '' : v)} options={STRESS.map((x, i) => ({ id: x.id, label: x.label, color: [1, 4, 7][i] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={ok ? 'still infectious' : 'no longer infectious'}><g opacity={ok ? 1 : 0.35}>{c === 'enveloped' && <><circle cx="260" cy="105" r="78" fill="none" strokeWidth="13" strokeDasharray={ok ? undefined : '26 30'} className="stroke-tint-6" />{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <path key={i} d={`M${260 + 84 * Math.cos(a)} ${105 + 84 * Math.sin(a)} L${260 + 98 * Math.cos(a)} ${105 + 98 * Math.sin(a)}`} strokeWidth="7" strokeLinecap="round" className="stroke-tint-5" /> })}</>}<path d="M260 55 L303 80 V130 L260 155 L217 130 V80 Z" strokeWidth="8" strokeLinejoin="round" className="fill-tint-2-soft stroke-tint-2" /><Line d="M234 96 q13 -14 26 0 t26 0 M234 116 q13 -14 26 0 t26 0" c="stroke-tint-7" w={5} /></g></svg>
      <p className={note}>{!s ? (c === 'enveloped' ? 'Outside a lipid membrane from the last host, with viral proteins in it. Then the capsid, then the genome.' : 'Just a protein shell with the genome. No lipid.') : ok ? <><b>Still infectious.</b> Protein shells are tough. Think of norovirus: it takes thorough washing off, or bleach.</> : <><b>No longer infectious.</b> The lipid envelope falls apart, and with it the proteins it needs for docking.</>} <span className="text-muted">A rule of thumb with exceptions.</span></p>
    </div>
  )
}

export function GenomeLab() {
  const [id, setId] = useState<string>('+RNA')
  const g = GENOMES.find((x) => x.id === id)!
  const w = 480 / g.path.length
  return (
    <div className="space-y-3">
      <Chips label="Genome" value={id} onChange={setId} options={GENOMES.map((x, i) => ({ id: x.id, label: x.id, color: [1, 5, 7, 2][i] }))} />
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={g.path.join(' to ')}>{g.path.map((p, i) => <g key={i} className="learn-in"><rect x={20 + i * w + 8} y="34" width={w - 34} height="42" rx="14" className={p === 'protein' ? 'fill-tint-4' : p === 'DNA' ? 'fill-tint-1' : p === '−RNA' ? 'fill-tint-7' : 'fill-tint-5'} /><text x={20 + i * w + 8 + (w - 34) / 2} y="60" textAnchor="middle" className={mark}>{p}</text>{i > 0 && <Line d={`M${20 + i * w - 20} 55 h18 m-7 -7 l7 7 l-7 7`} c="stroke-tint-12" w={4} />}</g>)}</svg>
      <dl className="grid grid-cols-2 gap-2 text-sm text-ink"><div className="rounded-2xl bg-tint-1-soft p-3"><dt className="text-xs font-semibold text-muted">Works in the</dt><dd className="font-semibold">{g.where}</dd></div><div className="rounded-2xl bg-tint-7-soft p-3"><dt className="text-xs font-semibold text-muted">Must bring along</dt><dd className="font-semibold">{g.brings}</dd></div></dl>
      <p className={note}><b>Such as {g.ex}.</b> {g.why}</p>
    </div>
  )
}

export function AgentTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Infectivity left after treatment (%), and whether purified particles contain an enzyme that copies RNA from RNA. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto"><table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Agent', '0.2 µm filter', 'Detergent', 'DNase', 'RNA copier'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{AGENTS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.filter, s.soap, s.dnase, s.copier].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table></div>
    </figure>
  )
}
