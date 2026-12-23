import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AirSteps, BubbleLab, ChestLab, DriveSteps, GasTable, JobLab, SpiroLab, SwapLab, VentLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.1 Respiratory system: four lessons, in teaching order. */
export const breathing: LearnSubtopic = {
  code: '3B.1',
  hook: 'Unfolded, your lungs would cover about a tennis court, by some estimates. They’re folded into your chest.',
  passages: [
    {
      id: 'gas',
      title: 'What makes you breathe?',
      text: ['Ten volunteers at rest breathe five gas mixtures through a mask, each for a few minutes, without knowing which one. Nitrogen makes up the rest. A device measures how much air they move per minute (Table 1).'],
      figure: () => h(GasTable),
    },
  ],
  lessons: [
    {
      id: '3B.1-1',
      title: 'A breath goes in',
      emoji: '👃',
      blurb: 'The way from the nose to the alveolus, with filter and heater.',
      covers: [0, 1, 2, 3, 7, 8],
      slides: [
        { kind: 'story', title: 'Air conditioning', emoji: '🌬️', text: ['It’s freezing outside and dust is flying. A second later the same air is in your lungs: **37 °C, moist, and clean**.', 'No air conditioner in the world does that so fast. Yours sits in the middle of your face.'] },
        { kind: 'animate', title: 'The way down', visual: AirSteps, steps: ['**Nose:** hairs catch the coarse stuff, warm capillaries heat, mucus moistens.', '**Pharynx**, then **larynx** with the epiglottis as the lid.', '**Trachea** and **bronchi**: rings of cartilage.', '**Bronchioles:** no cartilage, but smooth muscle that sets the width.', '**Alveoli:** about 300 million sacs. Only here (and in the last bronchioles) is gas traded.'] },
        { kind: 'explore', title: 'Whose job is it?', text: 'Five jobs.', visual: () => h(JobLab) },
        { kind: 'teach', title: 'Four jobs of the lungs', text: ['**Trading gas:** O₂ in, CO₂ out.', '**pH:** via CO₂ (lesson 4).', '**Heat and water:** capillaries in nose and trachea warm the air going in. Moist air carries heat out. A dog without sweat glands in its fur **pants**: evaporation cools.', '**Protection:** the **mucus-cilia escalator** carries dirt up to the throat, where you swallow it. In the alveoli **macrophages** eat what gets through.'], remember: 'Smoke paralyzes the cilia: that’s why smokers cough.' },
        { kind: 'mnemonic', title: 'The order', phrase: 'Never Put Large Trucks By Baby Animals', parts: [{ cue: 'Never', means: 'Nose' }, { cue: 'Put', means: 'Pharynx' }, { cue: 'Large', means: 'Larynx' }, { cue: 'Trucks', means: 'Trachea' }, { cue: 'By', means: 'Bronchi' }, { cue: 'Baby', means: 'Bronchioles' }, { cue: 'Animals', means: 'Alveoli' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.1-1a', prompt: 'In cystic fibrosis the mucus is thick and the cilia can’t move it. What follows?', options: ['Frequent lung infections', 'The cartilage dissolves', 'The nose stops warming', 'More alveoli form'], answer: 0, why: ['Germs stay where they landed.', 'It has nothing to do with mucus.', 'That’s the capillaries.', 'No.'] } },
      ],
    },
    {
      id: '3B.1-2',
      title: 'How the air gets in',
      emoji: '🎈',
      blurb: 'Diaphragm, pressure, surface tension and volumes.',
      covers: [4, 5, 6],
      slides: [
        { kind: 'story', title: 'The syringe', emoji: '💉', text: ['Pull the plunger back on an empty syringe: air rushes in. Did you **suck** it in? No. You made **room**, and the air outside pushed it in.', 'Your diaphragm is the plunger.'] },
        { kind: 'explore', title: 'Pull the plunger', text: 'Watch volume and pressure.', visual: () => h(ChestLab) },
        { kind: 'teach', title: 'Six steps in, one step out', text: ['1. Diaphragm contracts and drops, outer **intercostals** lift the ribs.', '2. The chest gets bigger. 3. **Pleural pressure** falls further.', '4. The lungs are pulled along. 5. **Alveolar pressure** falls below that outside. 6. Air flows in.', '**Out, at rest:** just relax. The elastic lung pulls itself together. **Forced:** inner intercostals and abdominal muscles.'], remember: 'In is work. Out is letting go.' },
        { kind: 'explore', title: 'Why small bubbles don’t collapse', text: 'Two alveoli, connected.', visual: () => h(BubbleLab) },
        { kind: 'explore', title: 'Reading a spirogram', text: 'Tap each volume.', visual: () => h(SpiroLab), lab: { id: 'respiratory', label: 'Respiratory' } },
        { kind: 'mnemonic', title: 'Vital capacity', phrase: 'TIE a knot: Tidal, Inspiratory reserve, Expiratory reserve', parts: [{ cue: 'T', means: 'Tidal: 0.5 L' }, { cue: 'I', means: 'Inspiratory reserve: about 3 L' }, { cue: 'E', means: 'Expiratory reserve: about 1.2 L' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.1-2a', prompt: 'At the end of a normal breath in, just before you breathe out, the pressure in the alveoli is', options: ['equal to that outside', 'far below that outside', 'far above that outside', 'zero, a vacuum'], answer: 0, why: ['No flow, no difference.', 'Then air would still flow in.', 'Then it would already flow out.', 'There’s never a vacuum.'] } },
      ],
    },
    {
      id: '3B.1-3',
      title: 'The swap at the alveolus',
      emoji: '🔁',
      blurb: 'Partial pressures, diffusion and Henry’s law.',
      covers: [9, 10, 11],
      slides: [
        { kind: 'story', title: 'Revolving door', emoji: '🚪', text: ['At the theater door those coming out meet those going in. Nobody tells them where to go. Everyone moves from where it’s **crowded** to where there’s **room**.', 'O₂ and CO₂ use the same door, in opposite directions.'] },
        { kind: 'explore', title: 'At the door', text: 'Lung, muscle, and up the mountain.', visual: () => h(SwapLab) },
        { kind: 'teach', title: 'What makes it fast', text: ['**Large surface**, **thin wall** (two flat cells), **steep gradient**, **moist** film.', 'Emphysema takes the surface. Pneumonia and fluid thicken the way. Altitude flattens the gradient.', 'It’s all **diffusion**. No pump, no ATP.'], remember: 'Large, thin, steep, moist.' },
        { kind: 'teach', title: 'Henry’s law', text: ['**Dissolved gas = constant × partial pressure** above the liquid.', 'Open a soda: pressure gone, CO₂ bubbles out. A diver who comes up too fast: N₂ bubbles out in the blood, the **bends**.', 'At 100 mm Hg only about 0.3 mL O₂ dissolves in 100 mL of blood. That’s why you need **hemoglobin** (**3B.2**).', '**Partial pressure** = share × total pressure: 0.21 × 760 = 160 mm Hg.'], remember: 'More pressure, more dissolved.' },
        { kind: 'mnemonic', title: 'Henry', phrase: 'Henry’s soda: Higher pressure Holds more', parts: [{ cue: 'Higher pressure', means: 'Partial pressure above the liquid' }, { cue: 'Holds more', means: 'More gas dissolved' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.1-3a', prompt: 'Why is breathing hard on Mount Everest although 21% of the air is still O₂?', options: ['Total pressure is lower, so is the partial pressure of O₂', 'The lungs are smaller up there', 'CO₂ displaces the O₂', 'Hemoglobin freezes'], answer: 0, why: ['21% of little is little.', 'They stay the same.', 'There’s hardly any in the air.', 'It stays at body temperature.'] } },
      ],
    },
    {
      id: '3B.1-4',
      title: 'Who tells you to breathe?',
      emoji: '🧭',
      blurb: 'CO₂, pH and the brainstem.',
      covers: [12, 13, 14],
      slides: [
        { kind: 'story', title: 'Hold your breath', emoji: '🤿', text: ['Hold your breath. After half a minute it presses, after a minute you **must**. Yet your blood still has plenty of O₂!', 'What tortures you is the **CO₂** you haven’t got rid of. That’s why hyperventilating before diving is deadly: the alarm goes off too late.'] },
        { kind: 'animate', title: 'The control loop', visual: DriveSteps, steps: ['Muscles make CO₂.', 'CO₂ crosses into the brain fluid and becomes **H⁺**.', '**Central chemoreceptors** in the **medulla** measure it.', 'Signal through the **phrenic nerve** to the diaphragm.', 'More air, less CO₂: **negative feedback**.'] },
        { kind: 'explore', title: 'Breathing sets the pH', text: 'Too much, too little.', visual: () => h(VentLab) },
        { kind: 'teach', title: 'Lung and kidney', text: ['**Too little breath:** CO₂ up, pH down: **respiratory acidosis**. **Too much:** alkalosis.', 'With metabolic acidosis the lung helps within **minutes**, the kidney (**3B.6**) over **days**.', '**Peripheral chemoreceptors** in the aorta and carotids: H⁺, CO₂, and O₂ below about **60 mm Hg**.', 'You can **override** it at will (cortex), but not for long.'], remember: 'CO₂ is the boss, O₂ the emergency alarm.' },
        { kind: 'mnemonic', title: 'Which way does the pH go?', phrase: 'ROME: Respiratory Opposite, Metabolic Equal', parts: [{ cue: 'Respiratory Opposite', means: 'CO₂ up, pH down (and the reverse)' }, { cue: 'Metabolic Equal', means: 'HCO₃⁻ down, pH down (and the reverse)' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.1-4a', prompt: 'An opioid overdose slows breathing. What does the blood look like?', options: ['High CO₂, low pH', 'Low CO₂, high pH', 'High O₂, high pH', 'Low CO₂, low pH'], answer: 0, why: ['Respiratory acidosis.', 'That’s hyperventilation.', 'O₂ falls.', 'That would be metabolic acidosis with compensation.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Breathing', sources: [], note: 'O₂ in, CO₂ out, pH steady.' },
    { id: 1, parent: 0, label: 'Airways', sources: [], note: 'Filter, warm, moisten.' },
    { id: 2, parent: 0, label: 'Mechanics', sources: [], note: 'More room, less pressure, air flows in.' },
    { id: 3, parent: 2, label: 'Surfactant', sources: [], note: 'Keeps small alveoli open.' },
    { id: 4, parent: 0, label: 'Exchange', sources: [], note: 'Diffusion down partial pressures.' },
    { id: 5, parent: 4, label: 'Henry', sources: [], note: 'More pressure, more dissolved.' },
    { id: 6, parent: 0, label: 'Control', sources: [], note: 'CO₂ as H⁺, measured in the medulla.' },
  ],
  connections: [
    { code: '4B.3', label: 'Gas phase', why: 'Boyle and partial pressures.' },
    { code: '3B.2', label: 'Circulatory system', why: 'The blood picks up the O₂.' },
    { code: '5A.1', label: 'Acid-base equilibria', why: 'The bicarbonate buffer.' },
    { code: '3B.6', label: 'Excretory system', why: 'Partner in keeping the pH.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your Princeton and UWorld biology books, your circulation and respiration answers and your class slides. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Tissue pressures, the number of alveoli and the size of the lungs, how surfactant evens out the bubbles, when it’s made, the solubility numbers and the everyday stories are general reference knowledge. Volumes and pressures are typical examples.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
