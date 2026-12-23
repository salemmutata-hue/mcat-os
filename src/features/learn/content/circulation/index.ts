import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BranchSteps, DrugTable, LeakLab, LoopHeart, MapLab, OutputLab, RideLab, TapLab, ValveSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4B.2 Circulatory system, as physics: three lessons, in teaching order. */
export const circulation: LearnSubtopic = {
  code: '4B.2',
  hook: 'Ride on a red blood cell: from a roaring river through a crawl in single file and back home.',
  passages: [
    {
      id: 'drug',
      title: 'A drug for blood pressure',
      text: ['Patients with high blood pressure take a new drug. Before and one hour after the first dose, researchers measure mean arterial pressure, cardiac output and pressure in the capillaries of the skin (Table 1).'],
      figure: () => h(DrugTable),
    },
  ],
  lessons: [
    {
      id: '4B.2-1',
      title: 'One lap round the body',
      emoji: '🎢',
      blurb: 'Pressure, speed and area from the aorta to the veins.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'You are a red blood cell', emoji: '🔴', text: ['A blow, and you shoot out of the heart at **30 centimeters per second**. The aorta is as wide as a garden hose.', 'Then forks, again and again. It gets narrower. Suddenly you’re squeezing in **single file** through a tube hardly wider than you are, slower than a snail. You hand over your oxygen.', 'A minute later you’re back.'] },
        { kind: 'explore', title: 'Get on', text: 'Eight stops. Watch pressure, speed and total area.', visual: () => h(RideLab) },
        { kind: 'teach', title: 'Two curves you should be able to draw', text: ['**Pressure falls all the way:** from about 120 to about 4 mm Hg. The steepest drop is at the **arterioles**.', '**Speed** makes a **U**: fast, very slow in the capillaries, faster again.', 'Speed doesn’t follow pressure. It follows the **total area** (continuity: v = Q / A).'], remember: 'Pressure: downhill. Speed: a U.' },
        { kind: 'animate', title: 'Why slow, if they’re narrow?', visual: BranchSteps, steps: ['The aorta: one tube, about 3 cm².', 'When it branches, each branch is thinner, but **together** they are wider.', 'Billions of capillaries: together more than **1,000 cm²**. So each cell crawls, and there’s **time** to trade.', 'Venules and veins join up. Less area, more speed.'] },
        { kind: 'check', question: { id: '4B.2-1a', prompt: 'A river splits into 100 streams. Together they have 10 times its area. How fast are they?', options: ['1/10 as fast', '10 times as fast', '100 times as fast', '1/100 as fast'], answer: 0, why: ['v = Q / total area.', 'More area means slower.', 'It isn’t about the number.', 'It isn’t about the number but the area.'] } },
        { kind: 'teach', title: 'Who does what', text: ['**Arteries:** away from the heart. Thick, elastic, high pressure. They store push.', '**Arterioles:** muscle rings. Taps, main **resistance**.', '**Capillaries:** one cell thick. **Exchange**.', '**Veins:** toward the heart. Thin, valves, low pressure. Hold **most of the blood**.', 'Trap: the **pulmonary artery** carries oxygen-**poor** blood. “Artery” only means **away**.'], remember: 'Artery: Away.' },
        { kind: 'mnemonic', title: 'The vessels', phrase: 'Arteries push, arterioles pinch, capillaries pass, veins pool', parts: [{ cue: 'push', means: 'Pressure store' }, { cue: 'pinch', means: 'Resistance' }, { cue: 'pass', means: 'Exchange' }, { cue: 'pool', means: 'Volume store' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.2-1b', prompt: 'Between which two points does pressure fall most?', options: ['Medium arteries and capillaries, across the arterioles', 'Aorta and large arteries', 'Medium and large veins', 'Start and end of a capillary'], answer: 0, why: ['75 to 30: the main resistance.', 'Only about 10.', 'Only about 8.', 'About 14.'] } },
      ],
    },
    {
      id: '4B.2-2',
      title: 'Pump and taps',
      emoji: '🚰',
      blurb: 'Ohm’s law for blood, mean pressure and the heart’s loop.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Why you get dizzy after lunch', emoji: '😴', text: ['You’ve only about **5 liters** of blood, too little for all organs at full tilt. So the body opens the **taps** where something’s happening, and shuts others.', 'After a meal the gut gets more. When you run: the legs. Every decision is made at the **arterioles**.'] },
        { kind: 'teach', title: 'Ohm’s law for blood', text: ['**ΔP = Q · R**, just like V = I · R (**4C**).', '• **ΔP:** arterial minus venous pressure', '• **Q:** cardiac output', '• **R:** resistance, mainly of the arterioles, with **1/r⁴**', 'Organs lie in **parallel**: each can open its tap without robbing the others too much.', 'High blood pressure: too much Q, too much R, or both.'], remember: 'Pressure = flow × resistance.' },
        { kind: 'explore', title: 'Turn the tap', text: 'What happens to flow and to the pressure BEHIND the tap?', visual: () => h(TapLab) },
        { kind: 'check', question: { id: '4B.2-2a', prompt: 'Adrenaline narrows the arterioles of the skin. There', options: ['flow and capillary pressure fall', 'flow rises', 'capillary pressure rises', 'nothing changes'], answer: 0, why: ['That’s why you go pale with fright.', 'Resistance rises.', 'The pressure is used up before.', 'It changes with r⁴.'] } },
        { kind: 'explore', title: 'Cardiac output', text: 'Beats per minute × milliliters per beat.', visual: () => h(OutputLab) },
        { kind: 'explore', title: 'What does 120 over 80 mean?', text: 'Move the top and the bottom value.', visual: () => h(MapLab) },
        { kind: 'animate', title: 'One heartbeat as a loop', visual: LoopHeart, steps: ['The left ventricle fills to about **120 mL**.', 'It squeezes with **all valves shut**: only pressure rises.', 'Pressure beats the aorta, the valve opens, **70 mL** go out: the **stroke volume**.', 'It relaxes. The **area** of the loop is the **work** (P · V, **4A**).'] },
        { kind: 'teach', title: 'Right and left', text: ['Both sides pump the **same volume** per minute. Otherwise blood would pile up somewhere.', 'But the lungs have **little resistance**, so the right side needs only about **a fifth** of the pressure. Its loop is just as wide but lower: less work, a thinner wall.'], remember: 'Same width, different height.' },
        { kind: 'mnemonic', title: 'Mean pressure', phrase: 'One third of the way up the stairs', parts: [{ cue: 'stairs', means: 'From diastolic to systolic' }, { cue: 'one third', means: 'Mean = diastolic + ⅓ of the pulse pressure' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.2-2b', prompt: 'The width of the pressure-volume loop shows', options: ['the stroke volume', 'the heart rate', 'the resistance', 'the blood type'], answer: 0, why: ['Full minus empty.', 'The loop shows one beat, no time.', 'It affects the height.', 'No.'] } },
      ],
    },
    {
      id: '4B.2-3',
      title: 'Leaks, valves and trouble',
      emoji: '🦵',
      blurb: 'Swelling, varicose veins, bulges and narrow spots.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'After the long flight', emoji: '✈️', text: ['Ten hours of sitting, and your **shoes no longer fit**.', 'Two things came together: the column of blood pressed on your feet, and your calves **didn’t pump**. Fluid was pushed out of the capillaries and stayed in the tissue.'] },
        { kind: 'explore', title: 'In or out?', text: 'Two forces fight at every capillary. Make the tissue swell in two different ways.', visual: () => h(LeakLab) },
        { kind: 'teach', title: 'Filtration', text: ['**Out:** pressure of the blood (hydrostatic). High at the start, low at the end.', '**In:** pull of the plasma proteins, above all **albumin** (osmotic, **2A.1**).', 'So: a bit out at the start, most of it back in at the end. The **lymph** collects the rest.', '**Edema (swelling):** high capillary pressure, **little protein**, leaky walls or blocked lymph.'], remember: 'Water is pushed out by pressure and held in by protein.' },
        { kind: 'check', question: { id: '4B.2-3a', prompt: 'Someone gets a lot of salt water (without protein) into a vein. Why do they swell?', options: ['The protein is diluted, the inward pull falls', 'Salt dissolves the capillaries', 'The heart stops', 'Red cells burst'], answer: 0, why: ['And the pressure rises as well.', 'No.', 'No.', 'With the right salt content they don’t.'] } },
        { kind: 'animate', title: 'The pump in your calf', visual: ValveSteps, steps: ['There’s hardly any pressure left in the leg veins.', 'When you walk, muscle squeezes the vein. Blood can only go **up**.', 'The valve below catches what wants to fall back.', 'If valves fail, blood pools and the vein widens: **varicose veins**.'] },
        { kind: 'teach', title: 'Bulge and narrow spot', text: ['**Aneurysm** (bulge): wide → slow → **higher** pressure on the wall → it widens more.', '**Stenosis** (narrow through plaque): fast → **low** pressure in it → behind it **whirls** that can be heard.', '**Careful:** blood isn’t an ideal fluid. Bernoulli compares two neighboring spots. The steady loss of pressure along the way comes from **friction** (Poiseuille).', '**Height:** standing, about 100 mm Hg more at your feet. That’s why the cuff goes at **heart level**.'], remember: 'Neighboring spots: Bernoulli. Long way: Poiseuille.' },
        { kind: 'match', title: 'Cause and effect', intro: 'Match them.', pairs: [['Too little albumin', 'Swelling'], ['Broken vein valves', 'Varicose veins'], ['Plaque', 'Fast, noisy flow'], ['Bulge in the aorta', 'Slow flow, more wall pressure']] },
        { kind: 'mnemonic', title: 'Bulge or narrow?', phrase: 'Wide is slow and pushes, tight is fast and whispers', parts: [{ cue: 'pushes', means: 'Aneurysm: higher pressure on the wall' }, { cue: 'whispers', means: 'Stenosis: a sound from whirls' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4B.2-3b', prompt: 'You measure blood pressure on an arm held up high. The value is', options: ['too low', 'too high', 'the same', 'negative'], answer: 0, why: ['The column of blood up to the arm costs ρgh.', 'That would be with the arm hanging down.', 'Height counts.', 'Not in an arm.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Circulation', sources: [], note: 'ΔP = Q · R.' },
    { id: 1, parent: 0, label: 'Pressure', sources: [], note: 'Falls all the way, most at arterioles.' },
    { id: 2, parent: 0, label: 'Speed', sources: [], note: 'Q / total area. Slowest in capillaries.' },
    { id: 3, parent: 0, label: 'Heart', sources: [], note: 'Rate × stroke volume. Loop area = work.' },
    { id: 4, parent: 1, label: 'Mean pressure', sources: [], note: 'Diastolic + ⅓ pulse pressure.' },
    { id: 5, parent: 0, label: 'Capillaries', sources: [], note: 'Pressure out, protein in.' },
    { id: 6, parent: 0, label: 'Veins', sources: [], note: 'Valves, muscles, most of the volume.' },
    { id: 7, parent: 0, label: 'Trouble', sources: [], note: 'Aneurysm, stenosis, edema.' },
  ],
  connections: [
    { code: '4B.1', label: 'Fluids', why: 'Continuity, Poiseuille and Bernoulli.' },
    { code: '3B.2', label: 'Circulatory system', why: 'The heart and blood as biology.' },
    { code: '4C.2', label: 'Circuit elements', why: 'Resistors in series and parallel.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'Osmotic pull of proteins.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4B.', 'Scope, key rules and typical values follow a point list made from your McGraw-Hill Chemical and Physical Foundations pp. 44–45, your fluids question set and your review sheets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Total areas, speeds between the listed values, lymph, albumin, valves, right-side pressure and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice; the tap model holds arterial pressure steady.'],
}
