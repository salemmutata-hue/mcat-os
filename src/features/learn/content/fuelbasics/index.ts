import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { JoinLab, LakeLab, MapSteps, StepTable, TaxiLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.1 Principles of bioenergetics: two short lessons that apply 5E.2 to metabolism. */
export const fuelbasics: LearnSubtopic = {
  code: '1D.1',
  hook: 'You are not a lake. You are a river that keeps its shape.',
  passages: [
    {
      id: 'steps',
      title: 'Three steps in a heart cell',
      text: ['A pathway turns A into D in three steps. For each, the standard free energy and the one with the real amounts in the cell were determined (Table 1).'],
      figure: () => h(StepTable),
    },
  ],
  lessons: [
    {
      id: '1D.1-1',
      title: 'A river, not a lake',
      emoji: '🏞️',
      blurb: 'Free energy, K and the steady state. A short refresher of 5E.',
      covers: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'The same river', emoji: '🏞️', text: ['You stand on a bridge. The river has looked the same for years. Yet **no drop** is the one from yesterday.', 'You’re like that. Most of your molecules are replaced, again and again. **You** stay.'] },
        { kind: 'explore', title: 'Jar or cell?', text: 'Let time run in both.', visual: () => h(LakeLab) },
        { kind: 'teach', title: 'Three rules from 5E', text: ['**1.** ΔG < 0: runs by itself. ΔG = **ΔH − TΔS**, so endothermic ones can run too.', '**2.** **ΔG°′ = −RT ln K′**: fixed. Each factor of 10 in K is about **5.9 kJ/mol** at 37 °C.', '**3.** **ΔG = ΔG°′ + RT ln Q**: depends on the amounts **now**.', 'If a product is taken away, Q falls and the step is pulled forward. That’s **Le Châtelier** in the cell.'], remember: 'The cell steers with amounts, not with K.' },
        { kind: 'check', question: { id: '1D.1-1a', prompt: 'What’s the difference between steady state and equilibrium?', options: ['In a steady state matter and energy flow through', 'In a steady state all rates are zero', 'At equilibrium ΔG is very negative', 'There’s none'], answer: 0, why: ['It costs energy to keep it up.', 'They run, balanced.', 'It’s zero.', 'It’s that between life and death.'] } },
        { kind: 'teach', title: 'Where control sits', text: ['Many steps are **near equilibrium** (ΔG about 0). They run both ways and simply follow along.', 'A few are **far from it** (ΔG very negative): practically **one-way**. Here the cell puts its **valves**.', 'For the way back it needs **another enzyme** there. You’ll meet this in gluconeogenesis.'], remember: 'Control sits where it goes steeply downhill.' },
        { kind: 'mnemonic', title: 'Equilibrium', phrase: 'Even is the end', parts: [{ cue: 'Even', means: 'Equilibrium: no net flow, ΔG = 0' }, { cue: 'the end', means: 'A cell at equilibrium is dead' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Quick check', intro: 'Match them.', pairs: [['ΔG = 0', 'Equilibrium'], ['Q far below K', 'Runs forward strongly'], ['Levels constant, matter flows', 'Steady state'], ['K = 1', 'ΔG°′ = 0']] },
        { kind: 'check', question: { id: '1D.1-1b', prompt: 'An enzyme for a step with ΔG ≈ 0 is doubled. The flow through the pathway', options: ['hardly changes', 'doubles', 'stops', 'turns around'], answer: 0, why: ['This step already keeps up. The bottleneck is elsewhere.', 'Only if it were the valve.', 'No reason.', 'An enzyme doesn’t turn anything around.'] } },
      ],
    },
    {
      id: '1D.1-2',
      title: 'Coins and taxis',
      emoji: '🚕',
      blurb: 'ATP, phosphate transfer and electron carriers at work.',
      covers: [9, 10, 11, 12, 13, 14, 15],
      slides: [
        { kind: 'story', title: 'A pocketful', emoji: '👛', text: ['All the ATP in your body weighs about **50 grams**. A small bar of chocolate.', 'But per day you use roughly **your own weight** in it!', 'That works only because each ATP is recharged **again and again**, around a thousand times a day.'] },
        { kind: 'animate', title: 'The big map', visual: MapSteps, steps: ['What you eat falls into three groups.', 'Digestion makes small pieces.', 'Three roads, **one** hub: acetyl-CoA. (Some amino acids join a bit later.)', 'The citric acid cycle takes out electrons. What’s left is CO₂, which you breathe out.', 'The electrons drive ATP making. You’ll walk through every road in 1D.3 to 1D.7.'] },
        { kind: 'explore', title: 'Pay for the climb', text: 'How steep a step can one ATP pull along?', visual: () => h(JoinLab) },
        { kind: 'teach', title: 'Phosphate goes down the ladder', text: ['Hydrolysis ΔG°′: **PEP −61.9**, **1,3-BPG −49.4**, creatine phosphate −43.1, **ATP −30.5**, glucose 6-phosphate −13.8.', '**Why does splitting ATP give so much?** The negative charges no longer **repel** each other, the products are better **stabilized by resonance**, and water surrounds them better.', 'Above ATP: can **make** ATP. Below: is **made with** ATP.', 'ATP sits in the **middle**. That’s why it can both take and give.'], remember: 'Above charges ADP, below gets charged by ATP.' },
        { kind: 'explore', title: 'Three taxis', text: 'Who carries electrons where?', visual: () => h(TaxiLab) },
        { kind: 'teach', title: 'Redox in one breath', text: ['Fuel is **oxidized**: it gives electrons. NAD⁺ or FAD is **reduced**.', 'Electrons fall to the higher **reduction potential**. O₂ (+0.82 V) lies at the bottom, NADH (−0.32 V) near the top.', '**ΔG°′ = −nFΔE°′**: for NADH to O₂ about **−220 kJ/mol**. Enough for several ATP.', '**Flavoproteins** hold FAD or FMN tight.'], remember: 'Burn: oxidize. Build: reduce.' },
        { kind: 'mnemonic', title: 'Reduced or oxidized', phrase: 'OIL RIG', parts: [{ cue: 'OIL', means: 'Oxidation Is Loss (of electrons)' }, { cue: 'RIG', means: 'Reduction Is Gain' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '1D.1-2a', prompt: 'Alcohol becomes an aldehyde, and NAD⁺ becomes NADH. Who is oxidized?', options: ['The alcohol', 'NAD⁺', 'Both', 'Nobody'], answer: 0, why: ['It loses electrons.', 'It gains them: reduced.', 'One gives, the other takes.', 'Electrons do move.'] } },
        { kind: 'check', question: { id: '1D.1-2b', prompt: 'A cell without mitochondria (red blood cell) needs NADPH. What for?', options: ['To keep its protection against oxidants reduced', 'For the respiratory chain', 'To make ATP directly', 'To carry oxygen'], answer: 0, why: ['It keeps glutathione ready. More in 1D.3.', 'It has none.', 'NADPH doesn’t do this.', 'Hemoglobin does this.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Energy basics', sources: [], note: 'The rules of the game.' },
    { id: 1, parent: 0, label: 'Steady state', sources: [], note: 'Flow with constant levels.' },
    { id: 2, parent: 0, label: 'ΔG', sources: [], note: 'ΔG°′ + RT ln Q.' },
    { id: 3, parent: 2, label: 'Valves', sources: [], note: 'Far from equilibrium.' },
    { id: 4, parent: 0, label: 'ATP', sources: [], note: 'In the middle of the ladder.' },
    { id: 5, parent: 0, label: 'Carriers', sources: [], note: 'NADH burns, NADPH builds.' },
  ],
  connections: [
    { code: '5E.2', label: 'Bioenergetics', why: 'The full lessons on ΔG, ATP and redox.' },
    { code: '5E.4', label: 'Equilibrium', why: 'K, Q and Le Châtelier.' },
    { code: '1D.4', label: 'Regulation', why: 'Where the valves sit.' },
    { code: '1D.7', label: 'Oxidative phosphorylation', why: 'Where the electrons end up.' },
    { code: '4C.4', label: 'Electrochemistry', why: 'ΔG = −nFE.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'Scope and key rules follow a point list made from your metabolism class slides (chapters 15 and 16), your question set on metabolic reactions and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The ATP turnover per day and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The tanks are a simple picture, and the passage data are made up for practice.'],
}
