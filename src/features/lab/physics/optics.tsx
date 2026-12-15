import { useState } from 'react'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { criticalAngle, describeImage, diopters, focalSign, imageDistance, magnification, MEDIA, snell, type Optic } from './models'

// ---------- Refraction (optics) ----------

type MediumId = (typeof MEDIA)[number]['id']
const nOf = (id: MediumId) => MEDIA.find((m) => m.id === id)!.n

function RayPicture({ n1, n2, theta }: { n1: number; n2: number; theta: number }) {
  const out = snell(n1, n2, theta)
  const r = 90
  const rad = (d: number) => (d * Math.PI) / 180
  const inX = 150 - r * Math.sin(rad(theta))
  const inY = 100 - r * Math.cos(rad(theta))
  const reflX = 150 + r * Math.sin(rad(theta))
  return (
    <svg viewBox="0 0 300 200" className="w-full max-w-sm" role="img" aria-label={out === null ? 'Total internal reflection' : `Ray bends to ${fmt(out)} degrees`}>
      <rect x="0" y="0" width="300" height="100" className="fill-surface-2" />
      <rect x="0" y="100" width="300" height="100" className="fill-tint-1-soft" />
      <line x1="150" y1="5" x2="150" y2="195" className="stroke-muted" strokeDasharray="4 4" />
      <line x1={inX} y1={inY} x2="150" y2="100" className="stroke-tint-7" strokeWidth={3} />
      {out === null ? (
        <line x1="150" y1="100" x2={reflX} y2={inY} className="stroke-tint-7" strokeWidth={3} />
      ) : (
        <>
          <line x1="150" y1="100" x2={reflX} y2={inY} className="stroke-tint-7" strokeWidth={1} strokeOpacity={0.35} />
          <line x1="150" y1="100" x2={150 + r * Math.sin(rad(out))} y2={100 + r * Math.cos(rad(out))} className="stroke-tint-5" strokeWidth={3} />
        </>
      )}
      <text x="6" y="16" className="fill-muted text-[11px]">n₁ = {n1}</text>
      <text x="6" y="190" className="fill-muted text-[11px]">n₂ = {n2}</text>
    </svg>
  )
}

function OpticsExplore() {
  const [m1, setM1] = useState<MediumId>('glass')
  const [m2, setM2] = useState<MediumId>('air')
  const [theta, setTheta] = useState(30)
  const n1 = nOf(m1)
  const n2 = nOf(m2)
  const out = snell(n1, n2, theta)
  const crit = criticalAngle(n1, n2)
  const opts = MEDIA.map((m) => ({ id: m.id, label: `${m.label} (${m.n})`, color: 1 }))
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <div className="grid items-center gap-3 sm:grid-cols-[1fr_1fr]">
          <RayPicture n1={n1} n2={n2} theta={theta} />
          <Chart
            title="Refraction angle against incidence angle"
            x={[0, 90]}
            y={[0, 90]}
            xLabel="Incidence θ₁ (°)"
            yLabel="Refraction θ₂ (°)"
            series={[{ id: 's', label: 'θ₂', points: sample((t) => snell(n1, n2, t) ?? Number.NaN, 0, 90, 180), tint: 5 }]}
            vLines={crit !== null ? [{ at: crit, label: `critical ${fmt(crit)}°`, tint: 7 }] : []}
            markers={out !== null ? [{ x: theta, y: out, tint: 7 }] : []}
            onDrag={(x) => setTheta(Math.round(x))}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="θ₂" value={out === null ? 'Total internal reflection' : `${fmt(out)}°`} color={5} />
          <Readout label="Critical angle" value={crit === null ? 'none (n₁ ≤ n₂)' : `${fmt(crit)}°`} color={7} />
          <Readout label="Speed in medium 2" value={3e8 / n2} unit="m/s" color={1} />
          <Readout label="Bends" value={n2 > n1 ? 'Toward normal' : n2 < n1 ? 'Away from normal' : 'Straight'} color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Light starts in</div>
          <Chips label="Medium 1" value={m1} onChange={setM1} options={opts} />
        </div>
        <div>
          <div className="mb-1 text-sm font-medium text-ink">and enters</div>
          <Chips label="Medium 2" value={m2} onChange={setM2} options={opts} />
        </div>
        <Slider label="Incidence angle θ₁" value={theta} min={0} max={89} step={1} unit="°" onChange={setTheta} color={7} hint="Measured from the normal (dashed line)." />
      </div>
    </div>
  )
}

function opticsPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['bend', 'tir', 'speed', 'freq'] as const)
  if (kind === 'bend') {
    const o = shuffled(rng, ['Toward the normal', 'Away from the normal', 'It does not bend'], 0)
    return { setup: 'A light ray passes from air into water at 40°.', question: 'Which way does it bend?', ...o, why: `Into a higher index, light slows and bends toward the normal: θ₂ = ${fmt(snell(1, 1.33, 40) ?? 0)}°.` }
  }
  if (kind === 'tir') {
    const c = criticalAngle(1.52, 1)!
    const th = pick(rng, [Math.round(c) - 10, Math.round(c) + 5])
    const o = shuffled(rng, ['It is totally reflected back into the glass', 'It refracts out into the air'], th > c ? 0 : 1)
    return { setup: `Light inside glass (n = 1.52) hits the glass–air surface at ${th}°.`, question: 'What happens?', ...o, why: `The critical angle is sin⁻¹(1/1.52) = ${fmt(c)}°. ${th > c ? 'Beyond it, all light reflects (this is how optical fibres and endoscopes work).' : 'Below it, the ray escapes, bending away from the normal.'}` }
  }
  if (kind === 'speed') {
    const o = shuffled(rng, ['Diamond (n = 2.42)', 'Water (n = 1.33)', 'Same in both'], 1)
    return { setup: 'Compare light travelling in water and in diamond.', question: 'Where is light faster?', ...o, why: `v = c/n, so lower n is faster: water ${fmt(3e8 / 1.33)} m/s vs diamond ${fmt(3e8 / 2.42)} m/s.` }
  }
  const o = shuffled(rng, ['Its frequency stays the same; its wavelength shortens', 'Its frequency drops', 'Its wavelength grows'], 0)
  return { setup: 'Red light goes from air into glass.', question: 'What happens to its frequency and wavelength?', ...o, why: 'Frequency is set by the source and never changes at a boundary. Speed falls by n, so λ = v/f falls by n too.' }
}

function opticsChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.5) {
    const n2 = pick(rng, [1.33, 1.5, 1.52])
    const t = between(rng, 20, 60, 5)
    const out = snell(1, n2, t)!
    return { kind: 'number', prompt: `Light in air hits a surface with n = ${n2} at ${t}°. What is the refraction angle?`, answer: out, unit: '°', tolerance: 0.02, steps: ['n₁ sin θ₁ = n₂ sin θ₂', `sin θ₂ = sin ${t}° / ${n2} = ${fmt(Math.sin((t * Math.PI) / 180) / n2)}`, `θ₂ = ${fmt(out)}°`] }
  }
  const n1 = pick(rng, [1.33, 1.5, 2.42])
  const c = criticalAngle(n1, 1)!
  return { kind: 'number', prompt: `What is the critical angle for light going from a medium with n = ${n1} into air?`, answer: c, unit: '°', tolerance: 0.02, steps: ['sin θc = n₂/n₁', `= 1/${n1} = ${fmt(1 / n1)}`, `θc = ${fmt(c)}°`] }
}

export const optics: LabModule = {
  id: 'optics',
  subject: 'physics',
  title: 'Optics: refraction',
  emoji: '🌈',
  tint: 5,
  blurb: 'Shine a ray between air, water, glass and diamond; find the critical angle and total internal reflection.',
  codes: ['4D.2', '4D.4'],
  equations: [
    { label: "Snell's law", tex: 'n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2' },
    { label: 'Index', tex: 'n = \\dfrac{c}{v}' },
    { label: 'Critical angle', tex: '\\sin\\theta_c = \\dfrac{n_2}{n_1}\\quad (n_1 > n_2)' },
  ],
  assumptions: ['Monochromatic light; indices at visible wavelengths (dispersion ignored).', 'Flat, smooth boundary; angles from the normal.'],
  sources: ['Refractive indices: CRC Handbook. Hecht, Optics, ch. 4.'],
  Explore: OpticsExplore,
  predict: opticsPredict,
  challenge: opticsChallenge,
}

// ---------- Lenses and mirrors ----------

const OPTICS: { id: Optic; label: string; color: number }[] = [
  { id: 'converging', label: 'Converging lens', color: 1 },
  { id: 'diverging', label: 'Diverging lens', color: 6 },
  { id: 'concave', label: 'Concave mirror', color: 5 },
  { id: 'convex', label: 'Convex mirror', color: 7 },
]

const isMirror = (o: Optic) => o === 'concave' || o === 'convex'

function LensDiagram({ o, f, dObj, dImg, m }: { o: Optic; f: number; dObj: number; dImg: number; m: number }) {
  const W = 400
  const H = 160
  const cx = 200
  const scale = 2.2
  const h = 30
  const X = (d: number) => cx - d * scale
  const imgX = isMirror(o) ? X(dImg) : cx + dImg * scale
  const finite = Number.isFinite(dImg) && Math.abs(dImg) < 200
  /** Image height, capped so a huge magnification stays inside the drawing. */
  const ih = Math.max(-72, Math.min(72, h * m))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Object at ${dObj} cm, image at ${fmt(dImg)} cm`}>
      <line x1="0" y1={H / 2} x2={W} y2={H / 2} className="stroke-line" />
      {isMirror(o) ? (
        <path d={`M${cx},20 Q${cx + (o === 'concave' ? 18 : -18)},${H / 2} ${cx},${H - 20}`} className="fill-none stroke-tint-5" strokeWidth={4} />
      ) : (
        <ellipse cx={cx} cy={H / 2} rx={o === 'converging' ? 8 : 3} ry={H / 2 - 18} className="fill-tint-1-soft stroke-tint-1" strokeWidth={2} />
      )}
      {[f, -f].map((ff, k) => (
        <circle key={k} cx={cx - ff * scale} cy={H / 2} r={3} className="fill-tint-4" />
      ))}
      <text x={cx - Math.abs(f) * scale - 4} y={H / 2 + 16} className="fill-tint-4 text-[10px]">F</text>
      <line x1={X(dObj)} x2={X(dObj)} y1={H / 2} y2={H / 2 - h} className="stroke-tint-2" strokeWidth={4} />
      <polygon points={`${X(dObj) - 5},${H / 2 - h + 6} ${X(dObj) + 5},${H / 2 - h + 6} ${X(dObj)},${H / 2 - h - 2}`} className="fill-tint-2" />
      {finite && (
        <>
          <line x1={imgX} x2={imgX} y1={H / 2} y2={H / 2 - ih} className="stroke-tint-7" strokeWidth={4} strokeDasharray={dImg < 0 ? '5 4' : undefined} />
          <polygon points={`${imgX - 5},${H / 2 - ih + (ih > 0 ? 6 : -6)} ${imgX + 5},${H / 2 - ih + (ih > 0 ? 6 : -6)} ${imgX},${H / 2 - ih + (ih > 0 ? -2 : 2)}`} className="fill-tint-7" />
          <text x={imgX + 4} y={H / 2 - ih + (ih > 0 ? 0 : 12)} className="fill-tint-7 text-[10px]">image</text>
        </>
      )}
      <text x={X(dObj) - 14} y={H - 6} className="fill-tint-2 text-[10px]">object</text>
    </svg>
  )
}

function LensExplore() {
  const [o, setO] = useState<Optic>('converging')
  const [fAbs, setF] = useState(20)
  const [dObj, setD] = useState(30)
  const f = fAbs * focalSign(o)
  const dImg = imageDistance(f, dObj)
  const m = magnification(dObj, dImg)
  const d = describeImage(dImg, m)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <LensDiagram o={o} f={f} dObj={dObj} dImg={dImg} m={m} />
        <Chart
          title="Image distance against object distance"
          x={[1, 80]}
          y={[-80, 80]}
          xLabel="Object distance (cm)"
          yLabel="Image distance (cm)"
          series={[{ id: 'di', label: 'dᵢ', points: sample((x) => { const di = imageDistance(f, x); return Math.abs(di) > 400 ? Number.NaN : di }, 1, 80, 300), tint: 5 }]}
          vLines={f > 0 ? [{ at: f, label: 'f', tint: 4 }] : []}
          hLines={[{ at: 0, tint: 12 }]}
          markers={Number.isFinite(dImg) ? [{ x: dObj, y: dImg, tint: 7 }] : []}
          onDrag={(x) => setD(Math.round(x))}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Image distance" value={Number.isFinite(dImg) ? `${fmt(dImg)} cm` : 'No image (at F)'} color={7} />
          <Readout label="Magnification" value={Number.isFinite(m) ? m : '∞'} color={5} />
          <Readout label="Image" value={Number.isFinite(dImg) ? `${d.real ? 'Real' : 'Virtual'}, ${d.upright ? 'upright' : 'inverted'}, ${d.size}` : '—'} color={1} />
          <Readout label="Power" value={diopters(f / 100)} unit="D" color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips label="Optic" value={o} onChange={setO} options={OPTICS} />
        <Slider label="Focal length |f|" value={fAbs} min={5} max={40} step={1} unit="cm" onChange={setF} color={4} />
        <Slider label="Object distance" value={dObj} min={1} max={80} step={1} unit="cm" onChange={setD} color={2} hint="Or drag on the graph." />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Signs: f &gt; 0 for converging lenses and concave mirrors. A positive image distance is real (light really goes there): behind a lens, in front of a mirror.</p>
      </div>
    </div>
  )
}

function lensPredict(rng: Rng): PredictItem {
  const o = pick(rng, OPTICS).id
  const f = 20 * focalSign(o)
  const dObj = pick(rng, [10, 30, 40, 60])
  const dImg = imageDistance(f, dObj)
  const m = magnification(dObj, dImg)
  const d = describeImage(dImg, m)
  const opts = ['Real and inverted', 'Virtual and upright', 'Real and upright', 'Virtual and inverted']
  const answer = d.real ? (d.upright ? 2 : 0) : d.upright ? 1 : 3
  const s = shuffled(rng, opts, answer)
  return {
    setup: `An object sits ${dObj} cm from a ${OPTICS.find((x) => x.id === o)!.label.toLowerCase()} with |f| = 20 cm.`,
    question: 'What kind of image forms?',
    ...s,
    why: `1/dᵢ = 1/f − 1/dₒ gives dᵢ = ${fmt(dImg)} cm and m = ${fmt(m)}: ${d.real ? 'real' : 'virtual'}, ${d.upright ? 'upright' : 'inverted'}, ${d.size}. ${o === 'diverging' || o === 'convex' ? 'Diverging optics always give small, upright, virtual images.' : dObj < 20 ? 'Inside the focal point, a converging optic acts as a magnifier.' : ''}`,
    reveal: () => <LensDiagram o={o} f={f} dObj={dObj} dImg={dImg} m={m} />,
  }
}

function lensChallenge(rng: Rng): ChallengeItem {
  const f = pick(rng, [10, 15, 20, 25])
  const dObj = pick(rng, [30, 40, 50, 60])
  const dImg = imageDistance(f, dObj)
  if (rng() < 0.5) return { kind: 'number', prompt: `A converging lens has f = ${f} cm. An object is ${dObj} cm away. Where is the image (cm from the lens)?`, answer: dImg, unit: 'cm', tolerance: 0.02, steps: ['1/f = 1/dₒ + 1/dᵢ', `1/dᵢ = 1/${f} − 1/${dObj} = ${fmt(1 / dImg)}`, `dᵢ = ${fmt(dImg)} cm (positive: real, on the far side)`] }
  const m = magnification(dObj, dImg)
  return { kind: 'number', prompt: `Same setup: f = ${f} cm, object at ${dObj} cm. What is the magnification?`, answer: m, unit: '', tolerance: 0.02, steps: [`dᵢ = ${fmt(dImg)} cm`, `m = −dᵢ/dₒ = −${fmt(dImg)}/${dObj} = ${fmt(m)} (negative: inverted)`] }
}

export const lenses: LabModule = {
  id: 'lenses-mirrors',
  subject: 'physics',
  title: 'Lenses and mirrors',
  emoji: '🔍',
  tint: 1,
  blurb: 'Slide an object past the focal point of lenses and mirrors and watch the image flip, grow and turn virtual.',
  codes: ['4D.4'],
  equations: [
    { label: 'Thin lens / mirror', tex: '\\dfrac{1}{f} = \\dfrac{1}{d_o} + \\dfrac{1}{d_i}' },
    { label: 'Magnification', tex: 'm = -\\dfrac{d_i}{d_o}' },
    { label: 'Power', tex: 'P = \\dfrac{1}{f}\\ \\text{(diopters, f in m)}' },
  ],
  assumptions: ['Thin lenses and small spherical mirrors (paraxial rays, no aberration).', 'Sign convention: f > 0 converging lens / concave mirror; dᵢ > 0 real image.'],
  sources: ['Hecht, Optics, ch. 5. Giancoli, Physics, ch. 23.'],
  Explore: LensExplore,
  predict: lensPredict,
  challenge: lensChallenge,
}
