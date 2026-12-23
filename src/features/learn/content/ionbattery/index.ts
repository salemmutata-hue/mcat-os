import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ConcLab } from '../electrochem/visuals'
import { ChannelTable, IonLab, LeakSteps, MixLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3A.3 Electrochemistry: two lessons. The cells themselves are taught in 4C.4. */
export const ionBattery: LearnSubtopic = {
  code: '3A.3',
  hook: 'Your membrane holds a tenth of a volt. Across a wall that thin, this is as strong as a thunderstorm.',
  passages: [
    {
      id: 'channel',
      title: 'Whose door is this?',
      text: ['Researchers find a new channel protein and put it into cells that have no other open channels. They want to know which ion it lets through.', 'For each bath they look for the voltage at which no current flows through the channel (Table 1). At this voltage the ion that passes is in balance.'],
      figure: () => h(ChannelTable),
    },
  ],
  lessons: [
    {
      id: '3A.3-1',
      title: 'Voltage from a difference',
      emoji: '⚖️',
      blurb: 'The concentration cell, in short.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Two crowded trains', emoji: '🚇', text: ['Two trains stand side by side. One is packed, the other nearly empty. Open the doors, and people move over by themselves, until both are equally full.', 'If every person carried an electron in their pocket, you could light a lamp with that. This is a **concentration cell**. You built one in **4C.4**.'] },
        { kind: 'teach', title: 'Recap', text: ['The **same** metal and the **same** ion on both sides, only in different amounts. So **E° = 0**.', '• **dilute** side: metal **dissolves**, electrons are left over. **Anode**.', '• **concentrated** side: ions take electrons and settle. **Cathode**.', '• electrons run through the wire from **dilute to concentrated**', '• it stops when both are **equal**', '**Nernst at 25 °C:** E = (0.059 V ÷ n) × log(concentrated ÷ dilute)'], remember: 'Dilute dissolves.' },
        { kind: 'explore', title: 'Try it again', text: 'Make both sides equal. Then swap them. What happens to the arrows?', visual: () => h(ConcLab) },
        { kind: 'check', question: { id: '3A.3-1a', prompt: 'Two zinc electrodes stand in 1 M and 0.1 M Zn²⁺. Which electrode gets thinner?', options: ['The one in 0.1 M', 'The one in 1 M', 'Both', 'Neither'], answer: 0, why: ['Zinc dissolves there, which brings the dilute side up.', 'Zinc settles there, so it gets thicker.', 'One gives, one takes.', 'The concentrations differ, so the cell runs.'] } },
        { kind: 'teach', title: 'From the jar to the cell', text: ['Your membrane is the same machine, only without metal:', '• jar 1 and jar 2: **outside** and **inside**', '• instead of electrons in a wire, the **ions themselves** move through channels', '• the **voltage** is what stops them', 'Same idea, same equation. At **37 °C** the factor is about **61.5 mV** instead of 59. For mental math take **60**.'], remember: 'A leaky membrane is a concentration cell.' },
        { kind: 'mnemonic', title: 'Direction', phrase: 'Electrons go where the crowd is', parts: [{ cue: 'Crowd', means: 'The concentrated side uses up its ions with them' }, { cue: 'Until', means: 'Both sides are equally crowded' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Jar and cell', intro: 'What corresponds to what?', pairs: [['Two jars', 'Outside and inside'], ['Salt bridge and wire', 'Channels in the membrane'], ['Both sides equal', 'No voltage']] },
        { kind: 'check', question: { id: '3A.3-1b', prompt: 'You dilute the already dilute side of a concentration cell further by a factor of ten. What happens to the voltage?', options: ['It rises', 'It falls', 'It stays the same', 'It changes sign'], answer: 0, why: ['A larger ratio, a larger logarithm.', 'The ratio has grown.', 'E° is 0, but E depends on the ratio.', 'The dilute side is still the dilute one.'] } },
      ],
    },
    {
      id: '3A.3-2',
      title: 'The battery in every cell',
      emoji: '🔋',
      blurb: 'Nernst at the membrane, for four ions.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The dog on the leash', emoji: '🐕', text: ['A dog wants to run out into the park. The farther it goes, the harder the leash pulls. At some point pull and wish are equal, and the dog stands still.', 'K⁺ in your cells is this dog. The park is the outside with little K⁺. The leash is the **voltage**.'] },
        { kind: 'animate', title: 'How the voltage arises', visual: LeakSteps, steps: ['Inside there is 35 times as much K⁺ as outside. As long as no door is open, nothing happens. (The negative partners of K⁺ aren’t drawn.)', 'Now a door only for K⁺. It flows **out**, down its gradient.', 'Every K⁺ takes a plus along and leaves a **minus** behind. The inside becomes negative and pulls K⁺ back.', 'At about **−90 mV** both are equal: as many go in as out. This is the **balance voltage** (equilibrium potential). For this only a **tiny** number had to move.'] },
        { kind: 'teach', title: 'The Nernst equation', text: ['**E = (60 mV ÷ z) × log(outside ÷ inside)**', 'E is always the voltage of the **inside** against the outside. z is the charge **with its sign**.', '**K⁺:** 4 outside, 140 inside. log(4 ÷ 140) = −1.54. E ≈ **−95 mV**', '**Na⁺:** 145 outside, 12 inside. log(12.1) = 1.08. E ≈ **+67 mV**', '(Computed with 61.5. Books round to −90 and +60.)', '**Shortcut:** each factor of **ten** is 60 mV, each factor of **two** 18 mV.'], remember: 'Only the ratio counts.' },
        { kind: 'explore', title: 'Four ions', text: 'What does one doubling do? Why is Cl⁻ the other way around?', visual: () => h(IonLab) },
        { kind: 'check', question: { id: '3A.3-2a', prompt: 'K⁺ is 1.4 mM outside and 140 mM inside. What is its balance voltage (60 mV per factor of ten)?', options: ['−120 mV', '+120 mV', '−60 mV', '−180 mV'], answer: 0, why: ['A factor of 100: two times 60, negative.', 'It wants out, so a negative inside stops it.', 'That is a factor of ten.', 'That is a factor of 1000.'] } },
        { kind: 'teach', title: 'Many doors, one voltage', text: ['A real membrane lets several ions through. Each pulls toward **its own** value. The voltage is a **weighted mean**: whoever has the most open doors has the most say.', '• **rest:** many K⁺ doors, few Na⁺ doors: **−70 mV**', '• **peak of a spike:** many Na⁺ doors: **+35 mV**', 'The equation for this carries the names **Goldman, Hodgkin and Katz**. You don’t have to calculate with it, but you should know the idea. In it Cl⁻ stands **upside down** (inside over outside), because its charge is minus.'], remember: 'Open doors have votes.' },
        { kind: 'explore', title: 'Open the Na⁺ doors', text: 'Slide from rest to the peak of a spike. What doesn’t change at all?', visual: () => h(MixLab) },
        { kind: 'mnemonic', title: 'Sign check', phrase: 'Plus wants OUT, inside goes MINUS', parts: [{ cue: 'Plus out', means: 'K⁺: more inside, so E is negative' }, { cue: 'Plus in', means: 'Na⁺, Ca²⁺: more outside, so E is positive' }, { cue: 'Minus in', means: 'Cl⁻: more outside, but E is negative' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who sits where?', intro: 'Match ion and balance voltage.', pairs: [['K⁺', 'About −90 mV'], ['Na⁺', 'About +60 mV'], ['Ca²⁺', 'Above +100 mV'], ['Equal on both sides', '0 mV']] },
        { kind: 'check', question: { id: '3A.3-2b', prompt: 'A cell is at rest at −70 mV. Which ion has the strongest urge to get in when its channel opens?', options: ['Ca²⁺', 'K⁺', 'Cl⁻, with a balance at −65 mV', 'All the same'], answer: 0, why: ['It is the farthest from its balance, about 190 mV, and carries two charges.', 'It wants out.', 'It is almost at its balance.', 'The distance to the balance differs.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Voltage from a gradient', sources: [], note: 'Different amounts, no different metals.' },
    { id: 1, parent: 0, label: 'Concentration cell', sources: [], note: 'E° = 0. Dilute dissolves.' },
    { id: 2, parent: 0, label: 'Nernst', sources: [], note: '60 mV ÷ z per factor of ten.' },
    { id: 3, parent: 2, label: 'K⁺', sources: [], note: '−90 mV' },
    { id: 4, parent: 2, label: 'Na⁺', sources: [], note: '+60 mV' },
    { id: 5, parent: 2, label: 'Cl⁻', sources: [], note: 'Minus charge, sign flips.' },
    { id: 6, parent: 0, label: 'Real membrane', sources: [], note: 'Weighted by open doors.' },
  ],
  connections: [
    { code: '4C.4', label: 'Electrochemistry', why: 'All cells in full.' },
    { code: '4C.5', label: 'Nerve cell as a circuit', why: 'Rest and spike.' },
    { code: '3A.2', label: 'Nerve cell', why: 'Who opens the doors.' },
    { code: '2A.1', label: 'Plasma membrane', why: 'The pump that builds the gradients.' },
    { code: '5E.3', label: 'Thermodynamics', why: 'Free energy of a gradient.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3A.', 'Scope and key rules follow a point list made from your books: Examkrackers Inorganic Chemistry p. 120, McGraw-Hill Chemical and Physical Foundations p. 73, your solutions question set and Kaplan Biology 2026-27 pp. 247–250. UWorld Biochemistry pp. 108–111 adds the factor 61.5 mV at body temperature. The finished lessons were compared with them, and every answer key was worked by hand.', 'The values for Cl⁻ and Ca²⁺, high blood potassium and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The balance voltages are computed and checked by automated tests.'],
}
