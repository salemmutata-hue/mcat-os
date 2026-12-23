import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AppraiseLab, AxisSteps, CopeLab, NoiseTable, GasLab, SpotLab, StressorLab, WaveLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6C.2 Stress: three lessons, in teaching order. */
export const stress: LearnSubtopic = {
  code: '6C.2',
  hook: 'Your body has a superb emergency plan for lions. It uses it for emails, too.',
  passages: [
    {
      id: 'noise',
      title: 'The button nobody pressed',
      text: ['Adults correct a text for 25 minutes, some in quiet, others with loud bursts of noise at irregular times. Half of those with noise have a button next to them that would stop it, but they’re asked to press it only if they have to. Nobody presses it. Afterwards, in quiet, all of them get a puzzle that can’t be solved, and the team counts how often they try (Table 1).'],
      figure: () => h(NoiseTable),
    },
  ],
  lessons: [
    {
      id: '6C.2-1',
      title: 'It’s not the lion',
      emoji: '🦁',
      blurb: 'Stressors, stress, and two questions in your head.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'On the ten-meter board', emoji: '🏊', text: ['Two people stand up there. One thinks: “**At last!**” The other: “**I’m going to die.**”', 'Same height, same water. The stress isn’t in the board. It’s in the **answer** to it.'] },
        { kind: 'teach', title: 'Two words', text: ['**Stressor:** the event from outside (or inside).', '**Stress:** what happens when you judge it and your body answers.', 'A stressful event can be judged in three ways: as **harm** (it has already happened), as a **threat** (it’s still to come), or as a **challenge** (I can grow with it).', '**Distress** harms. **Eustress** drives you on: butterflies before a performance.'], remember: 'Stressor knocks. Stress is how you open the door.' },
        { kind: 'explore', title: 'Two questions', text: 'Richard Lazarus: appraisal. Answer them.', visual: () => h(AppraiseLab) },
        { kind: 'explore', title: 'Which kind?', text: 'Six stressors.', visual: () => h(StressorLab) },
        { kind: 'mnemonic', title: 'Two appraisals', phrase: 'Primary: is it a PROBLEM? Secondary: do I have SUPPLIES?', parts: [{ cue: 'PROBLEM', means: 'Primary: irrelevant, good, or a threat' }, { cue: 'SUPPLIES', means: 'Secondary: time, skill, help' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6C.2-1a', prompt: '“This exam matters, but I’ve practiced a lot and can do it.” Which appraisal results?', options: ['Primary: a risk. Secondary: enough resources', 'Primary: irrelevant', 'Primary: a risk. Secondary: too few resources', 'Only a secondary one'], answer: 0, why: ['A challenge.', 'It matters.', 'They’ve practiced.', 'Without the first the second isn’t asked.'] } },
      ],
    },
    {
      id: '6C.2-2',
      title: 'Two waves',
      emoji: '🌊',
      blurb: 'What the body does: in seconds, in hours, in months.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'Fire brigade and food trucks', emoji: '🚒', text: ['When there’s a fire the **fire brigade** is there in minutes, sirens on. If it lasts longer, **food trucks** come and supply everyone.', 'Your body has both. The brigade is called epinephrine, the truck cortisol.'] },
        { kind: 'animate', title: 'Two ways to the adrenal gland', visual: AxisSteps, steps: ['**Fast:** a sympathetic nerve reaches the adrenal **medulla**: **epinephrine**, with some **norepinephrine**.', '**Slow:** the hypothalamus sends **CRH**.', 'The anterior pituitary sends **ACTH**.', 'The adrenal **cortex** releases **cortisol**: sugar, fat, less inflammation. (Glucagon helps with the sugar.)', '**Negative feedback:** cortisol brakes both levels above it.'] },
        { kind: 'explore', title: 'Two waves', text: 'Move through two hours.', visual: () => h(WaveLab) },
        { kind: 'explore', title: 'And if it never stops?', text: 'Hans Selye: general adaptation syndrome.', visual: () => h(GasLab) },
        { kind: 'explore', title: 'Ten minutes or ten months', text: 'The same response, helpful and harmful.', visual: () => h(SpotLab) },
        { kind: 'mnemonic', title: 'Three stages', phrase: 'ARE you stressed?', parts: [{ cue: 'A', means: 'Alarm' }, { cue: 'R', means: 'Resistance' }, { cue: 'E', means: 'Exhaustion' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '6C.2-2a', prompt: 'A tumor in the anterior pituitary makes ACTH without a break. What about CRH?', options: ['It’s low', 'It’s high', 'It’s normal', 'It isn’t made in the brain'], answer: 0, why: ['Cortisol is high and brakes the hypothalamus.', 'For that cortisol would have to be low.', 'The feedback pushes it down.', 'In the hypothalamus.'] } },
      ],
    },
    {
      id: '6C.2-3',
      title: 'What stress does to you, and you to it',
      emoji: '🧘',
      blurb: 'Thinking, feeling, acting, and what really helps.',
      covers: [3, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'A glass of water', emoji: '🥛', text: ['How heavy is a glass of water? After a minute: nothing. After an hour your arm hurts. After a day it’s numb.', 'The glass hasn’t become heavier. What counts is **how long** you hold it. So: **put it down** now and then.'] },
        { kind: 'teach', title: 'Head, heart, hands', text: ['**Thinking:** a little stress sharpens. A lot narrows attention, takes up working memory, and blocks recall.', '**Emotional:** irritable, anxious, empty, up to **depression**. Without control: **learned helplessness** (**8A.1**, **7C.2**). After a trauma sometimes PTSD.', '**Behavioral:** sleeping badly, eating too much or too little, withdrawing, smoking, drinking.', '**Burnout:** exhausted, cynical, “nothing helps”.'], remember: 'If it lasts for weeks, get help. That’s strength, not weakness.' },
        { kind: 'teach', title: 'What protects', text: ['**Control:** “What I do can change something” (**internal locus of control**).', '**People:** social support is one of the strongest shields. **Tend and befriend:** caring for each other, linked to oxytocin.', '**Exercise, sleep, relaxation, meditation, faith and meaning, optimism.**', '**Type A** (driven, impatient, hostile) had more heart attacks in early studies. Later work points mainly to the **hostility**. **Type B** is calmer.', '**Resilience:** getting back up after a blow. It can be practiced, as can **mindfulness**: noticing the moment without judging.'], remember: 'Move, breathe, talk, believe in something.' },
        { kind: 'explore', title: 'Cause or feeling?', text: 'Six ways to cope.', visual: () => h(CopeLab) },
        { kind: 'match', title: 'First ask: can I change it?', intro: 'Pair the burden and a sensible first step.', pairs: [['Too many tasks', 'Sort them, hand some over'], ['A death', 'Grieve with others'], ['A noisy neighbor', 'Talk to them'], ['Waiting for a result', 'Walk, breathe, distract yourself']] },
        { kind: 'mnemonic', title: 'Two kinds of coping', phrase: 'Problem: FIX it. Emotion: FEEL better with it.', parts: [{ cue: 'FIX', means: 'Problem-focused: change the cause' }, { cue: 'FEEL', means: 'Emotion-focused: change the feeling' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6C.2-3a', prompt: 'Two groups in a nursing home: one chooses its own plants and looks after them, for the other the staff does it. Which protective factor differs?', options: ['A sense of control', 'Genes', 'The number of plants', 'Type A behavior'], answer: 0, why: ['Even small choices of one’s own do good.', 'Not changed.', 'Not said.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Stress', sources: [], note: 'A stressor, judged and answered.' },
    { id: 1, parent: 0, label: 'Appraisal', sources: [], note: 'A problem? Do I have supplies?' },
    { id: 2, parent: 0, label: 'Body', sources: [], note: 'Epinephrine fast, cortisol slow.' },
    { id: 3, parent: 2, label: 'Three stages', sources: [], note: 'Alarm, resistance, exhaustion.' },
    { id: 4, parent: 0, label: 'Consequences', sources: [], note: 'Head, heart, hands.' },
    { id: 5, parent: 0, label: 'Coping', sources: [], note: 'Fix it, or feel better with it.' },
  ],
  connections: [
    { code: '3A.6', label: 'Glands', why: 'Hypothalamus, pituitary, adrenals.' },
    { code: '6C.1', label: 'Emotion', why: 'Appraisal and arousal.' },
    { code: '7A.3', label: 'Psychological disorders', why: 'When it tips over.' },
    { code: '10A.3', label: 'Health disparities', why: 'Constant stress isn’t spread evenly.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6C.', 'Written with a point list from your Khan notes, motivation and emotion answers, stress class guide and summary sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Challenge and threat in the vessels, the timing of the two waves, burnout, plants in the nursing home, the glass of water and the other everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
