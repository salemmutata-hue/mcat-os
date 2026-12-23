import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BillLab, ChainSteps, DamLab, LadderLab, LeakSteps, PoisonLab, TurbineSteps, ZTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.7 Oxidative phosphorylation: four lessons, in teaching order. */
export const respchain: LearnSubtopic = {
  code: '1D.7',
  hook: 'Inside you, billions of tiny turbines are spinning right now. This is why you breathe.',
  passages: [
    {
      id: 'ztab',
      title: 'What does Z block?',
      text: ['Mitochondria get either pyruvate (which gives NADH) or succinate (which gives FADH₂). Then an unknown substance Z, the turbine blocker oligomycin or the uncoupler DNP is added, and O₂ use is measured (Table 1).'],
      figure: () => h(ZTable),
    },
  ],
  lessons: [
    {
      id: '1D.7-1',
      title: 'The bucket brigade',
      emoji: '🪣',
      blurb: 'Four complexes, two couriers, and O₂ at the end.',
      covers: [0, 1, 3, 4],
      slides: [
        { kind: 'story', title: 'Why breathe at all?', emoji: '🌬️', text: ['You can last weeks without food, days without water. Without air: **minutes**.', 'What is O₂ so urgently needed for? It just stands at the end of a line and holds out its hands.', 'If nobody takes the last bucket, the **whole line** stops.'] },
        { kind: 'animate', title: 'Along the inner membrane', visual: ChainSteps, steps: ['**Complex I:** takes 2 electrons from **NADH** (with FMN, a flavin, and iron-sulfur centers). Pumps **4 H⁺**.', '**Complex II:** succinate dehydrogenase. Electrons through **FAD**. Pumps **nothing**.', '**Coenzyme Q** swims in the membrane (a lipid, 2 electrons). **Complex III** pumps **4 H⁺**.', '**Cytochrome c**, a small protein outside on the membrane, carries **one** electron at a time.', '**Complex IV** gives them to **O₂**: water arises. Pumps **2 H⁺**.'] },
        { kind: 'explore', title: 'Down the stairs', text: 'Electrons fall to ever higher reduction potential.', visual: () => h(LadderLab) },
        { kind: 'teach', title: 'Two kinds of carriers', text: ['**Flavoproteins:** hold FMN or FAD tight. Can take **one or two** electrons. So they translate between NADH (two at once) and iron (one at a time).', '**Cytochromes:** proteins with **heme**. The iron switches: Fe³⁺ + e⁻ ⇌ Fe²⁺.', 'Complex IV also has **copper**. It holds O₂ tight until it has received all **four** electrons.'], remember: 'Flavin: one or two. Heme iron: one.' },
        { kind: 'mnemonic', title: 'H⁺ pumped', phrase: 'Four, zero, four, two: that’s what the pumps do', parts: [{ cue: 'Four', means: 'Complex I' }, { cue: 'zero', means: 'Complex II' }, { cue: 'four', means: 'Complex III' }, { cue: 'two', means: 'Complex IV' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.7-1a', prompt: 'All carriers are empty. Then NADH is added. Which one is reduced LAST?', options: ['Complex IV (cytochrome a)', 'Coenzyme Q', 'The flavoprotein in I', 'Complex III'], answer: 0, why: ['It has the highest potential of these.', 'In the middle.', 'It’s first.', 'Before cytochrome c.'] } },
        { kind: 'check', question: { id: '1D.7-1b', prompt: 'Electrons in the chain move spontaneously. What is their energy used for?', options: ['For pumping H⁺ out', 'For making O₂', 'For making NADH', 'For splitting ATP'], answer: 0, why: ['ΔG negative pays for ΔG positive.', 'O₂ is used up.', 'NADH is used up.', 'It’s made in the end.'] } },
      ],
    },
    {
      id: '1D.7-2',
      title: 'The dam and the turbine',
      emoji: '🌊',
      blurb: 'Proton motive force and ATP synthase.',
      covers: [5, 6],
      slides: [
        { kind: 'story', title: 'An idea nobody believed', emoji: '💡', text: ['In 1961 everyone was looking for a chemical: some molecule must carry the energy from the chain to ATP. Nobody found it.', '**Peter Mitchell** said: there isn’t one. It’s a **dam** made of protons. Many shook their heads.', 'In 1978 he received the Nobel Prize.'] },
        { kind: 'explore', title: 'Two forces', text: 'The dam presses in two ways.', visual: () => h(DamLab) },
        { kind: 'teach', title: 'Inside and outside', text: ['**Between the membranes:** many H⁺. **Acidic, positive.** Low pH.', '**Matrix:** few H⁺. **Basic, negative.** High pH.', 'When the chain runs **faster**, matrix pH **rises**. ATP synthase lets H⁺ in and **lowers** it.', 'It works only because the inner membrane is **tight** for H⁺. The outer one has pores.'], remember: 'Chain: H⁺ out. Turbine: H⁺ in.' },
        { kind: 'animate', title: 'A turbine of protein', visual: TurbineSteps, steps: ['The gradient is stored energy, like water behind a dam.', '**F₀** sits in the membrane: a channel for H⁺.', 'Each H⁺ moves the ring on a little. It really **turns**.', '**F₁** sticks out into the **matrix**. The turning axle reshapes it: ADP + Pᵢ go in, **ATP** comes out.'] },
        { kind: 'check', question: { id: '1D.7-2a', prompt: 'Isolated membrane sacs with ATP synthase, no chain, no fuel. You make the F₀ side acidic. What happens in the presence of ADP and Pᵢ?', options: ['ATP is made', 'Nothing: electrons are lacking', 'O₂ is used', 'NADH is made'], answer: 0, why: ['A gradient alone is enough. This proved Mitchell right.', 'It doesn’t need them directly.', 'Without a chain, no.', 'No.'] } },
        { kind: 'match', title: 'Where and what?', intro: 'Match.', pairs: [['F₀', 'H⁺ channel in the membrane'], ['F₁', 'Makes ATP in the matrix'], ['Between the membranes', 'Acidic and positive'], ['Matrix', 'Basic and negative']] },
        { kind: 'mnemonic', title: 'F₀ and F₁', phrase: 'F-zero is the hole, F-one gets it done', parts: [{ cue: 'hole', means: 'F₀: the channel for H⁺' }, { cue: 'gets it done', means: 'F₁: makes ATP' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.7-2b', prompt: 'What’s the difference between this and making ATP in glycolysis?', options: ['Here a gradient drives it, there a phosphate is handed straight over', 'Here no ADP is needed', 'There O₂ is needed', 'None'], answer: 0, why: ['Oxidative against substrate-level phosphorylation.', 'It’s needed in both.', 'The other way around.', 'Two quite different ways.'] } },
      ],
    },
    {
      id: '1D.7-3',
      title: 'Doing the sums',
      emoji: '🧮',
      blurb: 'NADH, its shuttles, and 30 to 32 ATP.',
      covers: [2, 7],
      slides: [
        { kind: 'teach', title: 'NADH or NADPH?', text: ['They differ by **one phosphate**. It’s a label: “for whom”.', '**NADH** → respiratory chain → **ATP**. Cells keep much NAD⁺ and little NADH: ready to pick up.', '**NADPH** → **building** and protection. Cells keep much NADPH: ready to give.', 'The chain takes **only** NADH (and FADH₂).'], remember: 'NADH burns. NADPH builds.' },
        { kind: 'story', title: 'A guest without a pass', emoji: '🛂', text: ['NADH from glycolysis stands outside at the inner membrane. There’s **no door** for it.', 'So it hands its suitcase (2 electrons) to a **courier** who may go in.', 'There are two couriers. One is quick but loses something on the way.'] },
        { kind: 'explore', title: 'The bill', text: 'Switch the courier and watch the total.', visual: () => h(BillLab) },
        { kind: 'teach', title: 'How the numbers come about', text: ['NADH: **10 H⁺**. FADH₂: **6 H⁺**. About **4 H⁺ per ATP** → **2.5** and **1.5**.', '3 of the 4 turn the turbine. 1 pays for bringing in phosphate and swapping **ADP for ATP**.', 'Cytosolic NADH: **1.5** (glycerol phosphate shuttle) or **2.5** (malate-aspartate shuttle).', 'You may still read 36 or 38 ATP. Those are **old** numbers.'], remember: '30 with one shuttle, 32 with the other.' },
        { kind: 'check', question: { id: '1D.7-3a', prompt: 'How many ATP does one acetyl-CoA give?', options: ['10', '12.5', '2.5', '1'], answer: 0, why: ['3 × 2.5 + 1.5 + 1.', 'That is one pyruvate.', 'That is one NADH.', 'That is only the GTP.'] } },
        { kind: 'teach', title: 'The whole reaction', text: ['**C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O** and about 30 ATP.', 'The **C** leaves as CO₂ (gate and cycle). The **O₂** becomes **water**, not CO₂!', 'Of about 2,850 kJ/mol, roughly a **third** ends up in ATP (30 × 30.5 = 915, standard values). The rest keeps you warm.'], remember: 'The O₂ you breathe in becomes water.' },
        { kind: 'mnemonic', title: 'Shuttles', phrase: 'Malate for more, glycerol for go', parts: [{ cue: 'Malate for more', means: 'Heart, liver: 2.5 ATP per NADH' }, { cue: 'glycerol for go', means: 'Muscle: fast, only 1.5' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.7-3b', prompt: 'You breathe air with heavy oxygen (¹⁸O₂). Where does ¹⁸O appear first?', options: ['In water', 'In CO₂', 'In glucose', 'In ATP'], answer: 0, why: ['Made at complex IV.', 'Its O comes from food and water.', 'It isn’t made from it.', 'Not from O₂.'] } },
      ],
    },
    {
      id: '1D.7-4',
      title: 'Brakes, poisons and leaks',
      emoji: '☠️',
      blurb: 'What steers the chain, what stops it, and when a cell dies in order.',
      covers: [8, 9],
      slides: [
        { kind: 'story', title: 'The deadly diet pill', emoji: '💊', text: ['In the 1930s many people took **DNP** to lose weight. It worked: they burned fat, even in their sleep.', 'They sweated and got **fever**. Some literally died of overheating. In 1938 it was banned as a medicine in the USA.', 'What had it done to their mitochondria?'] },
        { kind: 'explore', title: 'The poison cabinet', text: 'Predict first: O₂, dam, ATP. Then tap.', visual: () => h(PoisonLab) },
        { kind: 'teach', title: 'Breathing on demand', text: ['**Respiratory control:** **ADP** sets the pace. Work → more ADP → the turbine turns → the dam falls → the chain speeds up → more O₂.', 'At rest there’s little ADP: everything slows, back to the citric acid cycle.', '**Brown fat** leaks on purpose: **thermogenin** (UCP1) lets H⁺ back in and makes **heat**. Newborns and hibernating animals use it.'], remember: 'No ADP, no hurry.' },
        { kind: 'mnemonic', title: 'Who blocks what?', phrase: 'Rotten One, Ant Three, Cyan Four', parts: [{ cue: 'Rotten One', means: 'Rotenone: complex I' }, { cue: 'Ant Three', means: 'Antimycin A: complex III' }, { cue: 'Cyan Four', means: 'Cyanide (and CO): complex IV' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1D.7-4a', prompt: 'A patient’s skin is warm, they eat a lot and stay thin. Their mitochondria use O₂ even without ADP. What’s wrong?', options: ['Chain and ATP synthase are uncoupled', 'Complex IV is blocked', 'ATP synthase runs too fast', 'O₂ is lacking'], answer: 0, why: ['Energy is lost as heat.', 'Then O₂ use would fall.', 'It needs ADP.', 'It’s being used.'] } },
        { kind: 'animate', title: 'When electrons leak', visual: LeakSteps, steps: ['**Superoxide** O₂⁻: a radical that attacks fats, proteins and DNA.', '**Superoxide dismutase:** 2 O₂⁻ + 2 H⁺ → H₂O₂ + O₂.', '**Catalase:** 2 H₂O₂ → 2 H₂O + O₂. **Glutathione peroxidase** helps too (and needs NADPH in the end).', 'If damage is heavy, the outer membrane leaks: **cytochrome c** gets into the cytosol.', 'With **Apaf-1** it forms the apoptosome. This activates **caspases**: **apoptosis**.'] },
        { kind: 'teach', title: 'Two jobs, one protein', text: ['Inside, **cytochrome c** is a courier for electrons. **Outside** it’s a death signal.', '**Apoptosis** is tidy: the cell shrinks, is packed up and eaten. No inflammation.', '**Antioxidants** such as vitamins C and E catch radicals.'], remember: 'Right molecule, wrong place: alarm.' },
        { kind: 'bubbles', title: 'What happens to O₂ use?', rounds: [{ target: 'Tap what makes O₂ use FALL', hits: ['Cyanide', 'Antimycin A', 'Oligomycin', 'No ADP', 'Carbon monoxide'], misses: ['DNP', 'Thermogenin', 'Sprinting'], lesson: 'Blocks and a full dam slow it. Holes in the dam and work speed it up.' }] },
        { kind: 'check', question: { id: '1D.7-4b', prompt: 'Why can cyanide poisoning not be cured by giving glucose?', options: ['The chain is blocked at the end: NADH can’t unload, and only 2 ATP from glycolysis remain', 'Glucose binds cyanide', 'Glucose blocks complex I', 'Cells can’t take up glucose'], answer: 0, why: ['More fuel doesn’t help when the exit is closed.', 'It doesn’t do enough of that.', 'No.', 'They can.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'ATP making', sources: [], note: 'Chain, dam, turbine.' },
    { id: 1, parent: 0, label: 'Chain', sources: [], note: 'I, II, Q, III, c, IV, O₂.' },
    { id: 2, parent: 1, label: 'Pumps', sources: [], note: '4, 0, 4, 2.' },
    { id: 3, parent: 0, label: 'Dam', sources: [], note: 'Outside acidic and positive.' },
    { id: 4, parent: 0, label: 'Turbine', sources: [], note: 'F₀ channel, F₁ makes ATP.' },
    { id: 5, parent: 4, label: '30 to 32 ATP', sources: [], note: '2.5 and 1.5 per carrier.' },
    { id: 6, parent: 0, label: 'Trouble', sources: [], note: 'Poisons, uncouplers, radicals, apoptosis.' },
  ],
  connections: [
    { code: '1D.5', label: 'Citric acid cycle', why: 'Delivers NADH and FADH₂.' },
    { code: '4C.4', label: 'Electrochemistry', why: 'ΔG = −nFE, as in a battery.' },
    { code: '2A.2', label: 'Organelles', why: 'The folded inner membrane.' },
    { code: '2C.2', label: 'Apoptosis', why: 'Cytochrome c that leaks out starts it.' },
    { code: '3B.1', label: 'Respiratory system', why: 'Brings the O₂.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Written from your class slides on oxidative phosphorylation (18.3) and your metabolism summary 2, read in your Google Drive, with a point list from your other files (18.1 and 18.2). The finished lessons were compared with that list, and every answer key was worked by hand.', 'Peter Mitchell’s story, the history of DNP, heavy oxygen, the millivolt numbers of the dam and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The poison lab uses rough values, and the passage data are made up for practice.'],
}
