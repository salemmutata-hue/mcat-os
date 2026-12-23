import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AppetiteSteps, BreathLab, ClockLab, HormoneLab, MenuLab, PairTable, ScaleLab, SeesawSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.8 Hormonal regulation and integration of metabolism: three lessons, in teaching order. */
export const fuelswitch: LearnSubtopic = {
  code: '1D.8',
  hook: 'You eat three times a day. Your brain eats every second. Someone has to manage that.',
  passages: [
    {
      id: 'pairs',
      title: 'Two mice, one blood',
      text: ['Two strains of mice, ob/ob and db/db, eat without stopping. Researchers joined the circulation of two mice at a time, so that substances in the blood pass over. This passage follows those classic experiments with made-up numbers (Table 1).'],
      figure: () => h(PairTable),
    },
  ],
  lessons: [
    {
      id: '1D.8-1',
      title: 'Feast, night, famine',
      emoji: '🌙',
      blurb: 'Insulin, glucagon, epinephrine and cortisol steer the fuels.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'A night in the life of a liver', emoji: '🌙', text: ['8 p.m.: pasta. The liver stuffs sugar into its closets.', '3 a.m.: you’re asleep. The closets are open, gram by gram goes to the brain.', '9 a.m.: you skip breakfast. The closets are half empty, and the liver builds new sugar. You notice **nothing**.'] },
        { kind: 'explore', title: 'Two days without food', text: 'Slide through the hours.', visual: () => h(ClockLab) },
        { kind: 'animate', title: 'The seesaw', visual: SeesawSteps, steps: ['**Insulin** (peptide, β cells): glucose in, build up everything. Its receptor is a **tyrosine kinase**. Phosphates come **off** the enzymes.', '**Glucagon** (peptide, α cells): mainly on the **liver**, through **cAMP** and protein kinase A. Phosphates **on**.', '**Epinephrine** (from an amino acid, adrenal medulla): also cAMP. Works on **muscle** too. In seconds.', '**Cortisol** (steroid, adrenal cortex): goes to the **genes**. More enzymes for making glucose. Hours to days.'] },
        { kind: 'teach', title: 'Structure decides the pace', text: ['**Peptides and epinephrine** can’t pass the membrane: receptor outside, messenger inside, enzymes switched. **Fast, short.**', '**Steroids and thyroid hormone** go in and change **gene expression**. **Slow, long.**', '**Thyroid hormone** raises the **basal rate**: more O₂ use, more heat.'], remember: 'From outside: a switch. From inside: a renovation.' },
        { kind: 'check', question: { id: '1D.8-1a', prompt: 'You haven’t eaten for 30 hours. Where does most of your blood sugar come from?', options: ['Newly made in the liver, from lactate, glycerol and amino acids', 'From liver glycogen', 'From muscle glycogen', 'From fatty acids'], answer: 0, why: ['The store is almost empty.', 'It lasts about a day.', 'It never leaves the muscle as glucose.', 'Even-chain ones can’t become glucose.'] } },
        { kind: 'explore', title: 'The doors of the muscle', text: 'What does insulin do with GLUT4?', visual: () => h(HormoneLab) },
        { kind: 'mnemonic', title: 'Glucagon', phrase: 'Glucose gone? Glucagon!', parts: [{ cue: 'Glucose gone', means: 'Low blood sugar calls it' }, { cue: 'Glucagon', means: 'Liver: glycogen out, new glucose, ketone bodies' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.8-1b', prompt: 'Which effect does insulin NOT have?', options: ['It starts the release of fatty acids', 'It promotes glycogen building', 'It promotes building fat', 'It promotes building protein'], answer: 0, why: ['It blocks hormone-sensitive lipase.', 'It does.', 'It does.', 'It does.'] } },
      ],
    },
    {
      id: '1D.8-2',
      title: 'Every organ has its taste',
      emoji: '🍽️',
      blurb: 'Who eats what, and how the breath gives it away.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The family table', emoji: '👨‍👩‍👧‍👦', text: ['The **brain** is picky: only sugar, please. The **heart** eats fat at every meal. The **red cells** have eaten the same thing all their lives.', 'The **muscle** eats what’s there, but hides snacks for itself.', 'And the **liver**? It cooks for all and eats what’s left.'] },
        { kind: 'explore', title: 'What’s on the plate?', text: 'Choose an organ and a time.', visual: () => h(MenuLab) },
        { kind: 'teach', title: 'How come?', text: ['**Other enzymes:** only liver and kidney have glucose 6-phosphatase. Only the liver makes ketone bodies in quantity.', '**Same step, other version:** **hexokinase** in muscle (low Km, blocked by its product), **glucokinase** in the liver (high Km, not blocked).', '**Other doors:** **GLUT2** liver and β cells (high Km, a sensor), **GLUT3** neurons (low Km), **GLUT4** muscle and fat (insulin).', '**Other receptors:** muscle has none for glucagon.'], remember: 'Enzymes, doors, receptors: that’s what makes the taste.' },
        { kind: 'match', title: 'Who is it?', intro: 'Match the organ.', pairs: [['Makes ketone bodies, doesn’t use them', 'Liver'], ['Always makes lactate', 'Red blood cells'], ['Prefers fatty acids, even after meals', 'Heart'], ['Releases glycerol when fasting', 'Fat tissue']] },
        { kind: 'explore', title: 'The breath tells all', text: 'How much CO₂ per O₂?', visual: () => h(BreathLab) },
        { kind: 'teach', title: 'The respiratory quotient', text: ['**RQ = CO₂ made ÷ O₂ used**', '**Glucose:** 6 / 6 = **1.0**. **Palmitic acid:** 16 / 23 = **0.70**. Protein about 0.8.', 'Fat holds little O of its own, so it needs more O₂ from outside.'], remember: 'Close to 1: sugar. Close to 0.7: fat.' },
        { kind: 'mnemonic', title: 'The GLUTs', phrase: '2 tests, 3 thinks, 4 waits for the door', parts: [{ cue: '2 tests', means: 'GLUT2: liver and β cells sense blood sugar' }, { cue: '3 thinks', means: 'GLUT3: neurons' }, { cue: '4 waits for the door', means: 'GLUT4: muscle and fat, insulin opens' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.8-2a', prompt: 'During exercise, muscles take up glucose even when insulin is low. How?', options: ['Contraction also brings GLUT4 to the surface', 'Glucagon opens the doors', 'GLUT2 moves into the muscle', 'Glucose passes through the lipid layer'], answer: 0, why: ['That’s why exercise helps with insulin resistance.', 'Muscle has no receptors for it.', 'No.', 'It’s too polar.'] } },
        { kind: 'check', question: { id: '1D.8-2b', prompt: 'An athlete’s RQ rises from 0.80 to 0.95 as they run faster. What does this show?', options: ['A larger share of carbohydrate', 'A larger share of fat', 'Less O₂ use', 'Protein is being burned'], answer: 0, why: ['At high pace sugar counts more.', 'Then it would fall.', 'It rises.', 'That isn’t at 0.95.'] } },
      ],
    },
    {
      id: '1D.8-3',
      title: 'Hungry or full?',
      emoji: '⚖️',
      blurb: 'Appetite, body mass, and when the signals no longer get through.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The mouse that never stopped', emoji: '🐭', text: ['In 1949 a mouse in a laboratory in Maine grew rounder and rounder. It ate as if it were **starving**, with fat reserves for months.', 'It took 45 years to find what it lacked: a hormone from **fat tissue itself**. It was named **leptin**, from the Greek for “thin”.'] },
        { kind: 'animate', title: 'Who tells the brain?', visual: AppetiteSteps, steps: ['**Ghrelin** from the stomach: hunger. Rises before meals. **Orexin** in the hypothalamus also makes hungry (and awake).', '**CCK** from the small intestine: full, for this meal.', '**Leptin** from fat tissue: the long-term report. More fat, more leptin, less appetite. Lowers orexin too.', '**Leptin resistance:** the message arrives but has little effect. Similar to insulin resistance.'] },
        { kind: 'explore', title: 'In and out', text: 'Change how much this person eats.', visual: () => h(ScaleLab) },
        { kind: 'teach', title: 'Energy in, energy out', text: ['Mass rises if more comes in than goes out. **Out** = basal rate + digestion + movement.', 'When mass falls, use falls too, leptin falls, ghrelin rises. The body **fights back**.', 'So body mass isn’t only a matter of will: genes, sleep, stress, medicines, surroundings and money all play a part.'], remember: 'The body defends its stores.' },
        { kind: 'teach', title: 'BMI, and what it can’t do', text: ['**BMI = kg ÷ m²**', 'Usual ranges for adults: under 18.5 underweight, 18.5 to 24.9 normal, 25 to 29.9 overweight, 30 and up obesity.', 'It doesn’t tell **muscle** from **fat**, nor where the fat sits. Useful for groups, rough for one person.'], remember: 'Square the height!' },
        { kind: 'teach', title: 'When insulin isn’t heard', text: ['Much energy for a long time → much insulin for a long time → cells **respond less**: **insulin resistance**.', 'The β cells make even more. When they tire, blood sugar rises: **type 2 diabetes**.', '**Type 1:** the β cells are destroyed by the immune system. There’s **little or no** insulin.'], remember: 'Type 1: no key. Type 2: a stiff lock.' },
        { kind: 'mnemonic', title: 'Two voices', phrase: 'Ghrelin growls, leptin says “leave it”', parts: [{ cue: 'Ghrelin growls', means: 'Stomach: hungry' }, { cue: 'leave it', means: 'Leptin from fat: enough' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Hungry or full?', rounds: [{ target: 'Tap what REDUCES appetite', hits: ['Leptin', 'CCK', 'Stretched stomach'], misses: ['Ghrelin', 'Orexin', 'Falling fat stores'], lesson: 'Quick signals end the meal. Leptin works over weeks.' }] },
        { kind: 'check', question: { id: '1D.8-3a', prompt: 'After losing 15 kg someone is constantly hungry. Which change fits?', options: ['Leptin down, ghrelin up', 'Leptin up, ghrelin down', 'Both up', 'Both down'], answer: 0, why: ['The body defends its stores.', 'That would make full.', 'Leptin follows the amount of fat.', 'Ghrelin rises.'] } },
        { kind: 'check', question: { id: '1D.8-3b', prompt: 'A bodybuilder has a BMI of 31. What can you say?', options: ['BMI alone doesn’t show whether it’s muscle or fat', 'They certainly have too much fat', 'They have diabetes', 'BMI was miscalculated'], answer: 0, why: ['It only knows mass and height.', 'Not certain.', 'It doesn’t show this.', 'Possible values.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Whole body', sources: [], note: 'Blood sugar stays steady.' },
    { id: 1, parent: 0, label: 'Fed: insulin', sources: [], note: 'Store, build, phosphates off.' },
    { id: 2, parent: 0, label: 'Fasting: glucagon', sources: [], note: 'Release, phosphates on.' },
    { id: 3, parent: 2, label: 'Starving', sources: [], note: 'Ketone bodies spare protein.' },
    { id: 4, parent: 0, label: 'Organs', sources: [], note: 'Enzymes, doors, receptors.' },
    { id: 5, parent: 0, label: 'Appetite', sources: [], note: 'Ghrelin, CCK, leptin.' },
    { id: 6, parent: 5, label: 'Resistance', sources: [], note: 'Signal there, response weak.' },
  ],
  connections: [
    { code: '3A.7', label: 'Hormone action', why: 'Peptides, steroids and their receptors.' },
    { code: '1D.4', label: 'Regulation', why: 'The switches the hormones flip.' },
    { code: '1D.6', label: 'Fats and proteins', why: 'Ketone bodies and stored fat.' },
    { code: '7A.4', label: 'Motivation', why: 'Hunger as a drive.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'GLUT carriers move glucose downhill.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Written from your class slides (17.4, 21.1, 22.3 and 22.4) and your metabolism summary 3, read in your Google Drive, with a point list from slide set 16.3, your review sheet and your question set on metabolic reactions. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Your files hold no full lesson on obesity. BMI ranges and limits, the history of the ob mouse, joined circulations, weight loss and hunger, cortisol and thyroid hormone, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The curves and the body mass model are sketches, and the passage data are made up for practice.'],
}
