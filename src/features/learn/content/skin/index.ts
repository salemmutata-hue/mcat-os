import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { LayerLab, PartLab, RoomTable, ThermoLab, TripSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.11 Skin system: two lessons, in teaching order. */
export const skin: LearnSubtopic = {
  code: '3B.11',
  hook: 'Almost everything other people see of you is dead. And it was alive a month ago.',
  passages: [
    {
      id: 'room',
      title: 'Dry heat, damp heat',
      text: ['Cyclists pedal for half an hour at 38 °C, always at the same power: in dry air, in humid air, and in humid air with a fan. The team weighs how much they sweat and how much of it drips off onto the floor, and measures the core temperature (Table 1).'],
      figure: () => h(RoomTable),
    },
  ],
  lessons: [
    {
      id: '3B.11-1',
      title: 'A wall that renews itself',
      emoji: '🧱',
      blurb: 'Layers, cells, and protection.',
      covers: [0, 1, 2, 8, 9, 10],
      slides: [
        { kind: 'story', title: 'Dust on the shelf', emoji: '🧹', text: ['Run a finger over a shelf. Part of that dust is **you**: thousands of skin cells a minute.', 'Your skin is a wall that **sheds** its outer bricks and lays new ones from below. Germs that have settled on it fall off as well.'] },
        { kind: 'explore', title: 'Three layers', text: 'Tap through them.', visual: () => h(LayerLab) },
        { kind: 'animate', title: 'The last trip of a cell', visual: TripSteps, steps: ['**Stratum basale:** stem cells make **keratinocytes**. Fed by the dermis below.', '**Spinosum:** strong together by **desmosomes**.', '**Granulosum:** loses its nucleus, fills with **keratin**.', '**Lucidum:** only in thick skin.', '**Corneum:** after about four weeks: a dead scale in a mortar of fats. **Waterproof.**'] },
        { kind: 'explore', title: 'Who works there?', text: 'Six parts.', visual: () => h(PartLab) },
        { kind: 'teach', title: 'Protection', text: ['Against **rubbing:** the horny layer, and **calluses** where it’s needed. **Nails** protect fingertips, **hair** the head.', 'Against **germs:** dry, slightly acidic, oily, always flaking. Behind it immune cells.', 'Against **UV:** melanin. Against **water loss:** keratin and fats, so you don’t dry out, nor swell up in the bath.', 'And it makes **vitamin D** with the help of UV.'], remember: 'The first line of the immune system (3B.4).' },
        { kind: 'mnemonic', title: 'Five layers from the outside', phrase: 'Come, Let’s Get Sun Burned', parts: [{ cue: 'Come', means: 'Corneum' }, { cue: 'Let’s', means: 'Lucidum' }, { cue: 'Get', means: 'Granulosum' }, { cue: 'Sun', means: 'Spinosum' }, { cue: 'Burned', means: 'Basale' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '3B.11-1a', prompt: 'Why does a tattoo stay even though the skin constantly renews itself?', options: ['The ink lies in the dermis, not in the epidermis', 'Ink stops cell division', 'Dead cells hold the ink', 'The ink is keratin'], answer: 0, why: ['Only the epidermis is shed.', 'No.', 'They’d take it with them in four weeks.', 'No.'] } },
      ],
    },
    {
      id: '3B.11-2',
      title: 'Thermostat',
      emoji: '🌡️',
      blurb: 'Vessels, sweat, hair, fat, and the hormones behind them.',
      covers: [3, 4, 5, 6, 7, 11],
      slides: [
        { kind: 'story', title: 'From sauna to snow', emoji: '🧖', text: ['Outside −10 °C, in the sauna 90 °C. And you? **37 °C**, all the time.', 'It’s mostly your **skin** that manages that: it’s the radiator, the air conditioning and the jacket.'] },
        { kind: 'explore', title: 'Turn the temperature', text: 'From −5 to 42 °C.', visual: () => h(ThermoLab) },
        { kind: 'teach', title: 'The tools', text: ['**Arterioles:** wide gives heat away, narrow saves it.', '**Sweat glands:** evaporation. The only way when it’s hotter outside than you are.', '**Arrector pili:** tiny smooth muscles raise hair. In animals a warm air layer, in us goose bumps.', '**Fat** in the hypodermis: insulates.', '**Shivering:** muscles as a heater (**3B.8**).'], remember: 'Hot: open up and get wet. Cold: close and shake.' },
        { kind: 'teach', title: 'Who gives the orders?', text: ['The **hypothalamus** is the thermostat. In a **fever** it’s set higher: so you’re cold although you’re hot.', 'The **sympathetic** nerves reach vessels (**norepinephrine** narrows them), hair muscles, and sweat glands (**acetylcholine** starts them).', '**Hormones:** epinephrine narrows skin vessels (pale with fright). **Aldosterone** saves salt in sweat. **Sex hormones** drive sebum and body hair. **MSH** makes melanin. **Thyroid** hormone sets the basic heat.', 'Sweat is salty: whoever sweats a lot loses **water and salt**, and a little urea. The main regulators of both are the **kidneys** (**3B.6**).'], remember: 'Hypothalamus sets, sympathetic does.' },
        { kind: 'match', title: 'Situation and answer', intro: 'Pair them.', pairs: [['Red head in the sauna', 'Arterioles wide'], ['White fingers in snow', 'Arterioles narrow'], ['Goose bumps', 'Arrector pili pull'], ['Wet forehead', 'Evaporation cools']] },
        { kind: 'mnemonic', title: 'Hot or cold', phrase: 'Dilate to Dump heat, Constrict to Conserve it', parts: [{ cue: 'Dump', means: 'Wide vessels: heat goes outside' }, { cue: 'Conserve', means: 'Narrow vessels: heat stays inside' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.11-2a', prompt: 'It’s 40 °C outside. Which way can the body still lose heat?', options: ['Only by evaporating sweat', 'By radiating from wide vessels alone', 'By shivering', 'By goose bumps'], answer: 0, why: ['Everything else now carries heat INTO the body.', 'Heat flows from hot to cold: inward.', 'That makes heat.', 'That holds heat.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Skin', sources: [], note: 'Wall and thermostat.' },
    { id: 1, parent: 0, label: 'Layers', sources: [], note: 'Epidermis, dermis, hypodermis.' },
    { id: 2, parent: 1, label: 'Horny layer', sources: [], note: 'Dead, waterproof, sheds.' },
    { id: 3, parent: 0, label: 'Protection', sources: [], note: 'Rubbing, germs, UV, water loss.' },
    { id: 4, parent: 0, label: 'Temperature', sources: [], note: 'Vessels, sweat, hair, fat.' },
    { id: 5, parent: 4, label: 'Orders', sources: [], note: 'Hypothalamus, sympathetic, hormones.' },
  ],
  connections: [
    { code: '3B.4', label: 'Immune system', why: 'The first line.' },
    { code: '3B.2', label: 'Circulatory system', why: 'Heat travels with blood.' },
    { code: '5E.3', label: 'Thermochemistry', why: 'Why evaporation takes heat.' },
    { code: '2A.4', label: 'Tissues', why: 'Epithelium and desmosomes.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your immune and skin answers and your Princeton and UWorld biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Four weeks of renewal, heat per liter of sweat, tattoos, alcohol in the cold and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
