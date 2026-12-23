import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BubbleSteps, JuryTable, PolarLab, SignLab, ThinkSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7B.2 Group decision-making: two lessons, in teaching order. */
export const groupDecisions: LearnSubtopic = {
  code: '7B.2',
  hook: 'Five clever people walk into a meeting and come out with a decision none of them would have made alone.',
  passages: [
    {
      id: 'jury',
      title: 'Before and after talking',
      text: ['Researchers ask people how much risk they would take with a company’s money. In some groups everyone leans the same way, in one opinions are mixed. After 20 minutes of talk, each person answers again. A fourth group answers twice without talking (Table 1).'],
      figure: () => h(JuryTable),
    },
  ],
  lessons: [
    {
      id: '7B.2-1',
      title: 'Further out',
      emoji: '📣',
      blurb: 'Group polarization: talking makes opinions stronger.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The road trip', emoji: '🚙', text: ['Four friends think: “A little detour would be nice.” They get talking. One knows a beach. Another a volcano. At midnight they have planned **six countries in ten days**.', 'Alone, **none** of them would have come up with that.'] },
        { kind: 'explore', title: 'Let them talk', text: 'First set the leaning, then the rounds of talk.', visual: () => h(PolarLab) },
        { kind: 'animate', title: 'What happens while talking?', visual: BubbleSteps, steps: ['Everyone is a little in favor.', '**New arguments:** almost all point the same way, so there are ever more reasons in favor.', '**Comparison:** everyone wants to be at least as committed as the others.', 'The average has **moved outward**.'] },
        { kind: 'teach', title: 'Group polarization', text: ['After talking, **like-minded** people hold a **more extreme** view, in the **same direction** as before.', 'Both ways are possible:', '• rather daring → **more daring** (“risky shift”)', '• rather careful → **more careful**', 'The word misleads: the group does **not** split. It moves **together** toward **one** pole.', 'Where one hears only one’s own side (feeds, forums), the same happens on a large scale.'], remember: 'Strengthened, not split.' },
        { kind: 'check', question: { id: '7B.2-1a', prompt: 'Four doctors each estimate a risk at 15 to 20%, that is low. They discuss. What does polarization predict?', options: ['Below 15%', 'Exactly the average', 'Above 20%', 'About 50%'], answer: 0, why: ['They leaned toward “low”, so even lower.', 'That would be simple averaging.', 'That is against the leaning.', 'That would be toward the middle.'] } },
        { kind: 'teach', title: 'Do groups think better?', text: ['**Yes**, when there’s a solution one can check and each knows something different.', '**No**, for collecting ideas: working **alone first** brings more. In a group one waits one’s turn, loafs (**7B.1**) and is afraid of sounding silly.', 'Best: **alone first, then together.**'], remember: 'Write first, then talk.' },
        { kind: 'mnemonic', title: 'Polarization', phrase: 'Talk to your twins and you’ll travel to the pole', parts: [{ cue: 'twins', means: 'People who think like you' }, { cue: 'to the pole', means: 'More extreme, in the same direction' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.2-1b', prompt: 'When is polarization LEAST likely?', options: ['Half are for, half against', 'All are slightly for', 'All are slightly against', 'All read the same feed'], answer: 0, why: ['No common leaning.', 'Then they become more for.', 'Then they become more against.', 'That strengthens it.'] } },
      ],
    },
    {
      id: '7B.2-2',
      title: 'Nobody says a word',
      emoji: '🤐',
      blurb: 'Groupthink: when harmony becomes dangerous.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The launch', emoji: '🚀', text: ['January 1986. In the night before the start of the space shuttle **Challenger**, engineers warn: the seals haven’t been tested in such cold. There’s pressure to fly. In the end the doubts are set aside.', '**73 seconds** after launch, the shuttle breaks apart. Seven people die.', 'The case is often named as an example of groupthink, though historians also see other causes.'] },
        { kind: 'animate', title: 'How it happens', visual: ThinkSteps, steps: ['A **close** group, cut off, under stress. The leader shows what they **prefer**.', 'One person has a doubt, looks around and **keeps quiet**.', 'Everyone thinks: nobody objects, so **all agree**.', 'Alternatives were never really **checked**.'] },
        { kind: 'teach', title: 'Groupthink', text: ['**Keeping the peace** becomes more important than **checking the facts**.', '**Causes:** strong cohesion, similar people, isolation, a leader who takes sides, time pressure.', '**Signs:** feeling unbeatable · feeling morally right · looking down on others · **self-censorship** · pressure on doubters · illusion that all agree.'], remember: 'A warm room, a cold result.' },
        { kind: 'explore', title: 'In the meeting', text: 'Warning sign or protection?', visual: () => h(SignLab) },
        { kind: 'teach', title: 'What protects', text: ['• The leader **speaks last**.', '• Someone is **devil’s advocate** and must argue against it.', '• **Outsiders** are asked.', '• Everyone **writes** down their view first.', '• A second meeting: “What did we overlook?”', '**Doesn’t help:** more team spirit, or a reward for quick agreement.'], remember: 'Make doubt a duty.' },
        { kind: 'check', question: { id: '7B.2-2a', prompt: 'A team is proud of deciding everything unanimously in five minutes. What do you advise first?', options: ['Give someone the job of arguing against it', 'Celebrate more together', 'Keep others out', 'Let the boss begin'], answer: 0, why: ['So checking becomes normal.', 'Even more closeness doesn’t solve it.', 'Isolation makes it worse.', 'Then everyone falls in line.'] } },
        { kind: 'teach', title: 'Side by side', text: ['**Polarization:** **where** does the opinion move? Outward.', '**Groupthink:** **how badly** was it checked? Doubts swallowed.', '**Conformity (7B.1):** **one** person adapts to a group.', 'They can occur together: conformity feeds groupthink, and a one-sided talk polarizes.'], remember: 'Direction, quality, single person.' },
        { kind: 'match', title: 'Which term?', intro: 'Match them.', pairs: [['Slightly for becomes strongly for', 'Polarization'], ['Doubts are swallowed for peace', 'Groupthink'], ['I say “C” like all the others', 'Conformity'], ['I write less because ten are writing', 'Social loafing']] },
        { kind: 'mnemonic', title: 'Groupthink', phrase: 'Everyone nods, nobody thinks', parts: [{ cue: 'nods', means: 'Harmony, illusion of agreement' }, { cue: 'nobody thinks', means: 'Alternatives aren’t checked' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.2-2b', prompt: 'A close committee ignores a warning from outside: “They don’t understand us.” Which sign is that?', options: ['Looking down on outsiders', 'Self-censorship', 'Social facilitation', 'Diffusion of responsibility'], answer: 0, why: ['That way criticism from outside bounces off.', 'That would be one’s own doubt.', 'That is about performance.', 'That is about helping and loafing.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Group decisions', sources: [], note: 'Not automatically wiser.' },
    { id: 1, parent: 0, label: 'Polarization', sources: [], note: 'More extreme, same direction.' },
    { id: 2, parent: 1, label: 'Why?', sources: [], note: 'New arguments, comparison.' },
    { id: 3, parent: 0, label: 'Groupthink', sources: [], note: 'Harmony before checking.' },
    { id: 4, parent: 3, label: 'Signs', sources: [], note: 'Silence, pressure, feeling unbeatable.' },
    { id: 5, parent: 3, label: 'Protection', sources: [], note: 'Devil’s advocate, outsiders, leader last.' },
  ],
  connections: [
    { code: '7B.1', label: 'Presence of others', why: 'Conformity and obedience at work.' },
    { code: '8C.1', label: 'Elements of social interaction', why: 'Kinds of groups.' },
    { code: '6B.2', label: 'Cognition', why: 'Thinking errors of single people.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7B.', 'Scope and key rules follow a point list made from your Khan Academy notes p. 40, your study guide on social psychology and your question set on social interaction. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The Challenger story, some protections, the reasons for polarization and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The slider is a simple model, and the passage data are made up for practice.'],
}
