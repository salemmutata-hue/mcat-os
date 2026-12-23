import { createElement as h } from 'react'
import { titration as titrationLab } from '@/features/lab/genchem/acidbase'
import type { LearnSubtopic } from '../../types'
import { CompareLab, IndicatorLab, NeutralSteps, PolyLab, RedoxLab, RedoxSteps, UnknownChart } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5A.4 Titration: three lessons, in teaching order. */
export const titration: LearnSubtopic = {
  code: '5A.4',
  hook: 'Drop by drop nothing happens. Then one single drop, and the whole flask turns pink.',
  passages: [
    {
      id: 'unknown',
      title: 'The white crystals',
      text: ['A jar holds white crystals of an unknown weak acid. All that is known: each molecule gives one proton.', 'A student dissolves 0.244 g in 25 mL of water with a little alcohol (it dissolves poorly in cold water) and titrates with 0.100 M NaOH, while a meter records the pH (Figure 1). The curve is steepest at 20.0 mL.'],
      figure: () => h(UnknownChart),
    },
  ],
  lessons: [
    {
      id: '5A.4-1',
      title: 'Counting with drops',
      emoji: '💧',
      blurb: 'Neutralization, and how a volume becomes an amount.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'How many guests?', emoji: '🪑', text: ['A dark hall full of people. You want to know how many there are, but you can’t see them. So you push in **chairs**, one after another. As long as people are standing, each chair is taken at once.', 'The first chair that stays **empty** tells you: just before, chairs and guests were equal. That is a **titration**.'] },
        { kind: 'animate', title: 'From acid to one drop too many', visual: NeutralSteps, steps: ['Below: the **analyte**, of unknown amount. Above, in the **burette**: the **titrant**, of exactly known concentration.', '**Neutralization:** H⁺ + OH⁻ → H₂O. It gives off heat: about 56 kJ per mol with strong acids and bases.', '**Equivalence point:** exactly as many moles of base as of acid (counted in H⁺).', 'The next drop finds nobody. Its OH⁻ stays, and the pH **shoots up**.'] },
        { kind: 'teach', title: 'The calculation', text: ['**moles H⁺ = moles OH⁻**', '**n(a) · M(a) · V(a) = n(b) · M(b) · V(b)**', 'n is the number of H⁺ (or OH⁻) per unit: HCl 1, H₂SO₄ 2, Ca(OH)₂ 2.', '**Example:** 25 mL H₂SO₄ need 30 mL of 0.10 M NaOH.', '2 · M · 25 = 1 · 0.10 · 30 → M = **0.060 M**', 'It doesn’t matter whether the acid is strong or weak: in the end the base gets **every** H⁺.'], remember: 'Count protons, not molecules.' },
        { kind: 'check', question: { id: '5A.4-1a', prompt: '20 mL each of 0.1 M HCl and 0.1 M acetic acid are titrated with 0.1 M NaOH. Which needs more?', options: ['Both the same, 20 mL', 'HCl, because it is stronger', 'Acetic acid, because it is weaker', 'Acetic acid needs none'], answer: 0, why: ['The same moles of H⁺ that can be given.', 'Strength changes the pH, not the amount.', 'As soon as H⁺ is taken, more splits off.', 'It is neutralized too.'] } },
        { kind: 'teach', title: 'Why the jump?', text: ['Strong acid, 25 mL of 0.10 M, with 0.10 M NaOH:', '• 0 mL: pH **1**', '• 22.5 mL (90%): pH **2.3**', '• 24.75 mL (99%): pH **3.3**', '• **25 mL: pH 7**', '• 25.25 mL: pH **10.7**', 'Each time, a **tenth** of the acid is left, and the pH rises by only about 1. The last half milliliter, about ten drops, jumps over more than **seven** steps.'], remember: 'pH counts powers of ten. That’s why it leaps at the end.' },
        { kind: 'match', title: 'Words of the lab', intro: 'Match word and meaning.', pairs: [['Analyte', 'In the flask, unknown'], ['Titrant', 'In the burette, known'], ['Equivalence point', 'Moles match'], ['End point', 'The color changes']] },
        { kind: 'mnemonic', title: 'What is where?', phrase: 'Titrant drops from the Top, Analyte Awaits below', parts: [{ cue: 'Titrant, top', means: 'Burette, known concentration' }, { cue: 'Analyte, awaits', means: 'Flask, to be found out' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.4-1b', prompt: '10 mL of Ca(OH)₂ need 20 mL of 0.10 M HCl. How concentrated is the Ca(OH)₂?', options: ['0.10 M', '0.20 M', '0.05 M', '0.40 M'], answer: 0, why: ['2 mmol H⁺ for 2 mmol OH⁻, so 1 mmol Ca(OH)₂ in 10 mL.', 'Forgot the two OH⁻.', 'Divided by two once too often.', 'Multiplied instead of divided.'] } },
      ],
    },
    {
      id: '5A.4-2',
      title: 'Reading the mountain',
      emoji: '⛰️',
      blurb: 'What a titration curve tells you, point by point.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'A hiking map', emoji: '🥾', text: ['A hiker looks at a height profile and knows: flat here, a hut there, then a steep wall. They have never been there.', 'A titration curve is such a profile. With one look you can read **what** is in the flask, **how much** of it, and **how strong** it is.'] },
        { kind: 'explore', title: 'Three mountains', text: 'Move through each curve. Stop at 12.5 and at 25 mL.', visual: () => h(CompareLab) },
        { kind: 'teach', title: 'Four places on the weak curve', text: ['Acetic acid, 0.10 M, with NaOH:', '**1. Start:** only HA. pH from the root: **2.9**.', '**2. Buffer region:** flat, HA and A⁻ side by side. **Exactly halfway: pH = pKa = 4.76.**', '**3. Equivalence point:** only A⁻. A weak base: pH **8.7**, **above 7**.', '**4. After it:** only the spare OH⁻ counts.', '**Compared with the strong acid:** starts higher, has a flat step, a **shorter jump**, and ends the same.'], remember: 'Half the way: read the pKa.' },
        { kind: 'check', question: { id: '5A.4-2a', prompt: 'The jump lies at 30 mL. Where do you read the pKa?', options: ['At 15 mL', 'At 30 mL', 'At 0 mL', 'At 60 mL'], answer: 0, why: ['Half of the acid is neutralized.', 'That is the equivalence point.', 'That is the start.', 'There is only spare base.'] } },
        { kind: 'teach', title: 'Who is in the flask?', text: ['Three questions, and you know it:', '**1. Where does it start?** Low: an acid. High: a base.', '**2. Is there a flat step before the jump?** Yes: weak. No: strong.', '**3. Where is the middle of the jump?**', '• **7:** strong with strong', '• **above 7:** weak acid with strong base', '• **below 7:** weak base with strong acid', 'Weak with weak has hardly any jump. Nobody titrates like that.'], remember: 'Start, step, jump.' },
        { kind: 'explore', title: 'Several protons', text: 'How many steps does each have? Where does glycine carry no net charge?', visual: () => h(PolyLab) },
        { kind: 'teach', title: 'Polyprotic acids', text: ['Protons leave **one after the other**, the first most easily: each Ka is far smaller than the one before. Each needs the **same volume** of base.', 'You see separate steps when the pKa values are at least about **3** apart. H₂SO₄ shows only one jump: its second proton is also quite strong.', '**Amino acids** are such acids: COOH near pKa 2, NH₃⁺ near 9 to 10, some with a side chain in between. The **isoelectric point** lies midway between the two pKa values around the neutral form (1A.1).'], remember: 'One proton, one step.' },
        { kind: 'explore', title: 'Your own titration', text: 'Choose acid, amounts and pKa. When does the jump get small?', visual: () => h(titrationLab.Explore), lab: { id: 'titration', label: 'Titration curves' } },
        { kind: 'mnemonic', title: 'Who wins at the end?', phrase: 'The strong one tilts the summit', parts: [{ cue: 'Strong base', means: 'Equivalence above 7' }, { cue: 'Strong acid', means: 'Equivalence below 7' }, { cue: 'Both strong', means: 'A draw: 7' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.4-2b', prompt: 'At which point of the curve does the solution resist a change of pH best?', options: ['Halfway to the equivalence point', 'At the equivalence point', 'At the start', 'In the middle of the jump'], answer: 0, why: ['As much HA as A⁻: the best buffer.', 'There the pH leaps.', 'There is hardly any A⁻.', 'That is the worst place.'] } },
      ],
    },
    {
      id: '5A.4-3',
      title: 'The drop that turns pink',
      emoji: '🌸',
      blurb: 'Indicators, and titrating with electrons.',
      covers: [0, 3],
      slides: [
        { kind: 'story', title: 'Red cabbage magic', emoji: '🥬', text: ['Boil red cabbage and drip in lemon: the juice turns **pink**. A bit of baking soda: **blue-green**. The same juice, two colors.', 'The dye in it is itself a **weak acid**. With its proton it swallows other light than without. A color that changes with the pH: an **indicator**, straight from the kitchen.'] },
        { kind: 'teach', title: 'How an indicator works', text: ['**HIn ⇌ H⁺ + In⁻**. HIn has one color, In⁻ another.', '• pH far below its pKa: color of **HIn**', '• pH far above: color of **In⁻**', '• it changes over about **pKa ± 1**', '**Choose** one whose range includes the pH of the **equivalence point**. On a steep jump there is some room.', 'Only a **few drops**: the indicator is an acid as well and would use up base.', '**End point** (color) isn’t the same as **equivalence point** (moles). A good choice brings them together.'], remember: 'pKa of the indicator ≈ pH at the equivalence point.' },
        { kind: 'explore', title: 'Find the right pair', text: 'Three titrations, three indicators. Which pairs fit?', visual: () => h(IndicatorLab) },
        { kind: 'check', question: { id: '5A.4-3a', prompt: 'Why would methyl orange (3.1 to 4.4) be a bad choice for acetic acid with NaOH?', options: ['It changes during the buffer region, long before the jump', 'It is too expensive', 'It changes only after the jump', 'It is a strong acid'], answer: 0, why: ['The color creeps along over many milliliters.', 'That has nothing to do with it.', 'Its range lies below.', 'It is weak.'] } },
        { kind: 'animate', title: 'Titrating with electrons', visual: RedoxSteps, steps: ['How much iron is in the pill? **Fe²⁺** below, **permanganate** above. Purple, and its own indicator.', 'Each MnO₄⁻ grabs **five** electrons (Mn from +7 to +2). Five Fe²⁺ become Fe³⁺. The purple is gone at once.', 'All Fe²⁺ has been used up: **equivalence point**.', 'The next drop finds no electrons. The flask stays **pink**.'] },
        { kind: 'teach', title: 'Redox titration', text: ['The same idea, only that **electrons** are counted:', '**electrons given = electrons taken**', '**Example:** 30 mL of 0.020 M MnO₄⁻ for a pill.', '1. 0.60 mmol MnO₄⁻', '2. × 5 = **3.0 mmol Fe²⁺**', '3. × 56 g/mol = **168 mg** of iron', '**Traps:** never assume 1 to 1, take the balanced equation. And if something else in the sample is oxidized too, you find **too much**.'], remember: 'Balanced equation first, then the ratio.' },
        { kind: 'explore', title: 'A curve in volts', text: 'Compare it with a pH curve. What do you read halfway?', visual: () => h(RedoxLab) },
        { kind: 'bubbles', title: 'Pop what fits', rounds: [{ target: 'Works for weak acid + strong base', hits: ['Phenolphthalein (8.2–10)', 'Thymol blue (8.0–9.6)', 'pH meter'], misses: ['Methyl orange (3.1–4.4)', 'Methyl red (4.4–6.2)', 'Bromocresol green (3.8–5.4)'], lesson: 'The equivalence point lies above 7, so the range must as well. A pH meter always works.' }] },
        { kind: 'mnemonic', title: 'Phenolphthalein', phrase: 'Pink in base, clear in acid: a flamingo in soapy water', parts: [{ cue: 'Pink', means: 'Above about pH 8.2' }, { cue: 'Clear', means: 'Below it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.4-3b', prompt: 'Dichromate takes six electrons, Fe²⁺ gives one. How many mol Fe²⁺ react with 0.5 mol Cr₂O₇²⁻?', options: ['3', '6', '0.5', '12'], answer: 0, why: ['Six per dichromate, times 0.5.', 'That is for 1 mol.', 'It isn’t 1 to 1.', 'Counted twice.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Titration', sources: [], note: 'Count with a known solution.' },
    { id: 1, parent: 0, label: 'Equivalence point', sources: [], note: 'Moles match. nMV = nMV.' },
    { id: 2, parent: 0, label: 'Halfway', sources: [], note: 'pH = pKa, best buffer.' },
    { id: 3, parent: 1, label: 'pH there', sources: [], note: '7, above, or below: the strong one wins.' },
    { id: 4, parent: 0, label: 'Several protons', sources: [], note: 'One step each.' },
    { id: 5, parent: 0, label: 'Indicator', sources: [], note: 'pKa close to the equivalence pH.' },
    { id: 6, parent: 0, label: 'Redox', sources: [], note: 'Count electrons. Halfway: E = E°.' },
  ],
  connections: [
    { code: '5A.1', label: 'Acids and bases', why: 'Buffers and the pH of salts.' },
    { code: '1A.1', label: 'Amino acids', why: 'Their curve and isoelectric point.' },
    { code: '4C.4', label: 'Electrochemistry', why: 'Voltage of a redox titration.' },
    { code: '4E.5', label: 'Stoichiometry', why: 'Balancing and counting moles.' },
    { code: '4D.3', label: 'Absorption of light', why: 'Why indicators have color.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5A.', 'Scope and key rules follow a point list made from your books: Examkrackers Inorganic Chemistry pp. 114–117, your class slides chapter 17, UWorld Biochemistry chapter 1, McGraw-Hill 500 General Chemistry and your Solutions and Electrochemistry set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Indicator ranges, pKa values of phosphoric and carbonic acid, the cerium voltage, heat of neutralization, red cabbage and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. All curves are calculated in the app.'],
}
