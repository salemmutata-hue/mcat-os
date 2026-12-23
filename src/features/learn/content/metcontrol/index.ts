import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AlarmSteps, CutSteps, LiverTable, PipeLab, SwitchLab, TwoHeadSteps, ValveLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.4 Principles of metabolic regulation: four lessons, in teaching order. */
export const metcontrol: LearnSubtopic = {
  code: '1D.4',
  hook: 'Thousands of reactions, no traffic jams. Who’s working the lights?',
  passages: [
    {
      id: 'liver',
      title: 'Orders from two hormones',
      text: ['Liver cells are kept with different additions for ten minutes. Then the activity of glycogen phosphorylase and glycogen synthase and the amount of fructose 2,6-bisphosphate are measured (Table 1).'],
      figure: () => h(LiverTable),
    },
  ],
  lessons: [
    {
      id: '1D.4-1',
      title: 'Who holds the valve?',
      emoji: '🚦',
      blurb: 'How a cell steers a pathway, and how one measures it.',
      covers: [0, 1, 6],
      slides: [
        { kind: 'story', title: 'Heating and cooling at once', emoji: '🥵', text: ['Someone runs the heater **and** the air conditioner. The room stays the same, but the power meter **spins**.', 'A cell that makes glucose and burns it at the same moment would do just that. It would burn ATP for **nothing**.', 'So it needs rules.'] },
        { kind: 'teach', title: 'Three rules', text: ['**1. Valves at the one-way steps.** There, a small change has a large effect.', '**2. There and back use different enzymes** at these steps. So each can be steered by itself.', '**3. What switches one on switches the other off.** That prevents **futile cycles**.', 'The goal: a **dynamic steady state**. Flow changes, levels stay about the same.'], remember: 'One order, two opposite effects.' },
        { kind: 'explore', title: 'Three pipes', text: 'Which enzyme is worth doubling?', visual: () => h(PipeLab) },
        { kind: 'teach', title: 'Four tools', text: ['**Allosteric** (loose binding): in an instant. For the cell itself.', '**Covalent** (phosphate on or off): seconds to minutes. For orders from **hormones**.', '**Amount of enzyme** (genes): hours to days.', '**Compartments:** burning fat in the mitochondrion, building it in the cytosol.', '**Metabolic control analysis** measures how much the flow changes if one enzyme is changed. Control is usually **shared**.'], remember: 'Fast: loose. Medium: phosphate. Slow: genes.' },
        { kind: 'check', question: { id: '1D.4-1a', prompt: 'After three weeks of a sugar-rich diet, the liver has more glucokinase. Which tool is that?', options: ['Amount of enzyme', 'Allosteric', 'Phosphorylation', 'Compartments'], answer: 0, why: ['More gene expression, over days.', 'That takes less than a second.', 'That takes minutes.', 'It stays in the same place.'] } },
        { kind: 'match', title: 'Tool and pace', intro: 'Match.', pairs: [['AMP on PFK-1', 'Allosteric, at once'], ['Phosphate on phosphorylase', 'Covalent, minutes'], ['New enzyme from the gene', 'Hours to days'], ['Fat burning in the matrix', 'Compartment']] },
        { kind: 'mnemonic', title: 'Futile cycle', phrase: 'Don’t run the heater and the AC together', parts: [{ cue: 'heater and the AC', means: 'A pathway and its reverse, both at full speed, only burn ATP' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.4-1b', prompt: 'Why does gluconeogenesis use other enzymes than glycolysis at three steps?', options: ['So the steps are favorable and can be steered separately', 'Because the liver has no kinases', 'To save carbon', 'By chance'], answer: 0, why: ['Two reasons in one.', 'It has them.', 'The carbons stay the same.', 'It’s a principle.'] } },
      ],
    },
    {
      id: '1D.4-2',
      title: 'The most important valve',
      emoji: '🎚️',
      blurb: 'PFK-1, fructose 2,6-bisphosphate and pyruvate kinase.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'A generous brake', emoji: '🤔', text: ['PFK-1 **uses** ATP. So you’d think: the more ATP, the faster.', 'But much ATP makes it **slower**. As if a gas pump gave less when the tank is full.', 'That’s just the point: why burn sugar when you have energy?'] },
        { kind: 'explore', title: 'Four sliders, one valve', text: 'Bring PFK-1 to full speed. Then make the way back run.', visual: () => h(ValveLab) },
        { kind: 'teach', title: 'What the signals say', text: ['**AMP:** “energy is short!” PFK-1 **on**, bisphosphatase **off**.', '**ATP:** “we have enough.” PFK-1 **off**.', '**Citrate:** “the cycle is full.” PFK-1 **off**, bisphosphatase **on**.', '**Pyruvate kinase:** **fructose 1,6-bisphosphate** switches it **on** ahead of time (feed-forward). ATP and alanine: off. In the liver, glucagon also switches it off (with a phosphate).', '**Hexokinase:** blocked by its product, glucose 6-phosphate.'], remember: 'AMP cries for help. ATP and citrate say thanks, enough.' },
        { kind: 'animate', title: 'The two-headed enzyme', visual: TwoHeadSteps, steps: ['**Fructose 2,6-bisphosphate** isn’t a step of glycolysis. It’s a **note** on the wall. One enzyme both writes and erases it.', '**Insulin** has the phosphate taken off. The note is written: **burn sugar**.', '**Glucagon** has a phosphate put on (protein kinase A). The note is erased: **make sugar**.'] },
        { kind: 'check', question: { id: '1D.4-2a', prompt: 'You haven’t eaten since yesterday. What’s it like in your liver?', options: ['Little fructose 2,6-bisphosphate, gluconeogenesis runs', 'Much of it, glycolysis runs', 'Much of it, gluconeogenesis runs', 'Both pathways rest'], answer: 0, why: ['Glucagon has erased the note.', 'That is after a meal.', 'It would brake gluconeogenesis.', 'The brain needs sugar.'] } },
        { kind: 'mnemonic', title: 'Two bisphosphates', phrase: '1,6 is a step, 2,6 is a switch', parts: [{ cue: '1,6 is a step', means: 'Fructose 1,6-bisphosphate: product of PFK-1' }, { cue: '2,6 is a switch', means: 'Fructose 2,6-bisphosphate: only a signal, turns PFK-1 on' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'On or off?', rounds: [{ target: 'Tap what switches PFK-1 ON', hits: ['AMP', 'Fructose 2,6-bisphosphate', 'Insulin (in the liver)'], misses: ['ATP', 'Citrate', 'Glucagon', 'Alanine'], lesson: 'Shortage and insulin say go. Plenty and glucagon say stop.' }] },
        { kind: 'check', question: { id: '1D.4-2b', prompt: 'Why is AMP a better alarm than a small drop in ATP?', options: ['AMP rises many times over when ATP falls only a little', 'AMP is bigger', 'AMP carries more energy', 'ATP can’t be sensed'], answer: 0, why: ['There’s normally very little AMP. So each bit stands out.', 'It’s smaller.', 'It carries less.', 'PFK-1 senses it too.'] } },
      ],
    },
    {
      id: '1D.4-3',
      title: 'Sugar in a box',
      emoji: '📦',
      blurb: 'How glycogen is built and broken down.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The marathon wall', emoji: '🏃‍♀️', text: ['Kilometer 32. A runner suddenly has **legs of lead**. Runners call it “the wall”.', 'The muscles have used up their **glycogen**. There’s still plenty of fat, but it burns too slowly for this pace.'] },
        { kind: 'animate', title: 'Taking apart', visual: CutSteps, steps: ['**Glycogen phosphorylase** takes one glucose after another. It cuts with **phosphate**, not with water: **phosphorolysis**.', 'It can’t get closer than **four** to a branch.', 'The **debranching enzyme** moves three to another end.', 'It cuts the last one (α-1,6) with **water**. This is free **glucose**, about 1 in 10.', '**Phosphoglucomutase** moves the phosphate. Now it’s ready for glycolysis.'] },
        { kind: 'teach', title: 'Putting together', text: ['Glucose 6-P → glucose 1-P → **UDP-glucose**. UTP pays. The split-off pyrophosphate is broken up at once, so there’s no way back.', '**Glycogen synthase** adds to a chain, **α-1,4**.', 'The **branching enzyme** moves a piece over, **α-1,6**.', 'It starts on a small protein, **glycogenin**.', 'Everything happens at the many **nonreducing ends**.'], remember: 'Build with UDP-glucose. Break with phosphate.' },
        { kind: 'check', question: { id: '1D.4-3a', prompt: 'What’s the advantage of cutting with phosphate instead of water?', options: ['The sugar already carries a phosphate: it saves an ATP and stays in the cell', 'It’s faster than any other reaction', 'It makes free glucose', 'It makes NADH'], answer: 0, why: ['So glycolysis nets 3 instead of 2.', 'That isn’t the reason.', 'That would be with water.', 'No redox here.'] } },
        { kind: 'teach', title: 'Two warehouses', text: ['**Liver:** has **glucose 6-phosphatase**. Feeds the **blood**. Lasts about a day.', '**Muscle:** hasn’t got it. Everything stays for **itself**.', '**von Gierke disease:** glucose 6-phosphatase is missing. Severe low blood sugar between meals, a large liver full of glycogen. Glucagon doesn’t help. Slowly digested starch does.', '**Hers disease:** liver phosphorylase is missing. Milder, for gluconeogenesis still works.'], remember: 'Liver shares, muscle doesn’t.' },
        { kind: 'mnemonic', title: 'Liver and muscle', phrase: 'Liver Lends, Muscle is Mine', parts: [{ cue: 'Liver Lends', means: 'Gives free glucose to the blood' }, { cue: 'Muscle is Mine', means: 'Keeps its glucose 6-phosphate' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who does what?', intro: 'Match the enzymes.', pairs: [['Phosphorylase', 'Cuts α-1,4 with phosphate'], ['Debranching enzyme', 'Deals with α-1,6'], ['Synthase', 'Builds α-1,4 from UDP-glucose'], ['Glucose 6-phosphatase', 'Frees glucose, liver and kidney']] },
        { kind: 'check', question: { id: '1D.4-3b', prompt: 'A patient lacks phosphorylase in MUSCLE. What do they notice?', options: ['Cramps on hard effort, but normal blood sugar', 'Low blood sugar at night', 'A swollen liver', 'Nothing at all'], answer: 0, why: ['The liver still works. Only the muscle lacks quick fuel.', 'The liver takes care of this.', 'It isn’t affected.', 'With a sprint they do.'] } },
      ],
    },
    {
      id: '1D.4-4',
      title: 'Fright, hunger and feast',
      emoji: '🐕',
      blurb: 'Hormones and allosteric signals steer glycogen.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'The dog', emoji: '🐕', text: ['A big dog shoots around the corner. Before you’ve thought “run”, you’re **running**.', 'A few molecules of **epinephrine** per cell were enough to free **millions** of sugars.', 'How does so little become so much?'] },
        { kind: 'animate', title: 'The avalanche', visual: AlarmSteps, steps: ['**One** hormone binds outside to its receptor.', 'A G protein switches on adenylyl cyclase: many **cAMP**.', 'They free **protein kinase A**.', 'Each switches on many **phosphorylase kinases**.', 'Each of those many **phosphorylases**.', 'And each cuts off one glucose after another. (Round numbers, for the picture.)'] },
        { kind: 'explore', title: 'One phosphate, two effects', text: 'Choose the hormone.', visual: () => h(SwitchLab) },
        { kind: 'teach', title: 'Local signals too', text: ['Muscle doesn’t wait for the hormone:', '**Ca²⁺** (the muscle is contracting) and **AMP** (energy is falling) switch phosphorylase **on** directly.', '**ATP** and **glucose 6-phosphate** switch it off. Glucose 6-P switches the synthase **on**.', 'In the **liver**, free **glucose** itself brakes phosphorylase.', '**Allosteric** = loosely bound. **Phosphorylation** = covalent, so **not** called allosteric.'], remember: 'Hormone: for the body. Allosteric: for the cell.' },
        { kind: 'check', question: { id: '1D.4-4a', prompt: 'What do glucagon and insulin do to phosphorylase and synthase?', options: ['Glucagon adds phosphates, insulin has them removed', 'Both add them', 'Insulin adds them', 'Neither touches phosphates'], answer: 0, why: ['Phosphorylase with P: on. Synthase with P: off.', 'Then they’d do the same.', 'The other way around.', 'That’s just their tool.'] } },
        { kind: 'mnemonic', title: 'Phosphate in hunger', phrase: 'Phosphate in Famine', parts: [{ cue: 'Phosphate', means: 'Phosphorylated enzymes are the active ones for breaking down' }, { cue: 'Famine', means: 'Glucagon and epinephrine put them on. In a feast insulin takes them off' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.4-4b', prompt: 'A drug blocks the enzyme that breaks down cAMP. What happens in the liver?', options: ['More glycogen is broken down', 'More glycogen is built', 'Insulin acts more strongly', 'Nothing'], answer: 0, why: ['cAMP stays high, as if glucagon kept calling.', 'The synthase stays off.', 'It’s drowned out.', 'The signal lasts longer.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Regulation', sources: [], note: 'Steady state, no futile cycles.' },
    { id: 1, parent: 0, label: 'Four tools', sources: [], note: 'Allosteric, covalent, genes, place.' },
    { id: 2, parent: 0, label: 'PFK-1', sources: [], note: 'AMP on, ATP and citrate off.' },
    { id: 3, parent: 2, label: 'Fructose 2,6-bisP', sources: [], note: 'Insulin writes, glucagon erases.' },
    { id: 4, parent: 0, label: 'Glycogen', sources: [], note: 'UDP-glucose in, glucose 1-P out.' },
    { id: 5, parent: 4, label: 'Hormones', sources: [], note: 'Phosphate: breaking on, building off.' },
  ],
  connections: [
    { code: '1D.3', label: 'Glycolysis', why: 'The pathway with the three valves.' },
    { code: '1A.5', label: 'Control of enzymes', why: 'Allosteric, covalent, feedback.' },
    { code: '3A.4', label: 'Biosignaling', why: 'G proteins, cAMP and kinases.' },
    { code: '1D.8', label: 'Hormones and fuels', why: 'The same orders for the whole body.' },
    { code: '3B.8', label: 'Muscle', why: 'Ca²⁺ starts contraction and fuel together.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Scope and key rules follow a point list made from your metabolism class slides (chapters 15, 16 and 21, read in your Google Drive), your review summaries, your question set on metabolic reactions and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Glucose 6-phosphate and glucose as local signals, muscle phosphorylase deficiency, the marathon wall and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The valve and pipe labs are simple models, cascade numbers are rounded for the picture, and the passage data are made up for practice.'],
}
