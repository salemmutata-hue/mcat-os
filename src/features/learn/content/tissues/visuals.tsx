import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { FILTER, LAYERS, placeOf, SHAPES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function EpitheliumLab() {
  const [layer, setLayer] = useState<string>('simple')
  const [shape, setShape] = useState<string>('squamous')
  const s = SHAPES.find((x) => x.id === shape)!
  const base = 196
  const cell = (x: number, y: number, w: number, h: number, k: string, ny = 0.5) => <g key={k}><rect x={x} y={y} width={w - 3} height={h - 3} rx="6" className="fill-tint-7-soft stroke-tint-7" strokeWidth="3" /><ellipse cx={x + w / 2 - 1.5} cy={y + h * ny} rx={Math.min(9, w / 4)} ry={Math.min(9, h / 4)} className="fill-tint-2" /></g>
  const n = Math.floor(480 / s.w)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={layer === 'pseudo' ? 'Pseudostratified epithelium' : `${layer} ${shape} epithelium`}>
        {layer === 'simple' && Array.from({ length: n }, (_, i) => cell(20 + i * s.w, base - s.h, s.w, s.h, `a${i}`, 0.62))}
        {layer === 'stratified' && Array.from({ length: 4 }, (_, r) => { const top = r === 3; const w = top ? s.w : 48; const h = top ? Math.min(s.h, 62) : 34; const m = Math.floor(480 / w); return Array.from({ length: m }, (_, i) => cell(20 + i * w, base - r * 34 - h, w, h, `${r}${i}`)) })}
        {layer === 'pseudo' && Array.from({ length: 12 }, (_, i) => { const x = 20 + i * 40; const tall = i % 2 === 0; return <g key={i}><path d={tall ? `M${x + 12} ${base - 2} L${x - 2} ${base - 122} H${x + 40} L${x + 26} ${base - 2} Z` : `M${x} ${base - 2} L${x + 18} ${base - 72} L${x + 36} ${base - 2} Z`} strokeLinejoin="round" strokeWidth="3" className="fill-tint-7-soft stroke-tint-7" /><ellipse cx={x + 19} cy={base - (tall ? 82 : 22)} rx="8" ry="9" className="fill-tint-2" />{tall && [4, 12, 20, 28, 36].map((d) => <path key={d} d={`M${x + d} ${base - 124} q3 -8 0 -16`} fill="none" strokeWidth="2.5" className="stroke-tint-1" />)}</g> })}
        <rect x="12" y={base} width="496" height="8" rx="4" className="fill-tint-6" /><text x="260" y="226" textAnchor="middle" className={small}>basal lamina, then connective tissue</text><text x="260" y="22" textAnchor="middle" className={small}>free side (apical)</text>
      </svg>
      <Chips label="Layers" value={layer} onChange={setLayer} options={LAYERS.map((x) => ({ id: x.id, label: x.label, color: 7 }))} />
      {layer !== 'pseudo' && <Chips label="Shape of the top cells" value={shape} onChange={setShape} options={SHAPES.map((x) => ({ id: x.id, label: x.label, color: 2 }))} />}
      <p className={note}>{placeOf(layer, shape)}</p>
    </div>
  )
}

const PARTS = [
  { id: 'cell', label: 'Fibroblast', color: 2, text: 'Makes the matrix. The cells lie far apart, unlike in epithelium.' },
  { id: 'collagen', label: 'Collagen', color: 4, text: 'Steel cables: strong against pulling. Triple helix, glycine at every third place.' },
  { id: 'elastin', label: 'Elastin', color: 7, text: 'Rubber bands. It springs back: lung, large arteries, skin.' },
  { id: 'gel', label: 'Proteoglycans', color: 5, text: 'Bottle brushes with minus charges that hold much water: a gel that resists pressure.' },
  { id: 'integrin', label: 'Fibronectin and integrin', color: 1, text: 'Glue and hook. Integrins tie the matrix to the skeleton inside the cell.' },
]
export function MatrixLab() {
  const [id, setId] = useState('collagen')
  const p = PARTS.find((x) => x.id === id)!
  const o = (k: string) => (k === id ? 1 : 0.3)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`${p.label} highlighted in connective tissue`}>
        <g opacity={o('gel')}>{[[60, 50], [250, 200], [430, 50], [440, 200]].map(([x, y]) => <g key={`${x}${y}`}><path d={`M${x - 36} ${y} h72`} strokeWidth="4" className="stroke-tint-5" />{[-30, -18, -6, 6, 18, 30].map((d) => <path key={d} d={`M${x + d} ${y - 18} v36`} strokeWidth="3" strokeLinecap="round" className="stroke-tint-5" />)}</g>)}</g>
        <g opacity={o('collagen')}>{['M10 100 Q180 60 510 116', 'M10 160 Q240 190 510 150', 'M120 20 Q200 130 190 244'].map((d) => <g key={d}><path d={d} fill="none" strokeWidth="13" className="stroke-tint-4" /><path d={d} fill="none" strokeWidth="13" strokeDasharray="3 11" className="stroke-surface" opacity=".7" /></g>)}</g>
        <g opacity={o('elastin')}><path d="M20 220 q14 -24 28 0 t28 0 t28 0 t28 0 M330 30 q12 -20 24 0 t24 0 M350 186 q12 -20 24 0 t24 0" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /></g>
        <g opacity={o('cell')}><path d="M236 118 Q290 84 350 120 Q400 128 420 132 Q360 142 340 144 Q290 170 244 142 Q200 136 190 128 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><ellipse cx="296" cy="128" rx="20" ry="13" className="fill-tint-2" /></g>
        <g opacity={o('integrin')}>{[[270, 104], [330, 154]].map(([x, y], i) => <path key={x} d={i ? `M${x} ${y - 14} V${y + 6} M${x - 14} ${y + 8} h28` : `M${x} ${y + 12} V${y - 12} M${x - 14} ${y - 14} h28`} strokeWidth="6" strokeLinecap="round" className="stroke-tint-1" />)}</g>
      </svg>
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map(({ id, label, color }) => ({ id, label, color }))} />
      <p className={note}><strong>{p.label}:</strong> {p.text}</p>
    </div>
  )
}

export function FourSteps({ step }: { step: number }) {
  const say = ['epithelium: covers and lines', 'connective tissue: supports and fills', 'muscle: pulls', 'nerve: reports and commands'][step]
  return (
    <Frame say={say}>
      {step === 0 && <g className="learn-in">{[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}><rect x={60 + i * 58} y="80" width="55" height="96" rx="7" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><circle cx={87 + i * 58} cy="138" r="12" className="fill-tint-2" /></g>)}<rect x="54" y="180" width="416" height="9" rx="4" className="fill-tint-6" /></g>}
      {step === 1 && <g className="learn-in">{['M30 70 Q200 40 490 90', 'M30 130 Q260 170 490 120', 'M30 190 Q240 160 490 200'].map((d) => <path key={d} d={d} fill="none" strokeWidth="11" className="stroke-tint-4" />)}{[[150, 100], [330, 86], [250, 184], [400, 160]].map(([x, y]) => <g key={x}><path d={`M${x - 40} ${y} Q${x} ${y - 18} ${x + 40} ${y} Q${x} ${y + 18} ${x - 40} ${y} Z`} className="fill-tint-2-soft stroke-tint-2" strokeWidth="3" /><circle cx={x} cy={y} r="7" className="fill-tint-2" /></g>)}</g>}
      {step === 2 && <g className="learn-in">{[60, 108, 156].map((y) => <g key={y}><rect x="50" y={y} width="420" height="38" rx="14" className="fill-tint-7" />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${72 + i * 20} ${y + 3} v32`} strokeWidth="5" className="stroke-tint-7-soft" />)}</g>)}</g>}
      {step === 3 && <g className="learn-in"><path d="M150 120 L90 60 M150 120 L80 130 M150 120 L100 194 M150 120 H420 M420 120 L470 80 M420 120 L476 124 M420 120 L466 170" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-1" /><circle cx="150" cy="120" r="36" className="fill-tint-1" /><circle cx="150" cy="120" r="12" className="fill-surface" />{[230, 290, 350].map((x) => <rect key={x} x={x} y="106" width="46" height="28" rx="12" className="fill-tint-6" />)}</g>}
    </Frame>
  )
}

export function FilterTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. How tight the cell layer is. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Treatment', 'Resistance (Ω·cm²)', 'Dye passed (%)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{FILTER.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.ohm, s.dye].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
