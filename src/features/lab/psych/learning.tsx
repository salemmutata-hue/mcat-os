import { useMemo, useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider, Toggle } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { afterTrials, cumulativeRecord, operantKind, retention, reviewCurve, rwStep, SCHEDULES, stabilityAt, type Associations, type Consequence, type Schedule, type Trial, type Valence } from './models'

const btn = 'min-h-10 rounded-lg border border-line bg-surface px-3 text-sm font-medium hover:bg-surface-2'

// ---------- Classical conditioning ----------

interface Step {
  trial: Trial
  v: Associations
}

function ClassicalExplore() {
  const [alpha, setAlpha] = useState(0.3)
  // Start with ten acquisition trials so there is a curve to look at.
  const [steps, setSteps] = useState<Step[]>(() => {
    const out: Step[] = []
    let v: Associations = { a: 0, b: 0 }
    for (let i = 0; i < 10; i++) {
      v = rwStep(v, 'pair', 0.3, v.a)
      out.push({ trial: 'pair', v })
    }
    return out
  })
  const last = steps.at(-1)?.v ?? { a: 0, b: 0 }
  const peak = Math.max(0, ...steps.map((s) => s.v.a))
  const run = (trial: Trial, times: number) => {
    let v = last
    let pk = peak
    const add: Step[] = []
    for (let i = 0; i < times; i++) {
      v = rwStep(v, trial, alpha, pk)
      pk = Math.max(pk, v.a)
      add.push({ trial, v })
    }
    setSteps([...steps, ...add].slice(-80))
  }
  const pts = (k: 'a' | 'b') => [[0, 0] as [number, number], ...steps.map((s, i) => [i + 1, s.v[k]] as [number, number])]
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
          <span className="rounded-lg bg-tint-1-soft px-3 py-2 font-semibold text-tint-1">🔔 Tone (CS A)</span>
          <span className="rounded-lg bg-tint-5-soft px-3 py-2 font-semibold text-tint-5">💡 Light (CS B)</span>
          <span className="text-ink">+</span>
          <span className="rounded-lg bg-tint-7-soft px-3 py-2 font-semibold text-tint-7">🍖 Food (US) → drool (UR)</span>
        </div>
        <Chart
          title="Associative strength over trials"
          x={[0, Math.max(20, steps.length)]}
          y={[0, 1]}
          xLabel="Trial"
          yLabel="Strength (CR size)"
          series={[
            { id: 'a', label: 'Tone (A)', points: pts('a'), tint: 1 },
            ...(steps.some((s) => s.trial === 'pairAB') ? [{ id: 'b', label: 'Light (B)', points: pts('b'), tint: 5 }] : []),
          ]}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Tone → drool" value={last.a} color={1} />
          <Readout label="Light → drool" value={last.b} color={5} />
          <Readout label="Trials so far" value={steps.length} color={4} />
          <Readout label="Last phase" value={steps.at(-1) ? { pair: 'Acquisition', alone: 'Extinction', pairAB: 'Compound (blocking test)', rest: 'Rest' }[steps.at(-1)!.trial] : '—'} color={7} />
        </div>
      </div>
      <div className="space-y-3">
        <button type="button" className={btn} onClick={() => run('pair', 5)}>🔔 + 🍖 Tone with food ×5</button>
        <button type="button" className={btn} onClick={() => run('alone', 5)}>🔔 Tone alone ×5 (extinction)</button>
        <button type="button" className={btn} onClick={() => run('rest', 1)}>💤 A day's rest</button>
        <button type="button" className={btn} onClick={() => run('pairAB', 5)}>🔔💡 + 🍖 Tone and light with food ×5</button>
        <button type="button" className={cn(btn, 'text-muted')} onClick={() => setSteps([])}>Start over</button>
        <Slider label="Salience α (how noticeable the tone is)" value={alpha} min={0.05} max={0.8} step={0.05} onChange={setAlpha} color={1} />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Try blocking: train the tone fully first, then pair tone + light with food. The light learns almost nothing, because the food is already predicted.</p>
      </div>
    </div>
  )
}

function classicalPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['extinction', 'blocking', 'recovery', 'generalize'] as const)
  if (kind === 'extinction') {
    const o = shuffled(rng, ['It weakens gradually toward zero', 'It disappears instantly and for good', 'It gets stronger'], 0)
    return { setup: 'A dog drools to a tone. Now the tone keeps sounding with no food.', question: 'What happens to the drooling?', ...o, why: 'Extinction: each unrewarded trial lowers strength by α(0 − V). It is new learning, not erasure, which is why it can come back (spontaneous recovery).' }
  }
  if (kind === 'blocking') {
    let v: Associations = { a: 0, b: 0 }
    for (let i = 0; i < 20; i++) v = rwStep(v, 'pair', 0.3, 1)
    for (let i = 0; i < 10; i++) v = rwStep(v, 'pairAB', 0.3, 1)
    const o = shuffled(rng, ['Very little: the tone already predicts the food', 'As much as the tone did', 'More than the tone'], 0)
    return { setup: 'A tone is fully paired with food. Then a light is added, and tone + light are paired with food.', question: 'How much drooling does the light alone produce?', ...o, why: `Blocking (Kamin): there is no prediction error left to learn from. Rescorla–Wagner gives the light only ${fmt(v.b)} of the maximum.` }
  }
  if (kind === 'recovery') {
    const o = shuffled(rng, ['Some drooling returns (spontaneous recovery)', 'None: extinction erased it', 'Drooling is stronger than ever'], 0)
    return { setup: 'After extinction, the dog rests a day and then hears the tone again.', question: 'What happens?', ...o, why: 'Spontaneous recovery shows extinction suppresses rather than deletes the original learning.' }
  }
  const o = shuffled(rng, ['It drools, but a bit less (generalisation)', 'It drools more', 'It never drools'], 0)
  return { setup: 'A dog was conditioned to a 1000 Hz tone. Now it hears 1100 Hz.', question: 'What happens?', ...o, why: 'Stimulus generalisation: similar stimuli trigger a weaker CR. Training to tell them apart (discrimination) would narrow it.' }
}

const SCENARIOS: { story: string; parts: Record<'US' | 'UR' | 'CS' | 'CR', string> }[] = [
  { story: 'A child gets a painful shot from a nurse in a white coat. Later the child cries when seeing anyone in a white coat.', parts: { US: 'The painful shot', UR: 'Crying from the shot', CS: 'The white coat', CR: 'Crying at the white coat' } },
  { story: 'You got food poisoning after eating sushi. Now the smell of sushi makes you nauseous.', parts: { US: 'The food poisoning bacteria', UR: 'Nausea from being sick', CS: 'The smell of sushi', CR: 'Nausea at the smell of sushi' } },
  { story: 'A cat runs to the kitchen when it hears the can opener, because the opener always comes before food.', parts: { US: 'The food', UR: 'Excitement at the food', CS: 'The can opener sound', CR: 'Running at the can opener sound' } },
]

function classicalChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.4) {
    const alpha = pick(rng, [0.2, 0.3, 0.5])
    const n = between(rng, 2, 6)
    const v = afterTrials(alpha, n)
    return { kind: 'number', prompt: `Rescorla–Wagner with αβ = ${alpha} and λ = 1. Starting from 0, what is the associative strength after ${n} pairings?`, answer: v, unit: '', tolerance: 0.02, steps: ['Each trial closes a fraction αβ of the gap to λ.', `V = 1 − (1 − ${alpha})^${n}`, `= ${fmt(v)}`] }
  }
  const s = pick(rng, SCENARIOS)
  const role = pick(rng, ['US', 'CS', 'CR'] as const)
  const all = Object.values(s.parts)
  const o = shuffled(rng, all, all.indexOf(s.parts[role]))
  return { kind: 'choice', prompt: `${s.story} What is the ${role === 'US' ? 'unconditioned stimulus' : role === 'CS' ? 'conditioned stimulus' : 'conditioned response'}?`, ...o, steps: [`US (natural trigger): ${s.parts.US}. UR: ${s.parts.UR}.`, `CS (learned signal): ${s.parts.CS}. CR: ${s.parts.CR}.`] }
}

export const classical: LabModule = {
  id: 'classical-conditioning',
  subject: 'psychsoc',
  title: 'Classical conditioning',
  emoji: '🔔',
  tint: 1,
  blurb: 'Pair a tone with food, extinguish it, let it recover after rest and try Kamin blocking, with the Rescorla–Wagner model drawing every trial.',
  codes: ['7C.2'],
  equations: [{ label: 'Rescorla–Wagner', tex: '\\Delta V = \\alpha\\beta\\,(\\lambda - \\textstyle\\sum V)' }],
  assumptions: ['λ = 1 when food follows, 0 when it does not; β = 1.', 'Spontaneous recovery is shown as a partial return toward the peak strength. Rescorla–Wagner itself does not predict it, so this part is descriptive.'],
  sources: ['Rescorla & Wagner (1972); Kamin (1969) on blocking; Pavlov (1927).'],
  Explore: ClassicalExplore,
  predict: classicalPredict,
  challenge: classicalChallenge,
}

// ---------- Operant conditioning ----------

const SCHED_TINT: Record<Schedule, number> = { FR: 1, VR: 7, FI: 5, VI: 2 }

function OperantExplore() {
  const [sched, setSched] = useState<Schedule>('FR')
  const [n, setN] = useState(10)
  const [all, setAll] = useState(false)
  const [c, setC] = useState<Consequence>('add')
  const [v, setV] = useState<Valence>('pleasant')
  const recs = useMemo(() => Object.fromEntries((Object.keys(SCHEDULES) as Schedule[]).map((s) => [s, cumulativeRecord(s, n)])) as Record<Schedule, ReturnType<typeof cumulativeRecord>>, [n])
  const shown = all ? (Object.keys(SCHEDULES) as Schedule[]) : [sched]
  const k = operantKind(c, v)
  const ymax = Math.max(...shown.map((s) => recs[s].points.at(-1)![1])) * 1.05
  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <Chart
            title="Cumulative record: responses over time"
            x={[0, 600]}
            y={[0, Math.max(ymax, 10)]}
            xLabel="Time (s)"
            yLabel="Total responses"
            series={shown.map((s) => ({ id: s, label: SCHEDULES[s].label, points: recs[s].points.filter((_, i) => i % 4 === 0), tint: SCHED_TINT[s] }))}
            markers={all ? [] : recs[sched].rewards.filter((_, i, arr) => i % Math.max(1, Math.ceil(arr.length / 10)) === 0).map(([x, y]) => ({ x, y, tint: 7 }))}
          />
          {!all && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <Readout label="Pattern" value={SCHEDULES[sched].pattern} color={SCHED_TINT[sched]} />
              <Readout label="Resistance to extinction" value={SCHEDULES[sched].extinction} color={4} />
              <Readout label="Rewards in 10 min" value={recs[sched].rewards.length} color={7} />
            </div>
          )}
        </div>
        <div className="space-y-4">
          <Chips label="Schedule" value={sched} onChange={setSched} options={(Object.keys(SCHEDULES) as Schedule[]).map((s) => ({ id: s, label: `${s}: ${SCHEDULES[s].label}`, color: SCHED_TINT[s] }))} />
          <Slider label={sched === 'FR' || sched === 'VR' ? 'Responses per reward (average for VR)' : 'Seconds between rewards (average for VI)'} value={n} min={3} max={40} step={1} onChange={setN} color={4} />
          <Toggle label="Compare all four" on={all} onChange={setAll} color={2} />
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className={cn('rounded-xl p-4 text-center', tint(k.effect === 'increases' ? 2 : 7).soft)}>
          <div className={cn('text-2xl font-bold', tint(k.effect === 'increases' ? 2 : 7).text)}>{k.name}</div>
          <p className="text-sm text-ink">Behaviour {k.effect}. {c === 'add' ? 'Something is added' : 'Something is taken away'} ({v === 'pleasant' ? 'something wanted' : 'something unpleasant'}).</p>
          <p className="mt-1 text-xs text-muted">"Positive" and "negative" mean added and removed, not good and bad. Reinforcement always increases behaviour; punishment always decreases it.</p>
        </div>
        <div className="space-y-3">
          <Chips label="Consequence" value={c} onChange={setC} options={[{ id: 'add', label: '➕ Add', color: 1 }, { id: 'remove', label: '➖ Remove', color: 6 }]} />
          <Chips label="Stimulus" value={v} onChange={setV} options={[{ id: 'pleasant', label: '😀 Something wanted', color: 2 }, { id: 'aversive', label: '😖 Something unpleasant', color: 7 }]} />
        </div>
      </section>
    </div>
  )
}

const OPERANT_CASES: { story: string; c: Consequence; v: Valence }[] = [
  { story: 'A teen’s phone is taken away for breaking curfew, and they stop breaking it.', c: 'remove', v: 'pleasant' },
  { story: 'You take an aspirin and your headache goes away, so you take aspirin more often.', c: 'remove', v: 'aversive' },
  { story: 'A child gets a sticker for cleaning their room and cleans it more.', c: 'add', v: 'pleasant' },
  { story: 'A driver gets a speeding ticket and speeds less afterwards.', c: 'add', v: 'aversive' },
  { story: 'Your car beeps until you buckle your seatbelt, so you buckle up faster.', c: 'remove', v: 'aversive' },
  { story: 'A player is benched for a game after a foul and fouls less.', c: 'remove', v: 'pleasant' },
]

function operantPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['gambling', 'scallop', 'extinction', 'case'] as const)
  if (kind === 'gambling') {
    const o = shuffled(rng, ['Variable ratio', 'Fixed interval', 'Fixed ratio', 'Variable interval'], 0)
    return { setup: 'A slot machine pays out after an unpredictable number of pulls.', question: 'Which schedule is this, and the one with the highest steady response rate?', ...o, why: 'Variable ratio: every response might be the winning one, so responding is fast and steady and very hard to extinguish.' }
  }
  if (kind === 'scallop') {
    const o = shuffled(rng, ['Little studying early, a burst right before the exam', 'Steady studying all month', 'Most studying right after the exam'], 0)
    return { setup: 'Exams come every 4 weeks on fixed dates.', question: 'What study pattern does a fixed-interval schedule predict?', ...o, why: 'Fixed interval gives the "scallop": responding drops after each reward and speeds up as the next one becomes available.', reveal: () => <Chart title="Fixed interval" x={[0, 600]} y={[0, 450]} xLabel="s" yLabel="Responses" series={[{ id: 'fi', label: 'FI', points: cumulativeRecord('FI', 60).points.filter((_, i) => i % 4 === 0), tint: 5 }]} /> }
  }
  if (kind === 'extinction') {
    const o = shuffled(rng, ['Behaviour learned on a variable ratio', 'Behaviour learned on continuous reinforcement', 'Both stop equally fast'], 0)
    return { setup: 'Rewards stop completely for two behaviours: one rewarded every time, one rewarded unpredictably.', question: 'Which lasts longer?', ...o, why: 'Partial (especially variable) reinforcement is the most resistant to extinction: a long dry spell looks just like the schedule.' }
  }
  const cs = pick(rng, OPERANT_CASES)
  const names = ['Positive reinforcement', 'Negative reinforcement', 'Positive punishment', 'Negative punishment']
  const o = shuffled(rng, names, names.indexOf(operantKind(cs.c, cs.v).name))
  return { setup: cs.story, question: 'What is this?', ...o, why: `${cs.c === 'add' ? 'Something is added' : 'Something is removed'} (${cs.v === 'pleasant' ? 'wanted' : 'unpleasant'}), and the behaviour ${operantKind(cs.c, cs.v).effect}.` }
}

function operantChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.6) {
    const cs = pick(rng, OPERANT_CASES)
    const names = ['Positive reinforcement', 'Negative reinforcement', 'Positive punishment', 'Negative punishment']
    const k = operantKind(cs.c, cs.v)
    const o = shuffled(rng, names, names.indexOf(k.name))
    return { kind: 'choice', prompt: cs.story, ...o, steps: [`Added or removed? ${cs.c === 'add' ? 'Added' : 'Removed'}.`, `Wanted or unpleasant? ${cs.v === 'pleasant' ? 'Wanted' : 'Unpleasant'}.`, `Behaviour ${k.effect} → ${k.name}.`] }
  }
  const items: { story: string; s: Schedule }[] = [
    { story: 'A factory worker is paid for every 20 shirts sewn.', s: 'FR' },
    { story: 'A salesperson makes a sale after an unpredictable number of calls.', s: 'VR' },
    { story: 'A paycheck arrives every other Friday.', s: 'FI' },
    { story: 'You check for a text that could arrive at any time.', s: 'VI' },
    { story: 'A coffee card gives a free drink after every 10 purchases.', s: 'FR' },
    { story: 'A fisher catches a fish after unpredictable lengths of time.', s: 'VI' },
  ]
  const it = pick(rng, items)
  const keys = Object.keys(SCHEDULES) as Schedule[]
  const o = shuffled(rng, keys.map((k) => SCHEDULES[k].label), keys.indexOf(it.s))
  return { kind: 'choice', prompt: `${it.story} Which reinforcement schedule is this?`, ...o, steps: [`Reward depends on ${it.s.endsWith('R') ? 'the number of responses (ratio)' : 'time passing (interval)'}.`, `It is ${it.s.startsWith('F') ? 'predictable (fixed)' : 'unpredictable (variable)'}.`, `→ ${SCHEDULES[it.s].label}.`] }
}

export const operant: LabModule = {
  id: 'operant-conditioning',
  subject: 'psychsoc',
  title: 'Operant conditioning',
  emoji: '🎰',
  tint: 7,
  blurb: 'Watch cumulative records for FR, VR, FI and VI schedules side by side and sort any consequence into the reinforcement/punishment grid.',
  codes: ['7C.2'],
  equations: [{ label: 'The grid', tex: '\\text{reinforcement} \\Rightarrow \\text{behaviour}\\uparrow,\\quad \\text{punishment} \\Rightarrow \\text{behaviour}\\downarrow' }],
  assumptions: ['Cumulative records are schematic: response rates and pauses are set to reproduce the classic shapes, not fitted to data.', 'Variable schedules average the value you set, with a fixed random seed so the picture is repeatable.'],
  sources: ['Ferster & Skinner, Schedules of Reinforcement (1957); Skinner, The Behavior of Organisms (1938).'],
  Explore: OperantExplore,
  predict: operantPredict,
  challenge: operantChallenge,
}

// ---------- Memory ----------

const REVIEW_PLANS: { id: string; label: string; days: number[] }[] = [
  { id: 'none', label: 'No reviews', days: [] },
  { id: 'cram', label: 'Cram: 4 reviews on day 1', days: [1, 1.1, 1.2, 1.3] },
  { id: 'spaced', label: 'Spaced: days 1, 3, 7, 14', days: [1, 3, 7, 14] },
]

function MemoryExplore() {
  const [plan, setPlan] = useState('spaced')
  const [s0, setS0] = useState(1)
  const [day, setDay] = useState(21)
  const days = REVIEW_PLANS.find((p) => p.id === plan)!.days
  const curve = reviewCurve(30, days, s0)
  const at = curve.reduce((best, p) => (Math.abs(p[0] - day) < Math.abs(best[0] - day) ? p : best), curve[0])
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <Chart
          title="Chance of recall over 30 days"
          x={[0, 30]}
          y={[0, 1]}
          xLabel="Day"
          yLabel="Recall probability"
          series={[
            { id: 'none', label: 'No reviews', points: sample((t) => retention(t, s0), 0, 30, 200), tint: 12, faded: plan !== 'none' },
            ...(plan !== 'none' ? [{ id: 'r', label: REVIEW_PLANS.find((p) => p.id === plan)!.label, points: curve, tint: plan === 'spaced' ? 2 : 6 }] : []),
          ]}
          vLines={days.map((d) => ({ at: d, tint: 4 }))}
          markers={[{ x: at[0], y: at[1], tint: 7, label: at[1] < 0.001 ? '<0.1%' : `${fmt(at[1] * 100)}%` }]}
          onDrag={(x) => setDay(Math.round(x))}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label={`Recall on day ${day}`} value={at[1] < 0.001 ? '<0.1%' : `${fmt(at[1] * 100)}%`} color={7} />
          <Readout label="Without reviews" value={retention(day, s0) < 0.001 ? '<0.1%' : `${fmt(retention(day, s0) * 100)}%`} color={12} />
          <Readout label="Memory stability now" value={stabilityAt(day, days, s0)} unit="days" color={2} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips label="Review plan" value={plan} onChange={setPlan} options={REVIEW_PLANS.map((p) => ({ id: p.id, label: p.label, color: 2 }))} />
        <Slider label="Starting stability (how well you learned it)" value={s0} min={0.5} max={4} step={0.5} unit="days" onChange={setS0} color={5} hint="Deeper processing and meaningful links give a higher start." />
        <Slider label="Check recall on day" value={day} min={0} max={30} step={1} onChange={setDay} color={7} />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Both plans use 4 reviews; spacing waits until you have started to forget, which strengthens the memory more.</p>
      </div>
    </div>
  )
}

function memoryPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['spacing', 'recency', 'retro', 'hm'] as const)
  if (kind === 'spacing') {
    const spaced = reviewCurve(30, [1, 3, 7, 14]).at(-1)![1]
    const cram = reviewCurve(30, [1, 1.1, 1.2, 1.3]).at(-1)![1]
    const o = shuffled(rng, ['The spaced plan', 'The cram plan', 'About the same'], 0)
    return { setup: 'Two students review a list 4 times: one on days 1, 3, 7 and 14, the other four times in a row on day 1.', question: 'Who remembers more on day 30?', ...o, why: `The spacing effect. In this model, recall on day 30 is ${fmt(spaced * 100)}% with spacing vs ${fmt(cram * 100)}% with cramming.` }
  }
  if (kind === 'recency') {
    const o = shuffled(rng, ['The recency effect disappears; primacy stays', 'The primacy effect disappears; recency stays', 'Both stay'], 0)
    return { setup: 'People hear a 15-word list and must count backwards for 30 seconds before recalling it.', question: 'What happens to the serial position curve?', ...o, why: 'The last words were only in short-term memory, which the distraction wipes out (Glanzer & Cunitz, 1966). Early words were rehearsed into long-term memory.' }
  }
  if (kind === 'retro') {
    const o = shuffled(rng, ['Retroactive interference', 'Proactive interference', 'Decay'], 0)
    return { setup: 'After learning Spanish this year, you find it harder to remember the French you learned years ago.', question: 'What is this?', ...o, why: 'New learning interfering backwards with old memories is retroactive interference. Old learning blocking new is proactive.' }
  }
  const o = shuffled(rng, ['Forming new explicit (declarative) memories', 'Learning new motor skills', 'Remembering his childhood'], 0)
  return { setup: 'Patient H.M. had both hippocampi removed.', question: 'What did he lose?', ...o, why: 'The hippocampus consolidates new declarative memories. H.M. kept old memories and could still learn motor skills (procedural memory), like mirror drawing.' }
}

function memoryChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.4) {
    const S = pick(rng, [1, 2, 5])
    const t = between(rng, 1, 7)
    const r = retention(t, S) * 100
    return { kind: 'number', prompt: `With exponential forgetting R = e^(−t/S) and stability S = ${S} days, what percent is recalled after ${t} days?`, answer: r, unit: '%', tolerance: 0.03, steps: [`R = e^(−${t}/${S})`, `= ${fmt(r / 100)}`, `= ${fmt(r)}%`] }
  }
  const items: { story: string; a: string; opts: string[] }[] = [
    { story: 'Knowing that Paris is the capital of France', a: 'Semantic memory', opts: ['Semantic memory', 'Episodic memory', 'Procedural memory'] },
    { story: 'Remembering your 10th birthday party', a: 'Episodic memory', opts: ['Episodic memory', 'Semantic memory', 'Procedural memory'] },
    { story: 'Riding a bike without thinking about it', a: 'Procedural memory', opts: ['Procedural memory', 'Episodic memory', 'Semantic memory'] },
    { story: 'Recognising the right answer on a multiple-choice test, when you could not have written it from scratch', a: 'Recognition is easier than recall', opts: ['Recognition is easier than recall', 'Proactive interference', 'The primacy effect'] },
    { story: 'Remembering a list better when tested in the same room you studied in', a: 'Context-dependent memory', opts: ['Context-dependent memory', 'State-dependent memory', 'Mood-congruent memory'] },
    { story: 'Holding a phone number in mind for a few seconds by repeating it', a: 'Maintenance rehearsal in working memory', opts: ['Maintenance rehearsal in working memory', 'Elaborative rehearsal into long-term memory', 'Sensory (iconic) memory'] },
  ]
  const it = pick(rng, items)
  const o = shuffled(rng, it.opts, 0)
  return { kind: 'choice', prompt: `${it.story}. Which memory idea fits best?`, ...o, steps: [`→ ${it.a}.`] }
}

export const memory: LabModule = {
  id: 'memory',
  subject: 'psychsoc',
  title: 'Memory',
  emoji: '🧠',
  tint: 5,
  blurb: 'Plot forgetting curves, compare cramming with spaced reviews and see why the spacing effect works.',
  codes: ['6B.4'],
  equations: [
    { label: 'Forgetting', tex: 'R = e^{-t/S}' },
    { label: 'Each review', tex: 'S \\to S\\,(1 + 3(1 - R))' },
  ],
  assumptions: ['Exponential forgetting with stability S (Ebbinghaus-style), in days.', 'Each review resets recall to 100% and multiplies S by 1 + 3(1 − R), where R is recall just before the review: reviewing after some forgetting helps more. The factor 3 is illustrative, in the spirit of spaced-repetition models such as SuperMemo and FSRS, not fitted to data.'],
  sources: ['Ebbinghaus (1885); Cepeda et al. (2006), Psychological Bulletin 132:354 on spacing; Glanzer & Cunitz (1966); Scoville & Milner (1957) on H.M.'],
  Explore: MemoryExplore,
  predict: memoryPredict,
  challenge: memoryChallenge,
}
