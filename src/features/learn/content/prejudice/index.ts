import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AlikeLab, CustomLab, GoatSteps, RootLab, SpeedLab, StigmaLab, ThinkLab, WorkTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8B.2 Prejudice and bias: three lessons, in teaching order. Examples use invented teams only. */
export const prejudice: LearnSubtopic = {
  code: '8B.2',
  hook: 'Give strangers blue and red T-shirts, and ten minutes later the blues think blue is better. Where does that come from?',
  passages: [
    {
      id: 'work',
      title: 'Blue and red at work',
      text: ['After a merger a company has a blue and a red department that don’t like each other. For three months some teams go on working separately, others share an office but compete for the same bonus, others have to finish one project together. Before and after, all fill in how much they dislike the others (0 to 100) and take a sorting test. The gap says how much longer it takes to sort “other department + good” than “own department + good” (Table 1).'],
      figure: () => h(WorkTable),
    },
  ],
  lessons: [
    {
      id: '8B.2-1',
      title: 'Think, feel, do',
      emoji: '👕',
      blurb: 'Stereotype, prejudice and discrimination, and what’s quicker than you.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'Blue and red', emoji: '👕', text: ['At a camp a coin decides who gets a **blue** and who a **red** T-shirt. By evening the blues sit together and find the reds “a bit odd”.', 'A **coin**! In this lesson you’ll only meet blues and reds. The mechanism is the same everywhere.'] },
        { kind: 'teach', title: 'Three words that everyone mixes up', text: ['**Stereotype:** a **belief** about all people in a group. Can sound nice, too.', '**Prejudice:** an **attitude with a feeling**, before you know the person.', '**Discrimination:** an **act** that treats people unequally.', 'The **ABC** of attitudes (**7A.5**) fits: **A**ffect is prejudice, **B**ehavior is discrimination, **C**ognition is stereotype.'], remember: 'Stereotype thinks, prejudice feels, discrimination does.' },
        { kind: 'explore', title: 'Think, feel or do?', text: 'Six cases.', visual: () => h(ThinkLab) },
        { kind: 'teach', title: 'Why the brain does it', text: ['The world is too big. So we sort into drawers (**schemas**), in a fraction of a second: by age, sex, skin color, clothes.', 'That saves effort. The price: we overlook the **single person**, and differences **inside** a group, which are large.', 'Tired, rushed or distracted people use drawers more.'], remember: 'A drawer is fast. And often wrong.' },
        { kind: 'explore', title: 'Faster than you think', text: 'Turn up the learned link.', visual: () => h(SpeedLab) },
        { kind: 'mnemonic', title: 'Three words', phrase: 'S-P-D: Say it to yourself, Pulse goes up, Do it', parts: [{ cue: 'Say it to yourself', means: 'Stereotype: a thought' }, { cue: 'Pulse goes up', means: 'Prejudice: a feeling' }, { cue: 'Do it', means: 'Discrimination: an act' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.2-1a', prompt: 'A coach believes that reds are slow, and never puts one on the team. What are these, in this order?', options: ['Stereotype, discrimination', 'Prejudice, stereotype', 'Discrimination, prejudice', 'Stigma, prejudice'], answer: 0, why: ['First a belief, then an act.', 'A belief isn’t a feeling, and the second is an act.', 'Reversed kinds.', 'No.'] } },
      ],
    },
    {
      id: '8B.2-2',
      title: 'Where does it come from?',
      emoji: '🌱',
      blurb: 'Power, feelings, and shortcuts in the head.',
      covers: [0, 1, 2, 3],
      slides: [
        { kind: 'story', title: 'The empty well', emoji: '🪣', text: ['In a village the well dries up. The blues are thirsty and furious. At **whom**? You can’t shout at a dry summer.', 'But over there live **three red families**…'] },
        { kind: 'animate', title: 'A scapegoat is made', visual: GoatSteps, steps: ['Something bad happens.', '**Frustration** turns to anger. But the true cause can’t be reached.', 'Somebody offers a simple culprit.', 'The anger is **displaced** onto a group with little power.', 'The problem remains. The prejudice, too.'] },
        { kind: 'teach', title: 'Three roots', text: ['**Power, prestige, class:** groups on top hold on to what they have, and beliefs justify the gap. Competition over jobs or land adds fuel.', '**Emotion:** frustration, fear, and **relative deprivation**: feeling cheated compared with others.', '**Cognition:** drawers, in-group bias, **illusory correlation** (rare and noticeable things get linked).', 'Personality can add to it: the **authoritarian personality** is obedient upward, harsh downward, rigid.'], remember: 'Purse, heart, head.' },
        { kind: 'teach', title: 'Power, prestige, class', text: ['**Power:** who makes laws, hires, and decides about housing? A group with power can turn its prejudice into rules.', '**Prestige:** respect, often through **occupation**. Whoever is seen only in poorly respected jobs is soon thought to be less able.', '**Class:** those on top have something to lose. **Just-world belief** (**8B.1**) helps: “They’d have more if they worked harder.”', '**Media** can fix a picture too, when a group appears only as criminals or victims.'], remember: 'Power makes rules out of prejudice.' },
        { kind: 'explore', title: 'Which root?', text: 'Six cases.', visual: () => h(RootLab) },
        { kind: 'explore', title: '“They’re all the same”', text: 'Change your team.', visual: () => h(AlikeLab) },
        { kind: 'teach', title: 'Why it lasts, and what helps', text: ['**Subtyping:** “That one’s an exception.” The stereotype survives.', '**Confirmation bias:** you notice what fits.', 'Faces of one’s own group are recalled better (**own-race bias**), which matters with eyewitnesses.', '**What helps:** contact as **equals** with a **shared goal**. In the Robbers Cave study two boys’ groups fought until they could only solve problems together.'], remember: 'Not just side by side. Pulling on one rope.' },
        { kind: 'mnemonic', title: 'Three roots', phrase: 'Purse, Heart, Head', parts: [{ cue: 'Purse', means: 'Power, prestige, class' }, { cue: 'Heart', means: 'Emotion: frustration, fear' }, { cue: 'Head', means: 'Cognition: drawers and shortcuts' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.2-2a', prompt: 'Two gangs of children in one street hate each other. What would most likely help?', options: ['Building a tree house that only works with both', 'A tournament against each other', 'Separate playgrounds', 'A talk about being nice'], answer: 0, why: ['A shared goal that neither can reach alone.', 'Competition heats it up.', 'Then nothing changes.', 'Words alone rarely do much.'] } },
      ],
    },
    {
      id: '8B.2-3',
      title: 'Marked, and measured',
      emoji: '🌍',
      blurb: 'Stigma, ethnocentrism, and cultural relativism.',
      covers: [5, 6, 7],
      slides: [
        { kind: 'story', title: 'Two kinds of get-well cards', emoji: '💐', text: ['Someone breaks a leg: flowers, cards, jokes on the cast. Someone is in hospital with depression: **silence**.', 'Both are ill. Only one of them is **marked**.'] },
        { kind: 'teach', title: 'Stigma', text: ['**Stigma:** strong social disapproval because of a trait, such as mental illness, HIV, a prison record, or looks.', '**Social stigma:** others judge. **Self-stigma:** you believe it yourself.', 'It harms health: people hide symptoms, come late, stop treatment (**10A.3**).', 'It changes with time and place. What’s marked is a decision of **society**.'], remember: 'Not the trait marks you, the others do.' },
        { kind: 'explore', title: 'From others or from inside?', text: 'Four cases.', visual: () => h(StigmaLab) },
        { kind: 'explore', title: 'Two pairs of glasses', text: 'Look at three customs.', visual: () => h(CustomLab) },
        { kind: 'teach', title: 'Ethnocentrism or relativism', text: ['**Ethnocentrism:** my culture is the yardstick, and mostly the best. Binds the in-group, looks down on others.', '**Cultural relativism:** understand a custom through the culture it comes from.', '**The limit:** understanding isn’t the same as approving. Relativism doesn’t say that you have to accept harm.', '**In medicine:** ask what an illness means to the patient.'], remember: 'Ethno: from my chair. Relative: from yours.' },
        { kind: 'mnemonic', title: 'Two pairs of glasses', phrase: 'Ethno-CENTRism: I’m the CENTER. RELATIVism: ask the RELATIVES', parts: [{ cue: 'CENTER', means: 'My own culture is the yardstick' }, { cue: 'RELATIVES', means: 'Understood through the people who live it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8B.2-3a', prompt: 'A traveler sees insects on a plate and says: “Disgusting, how backward.” Which concept?', options: ['Ethnocentrism', 'Cultural relativism', 'Self-stigma', 'Relative deprivation'], answer: 0, why: ['One’s own menu as the yardstick.', 'That would be: “There it’s an ordinary source of protein.”', 'No.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Prejudice', sources: [], note: 'Judging before knowing.' },
    { id: 1, parent: 0, label: 'Three words', sources: [], note: 'Thinks, feels, does.' },
    { id: 2, parent: 0, label: 'Roots', sources: [], note: 'Purse, heart, head.' },
    { id: 3, parent: 2, label: 'What helps', sources: [], note: 'Equals with a shared goal.' },
    { id: 4, parent: 0, label: 'Stigma', sources: [], note: 'From others or from inside.' },
    { id: 5, parent: 0, label: 'Two glasses', sources: [], note: 'Ethnocentrism or relativism.' },
  ],
  connections: [
    { code: '7A.5', label: 'Attitudes', why: 'Affect, behavior, cognition.' },
    { code: '8B.3', label: 'Processes related to stereotypes', why: 'What a belief does to people.' },
    { code: '8C.4', label: 'Discrimination', why: 'When belief turns into an act.' },
    { code: '9A.3', label: 'Culture', why: 'What the glasses are made of.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8B.', 'Written with a point list from your Khan notes, identity and social interaction answers, McGraw-Hill Behavioral and your social psychology class guide. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Illusory correlation, what the timed test can’t show, stigma by association, the limits of relativism and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Teams, passage data and sorting times are made up for practice.'],
}
