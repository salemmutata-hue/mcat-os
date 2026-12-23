import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ConductTable, DissolveSteps, HeatLab, IonCards, LadderLab, LampLab, ShellLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5A.2 Ions in solutions: two lessons. */
export const ions: LearnSubtopic = {
  code: '5A.2',
  hook: 'Stir salt into water and it vanishes. But every single ion is still there, wrapped in a coat of water.',
  passages: [
    {
      id: 'conduct',
      title: 'Which one lights the lamp?',
      text: ['Pure water hardly conducts electricity. A current in a solution is carried by ions that move, so conductivity tells how many ions there are, how much charge they carry and how fast they move.', 'A student measures six liquids at 25 °C (Table 1). P and Q are acids that each can give one H⁺.'],
      figure: () => h(ConductTable),
    },
  ],
  lessons: [
    {
      id: '5A.2-1',
      title: 'Names on the label',
      emoji: '🏷️',
      blurb: 'The ions you have to know, and the trick behind their names.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Read your toothpaste', emoji: '🪥', text: ['Fluor**ide**. Carbon**ate**. Phosph**ate**. On the ham: nitr**ite**. In the garden shed: nitr**ate**.', 'It isn’t a secret language. The ending tells you how much **oxygen** is in it. And a mix-up matters: nitrate becomes nitrite in the body, and too much of that blocks hemoglobin.'] },
        { kind: 'explore', title: 'The ladder of oxygen', text: 'Add one O after another. What changes, and what doesn’t?', visual: () => h(LadderLab) },
        { kind: 'teach', title: 'The rules', text: ['**Cation:** positive, has lost electrons (or, like NH₄⁺, gained an H⁺). **Anion:** negative, has gained some.', '• **-ide:** a single atom: chloride, oxide, sulfide (exceptions: hydroxide, cyanide)', '• **-ate:** with much O. **-ite:** one O less.', '• **per-…-ate:** one more than -ate. **hypo-…-ite:** one less than -ite.', '• **hydrogen-** or **bi-:** one H⁺ on it, so one minus less: CO₃²⁻ → HCO₃⁻', 'With O, the charge **stays**. With H⁺, it changes by one.', '**Their acids:** -ate becomes -**ic** acid (nitrate, nitric acid), -ite becomes -**ous** acid (nitrite, nitrous acid).'], remember: 'ATE ate more oxygen.' },
        { kind: 'explore', title: 'Sixteen cards', text: 'Say the name out loud, then turn the card over.', visual: () => h(IonCards) },
        { kind: 'teach', title: 'Building salts', text: ['A salt is **neutral** on the outside: plus and minus cancel.', '• Na⁺ and CO₃²⁻ → **Na₂CO₃**', '• Ca²⁺ and PO₄³⁻ → **Ca₃(PO₄)₂**, the stuff of bone', '• NH₄⁺ and SO₄²⁻ → **(NH₄)₂SO₄**', '**Trick:** the number of one charge becomes the subscript of the other, then shorten.', 'Metals with several charges get a Roman number: iron(**III**) is Fe³⁺ (old: ferric), iron(**II**) Fe²⁺ (ferrous).'], remember: 'Cross the charges, then shorten.' },
        { kind: 'match', title: 'Ion and name', intro: 'Match them.', pairs: [['PO₄³⁻', 'Phosphate'], ['NO₂⁻', 'Nitrite'], ['HCO₃⁻', 'Bicarbonate'], ['MnO₄⁻', 'Permanganate']] },
        { kind: 'mnemonic', title: 'Full charge, full oxygen', phrase: 'Nick the Camel ate a Clam for Supper in Phoenix', parts: [{ cue: 'Consonants', means: 'Number of O: Nick 3, Camel 3, Clam 3, Supper 4, Phoenix 4' }, { cue: 'Vowels', means: 'Minus charges: Nick 1, Camel 2, Clam 1, Supper 2, Phoenix 3' }], note: 'A classic: nitrate, carbonate, chlorate, sulfate, phosphate.' },
        { kind: 'check', question: { id: '5A.2-1a', prompt: 'What is the charge of H₂PO₄⁻, if phosphate is PO₄³⁻?', options: ['−1', '−2', '−3', '+2'], answer: 0, why: ['Two H⁺ take away two minus.', 'That is HPO₄²⁻.', 'That is without any H⁺.', 'Three minus, two plus.'] } },
        { kind: 'check', question: { id: '5A.2-1b', prompt: 'Which name fits Na₂SO₃?', options: ['Sodium sulfite', 'Sodium sulfate', 'Sodium sulfide', 'Sodium persulfate'], answer: 0, why: ['One O less than sulfate.', 'That is Na₂SO₄.', 'That is Na₂S.', 'It has more O.'] } },
      ],
    },
    {
      id: '5A.2-2',
      title: 'A coat of water',
      emoji: '🧥',
      blurb: 'Dissolving, hydration, hydronium and electrolytes.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The dance floor', emoji: '💃', text: ['Crystals are like couples that never let go of each other. Then the crowd comes: thousands of **water molecules**. They push in between, six around each dancer, until nobody sees their old partner.', 'One water is much weaker than an ion. But they are **many**, and they know how to turn.'] },
        { kind: 'animate', title: 'How salt disappears', visual: DissolveSteps, steps: ['In the crystal, Na⁺ and Cl⁻ hold each other in all directions.', 'Water is a **dipole**. It turns its **O** (partial minus) to the cation, its **H** (partial plus) to the anion.', 'Each ion gets a **hydration shell**. The number of waters right next to it is the **hydration number**, often **4 or 6**.', 'The charges are now far apart and shielded. The ions wander freely: the solution **conducts**.'] },
        { kind: 'explore', title: 'Who holds on tightest?', text: 'Compare radius and charge. Which is stronger?', visual: () => h(ShellLab) },
        { kind: 'teach', title: 'Hydronium', text: ['A **bare proton** is a hundred thousand times smaller than an atom. It could never swim alone. It settles at once on a water: **H₃O⁺**, **hydronium**.', 'Around it sit further waters. We write H⁺ only because it’s shorter.', 'It is **handed on**: H₃O⁺ gives a proton to the neighbor, that one to the next. So acid moves through water faster than any other ion.'], remember: 'H⁺ on paper, H₃O⁺ in water.' },
        { kind: 'check', question: { id: '5A.2-2a', prompt: 'What shape does H₃O⁺ have (one free pair on O)?', options: ['Trigonal pyramid', 'Flat triangle', 'Line', 'Tetrahedron with four H'], answer: 0, why: ['As NH₃: three partners and one free pair.', 'The free pair pushes the H down.', 'Three partners don’t make a line.', 'It has three H.'] } },
        { kind: 'explore', title: 'Hot pack, cold pack', text: 'Which salt would you put on a sprained ankle?', visual: () => h(HeatLab) },
        { kind: 'teach', title: 'Three steps with a bill', text: ['**1.** Pull the crystal apart: **costs** energy.', '**2.** Make room in the water: **costs** energy.', '**3.** Ions and water join: **pays back**.', 'The sum can be positive (**cold**) or negative (**hot**). A hot one is glad to dissolve anyway. A cold one does it only if **entropy** gains enough: loose ions have more freedom.', 'Small, highly charged ions pay back most, but their crystals also hold together best.'], remember: 'Cost, cost, pay back.' },
        { kind: 'explore', title: 'Does the lamp glow?', text: 'Same concentration, four substances. Which is brightest?', visual: () => h(LampLab) },
        { kind: 'teach', title: 'Electrolytes', text: ['• **strong:** splits completely: soluble salts, strong acids and bases', '• **weak:** splits a little: weak acids, NH₃', '• **non-:** dissolves whole: sugar, alcohol, urea', '**Count the ions:** NaCl 2, MgCl₂ 3, AlCl₃ 4, Na₃PO₄ 4. A polyatomic ion stays **in one piece**: (NH₄)₂SO₄ gives 3.', 'You need this count for osmosis too, as the factor **i**.'], remember: 'Dissolve isn’t the same as split.' },
        { kind: 'mnemonic', title: 'Which way does it turn?', phrase: 'Oxygen likes a CAT', parts: [{ cue: 'O', means: 'The O side of water' }, { cue: 'CAT', means: 'Turns to the CATion' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5A.2-2b', prompt: 'How many moles of ions does 1 mol of Ca(NO₃)₂ give?', options: ['3', '2', '9', '7'], answer: 0, why: ['One Ca²⁺ and two NO₃⁻.', 'There are two nitrates.', 'Nitrate doesn’t break into atoms.', 'Nitrate stays whole.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Ions in water', sources: [], note: 'Wrapped and free.' },
    { id: 1, parent: 0, label: 'Names', sources: [], note: 'hypo-ite, -ite, -ate, per-ate.' },
    { id: 2, parent: 1, label: 'Charge', sources: [], note: 'O keeps it, H⁺ changes it by one.' },
    { id: 3, parent: 0, label: 'Hydration', sources: [], note: 'O to the cation, H to the anion.' },
    { id: 4, parent: 3, label: 'Hydronium', sources: [], note: 'H₃O⁺, handed on.' },
    { id: 5, parent: 3, label: 'Heat', sources: [], note: 'Cost, cost, pay back.' },
    { id: 6, parent: 0, label: 'Electrolytes', sources: [], note: 'Strong, weak, non.' },
  ],
  connections: [
    { code: '5B.2', label: 'Liquid phase', why: 'Forces between ions and dipoles.' },
    { code: '5A.3', label: 'Solubility', why: 'How much fits into the water.' },
    { code: '5A.1', label: 'Acids and bases', why: 'What H₃O⁺ does.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Channels strip off the water coat.' },
    { code: '4C.2', label: 'Circuits', why: 'Ions as carriers of current.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5A.', 'Scope and key rules follow a point list made from your books: UWorld Chemistry pp. 77–79, Kaplan General Chemistry pp. 225–228 and Examkrackers Inorganic Chemistry pp. 78–81. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Ion radii, heats of hydration and of solution, the fast movement of H⁺, ion channels and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
