import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { acidBaseK, ACIDS, bandAt, IR_BANDS, IR_COMPOUNDS, multiplet, MULTIPLET_NAMES, NMR_SHIFTS, transmittance, TRENDS, unsaturation } from './models'

// ---------- Spectroscopy ----------

function Multiplet({ n }: { n: number }) {
  const lines = multiplet(n)
  const max = Math.max(...lines)
  return (
    <svg viewBox="0 0 240 110" className="mx-auto w-full max-w-xs" role="img" aria-label={`${MULTIPLET_NAMES[n] ?? `${n + 1} lines`}: ${lines.join(':')}`}>
      <line x1="10" x2="230" y1="100" y2="100" className="stroke-line" />
      {lines.map((v, i) => {
        const x = 120 + (i - (lines.length - 1) / 2) * 24
        const h = (v / max) * 80
        return (
          <g key={i}>
            <line x1={x} x2={x} y1={100} y2={100 - h} className="stroke-tint-5" strokeWidth={4} strokeLinecap="round" />
            <text x={x} y={100 - h - 4} textAnchor="middle" className="fill-muted text-[10px]">{v}</text>
          </g>
        )
      })}
    </svg>
  )
}

function SpectraExplore() {
  const [cid, setCid] = useState('ethanol')
  const [w, setW] = useState(3350)
  const [n, setN] = useState(2)
  const [c, setC] = useState(6)
  const [h, setH] = useState(12)
  const cmp = IR_COMPOUNDS.find((x) => x.id === cid)!
  const band = bandAt(cmp.bands, w)
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">Infrared</h3>
        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          <div className="space-y-3">
            <Chart
              title={`Schematic IR spectrum of ${cmp.name}`}
              x={[4000, 600]}
              y={[0, 100]}
              xLabel="Wavenumber (cm⁻¹)"
              yLabel="Transmittance (%)"
              series={[{ id: 'ir', label: cmp.name, points: sample((x) => transmittance(cmp.bands, x), 4000, 600, 700), tint: 1 }]}
              vLines={[{ at: w, label: `${Math.round(w)}`, tint: 7 }]}
              onDrag={(x) => setW(Math.round(x))}
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Readout label={`At ${Math.round(w)} cm⁻¹`} value={band ? `${band.bond} (${band.range})` : 'No characteristic band here'} color={band ? 7 : 12} />
              <Readout label="Group" value={cmp.group} color={2} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {cmp.bands.map((b) => (
                <button key={b} type="button" onClick={() => setW(IR_BANDS[b].at)} className="min-h-8 rounded-full border border-line bg-surface px-3 text-xs hover:bg-surface-2">
                  {IR_BANDS[b].bond} · {IR_BANDS[b].range}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <Chips label="Compound" value={cid} onChange={setCid} options={IR_COMPOUNDS.map((x) => ({ id: x.id, label: x.name, color: 1 }))} />
            <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Drag across the spectrum or tap a band. The two to learn first: a broad O–H near 3300 and a sharp, strong C=O near 1700. Below 1500 is the fingerprint region.</p>
          </div>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">¹H NMR splitting and shifts</h3>
        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          <div className="space-y-3">
            <Multiplet n={n} />
            <div className="grid grid-cols-2 gap-2">
              <Readout label="Pattern (n + 1 rule)" value={`${MULTIPLET_NAMES[n]}, ${n + 1} lines`} color={5} />
              <Readout label="Intensities" value={multiplet(n).join(' : ')} color={4} />
            </div>
            <div className="space-y-1">
              {NMR_SHIFTS.map((s, i) => (
                <div key={s.env} className="flex items-center gap-2 text-xs">
                  <span className="w-40 shrink-0 text-ink">{s.env}</span>
                  <div className="relative h-4 flex-1 rounded bg-surface-2">
                    <div className={cn('absolute h-4 rounded', tint((i % 12) + 1).bg)} style={{ right: `${(s.lo / 12) * 100}%`, width: `${((s.hi - s.lo) / 12) * 100}%` }} />
                  </div>
                  <span className="w-16 shrink-0 text-right tabular-nums text-muted">{s.lo}–{s.hi}</span>
                </div>
              ))}
              <div className="text-right text-[11px] text-muted">ppm, downfield (left, 12) to upfield (right, 0)</div>
            </div>
          </div>
          <div className="space-y-4">
            <Slider label="Equivalent H on neighbouring carbons (n)" value={n} min={0} max={6} step={1} onChange={setN} color={5} />
            <div>
              <div className="mb-2 text-sm font-medium text-ink">Degrees of unsaturation</div>
              <Slider label="Carbons" value={c} min={1} max={12} step={1} onChange={setC} color={1} />
              <Slider label="Hydrogens" value={h} min={0} max={26} step={1} onChange={setH} color={2} />
              <Readout label={`C${c}H${h}`} value={unsaturation(c, h) < 0 || !Number.isInteger(unsaturation(c, h)) ? 'Impossible formula' : `${unsaturation(c, h)} ${unsaturation(c, h) === 1 ? 'ring or π bond' : 'rings + π bonds'}`} color={7} />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function spectraPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['acidVsAlcohol', 'ketoneToAlcohol', 'split', 'aldehyde'] as const)
  if (kind === 'acidVsAlcohol') {
    const o = shuffled(rng, ['Carboxylic acid', 'Alcohol', 'Ketone'], 0)
    return { setup: 'An IR spectrum shows a very broad band from 2500 to 3300 cm⁻¹ and a strong peak at 1710 cm⁻¹.', question: 'Which compound class?', ...o, why: 'O–H plus C=O together means a carboxylic acid; its O–H is far broader than an alcohol’s because acids form hydrogen-bonded dimers.', reveal: () => <Chart title="Acetic acid (schematic)" x={[4000, 600]} y={[0, 100]} xLabel="cm⁻¹" yLabel="%T" series={[{ id: 'a', label: 'Acetic acid', points: sample((x) => transmittance(['ohAcid', 'coAcid', 'co'], x), 4000, 600, 500), tint: 1 }]} /> }
  }
  if (kind === 'ketoneToAlcohol') {
    const o = shuffled(rng, ['1715 peak disappears, broad 3300 band appears', '1715 peak grows', 'Nothing changes'], 0)
    return { setup: 'Cyclohexanone is reduced with NaBH₄ to cyclohexanol.', question: 'How does the IR spectrum change?', ...o, why: 'The C=O is converted to C–OH, so the carbonyl stretch at ≈1715 goes and an alcohol O–H band at 3200–3550 appears.' }
  }
  if (kind === 'split') {
    const o = shuffled(rng, ['Triplet (CH₃) and quartet (CH₂)', 'Two singlets', 'Doublet and septet'], 0)
    return { setup: 'Think about the ethyl group CH₃–CH₂– in ethyl bromide.', question: 'What splitting do the two signals show?', ...o, why: 'The CH₃ sees 2 neighbours → 3 lines; the CH₂ sees 3 neighbours → 4 lines (n + 1 rule).', reveal: () => <div className="grid grid-cols-2"><Multiplet n={2} /><Multiplet n={3} /></div> }
  }
  const o = shuffled(rng, ['Aldehyde', 'Ketone', 'Alcohol'], 0)
  return { setup: 'A ¹H NMR spectrum has a 1H singlet near 9.7 ppm.', question: 'Which group does that point to?', ...o, why: 'Aldehyde protons sit far downfield at 9–10 ppm, deshielded by the C=O. Ketones have no H on the carbonyl carbon.' }
}

function spectraChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['dou', 'lines', 'ir'] as const)
  if (kind === 'dou') {
    const f = pick(rng, [{ c: 6, h: 6, name: 'benzene C₆H₆' }, { c: 6, h: 12, name: 'C₆H₁₂' }, { c: 4, h: 6, name: 'C₄H₆' }, { c: 7, h: 8, name: 'toluene C₇H₈' }, { c: 5, h: 8, name: 'C₅H₈' }])
    const d = unsaturation(f.c, f.h)
    return { kind: 'number', prompt: `How many degrees of unsaturation does ${f.name} have?`, answer: d, unit: '', tolerance: 0.001, steps: ['DoU = (2C + 2 − H)/2', `= (2·${f.c} + 2 − ${f.h})/2 = ${d}`, 'Each ring or π bond counts as one (benzene: 3 π bonds + 1 ring = 4).'] }
  }
  if (kind === 'lines') {
    const n = between(rng, 1, 6)
    return { kind: 'number', prompt: `A proton has ${n} equivalent neighbouring H. How many lines does its signal split into?`, answer: n + 1, unit: '', tolerance: 0.001, steps: ['n + 1 rule', `${n} + 1 = ${n + 1} (${MULTIPLET_NAMES[n]})`, `Intensities ${multiplet(n).join(':')}`] }
  }
  const cmp = pick(rng, IR_COMPOUNDS)
  const groups = [...new Set(IR_COMPOUNDS.map((x) => x.group))]
  const wrong: string[] = []
  while (wrong.length < 3) {
    const g = pick(rng, groups)
    if (g !== cmp.group && !wrong.includes(g)) wrong.push(g)
  }
  const o = shuffled(rng, [cmp.group, ...wrong], 0)
  const desc = cmp.bands.map((b) => `${IR_BANDS[b].range} cm⁻¹`).join(', ')
  return { kind: 'choice', prompt: `An IR spectrum shows bands at ${desc}. Which class of compound fits?`, ...o, visual: () => <Chart title="Schematic spectrum" x={[4000, 600]} y={[0, 100]} xLabel="cm⁻¹" yLabel="%T" series={[{ id: 'a', label: 'spectrum', points: sample((x) => transmittance(cmp.bands, x), 4000, 600, 500), tint: 1 }]} />, steps: cmp.bands.map((b) => `${IR_BANDS[b].range}: ${IR_BANDS[b].bond}`).concat(`→ ${cmp.group} (e.g. ${cmp.name})`) }
}

export const spectroscopy: LabModule = {
  id: 'spectroscopy',
  subject: 'orgo',
  title: 'Spectroscopy interpretation',
  emoji: '📈',
  tint: 1,
  blurb: 'Scan schematic IR spectra band by band, split ¹H NMR signals with the n + 1 rule and count degrees of unsaturation.',
  codes: ['4D.3'],
  equations: [
    { label: 'Splitting', tex: '\\text{lines} = n + 1' },
    { label: 'Unsaturation', tex: '\\text{DoU} = \\dfrac{2C + 2 + N - H - X}{2}' },
  ],
  assumptions: ['IR spectra are schematic: each band is drawn at its textbook position with a made-up shape and depth. They are not measured spectra.', 'NMR assumes first-order splitting with equal coupling constants.'],
  sources: ['Pavia et al., Introduction to Spectroscopy, ch. 2–3; Silverstein, Spectrometric Identification of Organic Compounds.'],
  Explore: SpectraExplore,
  predict: spectraPredict,
  challenge: spectraChallenge,
}

// ---------- Acidity and basicity trends ----------

/** Horizontal pKa bars; shorter bar (lower pKa) is the stronger acid. */
function PkaBars({ ids }: { ids: string[] }) {
  const list = ids.map((id) => ACIDS[id])
  const lo = Math.min(-10, ...list.map((a) => a.pKa))
  const hi = Math.max(20, ...list.map((a) => a.pKa))
  const strongest = [...list].sort((a, b) => a.pKa - b.pKa)[0]
  return (
    <div className="space-y-2">
      {list.map((a, i) => (
        <div key={a.id} className="flex items-center gap-2">
          <span className="w-32 shrink-0 text-sm font-medium text-ink sm:w-40">{a.formula}</span>
          <div className="relative h-7 flex-1 rounded-md bg-surface-2">
            <div className={cn('flex h-7 items-center justify-end rounded-md pr-2 text-xs font-bold text-white dark:text-bg', tint([7, 4, 1, 5, 6, 2][i % 6]).bg)} style={{ width: `${Math.max(8, ((a.pKa - lo) / (hi - lo)) * 100)}%`, minWidth: '3rem' }}>
              {a.pKa}
            </div>
          </div>
          {a.id === strongest.id && <span className="shrink-0 text-xs font-semibold text-tint-7">strongest</span>}
        </div>
      ))}
      <div className="text-right text-[11px] text-muted">pKa (lower = stronger acid)</div>
    </div>
  )
}

const ACID_IDS = Object.keys(ACIDS)

function AcidSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink">
      {ACID_IDS.map((id) => (
        <option key={id} value={id}>
          {ACIDS[id].formula} · {ACIDS[id].name} (pKa {ACIDS[id].pKa})
        </option>
      ))}
    </select>
  )
}

function AcidityExplore() {
  const [tid, setTid] = useState(TRENDS[0].id)
  const [acid, setAcid] = useState('acetic')
  const [base, setBase] = useState('H2O')
  const t = TRENDS.find((x) => x.id === tid)!
  const K = acidBaseK(ACIDS[acid].pKa, ACIDS[base].pKa)
  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <PkaBars ids={t.acids} />
          <div className="rounded-xl bg-tint-5-soft p-3">
            <div className="text-sm font-semibold text-tint-5">{t.factor}</div>
            <p className="text-sm text-ink">{t.lesson}</p>
          </div>
        </div>
        <Chips label="Trend" value={tid} onChange={setTid} options={TRENDS.map((x) => ({ id: x.id, label: x.label, color: 5 }))} />
      </section>
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">Which side does the equilibrium favour?</h3>
        <div className="rounded-xl border border-line bg-surface p-3 text-center text-sm text-ink">
          {ACIDS[acid].formula} (pKa {ACIDS[acid].pKa}) + conjugate base of {ACIDS[base].formula} ⇌ conjugate base of {ACIDS[acid].formula} + {ACIDS[base].formula} (pKa {ACIDS[base].pKa})
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="K = 10^(pKa product acid − pKa reactant acid)" value={fmt(K)} color={4} />
          <Readout label="Favours" value={acid === base ? 'Neither (K = 1)' : K > 1 ? 'Products (weaker acid side)' : 'Reactants (weaker acid side)'} color={K > 1 ? 2 : 7} />
          <Readout label="Δ pKa" value={fmt(ACIDS[base].pKa - ACIDS[acid].pKa)} color={1} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1 text-sm font-medium text-ink">Acid on the left</div>
            <AcidSelect label="Acid on the left" value={acid} onChange={setAcid} />
          </div>
          <div>
            <div className="mb-1 text-sm font-medium text-ink">Acid formed on the right (from the base)</div>
            <AcidSelect label="Conjugate acid of the base" value={base} onChange={setBase} />
          </div>
        </div>
      </section>
    </div>
  )
}

function acidityPredict(rng: Rng): PredictItem {
  const t = pick(rng, TRENDS)
  const [a, b] = shuffled(rng, t.acids, 0).options.slice(0, 2)
  const pa = ACIDS[a]
  const pb = ACIDS[b]
  const stronger = pa.pKa < pb.pKa ? 0 : 1
  const isBase = t.id === 'bases'
  const names = isBase ? [pa.base ?? pa.formula, pb.base ?? pb.formula] : [pa.formula, pb.formula]
  const right = isBase ? 1 - stronger : stronger
  const o = shuffled(rng, names, right)
  return { setup: `Compare ${names[0]} and ${names[1]}.`, question: isBase ? 'Which is the stronger base?' : 'Which is the stronger acid?', ...o, why: `${isBase ? `Conjugate acid pKa: ${pa.formula} ${pa.pKa}, ${pb.formula} ${pb.pKa}. Higher pKa of the conjugate acid means a stronger base.` : `pKa ${pa.formula} ${pa.pKa}, ${pb.formula} ${pb.pKa}: lower is stronger.`} ${t.factor}: ${t.lesson}`, reveal: () => <PkaBars ids={[a, b]} /> }
}

function acidityChallenge(rng: Rng): ChallengeItem {
  const pairs: [string, string][] = [['acetic', 'H2O'], ['phenol', 'H2O'], ['acetic', 'ammonium'], ['ethyne', 'NH3'], ['ethanol', 'ethyne'], ['HCl', 'H2O'], ['phenol', 'methylammonium'], ['acetone', 'ethanol']]
  const [a, b] = pick(rng, pairs)
  const K = acidBaseK(ACIDS[a].pKa, ACIDS[b].pKa)
  if (rng() < 0.5) {
    const logK = Math.log10(K)
    return { kind: 'number', prompt: `${ACIDS[a].formula} (pKa ${ACIDS[a].pKa}) gives its proton to the conjugate base of ${ACIDS[b].formula} (pKa ${ACIDS[b].pKa}). What is log K for this equilibrium?`, answer: logK, unit: '', tolerance: 0.02, steps: ['K = 10^(pKa of the acid formed − pKa of the acid used)', `log K = ${ACIDS[b].pKa} − ${ACIDS[a].pKa} = ${fmt(logK)}`, logK > 0 ? 'Positive: products favoured.' : 'Negative: reactants favoured.'] }
  }
  const o = shuffled(rng, ['Products', 'Reactants'], K > 1 ? 0 : 1)
  return { kind: 'choice', prompt: `${ACIDS[a].formula} + conjugate base of ${ACIDS[b].formula} ⇌ conjugate base of ${ACIDS[a].formula} + ${ACIDS[b].formula}. Which side is favoured?`, ...o, steps: [`pKa ${ACIDS[a].formula} = ${ACIDS[a].pKa}; pKa ${ACIDS[b].formula} = ${ACIDS[b].pKa}.`, 'Equilibrium favours the side with the weaker acid (higher pKa).', `K = 10^(${ACIDS[b].pKa} − ${ACIDS[a].pKa}) = ${fmt(K)}.`] }
}

export const acidity: LabModule = {
  id: 'acidity-trends',
  subject: 'orgo',
  title: 'Acidity and basicity trends',
  emoji: '🍋',
  tint: 6,
  blurb: 'Line up real pKa values by atom size, electronegativity, resonance, induction and hybridisation, then predict which way proton transfers go.',
  codes: ['5A.1', '5B.1', '5D.9', '5D.11'],
  equations: [
    { label: 'Proton transfer', tex: 'K = 10^{\\,\\mathrm{p}K_a(\\text{product acid}) - \\mathrm{p}K_a(\\text{reactant acid})}' },
    { label: 'Acidity factors (ARIO)', tex: '\\text{Atom} > \\text{Resonance} > \\text{Induction} > \\text{Orbital}' },
  ],
  assumptions: ['pKa values are approximate textbook values in water; for very weak acids (pKa > 20) they are extrapolated estimates and differ between sources by a few units.', 'Equilibrium constants assume the same solvent for both acids.'],
  sources: ['Evans pKa table (Harvard); CRC Handbook of Chemistry and Physics; Klein, Organic Chemistry, ch. 3.'],
  Explore: AcidityExplore,
  predict: acidityPredict,
  challenge: acidityChallenge,
}
