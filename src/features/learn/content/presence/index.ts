import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CardLab, CrowdSteps, FacilChart, HelpLab, LadderSteps, LinesLab, LoafLab, ShockLab, SmokeTable, StageLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7B.1 How the presence of others affects behavior: four lessons, in teaching order. */
export const presence: LearnSubtopic = {
  code: '7B.1',
  hook: 'You believe you decide for yourself. Then someone else enters the room.',
  passages: [
    {
      id: 'smoke',
      title: 'Steam or smoke?',
      text: ['Each participant fills in a questionnaire in a waiting room, either alone or with 2 or 5 other people. Chance decides which. The others are actors who stay calm and do nothing. After two minutes, harmless white vapor comes through a vent. The researchers measure whether and when the participant reports it (Table 1).', 'All of them had agreed to a study with small surprises and are told everything afterward.'],
      figure: () => h(SmokeTable),
    },
  ],
  lessons: [
    {
      id: '7B.1-1',
      title: 'Watched and swallowed',
      emoji: '🎭',
      blurb: 'Social facilitation and deindividuation.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The piano recital', emoji: '🎹', text: ['At home, you play the easy waltz well. On stage, with everyone watching, you play it **better than ever**.', 'Then comes the new piece you’ve known for three days. At home it was shaky. On stage it **falls apart**.', 'Same audience, opposite effect. How can that be?'] },
        { kind: 'teach', title: 'Social facilitation', text: ['Others make you **aroused**: heart faster, more alert.', 'Arousal strengthens your **dominant response**, whatever comes most easily.', '• **Easy or practiced:** the dominant response is the **right** one → better.', '• **Hard or new:** it’s often the **wrong** one → worse.', 'So “with an audience one is better” is **only half true**.'], remember: 'Practice alone, perform before others.' },
        { kind: 'explore', title: 'On stage', text: 'Bring in the audience, first with the old piece, then with the new one.', visual: () => h(StageLab) },
        { kind: 'explore', title: 'Both curves', text: 'They go apart from the very first watcher.', visual: () => h(FacilChart) },
        { kind: 'check', question: { id: '7B.1-1a', prompt: 'You’re learning a brand-new kind of physics problem. Where do you learn best?', options: ['Alone', 'In front of the whole class', 'In a contest', 'On a stage'], answer: 0, why: ['New: arousal strengthens mistakes.', 'That helps only with practiced things.', 'That helps only with practiced things.', 'That helps only with practiced things.'] } },
        { kind: 'animate', title: 'Deindividuation', visual: CrowdSteps, steps: ['Alone you think about how you look and what’s right.', 'In a **crowd** it gets loud and exciting: **arousal**.', '**Anonymity:** a mask, uniform, darkness, a username. Nobody knows you.', 'Self-awareness fades. You do things you’d **never** do alone, bad ones or good ones.'] },
        { kind: 'teach', title: 'Facilitation or deindividuation?', text: ['**Facilitation:** you feel **seen**. Performance changes.', '**Deindividuation:** you feel **unseen**. Restraint falls.', 'Needs **both**: arousal **and** anonymity. In a library you’re anonymous but not aroused. In a race you’re aroused, but not anonymous.'], remember: 'Seen: performance. Unseen: restraint.' },
        { kind: 'mnemonic', title: 'Deindividuation', phrase: 'Mask on, me gone', parts: [{ cue: 'Mask on', means: 'Anonymity in an excited group' }, { cue: 'me gone', means: 'Less self-awareness' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.1-1b', prompt: 'After a game, quiet people smash windows in a crowd. What explains it best?', options: ['Deindividuation', 'Social facilitation', 'Social loafing', 'Informational influence'], answer: 0, why: ['Excited and anonymous.', 'That is about performance.', 'That is about less effort.', 'They aren’t unsure what’s right.'] } },
      ],
    },
    {
      id: '7B.1-2',
      title: 'Someone else will do it',
      emoji: '🙈',
      blurb: 'The bystander effect and social loafing.',
      covers: [2, 3],
      slides: [
        { kind: 'story', title: 'The full train', emoji: '🚆', text: ['A person sinks to the floor. Thirty people see it. **Nobody moves.** Everyone looks at the others: do they look worried? No. Then it can’t be that bad.', 'The odd thing: with **one** single witness, help would probably already be there.'] },
        { kind: 'explore', title: 'The famous experiment', text: 'Who helps when they believe others are listening?', visual: () => h(HelpLab) },
        { kind: 'animate', title: 'Five steps to helping', visual: LadderSteps, steps: ['You have to **notice** it at all.', 'You have to see it as an **emergency**. Here the calm of others misleads you.', 'You have to feel **responsible**. With many people responsibility gets thin: **diffusion of responsibility**.', 'You have to **know** what to do. A first aid course helps.', 'And you have to **dare**.'] },
        { kind: 'check', question: { id: '7B.1-2a', prompt: 'Which call gets help fastest?', options: ['“You, with the blue bag: call an ambulance!”', '“Help, somebody!”', '“Is there a doctor here?”', 'Saying nothing and waiting'], answer: 0, why: ['One person, one task.', '“Somebody” is nobody.', 'Better, but only for doctors.', 'Everyone waits.'] } },
        { kind: 'story', title: 'The tug-of-war', emoji: '🪢', text: ['Alone you pull with all your might. With seven others on the rope… surely it’s enough if you pull **a little less**?', 'An engineer named **Ringelmann** measured this more than 100 years ago: the more on the rope, the less each one pulls.'] },
        { kind: 'explore', title: 'Shout louder', text: 'What does each contribute, compared with alone?', visual: () => h(LoafLab) },
        { kind: 'teach', title: 'Social loafing', text: ['**Less effort in a group** than alone, when all work on **one** thing.', '**More** of it when: the group is large, nobody sees who does what, the task is dull, people don’t know each other.', '**Less** when: each part is **visible** or graded, the task matters, the group is small and close.', '**Not to be confused:** loafing = common **task**. Bystander = **emergency**. Both have diffusion of responsibility at the root.'], remember: 'Make every contribution visible.' },
        { kind: 'bubbles', title: 'More or less loafing?', rounds: [{ target: 'Tap what REDUCES social loafing', hits: ['Each part is graded', 'Small group', 'Topic matters to everyone'], misses: ['One shared grade', 'Twenty members', 'Nobody knows who did what'], lesson: 'Being seen and caring: these two undo it.' }] },
        { kind: 'mnemonic', title: 'Loafing and bystanders', phrase: 'Shared work, shirked. Shared alarm, ignored', parts: [{ cue: 'Shared work', means: 'Social loafing' }, { cue: 'Shared alarm', means: 'Bystander effect' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.1-2b', prompt: 'In a group of ten, someone writes hardly anything for the shared report, although they work hard alone. This is', options: ['social loafing', 'the bystander effect', 'deindividuation', 'obedience'], answer: 0, why: ['A common task, less effort.', 'No emergency.', 'No excitement.', 'No order.'] } },
      ],
    },
    {
      id: '7B.1-3',
      title: 'Going along',
      emoji: '🐑',
      blurb: 'Social control, peer pressure and conformity.',
      covers: [4, 5, 6],
      slides: [
        { kind: 'story', title: 'The wrong way in the elevator', emoji: '🛗', text: ['A person gets into an elevator. Everyone else stands with their **back to the door**. Nobody says a word.', 'A few seconds later, they turn around too. This was filmed with a hidden camera decades ago, and it’s still funny. Because we **know** we’d do it.'] },
        { kind: 'teach', title: 'Three words that get mixed up', text: ['**Conformity:** you match a **group**. Nobody asks you to.', '**Compliance:** you do what someone **asks**, or do it only outwardly. Your opinion stays.', '**Obedience:** you follow an **order** from an authority.', 'And **peer pressure:** influence of **equals**. The threat behind it: being left out.'], remember: 'Group, request, order.' },
        { kind: 'explore', title: 'Sort the cases', text: 'Is there a group, a request or an order?', visual: () => h(CardLab) },
        { kind: 'explore', title: 'Asch’s lines', text: 'Which line is as long as the one on the left? Now everyone before you says “C”.', visual: () => h(LinesLab), lab: { id: 'social-interaction', label: 'Social interaction lab' } },
        { kind: 'teach', title: 'Why do we go along?', text: ['**Normative influence:** I want to be **liked**. Outwardly I go along, inwardly I disagree. (Most in Asch’s study.)', '**Informational influence:** the others surely **know better**. Strong when you’re **unsure**. You often really believe it.', '**More conformity:** at least 3 or 4 people, all **agree**, you’re being **heard**, the group matters to you, the culture stresses “we”.', '**Less:** one **ally**, a written or secret answer, having already committed yourself.'], remember: 'Normative: to be liked. Informational: to be right.' },
        { kind: 'check', question: { id: '7B.1-3a', prompt: 'In a version of Asch’s study people write their answer secretly. Conformity falls sharply. Which influence was at work?', options: ['Normative', 'Informational', 'Both equally', 'None'], answer: 0, why: ['Without an audience there’s no fear of standing out.', 'Then they’d write the wrong answer secretly too.', 'Then it would hardly fall.', 'Something did change.'] } },
        { kind: 'teach', title: 'How deep does it go?', text: ['**Compliance:** only as long as someone is watching or rewarding.', '**Identification:** as long as you **admire** the person or group.', '**Internalization:** it has become **your own**. It stays even when you’re alone.'], remember: 'Mask, role model, skin.' },
        { kind: 'teach', title: 'Social control', text: ['How does a society get millions to stop at red?', '**From outside:** sanctions, that is praise, looks, fines, prison.', '**From inside:** you’ve learned the rule and would feel **bad** breaking it. That’s cheaper and works at 3 a.m. too.', 'More on this in **7B.3** and **7B.4**.'], remember: 'The best police officer sits in your head.' },
        { kind: 'mnemonic', title: 'Two influences', phrase: 'NORMative: to be NORMal. INFOrmational: for the INFO', parts: [{ cue: 'NORMal', means: 'To belong, not to stand out' }, { cue: 'INFO', means: 'To be right, when unsure' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.1-3b', prompt: 'A teen smokes in the group but finds it disgusting and never does it alone. How deep does it go?', options: ['Compliance', 'Internalization', 'Obedience', 'Deindividuation'], answer: 0, why: ['Only outside, only in the group.', 'Then they’d do it alone too.', 'Nobody ordered it.', 'They know exactly what they’re doing.'] } },
      ],
    },
    {
      id: '7B.1-4',
      title: 'Because someone said so',
      emoji: '⚡',
      blurb: 'Obedience, Milgram and the prison study.',
      covers: [7],
      slides: [
        { kind: 'story', title: '“Please continue”', emoji: '🔌', text: ['New Haven, 1961. You’re the “teacher”. When the “learner” next door makes a mistake, you’re to press a switch. Each shock is stronger. You hear pounding on the wall, then silence.', 'You turn around. The man in the gray coat says calmly: “**Please continue.**”', 'The shocks were **not real**, the learner was an **actor**. You didn’t know.'] },
        { kind: 'teach', title: 'Milgram’s question', text: ['After the horrors of the Second World War many asked: how can **ordinary** people take part in this?', 'Experts guessed that perhaps **1 in 1,000** would go to the end.', 'It was **65%**. Many were sweating, trembling, protesting. And **went on**.'], remember: '65% to the last switch.' },
        { kind: 'explore', title: 'What changes it?', text: 'Milgram repeated it in many versions.', visual: () => h(ShockLab), lab: { id: 'social-interaction', label: 'Social interaction lab' } },
        { kind: 'teach', title: 'More or less obedience', text: ['**More:** the authority is **near** and seems **legitimate**, the victim is **far**, steps are **small**, others obey.', '**Less:** you **see** or touch the victim, orders come by **phone**, others **refuse**.', 'Compare with Asch: there too a **single dissenter** broke the spell.'], remember: 'One who says no sets others free.' },
        { kind: 'check', question: { id: '7B.1-4a', prompt: 'In which version did FEWEST go to the end?', options: ['Two peers refuse', 'The learner is in the next room', 'Orders come by phone', 'The learner is in the same room'], answer: 0, why: ['About 10%.', 'About 65%.', 'About 20%.', 'About 40%.'] } },
        { kind: 'story', title: 'Guards and prisoners', emoji: '🔒', text: ['Stanford, 1971. **Philip Zimbardo** makes a prison out of a cellar. A coin decides: you’re a **guard**, you’re a **prisoner**.', 'After a few days guards are humiliating prisoners, some prisoners break down. Two weeks were planned. After **six days** it was over.'] },
        { kind: 'teach', title: 'What does it show, and what not?', text: ['**The usual lesson:** **roles and situations** can change people quickly.', '**The criticism** (just as important on the test):', '• Zimbardo **took part himself**', '• **no control group**, few people', '• guards got **hints** on how to behave (**demand characteristics**)', '• whoever signs up for “prison life” may be **different** (self-selection)', 'Both studies would hardly be allowed today: **harm** and **deception** without enough protection.'], remember: 'Know the story, but also its weak points.' },
        { kind: 'match', title: 'Who studied what?', intro: 'Match name and topic.', pairs: [['Asch', 'Lines and a wrong group'], ['Milgram', 'Orders and shocks'], ['Zimbardo', 'Roles in a prison'], ['Darley and Latané', 'Help in an emergency']] },
        { kind: 'mnemonic', title: 'Asch and Milgram', phrase: 'Asch: As everyone else. Milgram: Military orders', parts: [{ cue: 'As everyone else', means: 'Conformity with a group' }, { cue: 'Military', means: 'Obedience to an authority' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.1-4b', prompt: 'A nurse gives a far too high dose because a doctor orders it by phone. Which step would protect patients best, according to these studies?', options: ['A culture where colleagues say no aloud and may ask', 'Stricter orders', 'Fewer nurses on the ward', 'White coats for all doctors'], answer: 0, why: ['A model who dissents lowers obedience the most.', 'That raises obedience.', 'Then the ally is missing.', 'Signs of authority raise it.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Others are there', sources: [], note: 'The situation shapes what we do.' },
    { id: 1, parent: 0, label: 'Seen', sources: [], note: 'Facilitation: dominant response stronger.' },
    { id: 2, parent: 0, label: 'Unseen', sources: [], note: 'Deindividuation: arousal + anonymity.' },
    { id: 3, parent: 0, label: 'Shared', sources: [], note: 'Bystander effect, loafing.' },
    { id: 4, parent: 0, label: 'Conformity', sources: [], note: 'Asch. Normative, informational.' },
    { id: 5, parent: 0, label: 'Obedience', sources: [], note: 'Milgram 65%. Prison study.' },
    { id: 6, parent: 0, label: 'Social control', sources: [], note: 'Outside: sanctions. Inside: learned.' },
  ],
  connections: [
    { code: '7B.2', label: 'Group decisions', why: 'When a whole group errs.' },
    { code: '8B.1', label: 'Attribution', why: 'We blame the person and overlook the situation.' },
    { code: '7A.2', label: 'Personality', why: 'Person or situation?' },
    { code: '3A.1', label: 'Nervous system', why: 'Arousal is the sympathetic system.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7B.', 'Scope and key rules follow a point list made from your Khan Academy notes pp. 40–46, your study guide on social psychology, McGraw-Hill Behavioral Sciences pp. 112–116 and your question sets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Published numbers: Darley and Latané 1968; Asch 1955; Milgram 1963 and 1974; Latané, Williams and Harkins 1979. The five steps to helping, Ringelmann, wording on social control and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The performance curves are a simple model, and the passage data are made up for practice.'],
}
