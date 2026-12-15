import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import {
  carrier,
  cellVolume,
  effectiveOsm,
  fick,
  ghk,
  heart,
  ION_DEFAULTS,
  LYSIS_OSM,
  mapFromCuff,
  nernstIon,
  osmolarity,
  osmoticPressure,
  PLASMA_OSM,
  relResistance,
  SOLUTES,
  tonicity,
  type Heart,
} from './models'

// ---------- Membrane transport ----------

function MembraneExplore() {
  const [jmax, setJmax] = useState(10)
  const [kt, setKt] = useState(5)
  const [p, setP] = useState(0.4)
  const [c, setC] = useState(10)
  const [kOut, setKOut] = useState(ION_DEFAULTS.kOut)
  const [naOut, setNaOut] = useState(ION_DEFAULTS.naOut)
  const ions = { ...ION_DEFAULTS, kOut, naOut }
  const vm = ghk(ions)
  const ek = nernstIon(1, kOut, ions.kIn)
  const ena = nernstIon(1, naOut, ions.naIn)
  const ecl = nernstIon(-1, ions.clOut, ions.clIn)
  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <Chart
            title="Flux against concentration difference"
            x={[0, 40]}
            y={[0, 16]}
            xLabel="Concentration difference (mM)"
            yLabel="Flux (arbitrary units)"
            series={[
              { id: 'simple', label: 'Simple diffusion (Fick)', points: sample((x) => fick(p, 1, x), 0, 40, 2), tint: 1 },
              { id: 'carrier', label: 'Carrier (facilitated)', points: sample((x) => carrier(jmax, kt, x), 0, 40), tint: 7 },
            ]}
            hLines={[{ at: jmax, label: `Jmax ${jmax} (all carriers busy)`, tint: 7 }]}
            markers={[{ x: c, y: carrier(jmax, kt, c), tint: 7 }, { x: c, y: fick(p, 1, c), tint: 1 }]}
            onDrag={(x) => setC(Math.round(x))}
          />
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Simple flux" value={fick(p, 1, c)} color={1} />
            <Readout label="Carrier flux" value={carrier(jmax, kt, c)} color={7} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Concentration difference" value={c} min={0} max={40} step={1} unit="mM" onChange={setC} color={4} />
          <Slider label="Permeability × area" value={p} min={0.05} max={1} step={0.05} onChange={setP} color={1} hint="Small, nonpolar molecules (O₂, CO₂, steroids) have high permeability." />
          <Slider label="Carrier Jmax (number of carriers)" value={jmax} min={2} max={15} step={1} onChange={setJmax} color={7} />
          <Slider label="Carrier Kt (affinity)" value={kt} min={1} max={20} step={1} unit="mM" onChange={setKt} color={6} hint="Like Km: the difference giving half of Jmax." />
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-ink">Ions and the resting potential</h3>
          <div className="relative h-24 rounded-xl bg-surface-2">
            {[{ v: ek, l: 'E_K', t: 1, top: false }, { v: ecl, l: 'E_Cl', t: 5, top: true }, { v: vm, l: 'Vm', t: 4, top: false }, { v: ena, l: 'E_Na', t: 7, top: false }].map((e) => (
              <div key={e.l} className="absolute top-5 bottom-5 w-1" style={{ left: `${((Math.min(Math.max(e.v, -120), 80) + 120) / 200) * 100}%` }}>
                <span className={cn('block h-full w-1 rounded', tint(e.t).bg)} />
                <span className={cn('absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold', e.top ? '-top-4' : '-bottom-4', tint(e.t).text)}>{e.l}</span>
              </div>
            ))}
            <span className="absolute bottom-0.5 left-2 text-[10px] text-muted">−120 mV</span>
            <span className="absolute bottom-0.5 right-2 text-[10px] text-muted">+80 mV</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="E_K" value={ek} unit="mV" color={1} />
            <Readout label="E_Na" value={ena} unit="mV" color={7} />
            <Readout label="E_Cl" value={ecl} unit="mV" color={5} />
            <Readout label="Resting Vm (GHK)" value={vm} unit="mV" color={4} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Outside K⁺" value={kOut} min={1} max={20} step={0.5} unit="mM" onChange={setKOut} color={1} hint="High blood K⁺ (hyperkalaemia) depolarises cells." />
          <Slider label="Outside Na⁺" value={naOut} min={110} max={170} step={1} unit="mM" onChange={setNaOut} color={7} />
          <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">At rest the membrane is mostly permeable to K⁺ (P_K : P_Na : P_Cl = 1 : 0.04 : 0.45), so Vm sits near E_K.</p>
        </div>
      </section>
    </div>
  )
}

function membranePredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['saturate', 'k', 'active', 'o2'] as const)
  if (kind === 'saturate') {
    const o = shuffled(rng, ['Carrier flux levels off; simple diffusion keeps rising', 'Both keep rising in a straight line', 'Both level off'], 0)
    return { setup: 'You keep raising the glucose gradient across a cell that uses GLUT carriers, and also an O₂ gradient.', question: 'What happens to the two fluxes?', ...o, why: 'Carriers saturate once every one is busy (Jmax); O₂ crosses the lipid bilayer directly, so Fick’s law stays linear.', reveal: () => <Chart title="Flux" x={[0, 40]} y={[0, 16]} xLabel="ΔC (mM)" yLabel="Flux" series={[{ id: 's', label: 'Simple', points: sample((x) => fick(0.4, 1, x), 0, 40, 2), tint: 1 }, { id: 'c', label: 'Carrier', points: sample((x) => carrier(10, 5, x), 0, 40), tint: 7 }]} /> }
  }
  if (kind === 'k') {
    const o = shuffled(rng, ['It depolarises (less negative)', 'It hyperpolarises (more negative)', 'No change'], 0)
    return { setup: 'Blood K⁺ rises from 5 to 10 mM (hyperkalaemia).', question: 'What happens to the resting membrane potential?', ...o, why: `E_K moves from ${fmt(nernstIon(1, 5, 140))} to ${fmt(nernstIon(1, 10, 140))} mV, and resting Vm follows it (${fmt(ghk(ION_DEFAULTS))} → ${fmt(ghk({ ...ION_DEFAULTS, kOut: 10 }))} mV).` }
  }
  if (kind === 'active') {
    const o = shuffled(rng, ['Primary active transport (uses ATP directly)', 'Facilitated diffusion', 'Secondary active transport'], 0)
    return { setup: 'The Na⁺/K⁺-ATPase moves 3 Na⁺ out and 2 K⁺ in, both against their gradients.', question: 'What kind of transport is this?', ...o, why: 'It hydrolyses ATP itself. Secondary active transporters (like SGLT) use the Na⁺ gradient the pump creates.' }
  }
  const o = shuffled(rng, ['O₂', 'Glucose', 'Na⁺'], 0)
  return { setup: 'Compare O₂, glucose and Na⁺ at the same concentration gradient.', question: 'Which crosses a pure lipid bilayer fastest?', ...o, why: 'Small and nonpolar molecules dissolve in the bilayer. Glucose (large, polar) and Na⁺ (charged) need proteins.' }
}

function membraneChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.5) {
    const ion = pick(rng, [{ n: 'K⁺', z: 1, o: 5, i: 140 }, { n: 'Na⁺', z: 1, o: 145, i: 15 }, { n: 'Ca²⁺', z: 2, o: 2, i: 0.0001 }, { n: 'Cl⁻', z: -1, o: 110, i: 10 }])
    const e = nernstIon(ion.z, ion.o, ion.i)
    return { kind: 'number', prompt: `${ion.n}: ${ion.o} mM outside, ${ion.i} mM inside, 37 °C. What is its Nernst potential?`, answer: e, unit: 'mV', tolerance: 0.04, steps: ['E = (61.5/z) · log(out/in)', `= (61.5/${ion.z}) · log(${ion.o}/${ion.i})`, `= ${fmt(e)} mV`] }
  }
  const jmax = between(rng, 6, 20, 2)
  const kt = between(rng, 2, 10)
  const c = kt * pick(rng, [1, 3, 9])
  const j = carrier(jmax, kt, c)
  return { kind: 'number', prompt: `A carrier has Jmax = ${jmax} and Kt = ${kt} mM. What is the flux at ${c} mM?`, answer: j, unit: '', tolerance: 0.03, steps: ['J = Jmax · C / (Kt + C)', `= ${jmax} · ${c} / (${kt} + ${c})`, `= ${fmt(j)} (${fmt((100 * j) / jmax)}% of Jmax)`] }
}

export const membrane: LabModule = {
  id: 'membrane-transport',
  subject: 'bio',
  title: 'Membrane transport',
  emoji: '🚪',
  tint: 1,
  blurb: 'Race simple diffusion against saturable carriers, then change blood K⁺ and Na⁺ and watch Nernst potentials and the resting potential move.',
  codes: ['2A.1', '3A.2'],
  equations: [
    { label: "Fick's law", tex: 'J = P\\,A\\,\\Delta C' },
    { label: 'Carrier', tex: 'J = \\dfrac{J_{max}\\,C}{K_t + C}' },
    { label: 'Nernst (37 °C)', tex: 'E = \\dfrac{61.5}{z}\\log\\dfrac{[\\text{out}]}{[\\text{in}]}\\ \\text{mV}' },
    { label: 'GHK', tex: 'V_m = 61.5\\log\\dfrac{P_K[K]_o + P_{Na}[Na]_o + P_{Cl}[Cl]_i}{P_K[K]_i + P_{Na}[Na]_i + P_{Cl}[Cl]_o}' },
  ],
  assumptions: ['Flux units are arbitrary; the shapes (linear vs saturating) are the point.', 'Typical mammalian neuron concentrations; resting permeability ratio 1 : 0.04 : 0.45 (Hodgkin & Katz).', 'Body temperature 37 °C.'],
  sources: ['Boron & Boulpaep, Medical Physiology, ch. 5–6; Hodgkin & Katz (1949), J Physiol 108:37.'],
  Explore: MembraneExplore,
  predict: membranePredict,
  challenge: membraneChallenge,
}

// ---------- Osmosis ----------

function Cell({ v }: { v: number }) {
  const lysed = !Number.isFinite(v) || v > 1.55
  const r = 44 * Math.sqrt(Math.min(Number.isFinite(v) ? v : 2, 1.8))
  return (
    <svg viewBox="0 0 200 140" className="mx-auto w-full max-w-xs" role="img" aria-label={lysed ? 'Cell bursts' : `Cell at ${Math.round(v * 100)}% of normal volume`}>
      {lysed ? (
        <>
          {Array.from({ length: 10 }, (_, i) => (
            <circle key={i} cx={100 + 60 * Math.cos(i * 0.63)} cy={70 + 45 * Math.sin(i * 0.63)} r={5} className="fill-tint-7-soft stroke-tint-7" />
          ))}
          <text x="100" y="75" textAnchor="middle" className="fill-tint-7 text-[14px] font-bold">Lysis</text>
        </>
      ) : (
        <ellipse cx="100" cy="70" rx={r * 1.25} ry={r * (v < 0.9 ? 0.6 : 0.8)} className={cn('stroke-tint-7', v < 0.9 ? 'fill-tint-7-soft' : 'fill-tint-7-soft')} strokeWidth={3} strokeDasharray={v < 0.9 ? '6 3' : undefined} />
      )}
    </svg>
  )
}

function OsmosisExplore() {
  const [sid, setSid] = useState('nacl')
  const [mM, setMM] = useState(145)
  const s = SOLUTES.find((x) => x.id === sid)!
  const osm = osmolarity(s, mM)
  const eff = effectiveOsm(s, mM)
  const v = cellVolume(eff)
  const ton = tonicity(eff)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <div className={cn('rounded-xl p-3', ton === 'isotonic' ? 'bg-tint-2-soft' : ton === 'hypotonic' ? 'bg-tint-1-soft' : 'bg-tint-6-soft')}>
          <Cell v={v} />
        </div>
        <Chart
          title="Red cell volume against outside effective osmolarity"
          x={[50, 600]}
          y={[0, 2.5]}
          xLabel="Outside effective osmolarity (mOsm/L)"
          yLabel="Volume (× normal)"
          series={[{ id: 'v', label: 'Volume', points: sample((x) => cellVolume(x), 50, 600), tint: 7 }]}
          vLines={[{ at: PLASMA_OSM, label: 'plasma 290', tint: 2 }, { at: LYSIS_OSM, label: 'lysis ≈150', tint: 7 }]}
          markers={eff > 0 && eff <= 600 ? [{ x: eff, y: v, tint: 4 }] : []}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Osmolarity" value={osm} unit="mOsm/L" color={4} />
          <Readout label="Effective (tonicity)" value={eff} unit="mOsm/L" color={5} />
          <Readout label="Tonicity" value={eff === 0 ? 'Acts hypotonic' : ton} color={ton === 'isotonic' ? 2 : 7} />
          <Readout label="Osmotic pressure" value={osmoticPressure(osm / 1000)} unit="atm" color={1} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips label="Solute" value={sid} onChange={setSid} options={SOLUTES.map((x) => ({ id: x.id, label: x.label, color: x.permeant ? 12 : 5 }))} />
        <Slider label="Concentration" value={mM} min={0} max={300} step={5} unit="mM" onChange={setMM} color={4} hint="0.9% saline ≈ 154 mM NaCl; 5% dextrose ≈ 278 mM glucose." />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Urea crosses membranes, so a urea solution of any strength ends up behaving like pure water for the cell: it is not an effective osmole. Glucose is treated as staying outside over the short term.</p>
      </div>
    </div>
  )
}

function osmosisPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['urea', 'water', 'cacl2', 'saline'] as const)
  if (kind === 'urea') {
    const o = shuffled(rng, ['Swell and burst', 'Stay the same', 'Shrink'], 0)
    return { setup: 'Red cells are placed in 300 mM urea (300 mOsm/L, same as plasma).', question: 'What happens to them?', ...o, why: 'Urea diffuses in, water follows it, and the cells swell: urea adds osmolarity but not tonicity.', reveal: () => <Cell v={cellVolume(0)} /> }
  }
  if (kind === 'water') {
    const o = shuffled(rng, ['Water moves in; cells swell', 'Water moves out; cells shrink', 'No net movement'], 0)
    return { setup: 'Red cells go into 100 mOsm/L NaCl.', question: 'Which way does water move?', ...o, why: `Water moves toward higher solute concentration (inside, 290). Volume → ${fmt(cellVolume(100))}× normal, past the ≈150 lysis point.`, reveal: () => <Cell v={cellVolume(100)} /> }
  }
  if (kind === 'cacl2') {
    const o = shuffled(rng, ['100 mM CaCl₂', '100 mM NaCl', 'Same osmolarity'], 0)
    return { setup: 'Compare 100 mM CaCl₂ and 100 mM NaCl.', question: 'Which has the higher osmolarity?', ...o, why: 'CaCl₂ gives 3 particles (300 mOsm/L), NaCl gives 2 (200 mOsm/L).' }
  }
  const o = shuffled(rng, ['About the same', 'Swell a lot', 'Shrink a lot'], 0)
  return { setup: 'Red cells go into 0.9% saline (154 mM NaCl ≈ 308 mOsm/L).', question: 'What happens to their volume?', ...o, why: `That is close to isotonic: volume ≈ ${fmt(cellVolume(308))}× normal. This is why it is called "normal saline".`, reveal: () => <Cell v={cellVolume(308)} /> }
}

function osmosisChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.5) {
    const s = pick(rng, SOLUTES.filter((x) => !x.permeant))
    const mM = between(rng, 50, 200, 10)
    const pi = osmoticPressure(osmolarity(s, mM) / 1000)
    return { kind: 'number', prompt: `What is the osmotic pressure of ${mM} mM ${s.label} at 37 °C (ideal)?`, answer: pi, unit: 'atm', tolerance: 0.03, steps: ['π = iMRT', `= ${s.i} × ${mM / 1000} × 0.0821 × 310`, `= ${fmt(pi)} atm`] }
  }
  const s = pick(rng, SOLUTES)
  const mM = pick(rng, [50, 100, 145, 150, 200, 290])
  const eff = effectiveOsm(s, mM)
  const ans = eff === 0 ? 'Swell (urea enters with water)' : tonicity(eff) === 'isotonic' ? 'No change' : tonicity(eff) === 'hypotonic' ? 'Swell' : 'Shrink'
  const opts = eff === 0 ? [ans, 'No change', 'Shrink'] : ['Swell', 'No change', 'Shrink']
  const o = shuffled(rng, opts, opts.indexOf(ans))
  return { kind: 'choice', prompt: `Red cells (inside ≈ 290 mOsm/L) are put in ${mM} mM ${s.label}. What happens to them?`, ...o, steps: [`Osmolarity = ${s.i} × ${mM} = ${osmolarity(s, mM)} mOsm/L.`, s.permeant ? 'Urea is permeant, so the effective osmolarity is 0.' : `All of it is effective: ${eff} mOsm/L vs 290 inside.`, `→ ${ans}.`] }
}

export const osmosis: LabModule = {
  id: 'osmosis',
  subject: 'bio',
  title: 'Osmosis and tonicity',
  emoji: '💧',
  tint: 2,
  blurb: 'Drop red cells into salt, glucose or urea at any strength and watch them shrink, swell or burst.',
  codes: ['2A.1', '3B.6'],
  equations: [
    { label: 'Osmotic pressure', tex: '\\pi = iMRT' },
    { label: 'Osmolarity', tex: '\\text{osm} = i \\times M' },
    { label: 'Boyle–van ’t Hoff', tex: 'V = b + (1-b)\\,\\dfrac{\\text{osm}_{in}}{\\text{osm}_{out}}' },
  ],
  assumptions: ['Ideal solutions (i = number of ions); real NaCl has an osmotic coefficient ≈ 0.93.', 'About 40% of red-cell volume is non-osmotic (b ≈ 0.4); lysis below ≈ 150 mOsm/L. Both approximate.', 'Glucose is treated as impermeant over minutes; urea as fully permeant.'],
  sources: ['Boron & Boulpaep, Medical Physiology, ch. 5; Guyton & Hall, Textbook of Medical Physiology, ch. 4.'],
  Explore: OsmosisExplore,
  predict: osmosisPredict,
  challenge: osmosisChallenge,
}

// ---------- Cardiovascular ----------

function PvLoop({ h }: { h: Heart }) {
  const o = heart(h)
  const lo = 8
  const pts: [number, number][] = [
    [h.esv, lo - 3],
    [h.edv, lo],
    [h.edv, o.dbp],
    [(h.edv + h.esv) / 2 + o.sv * 0.15, o.sbp],
    [h.esv, o.sbp * 0.9],
    [h.esv, lo - 3],
  ]
  return (
    <Chart
      title="Left ventricle pressure–volume loop"
      x={[0, 250]}
      y={[0, 200]}
      xLabel="Volume (mL)"
      yLabel="Pressure (mmHg)"
      series={[{ id: 'loop', label: 'PV loop', points: pts, tint: 7 }]}
      markers={[{ x: h.edv, y: lo, tint: 1, label: `EDV ${h.edv}` }, { x: h.esv, y: o.sbp * 0.9, tint: 5, label: `ESV ${h.esv}` }]}
      hLines={[{ at: o.map, label: `MAP ${fmt(o.map)}`, tint: 4 }]}
    />
  )
}

function CardioExplore() {
  const [hr, setHr] = useState(70)
  const [edv, setEdv] = useState(120)
  const [esv, setEsv] = useState(50)
  const [tpr, setTpr] = useState(18)
  const [radius, setRadius] = useState(1)
  const h = { hr, edv, esv: Math.min(esv, edv), tpr: tpr * relResistance(radius) }
  const o = heart(h)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <PvLoop h={h} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Stroke volume" value={o.sv} unit="mL" color={7} />
          <Readout label="Ejection fraction" value={`${fmt(o.ef * 100)}%`} color={5} />
          <Readout label="Cardiac output" value={o.co} unit="L/min" color={1} />
          <Readout label="Blood pressure" value={`${Math.round(o.sbp)}/${Math.round(o.dbp)}`} unit="mmHg" color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="Heart rate" value={hr} min={40} max={180} step={1} unit="bpm" onChange={setHr} color={7} />
        <Slider label="End-diastolic volume (filling)" value={edv} min={60} max={220} step={5} unit="mL" onChange={setEdv} color={1} hint="More venous return → more stretch → stronger beat (Frank–Starling)." />
        <Slider label="End-systolic volume" value={esv} min={10} max={150} step={5} unit="mL" onChange={setEsv} color={5} hint="Higher contractility empties the ventricle more (lower ESV)." />
        <Slider label="Peripheral resistance" value={tpr} min={8} max={35} step={1} unit="mmHg·min/L" onChange={setTpr} color={4} />
        <Slider label="Arteriole radius (× normal)" value={radius} min={0.7} max={1.3} step={0.05} onChange={setRadius} color={6} hint={`Resistance × ${fmt(relResistance(radius))} (Poiseuille, 1/r⁴).`} />
      </div>
    </div>
  )
}

function cardioPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['constrict', 'hr', 'starling', 'ef'] as const)
  if (kind === 'constrict') {
    const o = shuffled(rng, ['Resistance rises about 2.4×', 'Resistance rises 1.25×', 'Resistance falls'], 0)
    return { setup: 'Arterioles constrict to 80% of their radius.', question: 'What happens to their resistance?', ...o, why: `R ∝ 1/r⁴: 1/0.8⁴ = ${fmt(relResistance(0.8))}. Small radius changes have huge effects.` }
  }
  if (kind === 'hr') {
    const o = shuffled(rng, ['MAP rises (CO rises)', 'MAP falls', 'No change'], 0)
    return { setup: 'Heart rate goes from 70 to 100 bpm with the same stroke volume (70 mL) and resistance.', question: 'What happens to mean arterial pressure?', ...o, why: `CO = HR × SV: ${fmt(heart({ hr: 70, edv: 120, esv: 50, tpr: 18 }).co)} → ${fmt(heart({ hr: 100, edv: 120, esv: 50, tpr: 18 }).co)} L/min, and MAP = CO × TPR.` }
  }
  if (kind === 'starling') {
    const o = shuffled(rng, ['Stroke volume rises', 'Stroke volume falls', 'No change'], 0)
    return { setup: 'A saline infusion raises venous return and end-diastolic volume, with the same end-systolic volume.', question: 'What happens to stroke volume?', ...o, why: 'SV = EDV − ESV. More filling stretches the fibres toward optimal overlap, so the heart ejects more (Frank–Starling).' }
  }
  const o = shuffled(rng, ['Falls', 'Rises', 'Stays the same'], 0)
  return { setup: 'After a heart attack, the ventricle contracts weakly and end-systolic volume rises from 50 to 90 mL (EDV 120 mL).', question: 'What happens to the ejection fraction?', ...o, why: 'EF = SV/EDV: 70/120 = 58% → 30/120 = 25%.' }
}

function cardioChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['co', 'map', 'ef'] as const)
  if (kind === 'co') {
    const hr = between(rng, 55, 110, 5)
    const sv = between(rng, 50, 100, 5)
    return { kind: 'number', prompt: `Heart rate ${hr} bpm, stroke volume ${sv} mL. What is the cardiac output?`, answer: (hr * sv) / 1000, unit: 'L/min', tolerance: 0.02, steps: ['CO = HR × SV', `= ${hr} × ${sv} mL = ${hr * sv} mL/min`, `= ${fmt((hr * sv) / 1000)} L/min`] }
  }
  if (kind === 'map') {
    const sbp = between(rng, 100, 160, 5)
    const dbp = between(rng, 60, 95, 5)
    const m = mapFromCuff(sbp, dbp)
    return { kind: 'number', prompt: `Blood pressure ${sbp}/${dbp} mmHg. Estimate the mean arterial pressure.`, answer: m, unit: 'mmHg', tolerance: 0.02, steps: ['MAP ≈ DBP + (SBP − DBP)/3', `= ${dbp} + ${sbp - dbp}/3`, `= ${fmt(m)} mmHg`] }
  }
  const edv = between(rng, 100, 180, 10)
  const esv = between(rng, 30, 90, 10)
  return { kind: 'number', prompt: `EDV ${edv} mL, ESV ${esv} mL. What is the ejection fraction (%)?`, answer: ((edv - esv) / edv) * 100, unit: '%', tolerance: 0.02, steps: ['EF = (EDV − ESV)/EDV', `= ${edv - esv}/${edv}`, `= ${fmt(((edv - esv) / edv) * 100)}%`] }
}

export const cardiovascular: LabModule = {
  id: 'cardiovascular',
  subject: 'bio',
  title: 'Cardiovascular physiology',
  emoji: '❤️',
  tint: 7,
  blurb: 'Set heart rate, filling, contractility and resistance and watch the pressure–volume loop, cardiac output and blood pressure respond.',
  codes: ['3B.2'],
  equations: [
    { label: 'Cardiac output', tex: 'CO = HR \\times SV' },
    { label: 'Pressure', tex: 'MAP = CO \\times TPR' },
    { label: 'Ejection fraction', tex: 'EF = \\dfrac{EDV - ESV}{EDV}' },
    { label: 'Cuff estimate', tex: 'MAP \\approx DBP + \\tfrac{1}{3}(SBP - DBP)' },
  ],
  assumptions: ['Central venous pressure taken as 0 in MAP = CO × TPR.', 'Pulse pressure ≈ SV / arterial compliance with compliance fixed at 1.5 mL/mmHg (approximate).', 'The PV loop shape is schematic; its corners come from the numbers above.'],
  sources: ['Guyton & Hall, Textbook of Medical Physiology, ch. 9, 15, 19; Klabunde, Cardiovascular Physiology Concepts.'],
  Explore: CardioExplore,
  predict: cardioPredict,
  challenge: cardioChallenge,
}
