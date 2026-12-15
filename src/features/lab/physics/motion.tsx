import { useState } from 'react'
import { Chart, sample, type Series } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { decibels, doppler, G, harmonic, intensityFromDb, projectile, slide, trajectoryY, V_SOUND, type Pipe } from './models'

// ---------- Waves and sound ----------

const PIPES: { id: Pipe; label: string; color: number }[] = [
  { id: 'string', label: 'String (both ends fixed)', color: 1 },
  { id: 'open', label: 'Open pipe', color: 5 },
  { id: 'closed', label: 'Closed pipe (one end)', color: 6 },
]

function WavesExplore() {
  const [f, setF] = useState(440)
  const [vs, setVs] = useState(30)
  const [db, setDb] = useState(60)
  const [pipe, setPipe] = useState<Pipe>('closed')
  const [L, setL] = useState(0.5)
  const toward = doppler(f, vs)
  const away = doppler(f, -vs)
  const harmonics = [1, 2, 3, 4].map((k) => harmonic(pipe, L, k))
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div>
          <Chart
            title="Heard frequency against source speed (Doppler)"
            x={[-100, 100]}
            y={[f * 0.7, f * 1.45]}
            xLabel="Source speed toward you (m/s)   ← moving away | toward →"
            yLabel="Frequency heard (Hz)"
            series={[{ id: 'd', label: "f'", points: sample((v) => doppler(f, v), -100, 100), tint: 7 }]}
            hLines={[{ at: f, label: `emitted ${f} Hz`, tint: 12 }]}
            markers={[{ x: vs, y: toward, tint: 7, label: `${fmt(toward)} Hz` }, { x: -vs, y: away, tint: 1, label: `${fmt(away)} Hz` }]}
            onDrag={(x) => setVs(Math.abs(Math.round(x)))}
          />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="Approaching" value={toward} unit="Hz" color={7} />
            <Readout label="Receding" value={away} unit="Hz" color={1} />
            <Readout label="Wavelength (still air)" value={V_SOUND / f} unit="m" color={4} />
            <Readout label={`Intensity at ${db} dB`} value={intensityFromDb(db)} unit="W/m²" color={6} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Emitted frequency" value={f} min={100} max={2000} step={10} unit="Hz" onChange={setF} color={12} />
          <Slider label="Source speed" value={vs} min={0} max={100} step={1} unit="m/s" onChange={setVs} color={7} hint="Ambulance ≈ 30 m/s. Sound in air ≈ 343 m/s." />
          <Slider label="Sound level" value={db} min={0} max={130} step={1} unit="dB" onChange={setDb} color={6} hint="+10 dB = 10× the intensity." />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="grid grid-cols-2 content-start gap-2 sm:grid-cols-4">
          {harmonics.map((h, i) => (
            <Readout key={i} label={pipe === 'closed' ? `n = ${2 * i + 1}` : `n = ${i + 1}`} value={h} unit="Hz" color={[1, 5, 6, 3][i]} />
          ))}
        </div>
        <div className="space-y-3">
          <Chips label="Resonator" value={pipe} onChange={setPipe} options={PIPES} />
          <Slider label="Length" value={L} min={0.1} max={2} step={0.05} unit="m" onChange={setL} color={5} hint={pipe === 'string' ? 'Wave speed on the string set to 343 m/s for comparison.' : undefined} />
        </div>
      </div>
    </div>
  )
}

function wavesPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['doppler', 'db', 'closed', 'medium'] as const)
  if (kind === 'doppler') {
    const o = shuffled(rng, ['Higher pitch, then lower after it passes', 'Lower, then higher', 'Same pitch, only louder'], 0)
    return { setup: 'An ambulance siren (700 Hz) drives toward you at 30 m/s and then past you.', question: 'What do you hear?', ...o, why: `Approaching: ${fmt(doppler(700, 30))} Hz; receding: ${fmt(doppler(700, -30))} Hz. Waves bunch up in front of a moving source and stretch out behind it.` }
  }
  if (kind === 'db') {
    const o = shuffled(rng, ['100×', '2×', '20×', '10×'], 0)
    return { setup: 'A sound goes from 60 dB to 80 dB.', question: 'How many times more intense is it?', ...o, why: `Every 10 dB is ×10 in intensity, so +20 dB is ×100 (${fmt(intensityFromDb(60))} → ${fmt(intensityFromDb(80))} W/m²).` }
  }
  if (kind === 'closed') {
    const o = shuffled(rng, ['Half the frequency (an octave lower)', 'Same frequency', 'Double the frequency'], 0)
    return { setup: 'You close one end of an open pipe of the same length.', question: 'What happens to its fundamental frequency?', ...o, why: `Open: f₁ = v/2L; closed: f₁ = v/4L. For a 0.5 m pipe: ${fmt(harmonic('open', 0.5, 1))} → ${fmt(harmonic('closed', 0.5, 1))} Hz. A closed pipe also has only odd harmonics.` }
  }
  const o = shuffled(rng, ['Frequency stays, wavelength gets longer', 'Frequency rises', 'Wavelength gets shorter'], 0)
  return { setup: 'A 500 Hz sound wave passes from air (343 m/s) into water (≈1480 m/s).', question: 'What changes?', ...o, why: `Frequency is set by the source; v = fλ, so λ grows from ${fmt(343 / 500)} m to ${fmt(1480 / 500)} m.` }
}

function wavesChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['doppler', 'db', 'pipe'] as const)
  if (kind === 'doppler') {
    const f = pick(rng, [400, 500, 800, 1000])
    const v = pick(rng, [20, 25, 34.3, 40])
    const sign = rng() < 0.5 ? 1 : -1
    const ans = doppler(f, sign * v)
    return { kind: 'number', prompt: `A ${f} Hz source moves ${sign > 0 ? 'toward' : 'away from'} a still listener at ${v} m/s (sound 343 m/s). What frequency is heard?`, answer: ans, unit: 'Hz', tolerance: 0.01, steps: [`f' = f · v / (v ${sign > 0 ? '−' : '+'} v_s)`, `= ${f} × 343 / (343 ${sign > 0 ? '−' : '+'} ${v}) = ${fmt(ans)} Hz`] }
  }
  if (kind === 'db') {
    const I = pick(rng, [1e-6, 1e-5, 1e-4, 1e-3, 1e-2])
    return { kind: 'number', prompt: `What is the sound level of a ${fmt(I)} W/m² sound? (I₀ = 10⁻¹² W/m²)`, answer: decibels(I), unit: 'dB', tolerance: 0.01, steps: ['β = 10 log(I/I₀)', `= 10 log(${fmt(I)}/10⁻¹²) = ${fmt(decibels(I))} dB`] }
  }
  const L = pick(rng, [0.25, 0.5, 0.75, 1])
  const p = pick(rng, ['open', 'closed'] as const)
  const k = pick(rng, [1, 2])
  const ans = harmonic(p, L, k)
  return { kind: 'number', prompt: `What is the ${k === 1 ? 'fundamental' : p === 'closed' ? 'next harmonic (n = 3)' : 'second harmonic'} of a ${L} m ${p} pipe? (v = 343 m/s)`, answer: ans, unit: 'Hz', tolerance: 0.01, steps: [p === 'closed' ? 'Closed pipe: f = n·v/4L, n odd' : 'Open pipe: f = n·v/2L', `= ${p === 'closed' ? 2 * k - 1 : k} × 343 / (${p === 'closed' ? 4 : 2} × ${L}) = ${fmt(ans)} Hz`] }
}

export const waves: LabModule = {
  id: 'waves-sound',
  subject: 'physics',
  title: 'Waves and sound',
  emoji: '🔊',
  tint: 7,
  blurb: 'Drive a siren past you (Doppler), turn up the decibels and tune strings and pipes through their harmonics.',
  codes: ['4D.1', '4A.6'],
  equations: [
    { label: 'Wave speed', tex: 'v = f\\lambda' },
    { label: 'Doppler', tex: "f' = f\\,\\dfrac{v \\pm v_o}{v \\mp v_s}" },
    { label: 'Sound level', tex: '\\beta = 10\\log\\dfrac{I}{I_0}' },
    { label: 'Harmonics', tex: 'f_n = \\dfrac{nv}{2L}\\ \\text{(open, string)},\\quad f_n = \\dfrac{nv}{4L}\\ (n\\ \\text{odd, closed})' },
  ],
  assumptions: ['Sound speed 343 m/s (air, 20 °C); source and listener move along the line between them.', 'Pipes ignore end corrections; the string uses the same wave speed as air for easy comparison.'],
  sources: ['Giancoli, Physics, ch. 11–12.'],
  Explore: WavesExplore,
  predict: wavesPredict,
  challenge: wavesChallenge,
}

// ---------- Forces and motion (projectiles) ----------

function ForcesExplore() {
  const [v, setV] = useState(20)
  const [angle, setAngle] = useState(45)
  const [g, setG] = useState(G)
  const p = projectile(v, angle, g)
  const comp = projectile(v, 90 - angle, g)
  const xMax = Math.max((v * v) / g, 1) * 1.05
  const series: Series[] = [{ id: 'p', label: `${angle}°`, points: sample((x) => trajectoryY(x, v, angle, g), 0, p.range, 120), tint: 4 }]
  if (angle !== 45) series.push({ id: 'c', label: `${90 - angle}° (same range)`, points: sample((x) => trajectoryY(x, v, 90 - angle, g), 0, comp.range, 120), tint: 6, dashed: true })
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart title="Projectile path" x={[0, xMax]} y={[0, Math.max((v * v) / (2 * g), 1) * 1.05]} xLabel="Distance (m)" yLabel="Height (m)" series={series} markers={[{ x: p.range / 2, y: p.hMax, tint: 7, label: `peak ${fmt(p.hMax)} m` }, { x: p.range, y: 0, tint: 2, label: `${fmt(p.range)} m` }]} />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Range" value={p.range} unit="m" color={2} />
          <Readout label="Max height" value={p.hMax} unit="m" color={7} />
          <Readout label="Time in air" value={p.tFlight} unit="s" color={4} />
          <Readout label="vx stays" value={v * Math.cos((angle * Math.PI) / 180)} unit="m/s" color={1} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="Launch speed" value={v} min={2} max={40} step={1} unit="m/s" onChange={setV} color={4} />
        <Slider label="Angle" value={angle} min={5} max={85} step={1} unit="°" onChange={setAngle} color={6} />
        <Chips label="Gravity" value={String(g)} onChange={(x) => setG(Number(x))} options={[{ id: String(G), label: 'Earth 9.8', color: 2 }, { id: '1.62', label: 'Moon 1.62', color: 12 }, { id: '3.71', label: 'Mars 3.71', color: 7 }]} />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Horizontal and vertical motions are independent: vx never changes, vy drops by g each second. Complementary angles land at the same spot.</p>
      </div>
    </div>
  )
}

function forcesPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['drop', 'angles', 'top', 'mass'] as const)
  if (kind === 'drop') {
    const o = shuffled(rng, ['Both land at the same time', 'The dropped one lands first', 'The fired one lands first'], 0)
    return { setup: 'From the same height, one ball is dropped and another is fired horizontally at 20 m/s.', question: 'Which hits the ground first?', ...o, why: 'Vertical motion is independent of horizontal motion: both start with vy = 0 and fall with the same g.' }
  }
  if (kind === 'angles') {
    const a = between(rng, 15, 40, 5)
    const o = shuffled(rng, ['Same range', `The ${a}° one goes farther`, `The ${90 - a}° one goes farther`], 0)
    return { setup: `Two balls are launched at the same speed, one at ${a}° and one at ${90 - a}°.`, question: 'Which lands farther away?', ...o, why: `Range = v² sin(2θ)/g and sin(2·${a}°) = sin(2·${90 - a}°). The steeper one goes higher and stays up longer.`, reveal: () => <Chart title="Two paths" x={[0, 42]} y={[0, 21]} xLabel="m" yLabel="m" series={[{ id: 'a', label: `${a}°`, points: sample((x) => trajectoryY(x, 20, a), 0, projectile(20, a).range), tint: 4 }, { id: 'b', label: `${90 - a}°`, points: sample((x) => trajectoryY(x, 20, 90 - a), 0, projectile(20, 90 - a).range), tint: 6 }]} /> }
  }
  if (kind === 'top') {
    const o = shuffled(rng, ['Its vertical velocity is zero; its acceleration is still g downward', 'Its velocity and acceleration are both zero', 'Its acceleration is zero'], 0)
    return { setup: 'A ball thrown at an angle reaches the top of its arc.', question: 'What is true at that moment?', ...o, why: 'vy = 0 at the top, but vx is unchanged and gravity keeps pulling: a = g downward the whole time.' }
  }
  const o = shuffled(rng, ['Same range', 'The heavier one goes farther', 'The lighter one goes farther'], 0)
  return { setup: 'A 1 kg and a 5 kg ball are launched at the same speed and angle (no air resistance).', question: 'Which goes farther?', ...o, why: 'Mass cancels out of projectile motion; only v, θ and g matter.' }
}

function forcesChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['range', 'height', 'fall'] as const)
  const v = pick(rng, [10, 15, 20, 30])
  const a = pick(rng, [30, 45, 60])
  const p = projectile(v, a)
  if (kind === 'range') return { kind: 'number', prompt: `A ball is launched at ${v} m/s and ${a}° from level ground (g = 9.8). How far does it land?`, answer: p.range, unit: 'm', tolerance: 0.02, steps: ['R = v² sin(2θ)/g', `= ${v}² × sin(${2 * a}°)/9.8 = ${fmt(p.range)} m`] }
  if (kind === 'height') return { kind: 'number', prompt: `A ball is launched at ${v} m/s and ${a}°. What is its maximum height?`, answer: p.hMax, unit: 'm', tolerance: 0.02, steps: ['H = (v sin θ)²/2g', `= (${v} × sin ${a}°)²/(2 × 9.8) = ${fmt(p.hMax)} m`] }
  const h = pick(rng, [5, 20, 45, 80])
  const t = Math.sqrt((2 * h) / G)
  return { kind: 'number', prompt: `A rock is dropped from ${h} m. How long until it hits the ground? (g = 9.8)`, answer: t, unit: 's', tolerance: 0.02, steps: ['h = ½gt², so t = √(2h/g)', `= √(2 × ${h}/9.8) = ${fmt(t)} s`] }
}

export const forces: LabModule = {
  id: 'forces-motion',
  subject: 'physics',
  title: 'Forces and motion',
  emoji: '🏀',
  tint: 4,
  blurb: 'Launch projectiles at any speed and angle, on Earth, the Moon or Mars, and see why 30° and 60° land together.',
  codes: ['4A.1', '4A.2'],
  equations: [
    { label: 'Kinematics', tex: 'x = v_0t + \\tfrac{1}{2}at^2,\\quad v^2 = v_0^2 + 2a\\Delta x' },
    { label: 'Range', tex: 'R = \\dfrac{v^2\\sin 2\\theta}{g}' },
    { label: 'Peak height', tex: 'H = \\dfrac{(v\\sin\\theta)^2}{2g}' },
  ],
  assumptions: ['No air resistance; constant g; launch and landing at the same height.'],
  sources: ['Giancoli, Physics, ch. 2–4.'],
  Explore: ForcesExplore,
  predict: forcesPredict,
  challenge: forcesChallenge,
}

// ---------- Work and energy ----------

function EnergyExplore() {
  const [m, setM] = useState(2)
  const [h, setH] = useState(5)
  const [theta, setTheta] = useState(30)
  const [mu, setMu] = useState(0.1)
  const s = slide(m, h, theta, mu)
  const th = (theta * Math.PI) / 180
  const fr = mu * m * G * Math.cos(th)
  const total = m * G * h
  const moves = s.a > 0
  const pe = (d: number) => m * G * (h - d * Math.sin(th))
  const heat = (d: number) => fr * d
  const ke = (d: number) => (moves ? Math.max(total - pe(d) - heat(d), 0) : 0)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="Energy along the ramp"
          x={[0, s.L]}
          y={[0, total * 1.08]}
          xLabel="Distance down the ramp (m)"
          yLabel="Energy (J)"
          series={[
            { id: 'pe', label: 'Potential mgh', points: sample(pe, 0, s.L, 2), tint: 1 },
            { id: 'ke', label: 'Kinetic ½mv²', points: sample(ke, 0, s.L, 60), tint: 7 },
            { id: 'q', label: 'Heat from friction', points: sample((d) => (moves ? heat(d) : 0), 0, s.L, 2), tint: 6 },
          ]}
          hLines={[{ at: total, label: 'total', tint: 12 }]}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Speed at bottom" value={moves ? `${fmt(s.vBottom)} m/s` : 'Stays put'} color={7} />
          <Readout label="Frictionless speed" value={Math.sqrt(2 * G * h)} unit="m/s" color={4} />
          <Readout label="Work by friction" value={moves ? -s.heat : 0} unit="J" color={6} />
          <Readout label="Acceleration" value={Math.max(s.a, 0)} unit="m/s²" color={1} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="Mass" value={m} min={0.5} max={10} step={0.5} unit="kg" onChange={setM} color={2} />
        <Slider label="Height" value={h} min={1} max={20} step={0.5} unit="m" onChange={setH} color={1} />
        <Slider label="Ramp angle" value={theta} min={10} max={80} step={1} unit="°" onChange={setTheta} color={4} />
        <Slider label="Kinetic friction μk" value={mu} min={0} max={1} step={0.01} onChange={setMu} color={6} hint={`Slides if tan θ > μ (tan ${theta}° = ${fmt(Math.tan(th))}).`} />
      </div>
    </div>
  )
}

function energyPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['mass', 'angle', 'double', 'friction'] as const)
  if (kind === 'mass') {
    const o = shuffled(rng, ['Same speed', 'The heavier one is faster', 'The lighter one is faster'], 0)
    return { setup: 'A 1 kg and a 10 kg block slide down the same frictionless ramp from the same height.', question: 'Which is faster at the bottom?', ...o, why: `mgh = ½mv², so mass cancels: v = √(2gh) for both (${fmt(Math.sqrt(2 * G * 5))} m/s from 5 m).` }
  }
  if (kind === 'angle') {
    const o = shuffled(rng, ['Same speed', 'The steep ramp gives more speed', 'The gentle ramp gives more speed'], 0)
    return { setup: 'Without friction, a block slides from 5 m high down a steep ramp, and another down a gentle ramp.', question: 'How do their speeds at the bottom compare?', ...o, why: 'Only the height drop matters when there is no friction: gravity is conservative, so the path does not change the final speed.' }
  }
  if (kind === 'double') {
    const o = shuffled(rng, ['√2 times faster (about 1.41×)', 'Twice as fast', '4 times as fast'], 0)
    return { setup: 'You double the height a frictionless block slides from.', question: 'How much faster is it at the bottom?', ...o, why: 'v = √(2gh), so doubling h multiplies v by √2. Kinetic energy, not speed, doubles.' }
  }
  const o = shuffled(rng, ['Less speed, and the missing energy becomes heat', 'Same speed', 'More speed'], 0)
  const a = slide(2, 5, 30, 0)
  const b = slide(2, 5, 30, 0.2)
  return { setup: 'A block slides 5 m down a 30° ramp, first on ice (μ ≈ 0), then on wood (μ = 0.2).', question: 'How does the wooden run end?', ...o, why: `Friction does negative work: ${fmt(b.heat)} J becomes heat. Speed drops from ${fmt(a.vBottom)} to ${fmt(b.vBottom)} m/s.` }
}

function energyChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['speed', 'work', 'power'] as const)
  if (kind === 'speed') {
    const h = pick(rng, [1.25, 5, 10, 20])
    return { kind: 'number', prompt: `A cart rolls down a frictionless track from ${h} m high. How fast is it at the bottom? (g = 9.8)`, answer: Math.sqrt(2 * G * h), unit: 'm/s', tolerance: 0.02, steps: ['mgh = ½mv²', `v = √(2gh) = √(2 × 9.8 × ${h}) = ${fmt(Math.sqrt(2 * G * h))} m/s`] }
  }
  if (kind === 'work') {
    const F = between(rng, 10, 50, 5)
    const d = between(rng, 2, 10)
    const a = pick(rng, [0, 30, 60])
    const W = F * d * Math.cos((a * Math.PI) / 180)
    return { kind: 'number', prompt: `You pull a sled ${d} m with a ${F} N force at ${a}° above the horizontal. How much work do you do?`, answer: W, unit: 'J', tolerance: 0.02, steps: ['W = Fd cos θ', `= ${F} × ${d} × cos ${a}° = ${fmt(W)} J`] }
  }
  const m = pick(rng, [50, 60, 70])
  const h = pick(rng, [3, 5, 10])
  const t = pick(rng, [4, 5, 10])
  const P = (m * G * h) / t
  return { kind: 'number', prompt: `A ${m} kg person climbs ${h} m of stairs in ${t} s. What average power do they put out (against gravity)?`, answer: P, unit: 'W', tolerance: 0.02, steps: ['P = W/t = mgh/t', `= ${m} × 9.8 × ${h} / ${t} = ${fmt(P)} W`] }
}

export const workEnergy: LabModule = {
  id: 'work-energy',
  subject: 'physics',
  title: 'Work and energy',
  emoji: '🎢',
  tint: 2,
  blurb: 'Slide a block down a ramp and watch potential energy turn into kinetic energy and, with friction, heat.',
  codes: ['4A.4', '4A.5'],
  equations: [
    { label: 'Work', tex: 'W = Fd\\cos\\theta' },
    { label: 'Energy conservation', tex: 'mgh = \\tfrac{1}{2}mv^2 + W_{friction}' },
    { label: 'Friction on a ramp', tex: 'f_k = \\mu_k mg\\cos\\theta' },
  ],
  assumptions: ['Block starts from rest; kinetic friction is constant (μk); static friction taken equal to μk when deciding whether it slides.', 'g = 9.8 m/s², no air resistance, rigid block (no rolling).'],
  sources: ['Work–energy theorem. Giancoli, Physics, ch. 6.'],
  Explore: EnergyExplore,
  predict: energyPredict,
  challenge: energyChallenge,
}
