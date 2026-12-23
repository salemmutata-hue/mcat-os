import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BoothLab, CaseTable, LadderLab, PeriodLab, RepeatSteps, TalkLab, VoiceLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6B.5 Language: three lessons, in teaching order. */
export const language: LearnSubtopic = {
  code: '6B.5',
  hook: 'You’ve just understood a sentence that nobody has ever written before.',
  passages: [
    {
      id: 'cases',
      title: 'Three patients',
      text: ['Three right-handed people come to a speech clinic after a stroke. The therapist checks fluent speech, understanding of instructions, and repeating of sentences (Table 1).'],
      figure: () => h(CaseTable),
    },
  ],
  lessons: [
    {
      id: '6B.5-1',
      title: 'From “bababa” to a sentence',
      emoji: '👶',
      blurb: 'How children learn to speak: three theories.',
      covers: [0],
      slides: [
        { kind: 'story', title: '“I goed!”', emoji: '🛝', text: ['A child has said “I went” correctly for months. One day it says: “I **goed** to the slide!”', 'A step back? No, a step **forward**. It has discovered a rule. Nobody taught it.'] },
        { kind: 'explore', title: 'The way to a sentence', text: 'Go step by step.', visual: () => h(TalkLab) },
        { kind: 'teach', title: 'Three theories', text: ['**Learning (Skinner):** hear, imitate, be rewarded. Weak spot: sentences never heard.', '**Nativist (Chomsky):** we’re **born** with a feel for grammar, the **language acquisition device**. All languages share deep rules: universal grammar.', '**Interactionist (Vygotsky):** biology **and** the wish to be with people. Without conversation, nothing takes off.'], remember: 'Reward, inborn, together.' },
        { kind: 'explore', title: 'Which theory fits?', text: 'Four scenes.', visual: () => h(VoiceLab) },
        { kind: 'explore', title: 'The sensitive period', text: 'What if you start later?', visual: () => h(PeriodLab) },
        { kind: 'mnemonic', title: 'Names', phrase: 'Skinner’s Snacks, Chomsky’s Chip, Vygotsky’s Visitors', parts: [{ cue: 'Snacks', means: 'Skinner: reward' }, { cue: 'Chip', means: 'Chomsky: built in at birth' }, { cue: 'Visitors', means: 'Vygotsky: people' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.5-1a', prompt: 'Children all over the world go through the same steps at about the same age. Whom does this support most?', options: ['Chomsky', 'Skinner', 'Whorf', 'Nobody'], answer: 0, why: ['A shared inborn plan.', 'Rewards differ from home to home.', 'That’s about thinking.', 'It does help one of them.'] } },
      ],
    },
    {
      id: '6B.5-2',
      title: 'Does language make thought?',
      emoji: '💭',
      blurb: 'From “thought rules” to “language rules”.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'A word for it', emoji: '🍂', text: ['There’s a Japanese word, *komorebi*: sunlight that falls through leaves. Had you never **seen** it before? You had. But now you’ll notice it more often.', 'Did the word change your thinking? A little? Or not at all?'] },
        { kind: 'explore', title: 'Five positions', text: 'Slide from thought to language.', visual: () => h(LadderLab) },
        { kind: 'teach', title: 'What the evidence says', text: ['**Universalism:** people sort colors in similar ways even with few color words.', '**Relativity (weak Whorf):** small effects of words on speed and attention are well shown.', '**Determinism (strong Whorf):** hardly anyone holds it today. Babies and animals think without words.', '**Private speech:** talking to yourself aloud helps with hard tasks (Vygotsky).'], remember: 'Weak: nudges. Strong: rules.' },
        { kind: 'match', title: 'Who says it?', intro: 'Pair them.', pairs: [['Thought shapes language', 'Universalism'], ['First understood, then said', 'Piaget'], ['Apart at first, then joined', 'Vygotsky'], ['Words nudge thought', 'Weak Whorf'], ['No word, no thought', 'Strong Whorf']] },
        { kind: 'mnemonic', title: 'Two Whorfs', phrase: 'DETERmined Whorf is strict, RELATIVE Whorf is relaxed', parts: [{ cue: 'DETERmined', means: 'Determinism: language decides' }, { cue: 'RELATIVE', means: 'Relativity: language influences' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.5-2a', prompt: 'A people has no number words above 3, but can match 7 sticks to 7 stones one by one. What does it argue against?', options: ['The strong Whorf hypothesis', 'The weak Whorf hypothesis', 'Universalism', 'Chomsky'], answer: 0, why: ['Thinking works without the word.', 'It allows small influences.', 'It fits that.', 'It’s not about grammar.'] } },
      ],
    },
    {
      id: '6B.5-3',
      title: 'Language in the brain',
      emoji: '🧠',
      blurb: 'Broca, Wernicke, and the cable between.',
      covers: [2],
      slides: [
        { kind: 'story', title: '“Tan”', emoji: '🗨️', text: ['In 1861 a Paris hospital had a patient who could say only one syllable: “**tan**”. He understood what was said to him.', 'After his death, the doctor **Paul Broca** found a hole in his left frontal lobe. For the first time, an ability had an address.'] },
        { kind: 'animate', title: 'Say “apple” after me', visual: RepeatSteps, steps: ['The ear reports to the **auditory cortex** in the temporal lobe.', '**Wernicke’s area** understands.', 'The **arcuate fasciculus** passes it on.', '**Broca’s area** plans the movements.', 'The **motor cortex** carries them out.'] },
        { kind: 'explore', title: 'The listening booth', text: 'Move the stroke and listen.', visual: () => h(BoothLab) },
        { kind: 'teach', title: 'Four aphasias', text: ['**Broca:** halting, few words, understanding mostly good. They **know** it, and it’s frustrating.', '**Wernicke:** fluent, but without meaning, poor understanding. Often not noticed by the patient.', '**Conduction:** only **repeating** is lost. **Global:** everything.', 'Language sits on the **left** in most people, about 95% of right-handers. The **right** half adds melody and jokes.', '**Agraphia:** can’t write. **Anomia:** can’t find names.'], remember: 'Broca: broken speech. Wernicke: wordy nonsense.' },
        { kind: 'mnemonic', title: 'Two areas', phrase: 'BRoca = BRoken speech, Wernicke = Wordy but What?', parts: [{ cue: 'BRoken', means: 'Broca: halting, frontal lobe' }, { cue: 'Wordy but What?', means: 'Wernicke: fluent, no meaning, temporal lobe' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '6B.5-3a', prompt: 'In split-brain patients, a picture shown only on the LEFT can’t be named. Why?', options: ['It reaches the right half, and speech sits on the left', 'They can’t see it', 'Broca is destroyed', 'The left eye is blind'], answer: 0, why: ['Without the corpus callosum it doesn’t get over. The left hand can point to it, though.', 'They can point to it.', 'It’s intact.', 'It’s about the visual field, not the eye.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Language', sources: [], note: 'New sentences from known words.' },
    { id: 1, parent: 0, label: 'Development', sources: [], note: 'Reward, inborn, together.' },
    { id: 2, parent: 1, label: 'Sensitive period', sources: [], note: 'Earlier is easier.' },
    { id: 3, parent: 0, label: 'And thought', sources: [], note: 'From universalism to determinism.' },
    { id: 4, parent: 0, label: 'In the brain', sources: [], note: 'Broca plans, Wernicke understands.' },
    { id: 5, parent: 4, label: 'Aphasias', sources: [], note: 'Broca, Wernicke, conduction, global.' },
  ],
  connections: [
    { code: '6B.2', label: 'Cognition', why: 'Piaget and Vygotsky.' },
    { code: '7A.1', label: 'Biological bases', why: 'Halves of the brain and split brain.' },
    { code: '7C.2', label: 'Associative learning', why: 'Skinner’s reinforcement.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6B.', 'Written with a point list from your Khan notes and your learning, memory and cognition question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The ages, overregularization, the invented sign language, the studies on babies and videos and on color words, Broca’s patient, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
