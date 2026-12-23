import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AnomieSteps, FadChart, FollowTable, LabelSteps, LadderLab, LensLab, SanctionLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7B.3 Normative and nonnormative behavior: three lessons, in teaching order. */
export const norms: LearnSubtopic = {
  code: '7B.3',
  hook: 'You follow hundreds of rules a day that nobody ever told you.',
  passages: [
    {
      id: 'record',
      title: 'The same act, three reactions',
      text: ['Researchers follow teens who all committed the same minor offense for the first time. Judges decided for each: a warning, a conviction with a sealed record, or a conviction with a record anyone can look up. Two years later, new offenses and jobs are compared (Table 1).'],
      figure: () => h(FollowTable),
    },
  ],
  lessons: [
    {
      id: '7B.3-1',
      title: 'Unwritten rules',
      emoji: '📏',
      blurb: 'Norms, sanctions, folkways, mores and taboos.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The empty bus', emoji: '🚌', text: ['The bus is empty except for one person. You get in and sit down **right next to them**.', 'Nothing about it is forbidden. And yet your neck prickles just from reading this.', 'You’ve found a **norm**. You usually notice them only when they’re **broken**.'] },
        { kind: 'teach', title: 'Norms', text: ['A **norm** is a rule of a group for how to behave.', '**Formal:** written down, with a fixed penalty. Laws, school rules.', '**Informal:** understood, without a fixed penalty. Standing in line, not staring.', '**Values** are what a group finds important (honesty). **Norms** are the rules that follow from them (don’t cheat).'], remember: 'Values say what counts. Norms say what to do.' },
        { kind: 'explore', title: 'How grave is it?', text: 'Which kind of norm was broken? Tap a rung.', visual: () => h(LadderLab) },
        { kind: 'teach', title: 'From mild to grave', text: ['**Folkway:** manners. Reaction: a raised eyebrow.', '**More** (say “MOR-ay”): morals. Reaction: **strong disapproval**.', '**Law:** written. Reaction: a **formal penalty**.', '**Taboo:** unthinkable, disgust. Often against the law too.', 'It isn’t a strict ladder: one act can break a more **and** a law.'], remember: 'Folkway: rude. More: wrong. Taboo: unthinkable.' },
        { kind: 'check', question: { id: '7B.3-1a', prompt: 'You wear pajamas to a wedding. What have you broken?', options: ['A folkway', 'A more', 'A law', 'A taboo'], answer: 0, why: ['Embarrassing, but nobody thinks you’re a bad person.', 'It’s not a question of morals.', 'There’s no fine.', 'Nobody is disgusted.'] } },
        { kind: 'explore', title: 'Four kinds of sanctions', text: 'A sanction is any reaction to a norm being kept or broken. Rewards count too!', visual: () => h(SanctionLab) },
        { kind: 'match', title: 'Sort the sanctions', intro: 'Match them.', pairs: [['A speeding ticket', 'Negative, formal'], ['An eye roll', 'Negative, informal'], ['Employee of the year', 'Positive, formal'], ['A thumbs-up from a friend', 'Positive, informal']] },
        { kind: 'mnemonic', title: 'Folkways and mores', phrase: 'Folks have manners, mores are moral', parts: [{ cue: 'Folks', means: 'Folkway: manners' }, { cue: 'moral', means: 'More: right and wrong' }], note: 'A classic word link.' },
        { kind: 'check', question: { id: '7B.3-1b', prompt: 'Someone talks loudly on the phone in the library. People stare angrily. What are the stares?', options: ['A negative informal sanction', 'A negative formal sanction', 'A folkway', 'Deviance'], answer: 0, why: ['A punishment from people, not from an office.', 'That would be a library ban.', 'The norm is “be quiet here”.', 'The phoning is the deviance.'] } },
      ],
    },
    {
      id: '7B.3-2',
      title: 'Off the path',
      emoji: '🏷️',
      blurb: 'Anomie, deviance and three ways to explain it.',
      covers: [3, 4, 5],
      slides: [
        { kind: 'story', title: 'The green hair', emoji: '💚', text: ['In the punk club, green hair is **quite normal**. At grandma’s birthday, it’s a **scandal**. Same hair, same day.', 'So “deviant” isn’t in the hair. It’s in the **eye of the group**.'] },
        { kind: 'teach', title: 'Deviance', text: ['**Deviance** is breaking a **norm** of a society or group.', 'It is **not** the same as:', '• **crime** (only when a law is broken)', '• **evil** (people who fought unjust laws were deviant too)', '• **rare** (left-handed people are rare, but break no norm)', 'It depends on **time, place and group**.'], remember: 'Ask: whose norm?' },
        { kind: 'animate', title: 'When the norms themselves fail', visual: AnomieSteps, steps: ['Firm ties, clear rules.', '**Fast change:** the Industrial Revolution. People move, families are scattered.', 'The old rules **don’t fit** here, new ones aren’t there yet. Ties loosen.', '**Émile Durkheim** called it **anomie**: normlessness. People feel without hold.'] },
        { kind: 'check', question: { id: '7B.3-2a', prompt: 'After the sudden collapse of a state, nobody knows any more what is allowed. This is', options: ['anomie', 'a subculture', 'a taboo', 'labeling'], answer: 0, why: ['The norms themselves are missing.', 'That would have norms of its own.', 'That is a firm norm.', 'No one is being given a label.'] } },
        { kind: 'explore', title: 'One case, three questions', text: 'Every theory asks a different question.', visual: () => h(LensLab) },
        { kind: 'animate', title: 'How a label works', visual: LabelSteps, steps: ['**Primary deviance:** a first rule-break. Almost everyone has one.', 'Others **react** and give it a name.', '**Stigma:** the label counts more than everything else about the person.', '**Secondary deviance:** the person takes on the label and acts accordingly.'] },
        { kind: 'teach', title: 'Three theories', text: ['**Differential association** (Sutherland): deviance is **learned** from people one is close to.', '**Labeling** (Becker): the **reaction** of others makes someone a deviant.', '**Strain** (Merton): the **goal** is accepted, the honest **way** is blocked.', '**Careful with strain:** the person shares the goals of society! The honest means are what’s missing.'], remember: 'Taught? Named? Blocked?' },
        { kind: 'match', title: 'Which theory?', intro: 'Match clue and theory.', pairs: [['“My friends showed me”', 'Differential association'], ['“They already see me that way”', 'Labeling'], ['“There’s no honest way for me”', 'Strain'], ['“No rules apply here any more”', 'Anomie']] },
        { kind: 'mnemonic', title: 'Three theories', phrase: 'Associates teach, labels stick, strain blocks', parts: [{ cue: 'Associates teach', means: 'Differential association: learned from those close by' }, { cue: 'labels stick', means: 'Labeling: the reaction makes it' }, { cue: 'strain blocks', means: 'Strain: the way to the goal is shut' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.3-2b', prompt: 'Which statement fits labeling theory?', options: ['“Nobody hired me with a record, so I went on.”', '“My brother taught me to pick locks.”', '“I wanted a car like everyone, but found no work.”', '“I didn’t know the rule.”'], answer: 0, why: ['The reaction drives it further.', 'That is differential association.', 'That is strain.', 'That fits none of the three.'] } },
      ],
    },
    {
      id: '7B.3-3',
      title: 'Everybody at once',
      emoji: '🌊',
      blurb: 'Fads, mass hysteria and riots.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'The dancing summer', emoji: '💃', text: ['Strasbourg, 1518. A woman starts to dance in the street and doesn’t stop. After a week there are dozens, later perhaps hundreds. They dance to exhaustion.', 'The exact cause is still **debated**. One common explanation: hunger, fear and a belief that spread through the crowd.'] },
        { kind: 'teach', title: 'Collective behavior', text: ['Many people do something **at the same time**, spontaneously, outside the usual norms.', 'It’s **not a group:** it’s **short**, **open to all**, and its norms are **loose**. A group lasts, has members and firm norms.', 'And it isn’t **always harmful**: a flash mob hurts nobody.'], remember: 'Short, open, loose.' },
        { kind: 'explore', title: 'The curve of a fad', text: 'Both start small. Only one stays.', visual: () => h(FadChart) },
        { kind: 'teach', title: 'Three examples', text: ['**Fad:** up fast, gone fast. Fidget spinners, challenges.', '**Mass hysteria:** fear or real symptoms spread by rumor, though **no cause** is found. The symptoms are **not faked**.', '**Riot:** a crowd becomes destructive, often as a **protest** against something felt to be unjust. (Deindividuation helps, **7B.1**.)'], remember: 'Fun, fear, fury.' },
        { kind: 'bubbles', title: 'Fad, or not?', rounds: [{ target: 'Tap the fads', hits: ['Fidget spinners for one summer', 'A dance for six weeks', 'A viral challenge'], misses: ['Shaking hands', 'Panic after a rumor', 'Voting every four years'], lesson: 'A fad is short, voluntary and usually just for fun.' }] },
        { kind: 'mnemonic', title: 'Three kinds', phrase: 'Fun fades, fear feeds, fury fights', parts: [{ cue: 'Fun fades', means: 'Fad' }, { cue: 'fear feeds', means: 'Mass hysteria' }, { cue: 'fury fights', means: 'Riot' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.3-3a', prompt: 'A rumor says the water is poisoned. Some people feel dizzy, others see it and feel dizzy too. The water is clean. What is it?', options: ['Mass hysteria', 'A fad', 'A riot', 'Anomie'], answer: 0, why: ['Fear and symptoms spread without a cause.', 'No one is doing it for fun.', 'Nothing is being destroyed.', 'Norms aren’t missing in general.'] } },
        { kind: 'check', question: { id: '7B.3-3b', prompt: 'A book club has met every month for ten years. Why isn’t this collective behavior?', options: ['It lasts, has members and rules', 'It is too small', 'It is too quiet', 'It breaks norms'], answer: 0, why: ['It’s a group.', 'Size alone doesn’t decide.', 'Loudness doesn’t decide.', 'It doesn’t.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Norms', sources: [], note: 'Rules of a group.' },
    { id: 1, parent: 0, label: 'Kinds', sources: [], note: 'Folkway, more, law, taboo.' },
    { id: 2, parent: 0, label: 'Sanctions', sources: [], note: 'Positive or negative, formal or informal.' },
    { id: 3, parent: 0, label: 'Anomie', sources: [], note: 'Norms fail, ties loosen.' },
    { id: 4, parent: 0, label: 'Deviance', sources: [], note: 'A norm is broken.' },
    { id: 5, parent: 4, label: 'Why?', sources: [], note: 'Taught, named, blocked.' },
    { id: 6, parent: 0, label: 'Collective behavior', sources: [], note: 'Fad, mass hysteria, riot.' },
  ],
  connections: [
    { code: '7B.1', label: 'Presence of others', why: 'Social control and deindividuation.' },
    { code: '7B.4', label: 'Socialization', why: 'How norms get into your head.' },
    { code: '8B.2', label: 'Prejudice', why: 'Stigma.' },
    { code: '9A.3', label: 'Culture', why: 'Other cultures, other norms.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7B.', 'Scope and key rules follow a point list made from your Khan Academy notes pp. 41–46, your study guide on social psychology and your question set on social interaction. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The names Sutherland, Becker and Merton, values against norms, Rosa Parks, the Strasbourg dancing and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The fad curve is schematic, and the passage data are made up for practice.'],
}
