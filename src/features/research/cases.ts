/**
 * Experiment and Research Room: hand-written practice studies that walk
 * through the ten steps of scientific reasoning the MCAT tests (AAMC Skills 2–4).
 *
 * Every study is an original teaching example written for MCAT OS. The data
 * are illustrative: made to follow well-established science (Michaelis–Menten
 * kinetics, Henderson–Hasselbalch, the Bohr effect…), not copied from or
 * attributed to a specific paper. The page says so on every study.
 */
import type { Chart, Table } from '@/features/data-drills/generate'

export type StepKind =
  | 'background' | 'question' | 'hypothesis' | 'variables' | 'controls'
  | 'predict' | 'figure' | 'conclusions' | 'limitations' | 'evidence'

/** A tiny "what would the graph look like" sketch: up to two series of 0–1 heights. */
export interface Sketch { a: number[]; b?: number[] }

export type Task =
  /** Tap the right sentence of the background. */
  | { type: 'tap'; answer: number }
  /** One right choice. A choice can be text or a mini graph. */
  | { type: 'choice'; choices: string[]; sketches?: Sketch[]; answer: number }
  /** Put every item in its bucket. */
  | { type: 'sort'; buckets: string[]; items: { text: string; bucket: number }[] }
  /** Select all that apply. */
  | { type: 'multi'; options: string[]; correct: number[] }

export interface Step { kind: StepKind; prompt: string; task: Task; explain: string }

export type Science = 'bb' | 'cp' | 'ps'

export interface ResearchCase {
  id: string
  title: string
  emoji: string
  section: Science
  level: 1 | 2 | 3
  /** AAMC content categories it touches, for links to the Content Map. */
  codes: string[]
  background: string[]
  figure: { chart?: Chart; table?: Table; note: string }
  /** Legend for the sketches in the predict step. */
  sketchLegend: { a: string; b?: string; x: string; y: string }
  steps: Step[]
}

export const STEP_INFO: Record<StepKind, { n: number; title: string; emoji: string; tip: string }> = {
  background: { n: 1, title: 'Read the background', emoji: '📖', tip: 'Find three things before anything else: what is already known, what gap or problem motivates the study, and what was actually done.' },
  question: { n: 2, title: 'Research question', emoji: '❓', tip: 'The question has to match the method. If the study only measured X in a test tube, it cannot be asking about patients or behaviour.' },
  hypothesis: { n: 3, title: 'Predict the hypothesis', emoji: '💡', tip: 'A good hypothesis is a testable, directional prediction that follows from the background (often the mechanism the authors hint at).' },
  variables: { n: 4, title: 'Identify variables', emoji: '🎛️', tip: 'Independent = what the researchers set or compared. Dependent = what they measured. Anything kept the same on purpose is held constant.' },
  controls: { n: 5, title: 'Identify controls', emoji: '🛡️', tip: 'Controls are what rule out other explanations: a comparison group, variables kept equal, random assignment, blinding. Sample size and repeats help precision, not control.' },
  predict: { n: 6, title: 'Predict the results', emoji: '📈', tip: 'Sketch what the data must look like if the hypothesis is right, before you look. Then the figure becomes a check, not a puzzle.' },
  figure: { n: 7, title: 'Interpret the figure', emoji: '📊', tip: 'Axes, units and legend first. Then compare the exact values the question asks about, and watch for differences of differences.' },
  conclusions: { n: 8, title: 'Evaluate conclusions', emoji: '⚖️', tip: 'Ask of each claim: did they measure this, in this system, with this design? Causation needs manipulation; people need a human study.' },
  limitations: { n: 9, title: 'Identify limitations', emoji: '🚧', tip: 'A limitation is something that could make the conclusion wrong or narrow. Good design choices (blinding, random assignment) are not limitations.' },
  evidence: { n: 10, title: 'Suggest more evidence', emoji: '🔭', tip: 'The best next experiment targets the biggest weakness you found, changing one thing so the answer is clear either way.' },
}

const mm = (km: number, xs: number[]) => xs.map((s) => s / (km + s))
const hill = (p50: number, xs: number[]) => xs.map((p) => p ** 2.7 / (p50 ** 2.7 + p ** 2.7))

export const CASES: ResearchCase[] = [
  {
    id: 'hexokinase-inhibitor',
    title: 'A glucose look-alike and hexokinase',
    emoji: '🧪',
    section: 'bb',
    level: 1,
    codes: ['5E', '1D'],
    background: [
      'Hexokinase catalyses the first step of glycolysis, phosphorylating glucose to glucose-6-phosphate.',
      'Some tumour cells rely heavily on glycolysis, so blocking hexokinase is one idea for slowing their growth.',
      'Compound K is a glucose analogue: its ring closely resembles glucose, but it cannot be phosphorylated.',
      'Researchers wanted to know whether compound K slows hexokinase and, if so, how it acts on the enzyme.',
      'Using one batch of purified hexokinase, they measured the initial rate at six glucose concentrations, with and without 2 mM compound K, keeping ATP, Mg²⁺, pH and temperature the same in every tube.',
      'Each rate is the mean of three repeats.',
    ],
    figure: {
      chart: {
        type: 'line', title: 'Figure 1. Initial rate of hexokinase', xLabel: 'Glucose (mM)', yLabel: 'Rate (µM/min)',
        series: [
          { name: 'No compound K', points: [[0.05, 33], [0.1, 50], [0.2, 67], [0.5, 83], [1, 91], [2, 95]] },
          { name: '2 mM compound K', points: [[0.05, 14], [0.1, 25], [0.2, 40], [0.5, 63], [1, 77], [2, 87]] },
        ],
      },
      note: 'Glucose concentrations are not evenly spaced on the x-axis.',
    },
    sketchLegend: { a: 'No compound K', b: 'Compound K', x: 'Glucose', y: 'Rate' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that explains why this study matters (its motivation).', task: { type: 'tap', answer: 1 }, explain: 'The motivation is the reason anyone cares: tumour cells lean on glycolysis, so a hexokinase blocker might slow them. Sentence 3 is the aim, and sentence 5 is the method.' },
      { kind: 'question', prompt: 'Which research question does this study actually test?', task: { type: 'choice', answer: 0, choices: [
        'Does compound K lower hexokinase activity, and does it compete with glucose for the active site?',
        'Do tumour cells grow more slowly when they are given compound K?',
        'Does the ATP concentration change the rate of hexokinase?',
        'Is glucose-6-phosphate toxic to tumour cells?',
      ] }, explain: 'Only purified enzyme was used, with glucose varied and compound K present or absent. Tumour growth was never measured, and ATP was held constant, so it cannot be the question.' },
      { kind: 'hypothesis', prompt: 'Compound K looks like glucose but cannot be phosphorylated. Which hypothesis follows best?', task: { type: 'choice', answer: 0, choices: [
        'Compound K binds the active site and competes with glucose: apparent Km rises and Vmax stays the same.',
        'Compound K binds an allosteric site: Vmax falls and Km stays the same.',
        'Compound K is phosphorylated faster than glucose.',
        'Compound K permanently denatures hexokinase.',
      ] }, explain: 'A substrate look-alike most likely sits in the active site. That is competitive inhibition: enough glucose can outcompete it, so Vmax is unchanged while the apparent Km goes up. The background rules out phosphorylation.' },
      { kind: 'variables', prompt: 'Sort each item into its role in the experiment.', task: { type: 'sort', buckets: ['Independent', 'Dependent', 'Held constant'], items: [
        { text: 'Compound K (0 or 2 mM)', bucket: 0 },
        { text: 'Glucose concentration', bucket: 0 },
        { text: 'Initial reaction rate', bucket: 1 },
        { text: 'ATP concentration', bucket: 2 },
        { text: 'Temperature', bucket: 2 },
      ] }, explain: 'There are two independent variables here: the researchers set both the glucose concentration and whether compound K was present. The rate is what they measured. ATP and temperature were kept the same on purpose.' },
      { kind: 'controls', prompt: 'Which of these act as controls? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Tubes with no compound K at each glucose concentration',
        'Keeping ATP, Mg²⁺, pH and temperature the same in every tube',
        'Using the same batch of purified hexokinase throughout',
        'The tubes with the highest glucose concentration',
        'Averaging three repeats of each rate',
      ] }, explain: 'The no-compound-K tubes are the comparison (control) condition, and the constant conditions and single enzyme batch rule out other causes. The highest-glucose tubes are just one level of an independent variable. Repeats improve precision; they are replication, not a control.' },
      { kind: 'predict', prompt: 'If compound K is a competitive inhibitor, which sketch should the results look like?', task: { type: 'choice', answer: 0, choices: ['Lower at low glucose, meeting at high glucose', 'Lower everywhere, with a lower plateau', 'No difference', 'Higher everywhere'], sketches: [
        { a: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]), b: mm(0.3, [0.05, 0.1, 0.2, 0.5, 1, 2]) },
        { a: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]), b: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]).map((v) => v * 0.55) },
        { a: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]), b: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]).map((v) => v * 0.98) },
        { a: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]).map((v) => v * 0.7), b: mm(0.1, [0.05, 0.1, 0.2, 0.5, 1, 2]) },
      ] }, explain: 'Competitive inhibition hurts most when glucose is scarce. As glucose rises it wins the active site back, so the curves converge toward the same Vmax. A lower plateau would mean noncompetitive inhibition.' },
      { kind: 'figure', prompt: 'Which statement best describes Figure 1?', task: { type: 'choice', answer: 0, choices: [
        'Compound K lowers the rate most at low glucose; at high glucose the two curves come close together.',
        'Compound K lowers the rate by the same fraction at every glucose concentration.',
        'Compound K raises the rate at high glucose.',
        'Without compound K, the rate falls at high glucose.',
      ] }, explain: 'At 0.05 mM glucose the rate drops from 33 to 14 (about 58% lower); at 2 mM it drops only from 95 to 87 (about 8% lower). The fraction shrinks as glucose rises, which is the signature of competition.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond what these data show?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'Compound K slows purified hexokinase at low glucose concentrations.', bucket: 0 },
        { text: 'Adding more glucose largely overcomes the effect of compound K.', bucket: 0 },
        { text: 'Compound K cuts the enzyme\'s maximum rate by about half.', bucket: 1 },
        { text: 'Compound K will slow tumour growth in patients.', bucket: 2 },
      ] }, explain: 'The curves approach each other, so Vmax is not halved. Nothing about cells, tumours or patients was tested, so the last claim goes beyond the data even if it is the long-term hope.' },
      { kind: 'limitations', prompt: 'Which are real limitations of this study? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Only purified enzyme was tested, not living cells',
        'Only one concentration of compound K was used',
        'It did not test whether compound K also blocks other enzymes',
        'Each rate was averaged over three repeats',
        'ATP was held constant',
      ] }, explain: 'Cells add transport, competing enzymes and metabolism; one inhibitor concentration makes the mechanism harder to pin down; and selectivity matters for any drug idea. Averaging repeats and holding ATP constant are good design, not weaknesses.' },
      { kind: 'evidence', prompt: 'Which follow-up would best confirm that compound K is a competitive inhibitor?', task: { type: 'choice', answer: 0, choices: [
        'Repeat with several compound K concentrations and draw Lineweaver–Burk plots: the lines should meet on the y-axis.',
        'Measure the rate at one glucose concentration with more repeats.',
        'Give compound K to mice with tumours.',
        'Replace glucose with fructose and repeat once.',
      ] }, explain: 'Competitive inhibitors leave 1/Vmax (the y-intercept) unchanged while the slope rises with inhibitor. Several inhibitor concentrations make that pattern unmistakable. Animal studies come later and would not reveal the mechanism.' },
    ],
  },
  {
    id: 'sleep-memory',
    title: 'Does a night of sleep protect memories?',
    emoji: '😴',
    section: 'ps',
    level: 1,
    codes: ['6B', '7A'],
    background: [
      'Memory consolidation is the process by which newly learned information becomes stable in long-term memory.',
      'Some theories propose that sleep, especially slow-wave sleep, actively strengthens recently formed memories.',
      'Others argue that sleep helps only because it shields memories from interference while we are awake.',
      'To test whether a night of sleep improves retention, 60 undergraduates learned 40 word pairs at 9 p.m. and were tested once right away.',
      'Participants were then randomly assigned to sleep for 8 hours in the lab or to stay awake overnight under supervision.',
      'Everyone was tested again at 9 a.m. on the same 40 pairs.',
    ],
    figure: {
      table: {
        caption: 'Table 1. Word pairs recalled (out of 40), mean (SD)',
        headers: ['Group', 'n', '9 p.m. (immediate)', '9 a.m. (12 h later)'],
        rows: [['Sleep', 30, '31.2 (3.8)', '28.4 (4.1)'], ['Stay awake', 30, '31.0 (4.0)', '22.1 (5.0)']],
      },
      note: 'Higher is better.',
    },
    sketchLegend: { a: 'Sleep', b: 'Stay awake', x: '9 p.m. → 9 a.m.', y: 'Pairs recalled' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that shows how the researchers made the two groups comparable.', task: { type: 'tap', answer: 4 }, explain: 'Random assignment spreads differences in memory ability, motivation and so on evenly across both groups, so a gap at 9 a.m. can be put down to the sleep manipulation.' },
      { kind: 'question', prompt: 'Which research question does this study test?', task: { type: 'choice', answer: 0, choices: [
        'Does a night of sleep after learning improve recall of word pairs compared with staying awake?',
        'Does slow-wave sleep cause memory consolidation?',
        'Do undergraduates who sleep more get better grades?',
        'Does learning word pairs at 9 p.m. disrupt sleep?',
      ] }, explain: 'The study compares sleep with no sleep. Sleep stages were never measured, so it cannot single out slow-wave sleep, and grades were not involved.' },
      { kind: 'hypothesis', prompt: 'Which hypothesis does the design test?', task: { type: 'choice', answer: 0, choices: [
        'The sleep group will forget fewer word pairs between the two tests than the wake group.',
        'Both groups will forget the same amount, because the same time passes.',
        'The wake group will recall more, because they had more time to rehearse.',
        'The sleep group will recall more pairs at the 9 p.m. test.',
      ] }, explain: 'If sleep protects memories, the sleep group should lose less between 9 p.m. and 9 a.m. The 9 p.m. test happens before the manipulation, so no difference is expected there.' },
      { kind: 'variables', prompt: 'Sort each item into its role.', task: { type: 'sort', buckets: ['Independent', 'Dependent', 'Held constant'], items: [
        { text: 'Sleeping or staying awake overnight', bucket: 0 },
        { text: 'Word pairs recalled at 9 a.m.', bucket: 1 },
        { text: 'The list of 40 word pairs', bucket: 2 },
        { text: 'Time between the two tests', bucket: 2 },
      ] }, explain: 'Sleep vs wake was assigned by the researchers, recall was measured, and the word list and 12-hour gap were the same for everyone.' },
      { kind: 'controls', prompt: 'Which of these help rule out other explanations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2, 3], options: [
        'The stay-awake group',
        'Random assignment to groups',
        'The same word list and test times for everyone',
        'Testing everyone at 9 p.m., before the manipulation',
        'Choosing undergraduates as participants',
        'Using 40 word pairs rather than 20',
      ] }, explain: 'The wake group is the comparison, random assignment balances the groups, equal materials and timing remove other differences, and the 9 p.m. baseline checks that the groups started equal. Who was recruited affects generalisability, and list length affects difficulty; neither is a control.' },
      { kind: 'predict', prompt: 'If sleep protects memories, which sketch should the results look like?', task: { type: 'choice', answer: 0, choices: ['Same start, wake group drops more', 'Same start, equal drop', 'Sleep group starts higher', 'Wake group improves'], sketches: [
        { a: [0.78, 0.71], b: [0.77, 0.55] },
        { a: [0.78, 0.6], b: [0.77, 0.59] },
        { a: [0.9, 0.8], b: [0.6, 0.5] },
        { a: [0.78, 0.7], b: [0.6, 0.8] },
      ] }, explain: 'Random assignment means both groups should start at about the same level. The effect of sleep shows up as a smaller drop for the sleep group.' },
      { kind: 'figure', prompt: 'From Table 1, how much more did the wake group\'s recall drop than the sleep group\'s?', task: { type: 'choice', answer: 0, choices: ['6.1 pairs', '6.3 pairs', '2.8 pairs', '8.9 pairs'] }, explain: 'Sleep dropped 31.2 − 28.4 = 2.8; wake dropped 31.0 − 22.1 = 8.9. The difference of the drops is 8.9 − 2.8 = 6.1. 6.3 is just the gap at 9 a.m., which ignores the starting scores: a classic difference-of-differences trap.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond the data?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'Participants who slept forgot fewer pairs than those who stayed awake.', bucket: 0 },
        { text: 'The two groups recalled about the same at 9 p.m.', bucket: 0 },
        { text: 'Slow-wave sleep is what strengthens memories.', bucket: 2 },
        { text: 'Staying awake overnight had no effect on recall.', bucket: 1 },
      ] }, explain: 'Sleep stages were not recorded, so the slow-wave claim goes beyond the data. The wake group lost far more pairs, which contradicts "no effect".' },
      { kind: 'limitations', prompt: 'Which are real limitations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'The wake group was tired at 9 a.m., so poor retrieval rather than poor storage might explain their lower score',
        'Only word pairs were tested, so it may not hold for other memories (e.g. motor skills)',
        'All participants were undergraduates',
        'Participants were randomly assigned',
        'Both groups were tested at the same time of day',
      ] }, explain: 'Fatigue at test is the big confound: sleep deprivation hurts retrieval as well as storage. The narrow task and sample limit generalisation. Random assignment and equal test times are strengths.' },
      { kind: 'evidence', prompt: 'Which follow-up best addresses the main weakness?', task: { type: 'choice', answer: 0, choices: [
        'Retest both groups after everyone has had a full night of recovery sleep.',
        'Use a longer list of word pairs.',
        'Ask participants how well they think they slept.',
        'Repeat with more students who all sleep normally.',
      ] }, explain: 'If the sleep group still remembers more once both groups are rested, tiredness at test cannot explain the difference. The other options do not separate storage from retrieval.' },
    ],
  },
  {
    id: 'drug-solubility-ph',
    title: 'pH and a weakly acidic drug',
    emoji: '💊',
    section: 'cp',
    level: 2,
    codes: ['5A', '5B'],
    background: [
      'Most oral drugs are weak acids or weak bases, so how much dissolves depends on the pH around them.',
      'A drug has to dissolve before it can be absorbed across the gut wall.',
      'Drug A is a weak carboxylic acid with a pKa of 4.4; its neutral (protonated) form dissolves poorly in water.',
      'The stomach is strongly acidic (pH about 1.5–3), while the small intestine is closer to pH 6–7.',
      'Researchers shook excess solid drug A in buffers of pH 2 to 6 at 37 °C for 24 hours, then measured how much had dissolved.',
      'Every buffer had the same ionic strength.',
    ],
    figure: {
      table: {
        caption: 'Table 1. Equilibrium solubility of drug A at 37 °C',
        headers: ['Buffer pH', 'Dissolved drug A (µg/mL)', 'Ionised (%)'],
        rows: [[2, 50, 0.4], [3, 52, 3.8], [4, 70, 28.5], [5, 249, 79.9], [6, 2041, 97.5]],
      },
      note: 'Ionised % is calculated from the pKa with the Henderson–Hasselbalch equation.',
    },
    sketchLegend: { a: 'Drug A', x: 'pH 2 → 6', y: 'Dissolved' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that gives the key chemical property you need to predict the results.', task: { type: 'tap', answer: 2 }, explain: 'Knowing drug A is a weak acid with pKa 4.4, and that its neutral form is poorly soluble, lets you predict everything: above the pKa it ionises and dissolves.' },
      { kind: 'question', prompt: 'Which research question does this study test?', task: { type: 'choice', answer: 0, choices: [
        'How does pH affect the equilibrium solubility of drug A?',
        'Is drug A absorbed faster in the stomach or in the intestine?',
        'Does temperature change the solubility of drug A?',
        'What is the pKa of drug A?',
      ] }, explain: 'Only solubility in buffers was measured. Absorption was not, temperature was fixed at 37 °C, and the pKa was already known.' },
      { kind: 'hypothesis', prompt: 'Which hypothesis follows from the background?', task: { type: 'choice', answer: 0, choices: [
        'Solubility will rise as pH rises above about 4.4, because more drug A is in its charged, water-soluble form.',
        'Solubility will be highest at pH 2, because acids dissolve best in acid.',
        'Solubility will be the same at every pH, because the amount of solid is the same.',
        'Solubility will peak at pH 4.4 and fall on both sides.',
      ] }, explain: 'A weak acid loses its proton when pH > pKa. The charged conjugate base is much more water-soluble, so total solubility climbs above pH 4.4. "Like dissolves like" for acids in acid is a common trap.' },
      { kind: 'variables', prompt: 'Sort each item into its role.', task: { type: 'sort', buckets: ['Independent', 'Dependent', 'Held constant'], items: [
        { text: 'Buffer pH', bucket: 0 },
        { text: 'Amount of drug A dissolved', bucket: 1 },
        { text: 'Temperature (37 °C)', bucket: 2 },
        { text: 'Shaking time (24 h)', bucket: 2 },
        { text: 'Ionic strength of the buffers', bucket: 2 },
      ] }, explain: 'pH was set by the researchers; dissolved drug was measured; temperature, time and ionic strength were kept equal so they cannot explain the differences.' },
      { kind: 'controls', prompt: 'Which choices control for other explanations? Select all that apply.', task: { type: 'multi', correct: [0, 1], options: [
        'Same temperature, time and ionic strength in every buffer',
        'Adding excess solid so every buffer becomes saturated',
        'Choosing buffers from pH 2 to pH 6',
        'Using a weakly acidic drug',
      ] }, explain: 'Equal conditions remove other causes, and excess solid makes sure each value is the true maximum (equilibrium) solubility rather than "all of what was added". The pH range is the independent variable, and the drug is the subject, not a control.' },
      { kind: 'predict', prompt: 'Which sketch matches the hypothesis?', task: { type: 'choice', answer: 0, choices: ['Flat, then rising steeply', 'Falling', 'Flat', 'Peak in the middle'], sketches: [
        { a: [0.06, 0.07, 0.1, 0.3, 0.95] },
        { a: [0.9, 0.7, 0.4, 0.2, 0.1] },
        { a: [0.5, 0.5, 0.5, 0.5, 0.5] },
        { a: [0.2, 0.5, 0.9, 0.5, 0.2] },
      ] }, explain: 'Below the pKa almost all drug A is neutral, so solubility sits near its low floor. Above the pKa each pH unit multiplies the charged form tenfold, so the curve shoots up.' },
      { kind: 'figure', prompt: 'From Table 1, by about what factor does solubility increase from pH 5 to pH 6?', task: { type: 'choice', answer: 0, choices: ['About 8 times', 'About 10 times', 'About 1.2 times', 'About 2 times'] }, explain: '2041 ÷ 249 ≈ 8.2. Not exactly 10: the ratio of ionised to neutral grows tenfold per pH unit, but total solubility = neutral floor (50) + ionised part, so the total rises a bit less than tenfold. 1.2 is just 6 ÷ 5, the ratio of the pH numbers.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond the data?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'Drug A is far more soluble at pH 6 than at pH 2.', bucket: 0 },
        { text: 'Below its pKa, drug A\'s solubility barely changes with pH.', bucket: 0 },
        { text: 'Drug A dissolves best in stomach-like acid.', bucket: 1 },
        { text: 'Drug A will be absorbed mainly in the small intestine.', bucket: 2 },
      ] }, explain: 'From pH 2 to 4 solubility only goes 50 → 70. Absorption was never measured, and the charged form that dissolves well crosses membranes poorly, so the absorption claim goes beyond the data.' },
      { kind: 'limitations', prompt: 'Which are real limitations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Simple buffers lack the bile salts, enzymes and food found in the real gut',
        'Equilibrium after 24 h does not show how fast drug A dissolves in the short time it spends in each region',
        'Dissolving is not absorbing: the charged form crosses membranes poorly',
        'Temperature was held at body temperature',
        'Excess solid drug was used',
      ] }, explain: 'Real gut fluid, transit time and membrane permeability all change what reaches the blood. Using 37 °C and excess solid are deliberate good choices.' },
      { kind: 'evidence', prompt: 'Which follow-up would best show where drug A is actually absorbed?', task: { type: 'choice', answer: 0, choices: [
        'Measure how much drug A crosses a layer of intestinal cells at pH 2, 5 and 6.5.',
        'Repeat the solubility test at pH 2 only, with more repeats.',
        'Measure the pKa of drug A again.',
        'Dissolve drug A in pure water.',
      ] }, explain: 'A permeability test across cells adds the missing piece: whether the dissolved drug can cross a membrane at each pH. The other options repeat what is already known.' },
    ],
  },
  {
    id: 'glut4-knockout',
    title: 'Muscle without GLUT4',
    emoji: '🐭',
    section: 'bb',
    level: 2,
    codes: ['3B', '2A', '1D'],
    background: [
      'After a meal, insulin lowers blood glucose mainly by increasing glucose uptake into skeletal muscle and fat.',
      'In muscle, insulin causes vesicles carrying the glucose transporter GLUT4 to fuse with the cell membrane.',
      'Researchers asked how much insulin-stimulated glucose uptake in muscle depends on GLUT4.',
      'They compared normal (wild-type) mice with littermates in which the GLUT4 gene was deleted only in skeletal muscle.',
      'Isolated muscles from 8 mice per group were incubated with or without insulin, and uptake of a labelled glucose analogue (2-deoxyglucose) was measured.',
      'Muscles from both groups were handled identically, and the person measuring uptake did not know which group each muscle came from.',
    ],
    figure: {
      table: {
        caption: 'Table 1. 2-deoxyglucose uptake (nmol/g/20 min), mean (SD), n = 8',
        headers: ['Muscle', 'No insulin', 'Insulin'],
        rows: [['Wild-type', '1.8 (0.3)', '5.6 (0.6)'], ['GLUT4 knockout', '1.5 (0.3)', '1.9 (0.4)']],
      },
      note: 'Muscles were incubated outside the body.',
    },
    sketchLegend: { a: 'Wild-type', b: 'Knockout', x: 'No insulin → insulin', y: 'Uptake' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that reduces observer bias.', task: { type: 'tap', answer: 5 }, explain: 'Blinding the person who measures uptake stops their expectations from nudging the results.' },
      { kind: 'question', prompt: 'Which research question does this study test?', task: { type: 'choice', answer: 0, choices: [
        'How much does insulin-stimulated glucose uptake in muscle depend on GLUT4?',
        'Does insulin switch on the GLUT4 gene?',
        'Do mice without muscle GLUT4 develop diabetes?',
        'Does fat tissue need GLUT4 to take up glucose?',
      ] }, explain: 'Uptake by isolated muscle was measured with and without GLUT4 and insulin. Blood glucose, gene expression and fat were not studied.' },
      { kind: 'hypothesis', prompt: 'Which hypothesis follows from the background?', task: { type: 'choice', answer: 0, choices: [
        'Insulin will raise uptake strongly in wild-type muscle but much less in knockout muscle.',
        'Knockout muscle will take up more glucose, because it makes more insulin receptors.',
        'Insulin will not change uptake in either group.',
        'Without insulin, uptake will be zero in both groups.',
      ] }, explain: 'If insulin works by moving GLUT4 to the membrane, removing GLUT4 should remove most of the insulin effect. Some basal uptake continues through other transporters such as GLUT1, so zero is unlikely.' },
      { kind: 'variables', prompt: 'Sort each item into its role.', task: { type: 'sort', buckets: ['Independent', 'Dependent', 'Held constant'], items: [
        { text: 'Genotype (wild-type or knockout)', bucket: 0 },
        { text: 'Insulin added or not', bucket: 0 },
        { text: '2-deoxyglucose uptake', bucket: 1 },
        { text: 'Handling and incubation of the muscles', bucket: 2 },
      ] }, explain: 'A 2 × 2 design: two independent variables (genotype and insulin), one dependent variable (uptake), with handling kept the same.' },
      { kind: 'controls', prompt: 'Which of these act as controls? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Wild-type littermates',
        'Muscles incubated without insulin',
        'The measurer not knowing which group a muscle came from',
        'Using 8 mice per group',
        'Using a labelled glucose analogue',
      ] }, explain: 'Littermates share genetic background and environment, the no-insulin muscles give a baseline, and blinding removes observer bias. Group size affects precision, and the labelled analogue is just the measuring tool.' },
      { kind: 'predict', prompt: 'If GLUT4 is needed for the insulin effect, which sketch fits?', task: { type: 'choice', answer: 0, choices: ['Wild-type rises steeply, knockout barely rises', 'Both rise equally', 'Knockout rises more', 'Neither changes'], sketches: [
        { a: [0.3, 0.9], b: [0.25, 0.32] },
        { a: [0.3, 0.9], b: [0.25, 0.85] },
        { a: [0.3, 0.5], b: [0.25, 0.9] },
        { a: [0.3, 0.3], b: [0.25, 0.25] },
      ] }, explain: 'The insulin effect is the slope from left to right. Removing GLUT4 should flatten the knockout line while the baselines stay close.' },
      { kind: 'figure', prompt: 'About what share of the wild-type insulin effect is left in knockout muscle?', task: { type: 'choice', answer: 0, choices: ['About 11%', 'About 34%', 'About 79%', 'None at all'] }, explain: 'Insulin effect = insulin − no insulin. Wild-type: 5.6 − 1.8 = 3.8. Knockout: 1.9 − 1.5 = 0.4. 0.4 ÷ 3.8 ≈ 11%. 34% is 1.9 ÷ 5.6 (comparing totals, not effects), and 79% is 1.5 ÷ 1.9.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond the data?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'Most insulin-stimulated uptake in muscle needs GLUT4.', bucket: 0 },
        { text: 'Without insulin, knockout and wild-type muscle take up similar amounts.', bucket: 0 },
        { text: 'Insulin raises uptake more in knockout muscle than in wild-type.', bucket: 1 },
        { text: 'Knockout mice will have high blood glucose after a meal.', bucket: 2 },
      ] }, explain: 'Basal uptake is 1.5 vs 1.8 with SDs of 0.3, so similar. Whole-body blood glucose was never measured, and fat and liver could compensate in a living mouse.' },
      { kind: 'limitations', prompt: 'Which are real limitations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Isolated muscles lack the blood flow, nerves and hormones of a living animal',
        'Mice may not respond like humans',
        'In a whole animal, other tissues or transporters might compensate for lost GLUT4',
        'The measurer was blinded',
        'Littermates were used as controls',
      ] }, explain: 'The first three limit how far the result reaches. Blinding and littermate controls are strengths.' },
      { kind: 'evidence', prompt: 'Which follow-up would best show what losing muscle GLUT4 means for the whole body?', task: { type: 'choice', answer: 0, choices: [
        'Run glucose tolerance tests in living knockout and wild-type mice.',
        'Measure GLUT4 levels in fat tissue only.',
        'Repeat the isolated-muscle test with fewer mice.',
        'Use a different labelled analogue in wild-type muscle only.',
      ] }, explain: 'A glucose tolerance test measures blood glucose after a glucose load in the intact animal, answering the whole-body question that isolated muscle cannot.' },
    ],
  },
  {
    id: 'social-media-sleep',
    title: 'Social media and teen sleep',
    emoji: '📱',
    section: 'ps',
    level: 3,
    codes: ['6B', '7A'],
    background: [
      'Adolescents need about 8–10 hours of sleep a night, yet many get far less.',
      'Evening screen use has been suggested as one cause, through bright light, arousal and simply staying up later.',
      'A research team surveyed 2,000 students aged 13–17 from 12 schools about their social media use on school nights and how long they usually slept.',
      'Students were grouped by daily social media use, and average sleep was compared across the groups.',
      'The team also recorded age, gender and family income.',
      'No students were asked to change their behaviour.',
    ],
    figure: {
      chart: {
        type: 'bar', title: 'Figure 1. Self-reported sleep on school nights', xLabel: 'Daily social media use', yLabel: 'Average sleep (min)',
        categories: ['<1 h', '1–2 h', '2–3 h', '3–4 h', '4+ h'],
        series: [{ name: 'Sleep', points: [[0, 486], [1, 468], [2, 450], [3, 432], [4, 402]] }],
      },
      note: 'Both sleep and social media use were self-reported. Each group had 280–520 students.',
    },
    sketchLegend: { a: 'Sleep', x: 'Social media use (low → high)', y: 'Sleep' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that tells you what kind of study this is.', task: { type: 'tap', answer: 5 }, explain: 'Nobody was asked to change anything, so nothing was manipulated: this is an observational (correlational) survey, not an experiment. That one fact shapes every later step.' },
      { kind: 'question', prompt: 'Which research question can this study answer?', task: { type: 'choice', answer: 0, choices: [
        'Is social media use on school nights associated with how long adolescents sleep?',
        'Does social media use cause adolescents to sleep less?',
        'Does bright screen light suppress melatonin?',
        'Do adolescents need 8–10 hours of sleep?',
      ] }, explain: 'An observational survey can show an association. Without manipulating use, it cannot establish cause, and it measured neither light nor melatonin.' },
      { kind: 'hypothesis', prompt: 'Which hypothesis fits the background?', task: { type: 'choice', answer: 0, choices: [
        'Students who use more social media will report less sleep.',
        'Social media use will be unrelated to sleep.',
        'Heavier users will sleep longer, because scrolling relaxes them.',
        'Students who sleep less will use less social media.',
      ] }, explain: 'The background proposes screen use as a cause of short sleep, which predicts a negative association: more use, less sleep. The last option predicts the opposite (positive) relationship.' },
      { kind: 'variables', prompt: 'In a correlational study, sort each item.', task: { type: 'sort', buckets: ['Predictor', 'Outcome', 'Possible confounder'], items: [
        { text: 'Hours of social media use', bucket: 0 },
        { text: 'Reported hours of sleep', bucket: 1 },
        { text: 'Age', bucket: 2 },
        { text: 'Family income', bucket: 2 },
        { text: 'Anxiety', bucket: 2 },
      ] }, explain: 'Without manipulation we talk about predictor and outcome rather than independent and dependent variables. Older teens both use more social media and sleep less, and anxiety could drive both, so these are confounders.' },
      { kind: 'controls', prompt: 'Which of these help deal with alternative explanations here? Select all that apply.', task: { type: 'multi', correct: [0, 1], options: [
        'Recording age, gender and income so they can be adjusted for',
        'Comparing heavy and light users of the same age',
        'Randomly assigning students to use social media',
        'Asking students about their sleep',
        'Including 2,000 students',
      ] }, explain: 'Measuring confounders lets them be adjusted for statistically, and comparing within an age group holds age constant. Random assignment would be ideal but was not done. A big sample improves precision; it does not remove confounding.' },
      { kind: 'predict', prompt: 'If the hypothesis is right, which sketch fits?', task: { type: 'choice', answer: 0, choices: ['Sleep falls as use rises', 'Sleep rises as use rises', 'No relationship', 'U-shaped'], sketches: [
        { a: [0.85, 0.75, 0.66, 0.56, 0.42] },
        { a: [0.42, 0.56, 0.66, 0.75, 0.85] },
        { a: [0.65, 0.66, 0.64, 0.65, 0.66] },
        { a: [0.85, 0.6, 0.45, 0.6, 0.85] },
      ] }, explain: 'A negative association means the line slopes down from light to heavy users.' },
      { kind: 'figure', prompt: 'From Figure 1, about how much less do 4+ h users sleep than <1 h users?', task: { type: 'choice', answer: 0, choices: ['About 1 h 25 min', 'About 18 min', 'About 40 min', 'About 4 h'] }, explain: '486 − 402 = 84 minutes, about 1 h 25 min. 18 min is the gap between two neighbouring groups. Note the y-axis is in minutes.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond the data?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'Heavier social media users reported less sleep on average.', bucket: 0 },
        { text: 'Social media use causes adolescents to lose sleep.', bucket: 2 },
        { text: 'Sleep did not differ between the lightest and heaviest users.', bucket: 1 },
        { text: 'Cutting a heavy user\'s social media to under 1 h would give them 84 more minutes of sleep.', bucket: 2 },
      ] }, explain: 'Correlation shows an association, not cause. The 84-minute claim assumes cause and that an individual would follow the group average, both beyond the data.' },
      { kind: 'limitations', prompt: 'Which are real limitations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Reverse causation: teens who can\'t sleep may scroll more',
        'Unmeasured confounders such as anxiety or after-school jobs',
        'Sleep and use were self-reported and may be inaccurate',
        'Because nothing was manipulated, the data are useless',
        'The sample was large',
      ] }, explain: 'Direction, confounding and self-report are the classic weaknesses of a survey. Observational data are still useful for spotting associations, and a large sample is a strength.' },
      { kind: 'evidence', prompt: 'Which follow-up would best test whether social media use causes shorter sleep?', task: { type: 'choice', answer: 0, choices: [
        'Randomly assign some students to stop social media an hour before bed for two weeks and measure sleep with wrist trackers.',
        'Survey 4,000 more students with the same questions.',
        'Ask students whether they think social media hurts their sleep.',
        'Compare average sleep between the 12 schools.',
      ] }, explain: 'Random assignment deals with confounding and reverse causation, and wrist trackers replace self-report with an objective measure. More of the same survey cannot establish cause.' },
    ],
  },
  {
    id: 'bohr-effect',
    title: 'Acid and hemoglobin\'s grip on oxygen',
    emoji: '🩸',
    section: 'cp',
    level: 3,
    codes: ['1A', '3B', '4B'],
    background: [
      'Hemoglobin picks up oxygen in the lungs and releases it in the tissues.',
      'Active muscle produces CO₂ and lactic acid, which lower the pH of nearby blood.',
      'Researchers asked whether lower pH changes how tightly hemoglobin holds oxygen, which could help working muscle get more oxygen.',
      'They measured the percentage saturation of purified human hemoglobin at several oxygen partial pressures (pO₂), at pH 7.4 and at pH 7.2.',
      'Temperature (37 °C), 2,3-BPG concentration and hemoglobin concentration were the same in every sample.',
      'Each value is the mean of four runs.',
    ],
    figure: {
      chart: {
        type: 'line', title: 'Figure 1. Oxygen saturation of hemoglobin', xLabel: 'pO₂ (mmHg)', yLabel: 'Saturation (%)',
        series: [
          { name: 'pH 7.4', points: [[10, 7], [20, 31], [27, 51], [40, 75], [60, 90], [100, 97]] },
          { name: 'pH 7.2', points: [[10, 4], [20, 20], [27, 36], [40, 62], [60, 83], [100, 95]] },
        ],
      },
      note: 'pO₂ values are not evenly spaced on the x-axis. Resting tissue is about 40 mmHg; lungs about 100 mmHg.',
    },
    sketchLegend: { a: 'pH 7.4', b: 'pH 7.2', x: 'pO₂', y: 'Saturation' },
    steps: [
      { kind: 'background', prompt: 'Tap the sentence that links the study to a real situation in the body.', task: { type: 'tap', answer: 1 }, explain: 'Working muscle acidifies the blood around it, which is why a pH effect on hemoglobin would matter physiologically.' },
      { kind: 'question', prompt: 'Which research question does this study test?', task: { type: 'choice', answer: 0, choices: [
        'Does lowering pH from 7.4 to 7.2 change hemoglobin\'s oxygen affinity?',
        'Does exercise increase lactic acid in blood?',
        'Does 2,3-BPG change hemoglobin\'s oxygen affinity?',
        'How much hemoglobin is in human blood?',
      ] }, explain: 'pH was varied and saturation measured. 2,3-BPG was held constant, so it cannot be the question, and no exercise was involved.' },
      { kind: 'hypothesis', prompt: 'Which hypothesis would help working muscle?', task: { type: 'choice', answer: 0, choices: [
        'At lower pH, hemoglobin is less saturated at the same pO₂ (curve shifts right), so it releases more O₂.',
        'At lower pH, hemoglobin binds O₂ more tightly (curve shifts left).',
        'pH changes the maximum saturation but not the shape of the curve.',
        'pH has no effect, because O₂ binds iron, not amino acids.',
      ] }, explain: 'Protons bind histidines and stabilise the low-affinity T state, so affinity falls and the curve shifts right: the Bohr effect. Releasing more O₂ where pH is low is what working muscle needs.' },
      { kind: 'variables', prompt: 'Sort each item into its role.', task: { type: 'sort', buckets: ['Independent', 'Dependent', 'Held constant'], items: [
        { text: 'pH (7.4 or 7.2)', bucket: 0 },
        { text: 'pO₂', bucket: 0 },
        { text: 'Percentage saturation', bucket: 1 },
        { text: 'Temperature', bucket: 2 },
        { text: '2,3-BPG concentration', bucket: 2 },
      ] }, explain: 'Both pH and pO₂ were set by the researchers, saturation was measured, and temperature and 2,3-BPG (which also shift the curve) were held constant.' },
      { kind: 'controls', prompt: 'Which of these act as controls? Select all that apply.', task: { type: 'multi', correct: [0, 1], options: [
        'The pH 7.4 samples',
        'Same temperature, 2,3-BPG and hemoglobin concentration in every sample',
        'Using several pO₂ values',
        'Averaging four runs',
      ] }, explain: 'pH 7.4 is the normal reference condition, and fixing the other curve-shifters removes alternative explanations. Several pO₂ values are levels of an independent variable; repeats are replication.' },
      { kind: 'predict', prompt: 'If the hypothesis is right, which sketch fits?', task: { type: 'choice', answer: 0, choices: ['Dashed curve shifted right', 'Dashed curve shifted left', 'Identical curves', 'Dashed curve tops out at half'], sketches: [
        { a: hill(27, [10, 20, 30, 40, 60, 100]), b: hill(34, [10, 20, 30, 40, 60, 100]) },
        { a: hill(27, [10, 20, 30, 40, 60, 100]), b: hill(20, [10, 20, 30, 40, 60, 100]) },
        { a: hill(27, [10, 20, 30, 40, 60, 100]), b: hill(27.3, [10, 20, 30, 40, 60, 100]) },
        { a: hill(27, [10, 20, 30, 40, 60, 100]), b: hill(27, [10, 20, 30, 40, 60, 100]).map((v) => v * 0.5) },
      ] }, explain: 'Lower affinity means a higher pO₂ is needed for the same saturation: the same S-shaped curve, moved right.' },
      { kind: 'figure', prompt: 'At 40 mmHg (resting tissue), how much lower is saturation at pH 7.2 than at pH 7.4?', task: { type: 'choice', answer: 0, choices: ['About 13 percentage points', 'About 2 percentage points', 'About 25 percentage points', 'About 62 percentage points'] }, explain: '75% − 62% = 13 percentage points, so about 13% more of hemoglobin\'s oxygen is released at pH 7.2 than at pH 7.4 at the same pO₂. At 100 mmHg the gap is only 2 points, which is why loading in the lungs is barely affected.' },
      { kind: 'conclusions', prompt: 'Is each conclusion supported, contradicted, or beyond the data?', task: { type: 'sort', buckets: ['Supported', 'Contradicted', 'Goes beyond the data'], items: [
        { text: 'At the same pO₂, hemoglobin is less saturated at pH 7.2 than at pH 7.4.', bucket: 0 },
        { text: 'At 100 mmHg both pH values give nearly full saturation.', bucket: 0 },
        { text: 'Lower pH makes hemoglobin hold oxygen more tightly.', bucket: 1 },
        { text: 'Exercising people deliver more oxygen to muscle because of this effect.', bucket: 2 },
      ] }, explain: 'The study used purified hemoglobin in a test tube; it never measured oxygen delivery in people, even though the result makes that plausible.' },
      { kind: 'limitations', prompt: 'Which are real limitations? Select all that apply.', task: { type: 'multi', correct: [0, 1, 2], options: [
        'Purified hemoglobin lacks red cells and CO₂, which also affect binding in blood',
        'Only two pH values were tested',
        'In the body, temperature and 2,3-BPG change too during exercise, so the real shift may differ',
        'Four runs were averaged',
        'Saturation was measured at several pO₂ values',
      ] }, explain: 'Isolation, few pH levels and fixed co-factors all limit how well the test tube predicts blood in a working muscle. Repeats and several pO₂ values are strengths.' },
      { kind: 'evidence', prompt: 'Which follow-up would best clarify how pH acts in real blood?', task: { type: 'choice', answer: 0, choices: [
        'Repeat in whole blood across more pH values (7.0–7.6), varying CO₂ separately from pH.',
        'Repeat at pH 7.4 only, with more runs.',
        'Measure hemoglobin concentration in athletes.',
        'Test myoglobin at pH 7.4.',
      ] }, explain: 'Whole blood and a wider pH range bring it closer to the body, and varying CO₂ separately separates the proton effect from CO₂\'s own effect (carbamino binding).' },
    ],
  },
]

export const LEVELS: { level: 1 | 2 | 3; title: string; blurb: string }[] = [
  { level: 1, title: 'Level 1 · Single question', blurb: 'One clear manipulation, one measurement.' },
  { level: 2, title: 'Level 2 · Two variables', blurb: 'Two independent variables, interactions and calculated effects.' },
  { level: 3, title: 'Level 3 · Real-world messiness', blurb: 'Observational data, confounders, and claims that go too far.' },
]

export const caseById = (id: string | null | undefined) => CASES.find((c) => c.id === id)
