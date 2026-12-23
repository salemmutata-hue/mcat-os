import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ColorLab, IndicatorSteps, IrLab, JumpLab, NmrLab, SpinSteps, SplitLab, SpringLab, UnknownTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4D.3 Molecular structure and absorption spectra: six lessons, in teaching order. */
export const spectra: LearnSubtopic = {
  code: '4D.3',
  hook: 'Nobody has ever seen a molecule’s bonds with the naked eye. But you can ask it questions, with light.',
  passages: [
    {
      id: 'unknown',
      title: 'Two bottles without labels',
      text: ['In a storeroom stand two bottles. Both liquids have the formula C₃H₆O. A student records an IR and a proton NMR spectrum of each. Then they let substance Q react and get a new substance, R (Table 1). No other peaks above 1500 cm⁻¹ are noteworthy, except C–H near 2960.'],
      figure: () => h(UnknownTable),
    },
  ],
  lessons: [
    {
      id: '4D.3-1',
      title: 'Bonds on springs',
      emoji: '🪀',
      blurb: 'What infrared does, and what sets the peak.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Three kinds of questions', emoji: '🔦', text: ['You find a wrapped box. You **shake** it: it rattles. You hold it up to a **lamp**. You move a **magnet** along it.', 'Chemists do the same with a molecule. **Infrared** shakes its bonds. **UV and visible** light lifts its electrons. **Radio waves plus a magnet** talk to its hydrogens.'] },
        { kind: 'explore', title: 'Two balls, one spring', text: 'Change the bond and the partner. What makes it swing faster?', visual: () => h(SpringLab) },
        { kind: 'teach', title: 'The rule', text: ['Bonds **stretch** and **bend**, molecules also **rotate**. IR has just the right photons for vibrations.', '**Stiffer bond → higher wavenumber:** triple > double > single.', '**Lighter atom → higher wavenumber:** anything with **H** lies far left, around 3000.', '**Wavenumber = 1 ÷ λ**, in cm⁻¹. More = more energy.'], remember: 'Light and stiff: far left.' },
        { kind: 'teach', title: 'Who stays silent?', text: ['Light only grips if the **dipole changes** during the vibration.', '**O₂ and N₂** have no dipole and get none: invisible. The same goes for C≡C in the middle of a **symmetric** alkyne. CO₂ and water do: **greenhouse gases**.', '**Strongly polar bonds** (C=O, O–H) give strong peaks. C=C gives weaker ones.'], remember: 'No change in dipole, no peak.' },
        { kind: 'mnemonic', title: 'Order on the axis', phrase: 'Hydrogen, Triple, Double, Single: Hot Tea, Dry Socks', parts: [{ cue: 'Hot', means: 'X–H: 2700 to 3600' }, { cue: 'Tea', means: 'Triple: 2100 to 2260' }, { cue: 'Dry', means: 'Double: 1600 to 1800' }, { cue: 'Socks', means: 'Single: below 1500' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.3-1a', prompt: 'You replace the H in C–H with deuterium, twice as heavy. The peak', options: ['moves to a lower wavenumber', 'moves to a higher wavenumber', 'stays', 'vanishes'], answer: 0, why: ['Same spring, heavier ball: slower.', 'Heavier is slower.', 'Mass counts.', 'The dipole still changes.'] } },
      ],
    },
    {
      id: '4D.3-2',
      title: 'Reading an IR spectrum',
      emoji: '🗡️',
      blurb: 'Swords, tongues and the fingerprint.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Ignore most of it', emoji: '🕵️', text: ['An IR spectrum looks like a mountain range upside down. Beginners try to explain **every** valley.', 'Detectives ask three questions: Is there a **sword** at 1700? Is there a **tongue** at 3300? Is there anything in the **quiet zone**? Done.'] },
        { kind: 'explore', title: 'Six suspects', text: 'Look first, then show the labels.', visual: () => h(IrLab) },
        { kind: 'teach', title: 'The numbers you need', text: ['**C=O about 1700**, sharp and strong. (Ketone 1715, ester above 1730, amide 1650 to 1690.)', '**O–H alcohol 3200 to 3600**, broad. **O–H acid 2500 to 3300**, very broad, right over the C–H.', '**N–H 3300 to 3500**, sharper: NH₂ two teeth, NH one.', '**C–H about 3000:** sp³ just below, sp² just above. **Aldehyde C–H:** two small ones, about 2720 and 2820.', '**C≡N, C≡C 2100 to 2260**, and an alkyne’s own **C–H sharp at 3300**. **C=C 1600 to 1680.**'], remember: '1700 and 3300. The rest is a bonus.' },
        { kind: 'teach', title: 'The fingerprint', text: ['Below **1500** everything vibrates together: too tangled to read.', 'But the pattern is **unique**. Compare it with a known sample: same fingerprint, same substance.', '**Following reactions:** alcohol to ketone: O–H goes, C=O comes. Reduction: the other way.'], remember: 'Don’t read the fingerprint. Compare it.' },
        { kind: 'match', title: 'Who has this peak?', intro: 'Match.', pairs: [['Broad, 3350', 'Alcohol'], ['Sharp 1715, nothing else', 'Ketone'], ['1730 with 2720 and 2820', 'Aldehyde'], ['Very broad 2500 to 3300, plus 1710', 'Carboxylic acid'], ['Two teeth at 3300 to 3400', 'NH₂ group']] },
        { kind: 'mnemonic', title: 'Shapes', phrase: 'C=O is a sword, O–H is a tongue', parts: [{ cue: 'sword', means: 'Long, sharp, 1700' }, { cue: 'tongue', means: 'Broad, round, 3300' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '4D.3-2a', prompt: 'An ester is split with water into an acid and an alcohol. Which IR change fits?', options: ['Broad O–H absorption appears', 'The C=O vanishes', 'A peak appears at 2250', 'All peaks become sharper'], answer: 0, why: ['Both products carry O–H.', 'The acid has one too.', 'No triple bond.', 'O–H makes it broader.'] } },
      ],
    },
    {
      id: '4D.3-3',
      title: 'Lifting electrons',
      emoji: '🥕',
      blurb: 'UV, π electrons and conjugation.',
      covers: [6, 7, 8],
      slides: [
        { kind: 'story', title: 'Swings in a row', emoji: '🎻', text: ['A short violin string sings high, a long cello string low. The longer something can spread out, the **smaller** the steps.', 'Electrons in a row of double bonds are like that. The longer the row, the less energy the jump costs. In the end even **visible** light is enough: hello, carrot.'] },
        { kind: 'explore', title: 'Build a carrot', text: 'Add double bonds until your eye notices something.', visual: () => h(JumpLab) },
        { kind: 'teach', title: 'Who jumps?', text: ['From **HOMO** (highest filled) to **LUMO** (lowest empty).', '**π → π***: strong. **n → π***: from a **lone pair** (as in C=O), weak and at a longer wavelength.', 'σ electrons sit too deep: ethane stays invisible above 200 nm.', '**Conjugated** = double, single, double, single. **More of it = smaller gap = longer λ.**'], remember: 'More conjugation: redder absorption.' },
        { kind: 'teach', title: 'Counting with light', text: ['**A = ε c l**: absorbance grows with concentration.', '**Proteins 280 nm** (tryptophan, tyrosine). **DNA 260 nm** (the bases). **NADH 340 nm**, NAD⁺ not: so you can watch enzymes at work.', '**Fluorescence:** absorbs one strong photon, falls back in **several** steps, and gives out **longer** waves. UV in, visible out.'], remember: '260 DNA, 280 protein, 340 NADH.' },
        { kind: 'mnemonic', title: 'Conjugation', phrase: 'Longer chain, longer wave', parts: [{ cue: 'Longer chain', means: 'More alternating double bonds' }, { cue: 'longer wave', means: 'Absorbs at greater λ, less energy' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.3-3a', prompt: '1,4-Pentadiene has two double bonds, but a CH₂ between them. Compared to 1,3-pentadiene it absorbs', options: ['at shorter wavelengths', 'at longer wavelengths', 'at the same ones', 'in the visible'], answer: 0, why: ['Not conjugated: like two single ethenes.', 'The other way around.', 'Only 1,3 is conjugated.', 'Far from it.'] } },
        { kind: 'check', question: { id: '4D.3-3b', prompt: 'Lactate dehydrogenase turns pyruvate + NADH into lactate + NAD⁺. What happens to the absorbance at 340 nm?', options: ['It falls', 'It rises', 'It stays', 'It jumps to 280'], answer: 0, why: ['NADH absorbs there, NAD⁺ doesn’t.', 'NADH is being used up.', 'NADH changes.', 'Peaks don’t wander.'] } },
      ],
    },
    {
      id: '4D.3-4',
      title: 'Why tomatoes are red',
      emoji: '🍅',
      blurb: 'Complementary colors and indicators.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'What’s left over', emoji: '🍅', text: ['A tomato doesn’t **make** red. It **eats** the blue and green out of white light.', 'What it leaves on the plate lands in your eye. Color is **leftovers**.'] },
        { kind: 'explore', title: 'Swallow and see', text: 'Which color is swallowed, and what do you see?', visual: () => h(ColorLab) },
        { kind: 'teach', title: 'The color wheel', text: ['Red ↔ green. Orange ↔ blue. Yellow ↔ violet.', '**Swallowed** and **seen** lie opposite each other.', '**Beta-carotene** absorbs about 450 nm (blue) and looks orange.', 'Careful in the exam: read whether it asks for the color **absorbed** or **seen**.'], remember: 'You see the opposite.' },
        { kind: 'animate', title: 'The indicator’s trick', visual: IndicatorSteps, steps: ['**Phenolphthalein** in acid: the rings aren’t conjugated with each other. It absorbs only UV: **colorless**.', 'A base takes **H⁺** away.', 'Now one long conjugated system arises. It absorbs green: you see **pink**.', 'Add acid, and all goes back.'] },
        { kind: 'teach', title: 'Small change, new color', text: ['An indicator is a **weak acid** whose two forms absorb **differently**.', 'It changes around its own **pKa**. Choose one whose pKa lies near the pH at the equivalence point.', 'The same trick elsewhere: **hemoglobin** with and without O₂, retinal in the eye.'], remember: 'H⁺ on or off changes the conjugation.' },
        { kind: 'mnemonic', title: 'Opposites', phrase: 'Christmas, Bronco, Laker', parts: [{ cue: 'Christmas', means: 'Red and green' }, { cue: 'Bronco', means: 'Orange and blue' }, { cue: 'Laker', means: 'Yellow and violet' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.3-4a', prompt: 'A solution looks violet. In a photometer, which light do you use to measure it best?', options: ['Yellow, about 580 nm', 'Violet, about 420 nm', 'White', 'Infrared'], answer: 0, why: ['It has to be absorbed to be measured.', 'That passes straight through.', 'Too mixed.', 'That would measure vibrations.'] } },
      ],
    },
    {
      id: '4D.3-5',
      title: 'Asking the hydrogens',
      emoji: '🧲',
      blurb: 'NMR: how many kinds, where, how many each.',
      covers: [9, 10],
      slides: [
        { kind: 'story', title: 'In the tube', emoji: '🧲', text: ['An MRI scanner bangs and hums. It’s asking the **hydrogens** in your water: where are you, and how are you doing?', 'It was called NMR, **nuclear** magnetic resonance. “Nuclear” scared patients, so the word was dropped. Nothing in it is radioactive.'] },
        { kind: 'animate', title: 'Tiny magnets', visual: SpinSteps, steps: ['Every proton spins and is a small magnet.', 'In a strong field they align **with** it (slightly less energy) or **against** it. The two groups are almost **equal**: only a tiny surplus points along the field. The drawing exaggerates it.', 'A **radio wave** with just the right energy flips them. The machine listens.', 'Electrons around the H **shield** it. So every kind of H answers at its own place.'] },
        { kind: 'explore', title: 'Six molecules', text: 'How many signals? Where? How big?', visual: () => h(NmrLab) },
        { kind: 'teach', title: 'The first three questions', text: ['**1. How many signals?** One for each **kind** of H. Symmetry makes H equal.', '**2. Where?** Neighbors that pull electrons (O, halogens, C=O) **deshield**: **downfield, left**. Shielded: **upfield, right**. TMS = 0.', '**3. How big?** The **area** shows how many H. Only as a **ratio**.', '**ppm = Hz ÷ MHz**, so it’s equal on every machine.'], remember: 'Left = laid bare.' },
        { kind: 'teach', title: 'Where who lives', text: ['**0 to 2** alkyl. **2 to 2.5** beside C=O. **3 to 4.5** beside O or halogen.', '**4.5 to 6.5** on C=C. **6 to 8.5** aromatic.', '**9 to 10** aldehyde. **10 to 13** carboxylic acid.'], remember: '7: ring. 10: aldehyde. 12: acid.' },
        { kind: 'mnemonic', title: 'Directions', phrase: 'Down, left, naked', parts: [{ cue: 'Down, left', means: 'Downfield is on the left, high ppm' }, { cue: 'naked', means: 'Few electrons: deshielded' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.3-5a', prompt: 'How many signals does 1,4-dimethylbenzene give?', options: ['Two', 'One', 'Three', 'Ten'], answer: 0, why: ['Both CH₃ are equal, and so are all four ring H.', 'CH₃ and ring H differ.', 'The four ring H are equal by symmetry.', 'That’s the number of H.'] } },
        { kind: 'check', question: { id: '4D.3-5b', prompt: 'Two signals have areas of 9 : 1. Which molecule fits?', options: ['(CH₃)₃COH', 'CH₃CH₂OH', '(CH₃)₂CHOH', 'CH₃OH'], answer: 0, why: ['9 equal CH₃ hydrogens, 1 OH.', '3 : 2 : 1.', '6 : 1 : 1.', '3 : 1.'] } },
      ],
    },
    {
      id: '4D.3-6',
      title: 'What the neighbors give away',
      emoji: '🏘️',
      blurb: 'Splitting, n + 1, and solving a puzzle.',
      covers: [11],
      slides: [
        { kind: 'story', title: 'Thin walls', emoji: '🏘️', text: ['In an apartment house with thin walls you hear how many people live **next door**. Not how many live with you, you know that anyway.', 'Hydrogens hear their neighbors too. Every neighbor’s little magnet points up or down and shifts the signal a bit. The signal **splits**.'] },
        { kind: 'explore', title: 'Count the lines', text: 'Add neighbors.', visual: () => h(SplitLab) },
        { kind: 'teach', title: 'n + 1', text: ['**n** equal H on the **neighbor carbons** make **n + 1** lines.', 'Your **own** H and **equal** ones don’t count.', '**O–H and N–H** usually don’t split and aren’t split, because they swap places all the time.', 'Typical **ethyl** group: **triplet (3H) + quartet (2H)**. **Isopropyl:** doublet (6H) + septet (1H).'], remember: 'Count next door, plus one.' },
        { kind: 'check', question: { id: '4D.3-6a', prompt: 'CH₃–CHCl₂: how does the CH₃ appear?', options: ['Doublet', 'Quartet', 'Triplet', 'Singlet'], answer: 0, why: ['1 neighbor + 1.', 'That’s the CH, with 3 neighbors.', 'There’s one H next door, not two.', 'There’s an H next door.'] } },
        { kind: 'teach', title: 'Solving a puzzle', text: ['**C₂H₆O**, three signals: 1.2 (3H, triplet), 3.7 (2H, quartet), 2.6 (1H, singlet).', 'Triplet + quartet: **CH₃CH₂**. 3.7: the CH₂ sits on **O**. Single H: **OH**. **Ethanol.**', 'The isomer CH₃OCH₃ would give **one** single line.', 'Order: IR for the **group**, NMR for the **skeleton**.'], remember: 'Signals, places, areas, splitting.' },
        { kind: 'bubbles', title: 'Who shows a singlet?', rounds: [{ target: 'Tap molecules with only ONE signal, a singlet', hits: ['CH₄', 'Acetone', 'Benzene', 'CH₃OCH₃'], misses: ['Ethanol', 'Propane', 'Propanal'], lesson: 'All H equal, nobody different next door.' }] },
        { kind: 'mnemonic', title: 'NMR in four', phrase: 'Kinds, Kingdom, Crowd, Neighbors', parts: [{ cue: 'Kinds', means: 'Number of signals' }, { cue: 'Kingdom', means: 'Place (ppm)' }, { cue: 'Crowd', means: 'Area: how many H' }, { cue: 'Neighbors', means: 'Splitting: n + 1' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.3-6b', prompt: 'C₃H₇Br: a doublet (6H) and a septet (1H). What is it?', options: ['2-Bromopropane', '1-Bromopropane', 'Bromocyclopropane', 'A mixture of both'], answer: 0, why: ['Two equal CH₃ around one CH.', 'It would show three signals.', 'Wrong formula.', 'Then there would be more signals.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Asking with light', sources: [], note: 'Each kind of light moves something else.' },
    { id: 1, parent: 0, label: 'Infrared', sources: [], note: 'Bonds vibrate: functional groups.' },
    { id: 2, parent: 1, label: '1700 and 3300', sources: [], note: 'C=O sword, O–H tongue.' },
    { id: 3, parent: 0, label: 'UV and visible', sources: [], note: 'Electrons jump: conjugation.' },
    { id: 4, parent: 3, label: 'Color', sources: [], note: 'You see the opposite.' },
    { id: 5, parent: 3, label: 'Indicators', sources: [], note: 'H⁺ changes the conjugation.' },
    { id: 6, parent: 0, label: 'NMR', sources: [], note: 'Hydrogens in a magnet.' },
    { id: 7, parent: 6, label: 'Shift', sources: [], note: 'Deshielded: downfield, left.' },
    { id: 8, parent: 6, label: 'Splitting', sources: [], note: 'n + 1.' },
  ],
  connections: [
    { code: '4D.2', label: 'Light', why: 'Photon energy decides what moves.' },
    { code: '5D.7', label: 'Aldehydes and ketones', why: 'The C=O behind the sword.' },
    { code: '5D.9', label: 'Carboxylic acids', why: 'The very broad O–H.' },
    { code: '5E.1', label: 'Enzymes', why: 'NADH at 340 nm shows their speed.' },
    { code: '5C.1', label: 'Separations', why: 'First separate, then identify.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4D.', 'Written from your IR class notes, read in your Google Drive, with a point list from your Chem/Phys Foundations book, your separation and spectroscopy question set, your spectroscopy summary and your Kaplan Physics and Math book (chapter 9). The finished lessons were compared with that list, and every answer key was worked by hand.', 'The spring model’s numbers, the acid O–H range, parts of the ppm table, how O–H behaves in NMR, NADH at 340 nm, how to choose an indicator, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic lines) and questions are original, written for MCAT OS. The spectra are drawn from typical peak positions, and the passage data are made up for practice.'],
}
