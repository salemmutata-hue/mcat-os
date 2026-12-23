import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BiasLab, CauseLab, CrashTable, KelleyLab, OrderLab, RoomLab, TripSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8B.1 Attributing behavior to persons or situations: three lessons, in teaching order. */
export const attribution: LearnSubtopic = {
  code: '8B.1',
  hook: 'You’re a detective all day long: “Why did they do that?” And you often arrest the wrong one.',
  passages: [
    {
      id: 'crash',
      title: 'Whose fault was it?',
      text: ['Adults from an individualist and a collectivist country read a report about a car accident on a wet road at night. Half of them read in peace. The other half have to remember an eight-digit number meanwhile. Then all of them say how much the driver and how much the circumstances are to blame (Table 1).'],
      figure: () => h(CrashTable),
    },
  ],
  lessons: [
    {
      id: '8B.1-1',
      title: 'The case of the late friend',
      emoji: '🕵️',
      blurb: 'Person or situation, and three clues.',
      covers: [0],
      slides: [
        { kind: 'story', title: '7:40 pm', emoji: '🕰️', text: ['You’ve been waiting outside the cinema for 40 minutes. Your friend isn’t there. **Why?**', '“They don’t care about me.” Or: “The train is stuck.” One explanation makes you angry, the other makes you worry. **Same facts!**'] },
        { kind: 'explore', title: 'Inside or outside?', text: 'Five explanations.', visual: () => h(CauseLab) },
        { kind: 'teach', title: 'Attribution', text: ['**Attribution:** explaining why somebody did something.', '**Dispositional** (inside): personality, ability, effort, attitude.', '**Situational** (outside): luck, task, rules, other people.', 'It matters, because it decides what you feel and do: help or blame.'], remember: 'Disposition is in the person, situation is around them.' },
        { kind: 'explore', title: 'Three clues', text: 'Mia laughs at a film. Turn the clues.', visual: () => h(KelleyLab) },
        { kind: 'mnemonic', title: 'Harold Kelley’s three clues', phrase: 'Again? Only here? Others too?', parts: [{ cue: 'Again?', means: 'Consistency: over time' }, { cue: 'Only here?', means: 'Distinctiveness: only in this situation' }, { cue: 'Others too?', means: 'Consensus: everybody does it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.1-1a', prompt: 'A dog barks at the mail carrier every day, and at everybody else as well. The neighbors’ dogs don’t. What’s the cause?', options: ['The dog', 'The mail carrier', 'The day', 'The neighbors'], answer: 0, why: ['Consistency high, distinctiveness low, consensus low: the “person”.', 'Then it would bark only at them, and other dogs would, too.', 'It’s every day.', 'No.'] } },
      ],
    },
    {
      id: '8B.1-2',
      title: 'Wrongly accused',
      emoji: '⚖️',
      blurb: 'Four typical mistakes, and what culture changes.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The honker', emoji: '🚗', text: ['Someone cuts you off. “**Idiot!**” Two days later you cut someone off yourself. “**Sorry, I’m on the way to the hospital!**”', 'Funny: other people have a bad character. You’ve only ever had a bad day.'] },
        { kind: 'animate', title: 'Who tripped?', visual: TripSteps, steps: ['Ben trips.', 'From outside you see Ben, not the rug: **fundamental attribution error**.', 'Now it’s you. You’re looking at the rug!', 'That’s the **actor-observer bias**: you know your own circumstances. Of others you don’t.', 'So with Ben, too: first ask for the situation, then judge.'] },
        { kind: 'explore', title: 'Which mistake?', text: 'Five cases.', visual: () => h(BiasLab) },
        { kind: 'teach', title: 'What does culture change?', text: ['**Individualist** cultures stress the single person: the attribution error is stronger.', '**Collectivist** cultures stress relationships and circumstances: they see the situation more often.', 'Self-serving bias is weaker there as well: success is shared with others, and failure is looked for in oneself.', 'It’s a **tendency**. It doesn’t tell you about any one person.'], remember: 'Culture hands you the glasses.' },
        { kind: 'match', title: 'Tell them apart', intro: 'Pair them.', pairs: [['Attribution error', 'OTHERS: the person, not the situation'], ['Actor-observer', 'ME the situation, YOU the character'], ['Self-serving', 'SUCCESS me, FAILURE outside'], ['Just-world', 'Everyone gets what they deserve']] },
        { kind: 'mnemonic', title: 'Four mistakes', phrase: 'Others, Me and You, Win and Lose, Deserve', parts: [{ cue: 'Others', means: 'Fundamental attribution error' }, { cue: 'Me and You', means: 'Actor-observer bias' }, { cue: 'Win and Lose', means: 'Self-serving bias' }, { cue: 'Deserve', means: 'Just-world belief' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.1-2a', prompt: 'A nurse thinks: “That patient keeps missing appointments, they don’t care.” There’s no bus on that day. Which mistake?', options: ['Fundamental attribution error', 'Self-serving bias', 'Actor-observer bias', 'Halo effect'], answer: 0, why: ['Another person’s act, situation overlooked. In medicine it does real harm.', 'It’s not about the nurse’s success.', 'The nurse isn’t comparing with their own behavior.', 'No good trait shines here.'] } },
      ],
    },
    {
      id: '8B.1-3',
      title: 'Glasses you can’t take off',
      emoji: '👓',
      blurb: 'How your own self and the surroundings color what you see.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'Blind date', emoji: '☕', text: ['You’ve heard that your date is “warm”. They’re quiet. “**How shy, how sweet.**”', 'Your friend heard “cold”. The same person, equally quiet: “**How arrogant.**”'] },
        { kind: 'explore', title: 'Same four words', text: 'Change the order.', visual: () => h(OrderLab) },
        { kind: 'teach', title: 'The self as a yardstick', text: ['**Projection bias:** we assume that others think and feel like us.', '**False consensus:** we overestimate how many share our opinion. “Everybody does that!”', 'Traits that matter to **you** are the ones you notice in others. Punctual people see the late ones.', '**Optimism bias:** “Bad things happen to others.”', 'Somebody who thinks badly of themselves also expects rejection from others.'], remember: 'You see others through yourself.' },
        { kind: 'explore', title: 'Same person, other place', text: 'Change the background.', visual: () => h(RoomLab) },
        { kind: 'teach', title: 'One trait colors all', text: ['**Halo effect:** one good impression shines on everything. Attractive people are thought to be kinder and smarter.', '**Primacy:** the first impression sticks. **Recency:** the last one, after a pause. Words such as **warm** and **cold** weigh most (central traits).', '**Confirmation bias:** then you look for what fits.', '**Surroundings:** a tidy or messy, safe or dark place changes what you believe about people in it.'], remember: 'The first impression writes the script.' },
        { kind: 'mnemonic', title: 'Two ways of taking yourself as a yardstick', phrase: 'Projection: “you feel like me”. Consensus: “everyone is like me”', parts: [{ cue: 'you feel like me', means: 'Projection bias' }, { cue: 'everyone is like me', means: 'False consensus effect' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.1-3a', prompt: 'Someone who sometimes lies thinks: “Everybody lies on applications.” What is this?', options: ['False consensus', 'High consensus in Kelley’s sense', 'Halo effect', 'Just-world belief'], answer: 0, why: ['One’s own behavior is taken to be common.', 'There you REALLY look at what others do.', 'No.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Attribution', sources: [], note: 'Why did they do that?' },
    { id: 1, parent: 0, label: 'Person or situation', sources: [], note: 'Dispositional or situational.' },
    { id: 2, parent: 1, label: 'Three clues', sources: [], note: 'Consistency, distinctiveness, consensus.' },
    { id: 3, parent: 0, label: 'Mistakes', sources: [], note: 'Others, me and you, win and lose, deserve.' },
    { id: 4, parent: 3, label: 'Culture', sources: [], note: 'Individualist: more person.' },
    { id: 5, parent: 0, label: 'Glasses', sources: [], note: 'Yourself, first impression, surroundings.' },
  ],
  connections: [
    { code: '8A.1', label: 'Self-concept', why: 'The yardstick for others.' },
    { code: '8B.2', label: 'Prejudice and bias', why: 'When a whole group is judged.' },
    { code: '9A.3', label: 'Culture', why: 'Where the glasses come from.' },
    { code: '6B.2', label: 'Cognition', why: 'Shortcuts such as confirmation bias.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8B.', 'Written with a point list from your Khan notes, identity and social interaction answers, McGraw-Hill Behavioral and your social psychology class guide. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Kelley’s exact combinations, the pause between words, the effect of places and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
