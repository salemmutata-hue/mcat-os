import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ArousalLab, BrainLab, CordTable, FaceLab, OrganLab, PartsLab, RoadSteps, TheoryLab, WhoseLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6C.1 Emotion: three lessons, in teaching order. */
export const emotion: LearnSubtopic = {
  code: '6C.1',
  hook: 'Are you afraid because you’re trembling? Or do you tremble because you’re afraid?',
  passages: [
    {
      id: 'cord',
      title: 'Fear without a racing heart',
      text: ['With an injury high up in the spinal cord the sympathetic nerves to the heart are cut off from the brain, and most messages from the body don’t get back up. The nerves of the face are unharmed. Three groups watch the same scary film scene (Table 1).'],
      figure: () => h(CordTable),
    },
  ],
  lessons: [
    {
      id: '6C.1-1',
      title: 'What’s a feeling made of?',
      emoji: '🎭',
      blurb: 'Three parts, six faces, and what they’re good for.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'A spider on the pillow', emoji: '🕷️', text: ['You turn on the light. **On your pillow** sits a spider. You think “Ugh, it’s huge!”, your heart races, and you’re already standing on the chair.', 'One second, three things: head, body, legs. That’s an emotion.'] },
        { kind: 'explore', title: 'Head, body, act', text: 'Six signs.', visual: () => h(PartsLab) },
        { kind: 'teach', title: 'Three parts', text: ['**Cognitive:** thoughts and judgment.', '**Physiological:** heartbeat, breathing, sweat, hormones.', '**Behavioral:** face, voice, posture, acts.', '**Emotion** is short and has a trigger. **Mood** is longer, and often without one.'], remember: 'Think, throb, do.' },
        { kind: 'explore', title: 'Faces of the whole world', text: 'Paul Ekman found them in many cultures.', visual: () => h(FaceLab) },
        { kind: 'teach', title: 'What are emotions good for?', text: ['**Darwin:** emotions helped survival. Fear lets us flee, disgust protects from poison.', 'They also **tell others** something: tears call for help, anger warns.', '**Inborn:** the basic faces. **Learned:** when one may show them (**display rules**). They differ by culture.', '**Gender:** **biology and upbringing** together shape how strongly feelings are shown and how well they’re read. On average, in Western studies, women show most emotions more openly, men show anger more. That says nothing about how strongly somebody **feels**.', '**Reading** faces: probably mirror neurons help, but that’s still being studied.'], remember: 'The face is inborn, the rules are learned.' },
        { kind: 'mnemonic', title: 'Six universal emotions', phrase: 'Six Faces Always Show Half Disguised', parts: [{ cue: 'Six', means: 'Surprise' }, { cue: 'Faces', means: 'Fear' }, { cue: 'Always', means: 'Anger' }, { cue: 'Show', means: 'Sadness' }, { cue: 'Half', means: 'Happiness (joy)' }, { cue: 'Disguised', means: 'Disgust' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6C.1-1a', prompt: 'You think “that’s unfair”, your face gets hot, and you raise your voice. In what order are these?', options: ['Cognitive, physiological, behavioral', 'Behavioral, cognitive, physiological', 'Physiological, behavioral, cognitive', 'Three times behavioral'], answer: 0, why: ['Thought, body, act.', 'No.', 'No.', 'Only the voice.'] } },
      ],
    },
    {
      id: '6C.1-2',
      title: 'One bear, five stories',
      emoji: '🐻',
      blurb: 'Theories of emotion: what comes first?',
      covers: [3, 4, 5, 6],
      slides: [
        { kind: 'story', title: 'A shaky bridge', emoji: '🌉', text: ['In a famous study men met a woman on a **swaying bridge** high over a river, others on a solid one. More of those from the swaying bridge called her afterwards.', 'Knees shaking, heart racing. They may have taken **height** for **love**.'] },
        { kind: 'explore', title: 'Same bear, other order', text: 'Choose a theory. Watch body, thought and fear.', visual: () => h(TheoryLab) },
        { kind: 'teach', title: 'How to test them', text: ['**James-Lange:** without news from the body feelings would have to be weak. After spinal cord injuries they often aren’t. And fear and anger feel similar in the body.', '**Cannon-Bard:** explains that, but not that body and feeling influence each other.', '**Schachter-Singer:** the same arousal can become joy or anger, depending on the label.', '**Lazarus:** the appraisal is first, and decides.'], remember: 'Ask: what comes first, and is a thought needed?' },
        { kind: 'explore', title: 'Whose idea is it?', text: 'Five cases.', visual: () => h(WhoseLab) },
        { kind: 'match', title: 'Theory and order', intro: 'Pair them.', pairs: [['James-Lange', 'Body, then feeling'], ['Cannon-Bard', 'Body and feeling together'], ['Schachter-Singer', 'Body + label, then feeling'], ['Lazarus', 'Appraisal, then body and feeling']] },
        { kind: 'mnemonic', title: 'Who’s who', phrase: 'James JUMPS first. Cannon fires BOTH barrels. Singer needs LYRICS.', parts: [{ cue: 'JUMPS', means: 'James-Lange: body first' }, { cue: 'BOTH', means: 'Cannon-Bard: at the same time' }, { cue: 'LYRICS', means: 'Schachter-Singer: arousal needs a label' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6C.1-2a', prompt: 'Two people get adrenaline without being told. One sits with a cheerful person and gets cheerful, the other with an angry one and gets angry. Which theory does that support?', options: ['Schachter-Singer', 'James-Lange', 'Cannon-Bard', 'None'], answer: 0, why: ['The same arousal, two labels from the surroundings.', 'The same body would have to give the same feeling.', 'There the surroundings play no part.', 'It does.'] } },
      ],
    },
    {
      id: '6C.1-3',
      title: 'Alarm in the brain',
      emoji: '🚨',
      blurb: 'Limbic system, autonomic nerves, and signs in the body.',
      covers: [7, 8, 9, 10, 11],
      slides: [
        { kind: 'story', title: 'The garden hose', emoji: '🪴', text: ['You’re walking barefoot through the grass, and you **leap** aside. Only then you see: a hose.', 'Who jumped? Not the part of you that’s reading this. That part was half a second too late.'] },
        { kind: 'animate', title: 'Two roads', visual: RoadSteps, steps: ['Eyes report to the **thalamus**.', '**Short road:** straight to the **amygdala**. Fast, but crude.', 'The **hypothalamus** switches on the sympathetic nerves and hormones.', '**Long road:** through the **cortex**. Slower, but exact.', 'The **prefrontal cortex** calms the amygdala.'] },
        { kind: 'explore', title: 'Who does what?', text: 'Five places in the brain.', visual: () => h(BrainLab) },
        { kind: 'teach', title: 'Limbic system', text: ['**Hypothalamus, amygdala, thalamus, hippocampus**, and the cingulate gyrus above.', '**Amygdala:** fear above all, also anger. Damaged on both sides: hardly any fear, uninhibited, puts everything in the mouth (**Klüver-Bucy syndrome**).', '**Prefrontal cortex:** plans and reins in. The **reticular formation** in the brainstem sets how awake you are.', 'On average the left frontal lobe is more active with positive feelings, the right with negative ones. Only a trend.'], remember: 'Amygdala: gas. Prefrontal: brake.' },
        { kind: 'explore', title: 'Two branches', text: 'Switch.', visual: () => h(OrganLab) },
        { kind: 'teach', title: 'Reading a feeling from the body', text: ['**Signs that can be measured:** heartbeat, blood pressure, breathing, **skin conductance** (sweat), skin temperature, muscles of the face, hormones.', 'They show **how strong** an emotion is better than **which** one it is.', 'Small differences exist: with anger hands get warmer, with fear colder.'], remember: 'The body shouts how loud, not what.' },
        { kind: 'explore', title: 'A bit nervous is good', text: 'Find the best point for each task.', visual: () => h(ArousalLab) },
        { kind: 'mnemonic', title: 'Limbic system', phrase: 'A hippo wearing a HAT', parts: [{ cue: 'hippo', means: 'Hippocampus: memory' }, { cue: 'H', means: 'Hypothalamus: body' }, { cue: 'A', means: 'Amygdala: fear' }, { cue: 'T', means: 'Thalamus: switchboard' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '6C.1-3a', prompt: 'A person no longer recognizes fear in faces, but recognizes joy. Where’s the damage most likely?', options: ['Amygdala', 'Hippocampus', 'Cerebellum', 'Hypothalamus'], answer: 0, why: ['It reads threat.', 'New memories would be missing.', 'Movement would be clumsy.', 'Body control would be disturbed.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Emotion', sources: [], note: 'Short, with a trigger.' },
    { id: 1, parent: 0, label: 'Three parts', sources: [], note: 'Think, throb, do.' },
    { id: 2, parent: 0, label: 'Six faces', sources: [], note: 'Inborn. The rules are learned.' },
    { id: 3, parent: 0, label: 'Theories', sources: [], note: 'What comes first?' },
    { id: 4, parent: 0, label: 'Brain', sources: [], note: 'A hippo with a HAT, and a brake in front.' },
    { id: 5, parent: 4, label: 'Body', sources: [], note: 'Sympathetic: fight or flight.' },
  ],
  connections: [
    { code: '3A.1', label: 'Nervous system', why: 'The two autonomic branches.' },
    { code: '6C.2', label: 'Stress', why: 'When the alarm won’t stop.' },
    { code: '7A.1', label: 'Biological bases of behavior', why: 'Brain regions and their jobs.' },
    { code: '7A.4', label: 'Motivation', why: 'Arousal drives us.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6C.', 'Written with a point list from your Khan notes, motivation and emotion answers, stress class guide and summary sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Two roads to the amygdala, the bridge study, display rules, smiling in blind people, warm and cold hands, lie detectors and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
