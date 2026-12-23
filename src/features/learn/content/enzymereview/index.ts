import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BlockLab, ClassLab, PassSteps, SpringTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5E.1 Enzymes, seen from chemistry: two review lessons. The full lessons are 1A.4 and 1A.5. */
export const enzymeReview: LearnSubtopic = {
  code: '5E.1',
  hook: 'You already know enzymes from 1A.4 and 1A.5. Here you put it all in your pocket, and see it with a chemist’s eyes.',
  passages: [
    {
      id: 'spring',
      title: 'An enzyme that likes it hot',
      text: ['Researchers purify an enzyme from bacteria of a hot spring. They measure its activity under different conditions (Table 1). EDTA is a molecule that catches metal ions.'],
      figure: () => h(SpringTable),
    },
  ],
  lessons: [
    {
      id: '5E.1-1',
      title: 'The pass through the mountains',
      emoji: '⛰️',
      blurb: 'Review: what enzymes do, classes, active site and helpers. Details in 1A.4.',
      covers: [0, 1, 2, 3, 4, 5, 7],
      slides: [
        { kind: 'story', title: 'Sugar that doesn’t burn', emoji: '🍬', text: ['A sugar cube beside a cup of tea. Its reaction with the oxygen in the air would release **a lot** of energy. Yet it sits there for years.', 'In your cells the same thing happens within **seconds**, at 37 °C.', 'Energy wasn’t missing. A **way** was missing.'] },
        { kind: 'animate', title: 'What an enzyme can do, and what it can’t', visual: PassSteps, steps: ['The height of the mountain is the **activation energy**. It decides the **speed**.', 'The enzyme offers a **lower way**.', 'The pass is lower **from both sides**. So forward and back get faster alike.', '**ΔG** and **Keq** stay. An enzyme can’t make an uphill reaction run downhill.'] },
        { kind: 'explore', title: 'Six classes', text: 'Read the reaction, name the class. (The seventh, translocases, moves things across membranes.)', visual: () => h(ClassLab) },
        { kind: 'teach', title: 'The rest in brief', text: ['**Active site:** a pocket that fits few substrates and binds the **transition state** best.', '**Lock and key:** rigid. **Induced fit:** it closes around the substrate.', '**Tricks:** acid or base, covalent bond, metal ion, bringing together, bending.', '**Cofactor:** a metal ion or a small organic helper (**coenzyme**, often from a B vitamin). With it: **holo**enzyme. Without: **apo**enzyme.', 'In full: **1A.4**.'], remember: 'Best fit: not the substrate, but the transition state.' },
        { kind: 'match', title: 'Quick check', intro: 'Match them.', pairs: [['Fits the transition state', 'Active site'], ['Enzyme without its cofactor', 'Apoenzyme'], ['Closes around the substrate', 'Induced fit'], ['Cuts with water', 'Hydrolase']] },
        { kind: 'mnemonic', title: 'The classes in order', phrase: 'Old Tigers Hate Loud, Itchy Lions', parts: [{ cue: 'Old Tigers', means: 'Oxidoreductase, transferase' }, { cue: 'Hate Loud', means: 'Hydrolase, lyase' }, { cue: 'Itchy Lions', means: 'Isomerase, ligase' }], note: 'Original memory hook, written for MCAT OS.' },
        { kind: 'check', question: { id: '5E.1-1a', prompt: 'An enzyme speeds up the forward reaction a million times. The reverse reaction gets', options: ['a million times faster too', 'slower', 'not changed', 'stopped'], answer: 0, why: ['The same pass, from the other side. That’s why Keq stays.', 'Then Keq would change.', 'Then Keq would change.', 'No.'] } },
      ],
    },
    {
      id: '5E.1-2',
      title: 'Numbers and switches',
      emoji: '🎚️',
      blurb: 'Review: Michaelis-Menten, inhibitors, conditions and control. Details in 1A.5.',
      covers: [6, 8, 9, 10, 11, 12, 13, 14],
      slides: [
        { kind: 'story', title: 'One kiosk, one fair', emoji: '🍦', text: ['One ice cream seller. With three customers they’re half bored. With thirty they work without a break. With three hundred they’re **no faster**.', 'The highest speed is **Vmax**. The number of customers at which they reach **half** of it is **Km**.'] },
        { kind: 'explore', title: 'Three ways to be in the way', text: 'Watch the plateau (Vmax) and the dashed line (Km).', visual: () => h(BlockLab), lab: { id: 'enzyme-inhibition', label: 'Enzyme inhibition lab' } },
        { kind: 'teach', title: 'All you need for calculations', text: ['**v = Vmax · S / (Km + S)**', '• S far **below** Km: v grows with S (almost first order).', '• S far **above** Km: v is flat (zero order).', '• **Vmax = kcat · [E]**. Km doesn’t depend on [E].', '**Lineweaver-Burk:** y-axis 1/Vmax, x-axis −1/Km.'], remember: 'Competitive: Km. Pure noncompetitive: Vmax. Uncompetitive: both down.' },
        { kind: 'teach', title: 'Conditions and control', text: ['**Heat:** faster at first, then the protein **unfolds**. **Cold:** slow, but whole.', '**pH:** changes the charge in the active site.', '**Cooperativity:** S-shaped curve, several subunits.', '**Allosteric:** another site switches it. **Feedback:** the end product slows the start.', '**Covalent:** phosphate on or off. **Zymogen:** cut once, on for good.', 'In full: **1A.5**.'], remember: 'Fast: allosteric. By command: phosphate. For good: cutting.' },
        { kind: 'bubbles', title: 'Can it be undone?', rounds: [{ target: 'Tap what can be UNDONE', hits: ['Phosphorylation', 'Feedback inhibition', 'Competitive inhibition', 'Cooling'], misses: ['Cutting a zymogen', 'Boiling an egg', 'A covalent poison in the active site'], lesson: 'What cuts or cooks a protein is for good.' }] },
        { kind: 'mnemonic', title: 'Inhibitors', phrase: 'Com-PETE for the seat, Non knocks the top, Un pulls both down', parts: [{ cue: 'COMpete', means: 'Km up, Vmax the same' }, { cue: 'Non knocks the top', means: 'Vmax down, Km the same' }, { cue: 'Un pulls both', means: 'Vmax and Km down' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5E.1-2a', prompt: 'An inhibitor’s effect disappears when one adds very much substrate. It is', options: ['competitive', 'pure noncompetitive', 'uncompetitive', 'irreversible'], answer: 0, why: ['Both want the same seat.', 'It sits elsewhere, substrate doesn’t help.', 'More substrate even gives it more places.', 'Nothing gets it off.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Enzymes', sources: [], note: 'Lower the hill, not the valley.' },
    { id: 1, parent: 0, label: 'Classes', sources: [], note: 'Old Tigers Hate Loud, Itchy Lions.' },
    { id: 2, parent: 0, label: 'Active site', sources: [], note: 'Best for the transition state.' },
    { id: 3, parent: 0, label: 'Vmax and Km', sources: [], note: 'Half speed at Km.' },
    { id: 4, parent: 3, label: 'Inhibitors', sources: [], note: 'Which number changes?' },
    { id: 5, parent: 0, label: 'Control', sources: [], note: 'Allosteric, phosphate, cutting.' },
  ],
  connections: [
    { code: '1A.4', label: 'Enzymes: structure and function', why: 'The full lessons on mechanism.' },
    { code: '1A.5', label: 'Control of enzyme activity', why: 'The full lessons on numbers and control.' },
    { code: '5E.2', label: 'Bioenergetics', why: 'What ΔG really says.' },
    { code: '5E.4', label: 'Reaction rates', why: 'The hill in general.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5E.', 'A short review of your lessons 1A.4 and 1A.5, whose sources are listed there. The bridge to chemistry follows UWorld Biochemistry pp. 129–135 and your question set on thermodynamics and kinetics. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The curves are calculated for a made-up enzyme, and the passage data are made up for practice.'],
}
