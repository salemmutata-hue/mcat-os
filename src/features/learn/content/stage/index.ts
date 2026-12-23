import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChannelLab, CurtainLab, FaceRules, ReadTable, SignalLab, StageLab, WhyLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8C.2 Self-presentation and interacting with others: three lessons, in teaching order. */
export const stage: LearnSubtopic = {
  code: '8C.2',
  hook: 'The doorbell rings. In 20 seconds you turn a pigsty into “Oh, I just live like this”.',
  passages: [
    {
      id: 'read',
      title: 'Two tenths of a second',
      text: ['Adults see faces with one of six emotions and choose the right word. The faces appear either for 0.2 or for 5 seconds. A second group of men is promised a reward for each right answer (Table 1).'],
      figure: () => h(ReadTable),
    },
  ],
  lessons: [
    {
      id: '8C.2-1',
      title: 'Curtain up!',
      emoji: '🎭',
      blurb: 'Impression management, front stage and back stage.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'In the restaurant', emoji: '🍝', text: ['A waiter glides through the swinging door: smile, straight back, “**Good evening!**” The door swings back. In the kitchen: “**Table 4 is driving me mad!**”', 'One door. Two worlds.'] },
        { kind: 'explore', title: 'Open and close the curtain', text: 'Same person.', visual: () => h(CurtainLab) },
        { kind: 'teach', title: 'The dramaturgical approach', text: ['Erving **Goffman:** social life is like **theater**. We have roles, costumes, props and an audience.', '**Front stage:** in front of an audience, by the rules.', '**Back stage:** without an audience. Resting, swearing, rehearsing.', '**Impression management:** you steer how others see you: clothes, words, photos, what you leave out.'], remember: 'Audience there: front. Audience gone: back.' },
        { kind: 'explore', title: 'Front or back?', text: 'Five scenes.', visual: () => h(StageLab) },
        { kind: 'teach', title: 'How we polish our image', text: ['**Self-disclosure:** telling about oneself, step by step.', '**Flattery** (ingratiation): “What a great question!”', '**Self-promotion:** naming one’s successes.', '**Handicapping oneself:** “I hardly slept.” If it goes wrong, there’s an excuse.', '**Aligning:** explaining odd behavior: “Sorry, I had something in my eye.”'], remember: 'Everybody does it. It isn’t the same as lying.' },
        { kind: 'mnemonic', title: 'Goffman', phrase: 'GOFFman takes his costume OFF back stage', parts: [{ cue: 'OFF', means: 'Back stage: costume off, no audience' }, { cue: 'costume', means: 'Front stage: costume, props, script' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.2-1a', prompt: 'You delete three party photos before an employer looks at your profile. What’s this?', options: ['Impression management', 'Back stage becoming front stage', 'Role exit', 'Mimicry'], answer: 0, why: ['You steer what’s seen.', 'That would be if the employer saw them.', 'You keep all your roles.', 'That’s animals.'] } },
      ],
    },
    {
      id: '8C.2-2',
      title: 'Said without words',
      emoji: '🤐',
      blurb: 'Reading and showing feelings, with gender and culture.',
      covers: [0, 1, 2, 6],
      slides: [
        { kind: 'story', title: '“Fine.”', emoji: '😑', text: ['“What’s wrong?” “**Nothing.**” “Are you angry?” “**Everything’s fine.**”', 'Not a single word says that something is wrong. And yet you know it at once. How?'] },
        { kind: 'explore', title: 'Which channel?', text: 'Five signals.', visual: () => h(ChannelLab) },
        { kind: 'teach', title: 'Two kinds of communication', text: ['**Verbal:** words, spoken, written or **signed**. Sign languages are full languages.', '**Nonverbal:** face, eye contact, posture, gesture, distance, touch, and the **tone** of voice.', 'They can support, replace or contradict each other. If they clash, with feelings we mostly trust the **nonverbal** one.'], remember: 'Words say what. The body says how it’s meant.' },
        { kind: 'explore', title: 'Same bite, three faces', text: 'Change the surroundings.', visual: () => h(FaceRules) },
        { kind: 'teach', title: 'Gender and culture', text: ['**Gender:** on average, in Western studies, women show most emotions more openly and read faces a bit better. Men show **anger** more. Causes: biology **and** expectations (“boys don’t cry”).', '**Culture:** the basic faces are widely shared, **display rules** aren’t. We read faces of our own culture a bit better.', 'Averages say nothing about a **single** person.'], remember: 'What’s felt is shared. What’s shown is regulated.' },
        { kind: 'mnemonic', title: 'Nonverbal channels', phrase: 'Funny Turtles Prefer Dancing Gently', parts: [{ cue: 'Funny', means: 'Face' }, { cue: 'Turtles', means: 'Tone of voice' }, { cue: 'Prefer', means: 'Posture' }, { cue: 'Dancing', means: 'Distance' }, { cue: 'Gently', means: 'Gesture' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.2-2a', prompt: 'In one country people smile at a funeral to spare the guests. In another they weep aloud. What differs?', options: ['The display rules', 'The basic emotions', 'The facial muscles', 'The grief'], answer: 0, why: ['What one may show, not what one feels.', 'Sadness exists in both.', 'They’re the same.', 'You can’t tell from outside.'] } },
      ],
    },
    {
      id: '8C.2-3',
      title: 'Dance, scent, scream',
      emoji: '🐝',
      blurb: 'How animals talk.',
      covers: [7],
      slides: [
        { kind: 'story', title: 'Directions in the dark', emoji: '🐝', text: ['A bee comes home. She’s found a meadow, 800 meters away. She can’t point, she can’t speak, and in the hive it’s pitch-dark.', 'So she **dances** the map. And the others fly there.'] },
        { kind: 'explore', title: 'Four channels', text: 'Compare.', visual: () => h(SignalLab) },
        { kind: 'teach', title: 'Signals', text: ['**Communication:** a signal from a sender changes what a receiver does.', '**Within** a species: mates, rank, food, warning. **Between** species: “I’m poisonous!” (bright frogs), or a bluff (mimicry).', '**Honest** signals are often costly: a weak peacock can’t afford such a tail.', 'Some signals are for **oneself**: echolocation.'], remember: 'Every channel has a price: seen by mates, seen by enemies.' },
        { kind: 'explore', title: 'What for?', text: 'Six signals.', visual: () => h(WhyLab) },
        { kind: 'mnemonic', title: 'Four channels', phrase: 'Some Smell, Some Sing, Some Show, Some Stroke', parts: [{ cue: 'Smell', means: 'Chemical: slow, but lasting' }, { cue: 'Sing', means: 'Sound: fast and far' }, { cue: 'Show', means: 'Sight: fast, needs light' }, { cue: 'Stroke', means: 'Touch: only very near' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.2-3a', prompt: 'An animal lives in a dense, dark rainforest and wants to call mates over a kilometer. Which channel is best?', options: ['Sound', 'Sight', 'Touch', 'None'], answer: 0, why: ['It goes around trees and works in the dark.', 'Leaves and darkness block it.', 'Far too near.', 'Sound works.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Showing oneself', sources: [], note: 'From smile to waggle dance.' },
    { id: 1, parent: 0, label: 'Theater', sources: [], note: 'Goffman: front and back.' },
    { id: 2, parent: 1, label: 'Impression', sources: [], note: 'You steer how you’re seen.' },
    { id: 3, parent: 0, label: 'Without words', sources: [], note: 'Face, tone, posture, distance, gesture.' },
    { id: 4, parent: 3, label: 'Rules', sources: [], note: 'Gender and culture say what one shows.' },
    { id: 5, parent: 0, label: 'Animals', sources: [], note: 'Sound, smell, sight, touch.' },
  ],
  connections: [
    { code: '6C.1', label: 'Emotion', why: 'The universal faces.' },
    { code: '8C.1', label: 'Elements of social interaction', why: 'The roles that are played.' },
    { code: '9A.3', label: 'Culture', why: 'Where display rules come from.' },
    { code: '8C.3', label: 'Social behavior', why: 'What animals say it for.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8C.', 'Written with a point list from your identity and social interaction answers, Khan notes and motivation answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Display rules, kinds of impression management, the bee dance, honest signals and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
