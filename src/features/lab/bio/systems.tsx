import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import {
  arrow,
  AXES,
  axisSteadyState,
  breathe,
  BREATHING_DEFAULTS,
  clearance,
  kidney,
  KIDNEY_DEFAULTS,
  LESIONS,
  pressureAtAltitude,
  type Axis,
  type AxisLevels,
  type Lesion,
} from './models'

// ---------- Endocrine feedback ----------

function AxisBars({ axis, lv, exo }: { axis: Axis; lv: AxisLevels; exo: boolean }) {
  const a = AXES[axis]
  const rows: { label: string; v: number; t: number }[] = [
    { label: `Hypothalamus: ${a.hyp}`, v: lv.hyp, t: 5 },
    { label: `Pituitary: ${a.pit}`, v: lv.pit, t: 1 },
    { label: `${a.glandName[0].toUpperCase()}${a.glandName.slice(1)}: ${a.gland}`, v: lv.gland, t: 7 },
    ...(exo ? [{ label: `Total ${a.gland} (gland + drug)`, v: lv.total, t: 4 }] : []),
  ]
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2">
          <span className="w-36 shrink-0 text-sm text-ink sm:w-48">{r.label}</span>
          <div className="relative h-7 flex-1 rounded-md bg-surface-2">
            <div className={cn('h-7 rounded-md', tint(r.t).bg)} style={{ width: `${Math.min(r.v / 3.2, 1) * 100}%` }} />
            <span className="absolute top-0 bottom-0 w-0.5 bg-ink/60" style={{ left: `${100 / 3.2}%` }} aria-hidden />
          </div>
          <span className={cn('w-14 shrink-0 text-right text-sm font-bold', arrow(r.v) === '↑' ? 'text-tint-7' : arrow(r.v) === '↓' ? 'text-tint-1' : 'text-muted')}>{arrow(r.v)}</span>
        </div>
      ))}
      <div className="text-right text-[11px] text-muted">Line = healthy level. Arbitrary units.</div>
    </div>
  )
}

function EndocrineExplore() {
  const [axis, setAxis] = useState<Axis>('hpa')
  const [lesion, setLesion] = useState<Lesion>('glandFailure')
  const lv = axisSteadyState(lesion)
  const a = AXES[axis]
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm font-semibold">
          <span className="rounded-lg bg-tint-5-soft px-3 py-2 text-tint-5">Hypothalamus → {a.hyp}</span>
          <span className="text-ink">→</span>
          <span className="rounded-lg bg-tint-1-soft px-3 py-2 text-tint-1">Pituitary → {a.pit}</span>
          <span className="text-ink">→</span>
          <span className="rounded-lg bg-tint-7-soft px-3 py-2 text-tint-7">{a.glandName[0].toUpperCase()}{a.glandName.slice(1)} → {a.gland}</span>
          <span className="text-tint-6">⟲ {a.gland} inhibits both</span>
        </div>
        <AxisBars axis={axis} lv={lv} exo={lesion === 'exogenous'} />
      </div>
      <div className="space-y-4">
        <Chips label="Axis" value={axis} onChange={setAxis} options={[{ id: 'hpa', label: 'Stress (HPA)', color: 7 }, { id: 'hpt', label: 'Thyroid (HPT)', color: 2 }]} />
        <Chips label="Condition" value={lesion} onChange={setLesion} options={LESIONS.map((l) => ({ id: l.id, label: l.label, color: 4 }))} />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Find the broken level: the hormone just above it moves the opposite way to the end hormone (feedback), the hormones below it move the same way.</p>
      </div>
    </div>
  )
}

const EXAMPLE: Record<Lesion, { hpa: string; hpt: string }> = {
  none: { hpa: 'healthy', hpt: 'healthy' },
  glandFailure: { hpa: "Addison's disease", hpt: "Hashimoto's thyroiditis" },
  glandTumor: { hpa: 'an adrenal adenoma (Cushing syndrome)', hpt: "a toxic thyroid nodule (Graves' disease acts alike, via antibodies)" },
  pitFailure: { hpa: 'pituitary failure (secondary adrenal insufficiency)', hpt: 'pituitary failure (secondary hypothyroidism)' },
  pitTumor: { hpa: "Cushing's disease (ACTH-secreting adenoma)", hpt: 'a TSH-secreting adenoma' },
  hypFailure: { hpa: 'hypothalamic damage', hpt: 'hypothalamic damage' },
  exogenous: { hpa: 'long-term prednisone', hpt: 'taking levothyroxine' },
}

function endocrinePredict(rng: Rng): PredictItem {
  const axis = pick(rng, ['hpa', 'hpt'] as const)
  const lesion = pick(rng, LESIONS.filter((l) => l.id !== 'none')).id
  const a = AXES[axis]
  const lv = axisSteadyState(lesion)
  const which = pick(rng, ['pit', 'hyp'] as const)
  const v = which === 'pit' ? lv.pit : lv.hyp
  const name = which === 'pit' ? a.pit : a.hyp
  const ans = arrow(v)
  const opts = ['↑', '↓', 'normal']
  const o = shuffled(rng, ['Higher than normal', 'Lower than normal', 'Normal'], opts.indexOf(ans))
  return { setup: `A patient has ${EXAMPLE[lesion][axis]} (${LESIONS.find((l) => l.id === lesion)!.label.toLowerCase()}).`, question: `What happens to ${name}?`, ...o, why: `End hormone (${a.gland}): ${arrow(lv.total)}. ${name}: ${ans}. ${which === 'pit' && (lesion === 'pitFailure' || lesion === 'pitTumor') ? 'The pituitary is the broken level, so it drives the change.' : `With less (or more) ${a.gland} feeding back, levels above the lesion move the opposite way.`}`, reveal: () => <AxisBars axis={axis} lv={lv} exo={lesion === 'exogenous'} /> }
}

function endocrineChallenge(rng: Rng): ChallengeItem {
  const axis = pick(rng, ['hpa', 'hpt'] as const)
  const choices: Lesion[] = ['glandFailure', 'glandTumor', 'pitFailure', 'pitTumor', 'hypFailure']
  const lesion = pick(rng, choices)
  const lv = axisSteadyState(lesion)
  const a = AXES[axis]
  const opts = choices.map((l) => LESIONS.find((x) => x.id === l)!.label)
  const o = shuffled(rng, opts.slice(0, 5), choices.indexOf(lesion))
  return { kind: 'choice', prompt: `Labs: ${a.hyp} ${arrow(lv.hyp)}, ${a.pit} ${arrow(lv.pit)}, ${a.gland} ${arrow(lv.gland)}. Where is the problem?`, ...o, visual: () => <AxisBars axis={axis} lv={lv} exo={false} />, steps: [`${a.gland} is ${arrow(lv.gland)}, so feedback to the top is ${lv.gland < 1 ? 'weak' : 'strong'}.`, `${a.pit} ${arrow(lv.pit)}: ${(lesion === 'pitFailure' || lesion === 'pitTumor') ? `it moves the same way as ${a.gland}, so the pituitary is the cause` : lesion === 'hypFailure' ? 'it moves with everything else: the top level fails' : `it moves opposite to ${a.gland}, so the pituitary is responding normally and the gland is the cause`}.`, `→ ${LESIONS.find((x) => x.id === lesion)!.label}, e.g. ${EXAMPLE[lesion][axis]}.`] }
}

export const endocrine: LabModule = {
  id: 'endocrine-feedback',
  subject: 'bio',
  title: 'Endocrine feedback',
  emoji: '🔁',
  tint: 5,
  blurb: 'Break the stress or thyroid axis at the gland, pituitary or hypothalamus, or add a drug, and read the hormone pattern like a lab report.',
  codes: ['3A.6', '3A.7'],
  equations: [{ label: 'Negative feedback', tex: '\\text{level} = \\dfrac{\\text{drive from above}}{1 + [\\text{end hormone}]}' }],
  assumptions: ['A three-level negative-feedback loop in arbitrary units (healthy = 1). The directions (↑, ↓) are what it is for; the sizes are illustrative.', 'Tumours secrete a fixed, high amount regardless of feedback. Long-loop feedback acts on both the hypothalamus and the pituitary.'],
  sources: ['Guyton & Hall, Textbook of Medical Physiology, ch. 75–77; Boron & Boulpaep, ch. 48–50.'],
  Explore: EndocrineExplore,
  predict: endocrinePredict,
  challenge: endocrineChallenge,
}

// ---------- Respiratory ----------

function RespiratoryExplore() {
  const [rr, setRr] = useState(BREATHING_DEFAULTS.rr)
  const [vt, setVt] = useState(BREATHING_DEFAULTS.vt)
  const [vd, setVd] = useState(BREATHING_DEFAULTS.vd)
  const [fio2, setFio2] = useState(21)
  const [alt, setAlt] = useState(0)
  const [hco3, setHco3] = useState(24)
  const b = { ...BREATHING_DEFAULTS, rr, vt, vd, fio2: fio2 / 100, patm: pressureAtAltitude(alt), hco3 }
  const o = breathe(b)
  const acid = o.ph < 7.35 ? 'Acidaemia' : o.ph > 7.45 ? 'Alkalaemia' : 'Normal pH'
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <Chart
          title="Arterial CO₂ against alveolar ventilation"
          x={[1, 15]}
          y={[0, 120]}
          xLabel="Alveolar ventilation (L/min)"
          yLabel="PaCO₂ (mmHg)"
          series={[{ id: 'co2', label: 'PaCO₂ = 0.863·VCO₂/VA', points: sample((va) => (0.863 * b.vco2) / va, 1, 15), tint: 4 }]}
          hLines={[{ at: 40, label: 'normal 40', tint: 2 }]}
          markers={Number.isFinite(o.paco2) ? [{ x: o.va, y: o.paco2, tint: 7, label: `${fmt(o.paco2)} mmHg` }] : []}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Minute ventilation" value={o.ve} unit="L/min" color={1} />
          <Readout label="Alveolar ventilation" value={o.va} unit="L/min" color={5} />
          <Readout label="PaCO₂" value={o.paco2} unit="mmHg" color={4} />
          <Readout label="Alveolar PO₂" value={Math.max(o.pao2, 0)} unit="mmHg" color={2} />
          <Readout label="Blood pH" value={fmt(o.ph, 3)} color={o.ph < 7.35 || o.ph > 7.45 ? 7 : 2} />
          <Readout label="Status" value={acid} color={o.ph < 7.35 || o.ph > 7.45 ? 7 : 2} />
        </div>
      </div>
      <div className="space-y-3">
        <Slider label="Breaths per minute" value={rr} min={4} max={40} step={1} onChange={setRr} color={1} />
        <Slider label="Tidal volume" value={vt} min={200} max={1200} step={25} unit="mL" onChange={setVt} color={5} />
        <Slider label="Dead space" value={vd} min={100} max={400} step={10} unit="mL" onChange={setVd} color={12} hint="Air that never reaches alveoli (trachea, bronchi)." />
        <Slider label="Inspired O₂" value={fio2} min={21} max={100} step={1} unit="%" onChange={setFio2} color={2} />
        <Slider label="Altitude" value={alt} min={0} max={8800} step={100} unit="m" onChange={setAlt} color={6} hint={`Barometric pressure ${fmt(pressureAtAltitude(alt))} mmHg.`} />
        <Slider label="Plasma HCO₃⁻" value={hco3} min={10} max={40} step={1} unit="mM" onChange={setHco3} color={7} hint="Kidneys adjust this over days to compensate." />
      </div>
    </div>
  )
}

function respiratoryPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['shallow', 'hypervent', 'altitude', 'fio2'] as const)
  if (kind === 'shallow') {
    const a = breathe({ ...BREATHING_DEFAULTS, rr: 12, vt: 500 })
    const s = breathe({ ...BREATHING_DEFAULTS, rr: 24, vt: 250 })
    const o = shuffled(rng, ['PaCO₂ rises', 'PaCO₂ falls', 'No change: same minute ventilation'], 0)
    return { setup: 'Breathing changes from 12 × 500 mL to 24 × 250 mL (same 6 L/min minute ventilation), with 150 mL dead space.', question: 'What happens to arterial CO₂?', ...o, why: `Every breath wastes 150 mL on dead space, so alveolar ventilation drops from ${fmt(a.va)} to ${fmt(s.va)} L/min and PaCO₂ rises from ${fmt(a.paco2)} to ${fmt(s.paco2)} mmHg.` }
  }
  if (kind === 'hypervent') {
    const o = shuffled(rng, ['Respiratory alkalosis', 'Respiratory acidosis', 'Metabolic acidosis'], 0)
    const h = breathe({ ...BREATHING_DEFAULTS, rr: 24 })
    return { setup: 'During a panic attack, breathing doubles to 24 breaths/min.', question: 'What acid–base change results?', ...o, why: `PaCO₂ falls to ${fmt(h.paco2)} mmHg, so pH rises to ${fmt(h.ph, 3)}: blowing off CO₂ removes acid.` }
  }
  if (kind === 'altitude') {
    const hi = breathe({ ...BREATHING_DEFAULTS, patm: pressureAtAltitude(4000) })
    const o = shuffled(rng, ['Alveolar PO₂ falls even though air is still 21% O₂', 'Alveolar PO₂ stays ≈100', 'Alveolar PO₂ rises'], 0)
    return { setup: 'You climb to 4000 m, where air is still 21% oxygen.', question: 'What happens to alveolar PO₂?', ...o, why: `Barometric pressure falls to ${fmt(pressureAtAltitude(4000))} mmHg, so PAO₂ = 0.21 × (Patm − 47) − PaCO₂/0.8 = ${fmt(hi.pao2)} mmHg. The body then hyperventilates.` }
  }
  const o = shuffled(rng, ['It rises a lot (to over 600 mmHg)', 'It barely changes', 'It falls'], 0)
  return { setup: 'A patient breathes 100% oxygen at sea level.', question: 'What happens to alveolar PO₂?', ...o, why: `PAO₂ = 1.0 × 713 − 40/0.8 = ${fmt(breathe({ ...BREATHING_DEFAULTS, fio2: 1 }).pao2)} mmHg.` }
}

function respiratoryChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['pao2', 'va', 'ph'] as const)
  if (kind === 'pao2') {
    const fio2 = pick(rng, [0.21, 0.3, 0.4, 0.5])
    const paco2 = between(rng, 30, 60, 5)
    const ans = fio2 * 713 - paco2 / 0.8
    return { kind: 'number', prompt: `At sea level (760 mmHg), FiO₂ = ${fio2}, PaCO₂ = ${paco2} mmHg, R = 0.8. What is the alveolar PO₂?`, answer: ans, unit: 'mmHg', tolerance: 0.02, steps: ['PAO₂ = FiO₂ (Patm − 47) − PaCO₂/R', `= ${fio2} × 713 − ${paco2}/0.8`, `= ${fmt(ans)} mmHg`] }
  }
  if (kind === 'va') {
    const rr = between(rng, 8, 24, 2)
    const vt = between(rng, 300, 700, 50)
    const vd = 150
    const va = (rr * (vt - vd)) / 1000
    return { kind: 'number', prompt: `RR ${rr}/min, tidal volume ${vt} mL, dead space ${vd} mL. What is the alveolar ventilation?`, answer: va, unit: 'L/min', tolerance: 0.02, steps: ['VA = RR × (VT − VD)', `= ${rr} × ${vt - vd} mL`, `= ${fmt(va)} L/min`] }
  }
  const paco2 = pick(rng, [25, 30, 40, 50, 60])
  const hco3 = pick(rng, [14, 18, 24, 30])
  const ph = 6.1 + Math.log10(hco3 / (0.03 * paco2))
  return { kind: 'number', prompt: `PaCO₂ = ${paco2} mmHg and HCO₃⁻ = ${hco3} mM. What is the blood pH?`, answer: ph, unit: '', tolerance: 0.005, steps: ['pH = 6.1 + log(HCO₃⁻ / (0.03 × PaCO₂))', `= 6.1 + log(${hco3} / ${fmt(0.03 * paco2)})`, `= ${fmt(ph, 3)}`] }
}

export const respiratory: LabModule = {
  id: 'respiratory',
  subject: 'bio',
  title: 'Respiratory physiology',
  emoji: '🫁',
  tint: 2,
  blurb: 'Change breathing rate, depth, dead space, oxygen and altitude and see CO₂, alveolar O₂ and blood pH follow the real equations.',
  codes: ['3B.1'],
  equations: [
    { label: 'Alveolar ventilation', tex: '\\dot V_A = RR\\,(V_T - V_D)' },
    { label: 'CO₂', tex: 'P_aCO_2 = \\dfrac{0.863\\,\\dot V_{CO_2}}{\\dot V_A}' },
    { label: 'Alveolar gas', tex: 'P_AO_2 = F_iO_2\\,(P_{atm} - 47) - \\dfrac{P_aCO_2}{0.8}' },
    { label: 'Henderson–Hasselbalch', tex: 'pH = 6.1 + \\log\\dfrac{[HCO_3^-]}{0.03\\,P_aCO_2}' },
  ],
  assumptions: ['CO₂ production fixed at 200 mL/min; respiratory quotient 0.8; water vapour 47 mmHg at 37 °C.', 'Arterial PCO₂ equals alveolar PCO₂. Barometric pressure from an isothermal atmosphere (scale height 8.4 km).', 'HCO₃⁻ is set by you, standing in for kidney compensation.'],
  sources: ['West, Respiratory Physiology: The Essentials, ch. 2–3, 5; Guyton & Hall, ch. 40.'],
  Explore: RespiratoryExplore,
  predict: respiratoryPredict,
  challenge: respiratoryChallenge,
}

// ---------- Kidney ----------

function Nephron({ ra, re }: { ra: number; re: number }) {
  const wA = 14 / Math.sqrt(ra)
  const wE = 14 / Math.sqrt(re)
  return (
    <svg viewBox="0 0 320 120" className="mx-auto w-full max-w-md" role="img" aria-label="Afferent arteriole, glomerulus, efferent arteriole">
      <rect x="10" y={60 - wA / 2} width="100" height={wA} rx={wA / 2} className="fill-tint-7" />
      <circle cx="160" cy="60" r="38" className="fill-tint-7-soft stroke-tint-5" strokeWidth={4} />
      <circle cx="160" cy="60" r="24" className="fill-tint-7" opacity={0.5} />
      <rect x="210" y={60 - wE / 2} width="100" height={wE} rx={wE / 2} className="fill-tint-7" />
      <text x="60" y="105" textAnchor="middle" className="fill-muted text-[11px]">afferent</text>
      <text x="160" y="115" textAnchor="middle" className="fill-muted text-[11px]">glomerulus</text>
      <text x="260" y="105" textAnchor="middle" className="fill-muted text-[11px]">efferent</text>
    </svg>
  )
}

function KidneyExplore() {
  const [pa, setPa] = useState(100)
  const [ra, setRa] = useState(1)
  const [re, setRe] = useState(1)
  const [pbs, setPbs] = useState(15)
  const [pi, setPi] = useState(30)
  const g = { ...KIDNEY_DEFAULTS, pa, ra, re, pbs, pi }
  const o = kidney(g)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <Nephron ra={ra} re={re} />
        <div className="text-xs text-muted">Pushing fluid out of the capillary</div>
        <div className="flex h-8 overflow-hidden rounded-lg text-xs font-semibold text-white dark:text-bg" aria-label="Starling forces">
          <div className="flex items-center justify-center bg-tint-7" style={{ width: `${(o.pgc / 90) * 100}%` }}>P_GC {fmt(o.pgc)}</div>
        </div>
        <div className="text-xs text-muted">Holding it back, and the net push left over</div>
        <div className="flex h-8 overflow-hidden rounded-lg text-xs font-semibold text-white dark:text-bg">
          <div className="flex items-center justify-center bg-tint-1" style={{ width: `${(pbs / 90) * 100}%` }}>P_BS {pbs}</div>
          <div className="flex items-center justify-center bg-tint-5" style={{ width: `${(pi / 90) * 100}%` }}>π {pi}</div>
          {o.nfp > 0 && <div className="flex items-center justify-center bg-tint-2" style={{ width: `${(o.nfp / 90) * 100}%` }}>net {fmt(o.nfp)}</div>}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="GFR" value={o.gfr} unit="mL/min" color={2} />
          <Readout label="Renal plasma flow" value={o.rpf} unit="mL/min" color={7} />
          <Readout label="Filtration fraction" value={`${fmt(o.ff * 100)}%`} color={5} />
          <Readout label="Net filtration pressure" value={o.nfp} unit="mmHg" color={4} />
        </div>
      </div>
      <div className="space-y-3">
        <Slider label="Mean arterial pressure" value={pa} min={60} max={160} step={5} unit="mmHg" onChange={setPa} color={7} hint="Autoregulation (not modelled) normally keeps GFR steady from ~80 to 180." />
        <Slider label="Afferent resistance (× normal)" value={ra} min={0.5} max={3} step={0.1} onChange={setRa} color={1} hint="NSAIDs block prostaglandins that dilate it." />
        <Slider label="Efferent resistance (× normal)" value={re} min={0.5} max={3} step={0.1} onChange={setRe} color={6} hint="Angiotensin II constricts it; ACE inhibitors relax it." />
        <Slider label="Bowman's space pressure" value={pbs} min={5} max={40} step={1} unit="mmHg" onChange={setPbs} color={1} hint="Rises with a ureter blockage." />
        <Slider label="Plasma oncotic pressure" value={pi} min={15} max={45} step={1} unit="mmHg" onChange={setPi} color={5} />
      </div>
    </div>
  )
}

function kidneyPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['aff', 'eff', 'stone', 'protein'] as const)
  const base = kidney(KIDNEY_DEFAULTS)
  if (kind === 'aff') {
    const k = kidney({ ...KIDNEY_DEFAULTS, ra: 2 })
    const o = shuffled(rng, ['GFR and renal plasma flow both fall', 'GFR rises, RPF falls', 'Both rise'], 0)
    return { setup: 'The afferent arteriole constricts to twice its normal resistance.', question: 'What happens to GFR and RPF?', ...o, why: `Less blood gets in and less pressure reaches the glomerulus: P_GC ${fmt(base.pgc)} → ${fmt(k.pgc)} mmHg, GFR ${fmt(base.gfr)} → ${fmt(k.gfr)}, RPF ${fmt(base.rpf)} → ${fmt(k.rpf)} mL/min.` }
  }
  if (kind === 'eff') {
    const k = kidney({ ...KIDNEY_DEFAULTS, re: 1.5 })
    const o = shuffled(rng, ['GFR rises, RPF falls, so filtration fraction rises', 'GFR and RPF both fall', 'Nothing changes'], 0)
    return { setup: 'Angiotensin II constricts the efferent arteriole to 1.5× normal resistance.', question: 'What happens?', ...o, why: `Blood backs up in the glomerulus: P_GC ${fmt(base.pgc)} → ${fmt(k.pgc)} mmHg, GFR ${fmt(base.gfr)} → ${fmt(k.gfr)}, RPF ${fmt(base.rpf)} → ${fmt(k.rpf)}, FF ${fmt(base.ff * 100)}% → ${fmt(k.ff * 100)}%.` }
  }
  if (kind === 'stone') {
    const k = kidney({ ...KIDNEY_DEFAULTS, pbs: 25 })
    const o = shuffled(rng, ['GFR falls', 'GFR rises', 'No change'], 0)
    return { setup: "A kidney stone blocks the ureter and Bowman's space pressure rises from 15 to 25 mmHg.", question: 'What happens to GFR?', ...o, why: `Bowman's pressure opposes filtration: net pressure ${fmt(base.nfp)} → ${fmt(k.nfp)} mmHg, so GFR ${fmt(base.gfr)} → ${fmt(k.gfr)} mL/min.` }
  }
  const k = kidney({ ...KIDNEY_DEFAULTS, pi: 22 })
  const o = shuffled(rng, ['GFR rises', 'GFR falls', 'No change'], 0)
  return { setup: 'In liver failure plasma proteins fall and glomerular oncotic pressure drops from 30 to 22 mmHg.', question: 'What happens to GFR (other things equal)?', ...o, why: `Oncotic pressure holds fluid in the capillary; less of it means net filtration ${fmt(base.nfp)} → ${fmt(k.nfp)} mmHg and GFR ${fmt(base.gfr)} → ${fmt(k.gfr)} mL/min.` }
}

function kidneyChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['gfr', 'clear', 'ff'] as const)
  if (kind === 'gfr') {
    const pgc = between(rng, 45, 65)
    const pbs = between(rng, 10, 20)
    const pi = between(rng, 25, 32)
    const kf = 12.5
    const gfr = Math.max(kf * (pgc - pbs - pi), 0)
    return { kind: 'number', prompt: `P_GC = ${pgc}, P_BS = ${pbs}, π_GC = ${pi} mmHg, Kf = ${kf} mL/min/mmHg. What is the GFR?`, answer: gfr, unit: 'mL/min', tolerance: 0.02, steps: ['GFR = Kf × (P_GC − P_BS − π_GC)', `= ${kf} × (${pgc} − ${pbs} − ${pi}) = ${kf} × ${pgc - pbs - pi}`, `= ${fmt(gfr)} mL/min`] }
  }
  if (kind === 'clear') {
    const u = between(rng, 20, 150, 10)
    const v = pick(rng, [1, 1.5, 2])
    const p = pick(rng, [0.5, 1, 2])
    const c = clearance(u, v, p)
    return { kind: 'number', prompt: `Inulin: urine ${u} mg/mL, urine flow ${v} mL/min, plasma ${p} mg/mL. What is the clearance (= GFR for inulin)?`, answer: c, unit: 'mL/min', tolerance: 0.02, steps: ['C = U × V / P', `= ${u} × ${v} / ${p}`, `= ${fmt(c)} mL/min`] }
  }
  const gfr = between(rng, 90, 140, 5)
  const rpf = between(rng, 500, 750, 25)
  return { kind: 'number', prompt: `GFR is ${gfr} mL/min and renal plasma flow is ${rpf} mL/min. What is the filtration fraction (%)?`, answer: (gfr / rpf) * 100, unit: '%', tolerance: 0.02, steps: ['FF = GFR / RPF', `= ${gfr}/${rpf}`, `= ${fmt((gfr / rpf) * 100)}%`] }
}

export const kidneyModule: LabModule = {
  id: 'kidney',
  subject: 'bio',
  title: 'Kidney physiology',
  emoji: '🫘',
  tint: 6,
  blurb: 'Squeeze the afferent or efferent arteriole, block the ureter or drop plasma protein and watch GFR, plasma flow and filtration fraction.',
  codes: ['3B.6'],
  equations: [
    { label: 'Starling (glomerulus)', tex: 'GFR = K_f\\,(P_{GC} - P_{BS} - \\pi_{GC})' },
    { label: 'Clearance', tex: 'C = \\dfrac{U\\,V}{P}' },
    { label: 'Filtration fraction', tex: 'FF = \\dfrac{GFR}{RPF}' },
  ],
  assumptions: ['Normal: RPF 650 mL/min, P_GC 55, P_BS 15, π_GC 30 mmHg, Kf 12.5 mL/min/mmHg (GFR 125).', 'Afferent and efferent arterioles act as two resistors in series with renal venous pressure 10 mmHg; oncotic pressure is a fixed average (it really rises along the capillary).', 'Autoregulation and tubuloglomerular feedback are switched off so you can see the raw effects.'],
  sources: ['Guyton & Hall, Textbook of Medical Physiology, ch. 27; Boron & Boulpaep, ch. 34.'],
  Explore: KidneyExplore,
  predict: kidneyPredict,
  challenge: kidneyChallenge,
}
