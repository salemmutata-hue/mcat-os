import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider, Toggle } from '../Controls'
import { tint } from '../tints'
import { fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { ASCH_ALLY, ASCH_GROUP, DARLEY_LATANE, frequencies, interpolate, MILGRAM, nForPower, power, ppv } from './models'

// ---------- Cognitive biases ----------

interface Bias {
  id: string
  name: string
  what: string
  counter: string
  scenarios: string[]
}

export const BIASES: Bias[] = [
  { id: 'confirmation', name: 'Confirmation bias', what: 'Looking for, noticing and remembering what supports what you already believe.', counter: 'Ask what evidence would prove you wrong, and look for it.', scenarios: ['A doctor who suspects flu asks only about fever and aches and never asks about the rash.', 'Someone who believes the full moon makes the ER busier remembers every busy full-moon night and forgets the quiet ones.'] },
  { id: 'anchoring', name: 'Anchoring', what: 'Leaning too heavily on the first number or fact you hear.', counter: 'Make your own estimate before seeing anyone else’s.', scenarios: ['Shoppers think a $60 shirt is a bargain because the tag says "was $120".', 'People asked whether Gandhi died before or after age 140 give higher guesses of his age at death than people asked about age 9.'] },
  { id: 'availability', name: 'Availability heuristic', what: 'Judging how likely something is by how easily examples come to mind.', counter: 'Check base rates instead of vivid stories.', scenarios: ['After seeing news of a plane crash, a traveller drives instead, even though driving is far riskier per mile.', 'A student thinks most MCAT questions are on enzymes because they just missed two enzyme questions.'] },
  { id: 'representativeness', name: 'Representativeness heuristic', what: 'Judging by how much something matches a stereotype or prototype, ignoring probabilities.', counter: 'Ask how common each category is before matching features.', scenarios: ['Linda is described as a bright activist, so people rate "bank teller and feminist" as more likely than "bank teller".', 'A quiet person who likes books is guessed to be a librarian rather than a salesperson, although salespeople are far more common.'] },
  { id: 'baseRate', name: 'Base-rate fallacy', what: 'Ignoring how common something is when judging a specific case.', counter: 'Count with natural frequencies (out of 1000 people).', scenarios: ['A test is 99% accurate, so a patient assumes a positive result means 99% chance of a disease that only 1 in 1000 people have.'] },
  { id: 'hindsight', name: 'Hindsight bias', what: '"I knew it all along": outcomes seem obvious after you know them.', counter: 'Write predictions down before the outcome.', scenarios: ['After the election, a voter insists the result was obvious, though they predicted the opposite a month earlier.'] },
  { id: 'overconfidence', name: 'Overconfidence', what: 'Being more sure of your answers than your accuracy justifies.', counter: 'Track confidence against results (calibration).', scenarios: ['Students who say they are 90% sure of their answers turn out to be right only about 70% of the time.'] },
  { id: 'framing', name: 'Framing effect', what: 'Choosing differently depending on whether the same facts are described as gains or losses.', counter: 'Restate the choice both ways.', scenarios: ['Patients prefer surgery with a "90% survival rate" over one with a "10% mortality rate".'] },
  { id: 'sunkCost', name: 'Sunk cost fallacy', what: 'Continuing because of what you have already spent, not because of what lies ahead.', counter: 'Decide from today forward; past costs are gone either way.', scenarios: ['A student keeps using an expensive prep book they find useless because it cost $200.'] },
  { id: 'gambler', name: "Gambler's fallacy", what: 'Believing independent random events "even out" in the short run.', counter: 'Remember the coin has no memory.', scenarios: ['After five reds in a row, a player bets on black because it is "due".'] },
  { id: 'fixedness', name: 'Functional fixedness', what: 'Seeing objects only in their usual role.', counter: 'List other properties of the object, not its use.', scenarios: ['Given a candle, a box of tacks and matches, people fail to use the box as a shelf (Duncker’s candle problem).'] },
  { id: 'beliefPerseverance', name: 'Belief perseverance', what: 'Keeping a belief even after the evidence for it is discredited.', counter: 'Explain the opposite view as if you held it.', scenarios: ['People told they did well on a task still think they are good at it after learning the feedback was fake.'] },
]

function BayesGrid({ f }: { f: ReturnType<typeof frequencies> }) {
  const cells: number[] = []
  const tp = Math.round(f.tp)
  const fn = Math.round(f.fn)
  const fp = Math.round(f.fp)
  for (let i = 0; i < 1000; i++) cells.push(i < tp ? 0 : i < tp + fn ? 1 : i < tp + fn + fp ? 2 : 3)
  const cls = ['fill-tint-7', 'fill-tint-6', 'fill-tint-4', 'fill-line']
  return (
    <svg viewBox="0 0 400 250" className="mx-auto w-full max-w-md" role="img" aria-label={`${tp} true positives and ${fp} false positives out of 1000 people`}>
      {cells.map((c, i) => (
        <rect key={i} x={(i % 40) * 10} y={Math.floor(i / 40) * 10} width={8.5} height={8.5} rx={1.5} className={cls[c]} />
      ))}
    </svg>
  )
}

function BiasExplore() {
  const [prev, setPrev] = useState(1)
  const [sens, setSens] = useState(99)
  const [spec, setSpec] = useState(95)
  const [bid, setBid] = useState(BIASES[0].id)
  const f = frequencies(1000, prev / 100, sens / 100, spec / 100)
  const p = ppv(prev / 100, sens / 100, spec / 100)
  const b = BIASES.find((x) => x.id === bid)!
  return (
    <div className="space-y-8">
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <h3 className="text-base font-semibold text-ink">Base rates: what does a positive test mean?</h3>
          <BayesGrid f={f} />
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-tint-7" />sick, test +</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-tint-6" />sick, test −</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-tint-4" />healthy, test +</span>
            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-line" />healthy, test −</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="True positives (of 1000)" value={f.tp} color={7} />
            <Readout label="False positives (of 1000)" value={f.fp} color={4} />
            <Readout label="Chance a positive is real (PPV)" value={`${fmt(p * 100)}%`} color={2} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="How common (prevalence)" value={prev} min={0.1} max={50} step={0.1} unit="%" onChange={setPrev} color={7} />
          <Slider label="Sensitivity (sick who test +)" value={sens} min={50} max={100} step={1} unit="%" onChange={setSens} color={6} />
          <Slider label="Specificity (healthy who test −)" value={spec} min={50} max={99.9} step={0.1} unit="%" onChange={setSpec} color={4} />
        </div>
      </section>
      <section className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className={cn('rounded-xl p-4', tint(5).soft)}>
          <div className="text-lg font-bold text-tint-5">{b.name}</div>
          <p className="mt-1 text-sm text-ink">{b.what}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
            {b.scenarios.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">Counter it: {b.counter}</p>
        </div>
        <Chips label="Bias" value={bid} onChange={setBid} options={BIASES.map((x) => ({ id: x.id, label: x.name, color: 5 }))} />
      </section>
    </div>
  )
}

function biasPredict(rng: Rng): PredictItem {
  if (rng() < 0.35) {
    const p = ppv(0.001, 0.99, 0.99)
    const o = shuffled(rng, ['About 9%', 'About 99%', 'About 50%'], 0)
    return { setup: 'A disease affects 1 in 1000 people. A test catches 99% of cases and is wrong for 1% of healthy people.', question: 'You test positive. How likely is it that you have the disease?', ...o, why: `Out of 100,000 people: 99 sick test positive, but 999 healthy people do too. PPV = ${fmt(p * 100)}%. Ignoring the base rate is the base-rate fallacy.`, reveal: () => <BayesGrid f={frequencies(1000, 0.001, 0.99, 0.99)} /> }
  }
  const b = pick(rng, BIASES)
  const others = BIASES.filter((x) => x.id !== b.id)
  const wrong: string[] = []
  while (wrong.length < 3) {
    const w = pick(rng, others).name
    if (!wrong.includes(w)) wrong.push(w)
  }
  const o = shuffled(rng, [b.name, ...wrong], 0)
  return { setup: pick(rng, b.scenarios), question: 'Which bias or heuristic is at work?', ...o, why: `${b.name}: ${b.what}` }
}

function biasChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.5) {
    const prev = pick(rng, [0.5, 1, 2, 10])
    const sens = pick(rng, [90, 95, 99])
    const spec = pick(rng, [90, 95, 99])
    const f = frequencies(1000, prev / 100, sens / 100, spec / 100)
    const p = ppv(prev / 100, sens / 100, spec / 100) * 100
    return { kind: 'number', prompt: `Prevalence ${prev}%, sensitivity ${sens}%, specificity ${spec}%. What percent of positive tests are true positives?`, answer: p, unit: '%', tolerance: 0.03, steps: [`Out of 1000: ${fmt(f.sick)} sick → ${fmt(f.tp)} test positive.`, `${fmt(f.well)} healthy → ${fmt(f.fp)} false positives.`, `PPV = ${fmt(f.tp)} / (${fmt(f.tp)} + ${fmt(f.fp)}) = ${fmt(p)}%`] }
  }
  const b = pick(rng, BIASES)
  const others = BIASES.filter((x) => x.id !== b.id)
  const wrong: string[] = []
  while (wrong.length < 3) {
    const w = pick(rng, others).name
    if (!wrong.includes(w)) wrong.push(w)
  }
  const o = shuffled(rng, [b.name, ...wrong], 0)
  return { kind: 'choice', prompt: pick(rng, b.scenarios), ...o, steps: [`${b.name}: ${b.what}`, `Counter: ${b.counter}`] }
}

export const biases: LabModule = {
  id: 'cognitive-biases',
  subject: 'psychsoc',
  title: 'Cognitive biases',
  emoji: '🎭',
  tint: 4,
  blurb: 'See base-rate neglect with 1000 people on screen, then match real-life scenarios to biases and heuristics.',
  codes: ['6B.2'],
  equations: [{ label: 'Positive predictive value', tex: 'PPV = \\dfrac{\\text{prev}\\cdot\\text{sens}}{\\text{prev}\\cdot\\text{sens} + (1-\\text{prev})(1-\\text{spec})}' }],
  assumptions: ['Frequencies are expected counts out of 1000 people, rounded for the picture.', 'Scenarios are textbook-style illustrations; several (Linda, Gandhi, Duncker’s candle) are from classic studies.'],
  sources: ['Tversky & Kahneman (1974), Science 185:1124; Tversky & Kahneman (1983) on the Linda problem; Duncker (1945).'],
  Explore: BiasExplore,
  predict: biasPredict,
  challenge: biasChallenge,
}

// ---------- Research methods ----------

const DESIGNS: { story: string; design: string }[] = [
  { story: 'Volunteers are randomly assigned to sleep 4 or 8 hours, and their reaction times are compared.', design: 'Randomised experiment' },
  { story: 'Researchers survey 2000 adults once about screen time and anxiety.', design: 'Cross-sectional study' },
  { story: 'Smokers and non-smokers are followed for 20 years to see who develops heart disease.', design: 'Cohort study' },
  { story: 'People with a rare cancer and similar people without it are asked about past chemical exposure.', design: 'Case-control study' },
  { story: 'One child with an unusual language disorder is studied in depth for three years.', design: 'Case study' },
  { story: 'Researchers watch how children share toys on a playground without interfering.', design: 'Naturalistic observation' },
]
const DESIGN_NAMES = [...new Set(DESIGNS.map((d) => d.design))]

function ResearchExplore() {
  const [d, setD] = useState(0.5)
  const [n, setN] = useState(30)
  const [strict, setStrict] = useState(false)
  const alpha = strict ? 0.01 : 0.05
  const pw = power(d, n, alpha)
  const need = nForPower(d, 0.8, alpha)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <Chart
          title="Power against sample size"
          x={[2, 200]}
          y={[0, 1]}
          xLabel="People per group"
          yLabel="Power (chance of detecting the effect)"
          series={[
            { id: 'p', label: `d = ${d}`, points: sample((x) => power(d, x, alpha), 2, 200), tint: 2 },
            { id: 's', label: 'd = 0.2 (small)', points: sample((x) => power(0.2, x, alpha), 2, 200), tint: 12, faded: true },
          ]}
          hLines={[{ at: 0.8, label: '80% (usual target)', tint: 4 }]}
          markers={[{ x: n, y: pw, tint: 7, label: `${fmt(pw * 100)}%` }]}
          onDrag={(x) => setN(Math.round(x))}
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Power" value={`${fmt(pw * 100)}%`} color={2} />
          <Readout label="Type II error (β)" value={`${fmt((1 - pw) * 100)}%`} color={7} />
          <Readout label="Type I error (α)" value={`${alpha * 100}%`} color={4} />
          <Readout label="n per group for 80%" value={need} color={1} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="True effect size (Cohen's d)" value={d} min={0.1} max={1.5} step={0.05} onChange={setD} color={2} hint="0.2 small, 0.5 medium, 0.8 large." />
        <Slider label="People per group" value={n} min={2} max={200} step={1} onChange={setN} color={7} />
        <Toggle label="Stricter α = 0.01" on={strict} onChange={setStrict} color={4} />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Bigger samples and bigger effects raise power. A stricter α lowers false positives (Type I) but costs power (more Type II errors).</p>
      </div>
    </div>
  )
}

function researchPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['n', 'alpha', 'confound', 'reliability'] as const)
  if (kind === 'n') {
    const o = shuffled(rng, ['Power rises', 'Power falls', 'Power stays the same'], 0)
    return { setup: `A study with a medium effect (d = 0.5) grows from 20 to 80 people per group.`, question: 'What happens to statistical power?', ...o, why: `Power goes from ${fmt(power(0.5, 20) * 100)}% to ${fmt(power(0.5, 80) * 100)}%: larger samples shrink the standard error.` }
  }
  if (kind === 'alpha') {
    const o = shuffled(rng, ['Fewer Type I errors, more Type II errors', 'Fewer of both', 'More Type I errors'], 0)
    return { setup: 'A researcher changes the significance threshold from α = 0.05 to α = 0.01.', question: 'What is the trade-off?', ...o, why: `False positives become rarer, but real effects are missed more often: with d = 0.5 and 50 per group, power drops from ${fmt(power(0.5, 50) * 100)}% to ${fmt(power(0.5, 50, 0.01) * 100)}%.` }
  }
  if (kind === 'confound') {
    const o = shuffled(rng, ['Hot weather (a confound)', 'Ice cream causes drowning', 'Drowning causes ice cream sales'], 0)
    return { setup: 'Ice cream sales and drownings rise and fall together over the year.', question: 'What best explains the correlation?', ...o, why: 'A third variable, summer heat, raises both. Correlation alone cannot show causation; random assignment can.' }
  }
  const o = shuffled(rng, ['Reliable but not valid', 'Valid but not reliable', 'Both'], 0)
  return { setup: 'A scale always reads exactly 2 kg too heavy.', question: 'How would you describe it?', ...o, why: 'It gives the same answer every time (reliable) but the wrong answer (not valid). Validity needs reliability, not the other way round.' }
}

function researchChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.6) {
    const it = pick(rng, DESIGNS)
    const others = DESIGN_NAMES.filter((x) => x !== it.design)
    const wrong = shuffled(rng, others, 0).options.slice(0, 3)
    const o = shuffled(rng, [it.design, ...wrong], 0)
    return { kind: 'choice', prompt: `${it.story} What kind of study is this?`, ...o, steps: [it.design === 'Randomised experiment' ? 'The researcher assigns the independent variable at random, so causation can be inferred.' : 'Nothing is assigned by the researcher, so it cannot prove causation on its own.', `→ ${it.design}.`] }
  }
  const d = pick(rng, [0.2, 0.5, 0.8])
  const n = nForPower(d)
  return { kind: 'number', prompt: `About how many people per group does a two-group study need for 80% power to detect d = ${d} at α = 0.05?`, answer: n, unit: 'per group', tolerance: 0.08, steps: ['n ≈ 2 (z₀.₉₇₅ + z₀.₈₀)² / d² = 2 (1.96 + 0.84)² / d²', `= 15.7 / ${d * d}`, `≈ ${n} per group (normal approximation)`] }
}

export const research: LabModule = {
  id: 'research-methods',
  subject: 'psychsoc',
  title: 'Research methods',
  emoji: '🔬',
  tint: 2,
  blurb: 'Drag sample size and effect size to see statistical power, Type I and Type II errors, then classify study designs.',
  codes: [],
  skills: true,
  equations: [
    { label: 'Power (two groups)', tex: '1-\\beta \\approx \\Phi\\!\\left(d\\sqrt{n/2} - z_{1-\\alpha/2}\\right)' },
    { label: 'Sample size', tex: 'n \\approx \\dfrac{2\\,(z_{1-\\alpha/2} + z_{1-\\beta})^2}{d^2}' },
  ],
  assumptions: ['Two independent groups of equal size, two-sided test, normal approximation (a t-test needs one or two more people at small n).'],
  sources: ['Cohen, Statistical Power Analysis for the Behavioral Sciences (1988); AAMC Scientific Inquiry and Reasoning Skills 3 and 4.'],
  Explore: ResearchExplore,
  predict: researchPredict,
  challenge: researchChallenge,
}

// ---------- Social interaction scenarios ----------

type Study = 'asch' | 'bystander' | 'milgram'

function SocialExplore() {
  const [study, setStudy] = useState<Study>('asch')
  const [group, setGroup] = useState(3)
  const [ally, setAlly] = useState(false)
  const [variant, setVariant] = useState(MILGRAM[0].id)
  const asch = ally ? ASCH_ALLY : interpolate(ASCH_GROUP, group)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        {study === 'asch' && (
          <>
            <Chart
              title="Asch: conformity by group size"
              x={[0, 16]}
              y={[0, 50]}
              xLabel="Confederates (all wrong)"
              yLabel="Errors on critical trials (%)"
              series={[{ id: 'asch', label: 'Asch (1955)', points: ASCH_GROUP, tint: 7 }]}
              hLines={[{ at: ASCH_ALLY, label: `one ally: ${ASCH_ALLY}%`, tint: 2 }]}
              markers={[{ x: group, y: interpolate(ASCH_GROUP, group), tint: 4, label: `${fmt(interpolate(ASCH_GROUP, group))}%` }, ...ASCH_GROUP.map(([x, y]) => ({ x, y, tint: 7 }))]}
              onDrag={(x) => setGroup(Math.max(1, Math.round(x)))}
            />
            <Readout label={ally ? 'With one ally who answers correctly' : `${group} unanimous confederate${group === 1 ? '' : 's'}`} value={`${fmt(asch)}% wrong answers`} color={ally ? 2 : 7} />
            <p className="text-xs text-muted">Dots are Asch's published results; between them the line is a straight-line guess. Without pressure, people erred on fewer than 1% of these lines.</p>
          </>
        )}
        {study === 'bystander' && (
          <>
            <Chart
              title="Darley & Latané: helping by group size"
              x={[1, 7]}
              y={[0, 100]}
              xLabel="People the participant thought were present (incl. victim)"
              yLabel="Helped before the seizure ended (%)"
              series={[{ id: 'dl', label: 'Darley & Latané (1968)', points: DARLEY_LATANE, tint: 1 }]}
              markers={DARLEY_LATANE.map(([x, y]) => ({ x, y, tint: 1, label: `${y}%` }))}
            />
            <p className="text-sm text-ink">Diffusion of responsibility: the more people who could help, the less responsible each one feels.</p>
          </>
        )}
        {study === 'milgram' && (
          <div className="space-y-2">
            {MILGRAM.map((m) => (
              <button key={m.id} type="button" onClick={() => setVariant(m.id)} className={cn('flex w-full items-center gap-2 rounded-lg p-1 text-left', variant === m.id && 'ring-2 ring-primary')}>
                <span className="w-40 shrink-0 text-sm text-ink sm:w-64">{m.label}</span>
                <div className="relative h-7 flex-1 rounded-md bg-surface-2">
                  <div className={cn('flex h-7 items-center justify-end rounded-md pr-2 text-xs font-bold text-white dark:text-bg', tint(m.id === 'base' ? 7 : 4).bg)} style={{ width: `${m.pct}%`, minWidth: '3rem' }}>
                    {m.pct}%
                  </div>
                </div>
              </button>
            ))}
            <p className="text-xs text-muted">Percent who went all the way to 450 V. Obedience fell when the victim was closer, the authority was further away, or others refused.</p>
          </div>
        )}
      </div>
      <div className="space-y-4">
        <Chips label="Study" value={study} onChange={setStudy} options={[{ id: 'asch', label: 'Conformity (Asch)', color: 7 }, { id: 'bystander', label: 'Bystander effect', color: 1 }, { id: 'milgram', label: 'Obedience (Milgram)', color: 4 }]} />
        {study === 'asch' && (
          <>
            <Slider label="Group size" value={group} min={1} max={16} step={1} onChange={setGroup} color={7} />
            <Toggle label="One person gives the right answer" on={ally} onChange={setAlly} color={2} />
          </>
        )}
      </div>
    </div>
  )
}

const SOCIAL_CASES: { story: string; concept: string }[] = [
  { story: 'A cyclist rides faster when racing alongside others than when riding alone.', concept: 'Social facilitation' },
  { story: 'A nervous student makes more mistakes on a hard proof when the class is watching.', concept: 'Social facilitation' },
  { story: 'In a group project, each member puts in less effort than they would alone.', concept: 'Social loafing' },
  { story: 'Wearing identical masks at a protest, people do things they never would alone.', concept: 'Deindividuation' },
  { story: 'A team of advisers ignores warnings because nobody wants to break the group’s harmony.', concept: 'Groupthink' },
  { story: 'Moderately anti-tax voters become strongly anti-tax after discussing it with each other.', concept: 'Group polarisation' },
  { story: 'You assume a driver who cut you off is a rude person, not that they are rushing to a hospital.', concept: 'Fundamental attribution error' },
  { story: 'You credit your good grade to your skill and your bad grade to an unfair test.', concept: 'Self-serving bias' },
  { story: 'A man collapses on a busy sidewalk and dozens walk past without helping.', concept: 'Bystander effect' },
  { story: 'A woman agrees to a small favour and later to a much bigger one.', concept: 'Foot-in-the-door' },
]
const SOCIAL_CONCEPTS = [...new Set(SOCIAL_CASES.map((c) => c.concept))]

function socialPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['ally', 'bystander', 'milgram', 'facilitation'] as const)
  if (kind === 'ally') {
    const o = shuffled(rng, ['Conformity drops sharply', 'Conformity rises', 'No change'], 0)
    return { setup: 'In Asch’s line study, one confederate breaks from the group and gives the right answer.', question: 'What happens to conformity?', ...o, why: `Errors fell from about ${ASCH_GROUP[3][1]}% with a unanimous majority to about ${ASCH_ALLY}% with one ally: unanimity is what gives the group its power.` }
  }
  if (kind === 'bystander') {
    const o = shuffled(rng, ['Fewer helped (31% vs 85%)', 'More helped', 'The same'], 0)
    return { setup: 'In Darley & Latané’s study, a participant hears someone have a seizure over an intercom. Some think they are the only listener; others think 4 more people hear it.', question: 'How did helping change with more listeners?', ...o, why: 'Diffusion of responsibility: 85% helped alone vs 31% when they believed four others could help.' }
  }
  if (kind === 'milgram') {
    const o = shuffled(rng, ['About two thirds', 'About 1 in 100', 'About one third'], 0)
    return { setup: 'In Milgram’s original study, an experimenter in a lab coat urged participants to keep "shocking" a learner.', question: 'What share went to the maximum 450 V?', ...o, why: '65% (26 of 40) obeyed fully, far more than psychiatrists had predicted beforehand (about 0.1%).' }
  }
  const o = shuffled(rng, ['Better on simple tasks, worse on hard new ones', 'Better on everything', 'Worse on everything'], 0)
  return { setup: 'People perform a task while others watch.', question: 'What does social facilitation predict?', ...o, why: 'An audience raises arousal, which boosts the dominant response: good for well-learned tasks, bad for new or difficult ones (Zajonc, 1965).' }
}

function socialChallenge(rng: Rng): ChallengeItem {
  const c = pick(rng, SOCIAL_CASES)
  const wrong = shuffled(rng, SOCIAL_CONCEPTS.filter((x) => x !== c.concept), 0).options.slice(0, 3)
  const o = shuffled(rng, [c.concept, ...wrong], 0)
  return { kind: 'choice', prompt: `${c.story} Which concept is this?`, ...o, steps: [`→ ${c.concept}.`] }
}

export const social: LabModule = {
  id: 'social-interaction',
  subject: 'psychsoc',
  title: 'Social interaction scenarios',
  emoji: '👥',
  tint: 6,
  blurb: 'Explore the real results of Asch, Darley & Latané and Milgram, then name the social process in everyday scenes.',
  codes: ['7B.1', '7B.2', '8B.1', '8C.3'],
  equations: [{ label: 'Diffusion of responsibility', tex: '\\text{felt responsibility} \\downarrow \\text{ as bystanders} \\uparrow' }],
  assumptions: ['Charts show published percentages; lines between Asch’s points are straight-line interpolation, not data.', 'Milgram variant figures are from Obedience to Authority (1974).'],
  sources: ['Asch (1955), Scientific American 193(5):31; Darley & Latané (1968), JPSP 8:377; Milgram (1963), J Abnorm Soc Psychol 67:371 and Obedience to Authority (1974); Zajonc (1965), Science 149:269.'],
  Explore: SocialExplore,
  predict: socialPredict,
  challenge: socialChallenge,
}
