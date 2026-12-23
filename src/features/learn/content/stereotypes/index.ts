import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ClassSteps, LoopLab, TestTable, WhichLab, WorryLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8B.3 Processes related to stereotypes: two lessons, in teaching order. */
export const stereotypes: LearnSubtopic = {
  code: '8B.3',
  hook: 'A false belief, a bit of time, and it’s true. How does that work?',
  passages: [
    {
      id: 'test',
      title: 'One sentence before the test',
      text: ['Students from group A and group B who are equally good in the subject take the same hard test. In each group chance decides which sentence they read beforehand: that this test shows differences between the groups, or that it has never shown any (Table 1).'],
      figure: () => h(TestTable),
    },
  ],
  lessons: [
    {
      id: '8B.3-1',
      title: 'The prophecy that makes itself true',
      emoji: '🔮',
      blurb: 'The self-fulfilling prophecy, and how to cut it.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The party', emoji: '🎈', text: ['“Nobody will talk to me anyway.” So you stand in the corner, arms crossed, looking at your phone.', 'Nobody talks to you. “**Knew it!**” Did you predict it? Or did you **make** it?'] },
        { kind: 'animate', title: 'A made-up note', visual: ClassSteps, steps: ['Teachers are told that some pupils are about to bloom. The names were **drawn by lot**.', 'Without noticing it, the teacher treats Ada differently.', 'Ada responds to it.', 'And really gets better.', 'The belief is “proved”. This is the **teacher expectancy** (Pygmalion) effect.'] },
        { kind: 'teach', title: 'Four links', text: ['**1.** A belief about a person or group, often false.', '**2.** I **behave** accordingly.', '**3.** The other one **reacts** to it.', '**4.** I take that as **proof**. Back to 1.', 'Without link 2 nothing happens: a thought alone doesn’t change anyone.'], remember: 'Belief, act, reaction, “proof”.' },
        { kind: 'explore', title: 'Turn it, cut it', text: 'Let the loop turn. Then cut it somewhere.', visual: () => h(LoopLab) },
        { kind: 'mnemonic', title: 'Four links', phrase: 'BARK: a dog you fear will BARK', parts: [{ cue: 'B', means: 'Belief' }, { cue: 'A', means: 'Act: I behave that way' }, { cue: 'R', means: 'Reaction of the other' }, { cue: 'K', means: '“Knew it!”' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.3-1a', prompt: 'You think your new neighbor is unfriendly, but greet them warmly every day anyway. What probably happens?', options: ['The loop doesn’t start', 'The prophecy comes true', 'Stereotype threat arises', 'The neighbor becomes unfriendly'], answer: 0, why: ['The act is missing. They’ll probably greet you back.', 'For that you’d have to behave coldly.', 'They don’t know anything about it.', 'There’s no reason to.'] } },
      ],
    },
    {
      id: '8B.3-2',
      title: 'Worry sits at the table',
      emoji: '😟',
      blurb: 'Stereotype threat, boost, and how to tell them from the prophecy.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Parking with an audience', emoji: '🚙', text: ['You can park. But now your friend is grinning: “**People from your town can’t park, right?**” All at once you’re thinking of three things at the same time. Bump.', 'You haven’t become a worse driver in ten seconds.'] },
        { kind: 'teach', title: 'Stereotype threat', text: ['You’re **reminded** of a negative stereotype about **your own** group.', 'You fear **confirming** it. Pulse and worry go up.', 'Worry takes up **working memory** (**6B.4**). Hard tasks suffer.', 'You needn’t believe the stereotype. It’s enough to **know** it.'], remember: 'Ability stays, performance falls.' },
        { kind: 'explore', title: 'Four places', text: 'How much worry fits in?', visual: () => h(WorryLab) },
        { kind: 'explore', title: 'Prophecy, threat or boost?', text: 'Six cases.', visual: () => h(WhichLab) },
        { kind: 'teach', title: 'Tell them apart, and what helps', text: ['**Prophecy:** any belief, in **anyone’s** head, also about yourself. It comes true by way of **behavior**.', '**Threat:** a **known, negative stereotype about one’s own group**. It works by way of **worry**.', '**Helps:** describe tests neutrally, ask for group only afterwards, role models, “ability grows with practice”.', '**Boost:** positive stereotypes can help, but also put on pressure.', 'How large the effect is outside the lab is still being studied.'], remember: 'Fear of confirming something about MY GROUP: threat. A belief that acts itself true: prophecy.' },
        { kind: 'mnemonic', title: 'Two similar words', phrase: 'Threat: I Think about it. Prophecy: Persons Push it', parts: [{ cue: 'I Think about it', means: 'Threat: worry about a stereotype of my own group' }, { cue: 'Persons Push it', means: 'Prophecy: through behavior, often of others' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.3-2a', prompt: 'Children don’t know that their teacher thinks little of them. They’re called on less, and learn less. What’s this?', options: ['Self-fulfilling prophecy', 'Stereotype threat', 'Stereotype boost', 'Self-stigma'], answer: 0, why: ['They don’t know, so it isn’t threat.', 'For that they’d have to know it.', 'Performance falls.', 'They haven’t taken anything inside.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'What beliefs do', sources: [], note: 'A stereotype changes people.' },
    { id: 1, parent: 0, label: 'Prophecy', sources: [], note: 'Belief, act, reaction, “knew it”.' },
    { id: 2, parent: 1, label: 'Teacher expectancy', sources: [], note: 'Expect more, give more, get more.' },
    { id: 3, parent: 0, label: 'Threat', sources: [], note: 'Fear of confirming it.' },
    { id: 4, parent: 3, label: 'Working memory', sources: [], note: 'Worry takes places.' },
    { id: 5, parent: 0, label: 'Boost', sources: [], note: 'A positive one can lift.' },
  ],
  connections: [
    { code: '8B.2', label: 'Prejudice and bias', why: 'Where stereotypes come from.' },
    { code: '6B.4', label: 'Memory', why: 'Working memory has little room.' },
    { code: '8A.1', label: 'Self-concept', why: 'Belonging to a group.' },
    { code: '7B.1', label: 'Presence of others', why: 'Others’ eyes change performance, too.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8B.', 'Written with a point list from your Khan notes, identity and social interaction answers, McGraw-Hill Behavioral and the demographics set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Working memory as the path, what helps against threat, how large the effect is and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
