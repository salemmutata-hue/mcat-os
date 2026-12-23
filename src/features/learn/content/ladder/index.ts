import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AuthLab, CapitalLab, FlowTable, LineLab, MindLab, MobileLab, PassSteps, RankLab, RungLab, StairSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 10A.2 Social class: four lessons, in teaching order. */
export const ladder: LearnSubtopic = {
  code: '10A.2',
  hook: 'Everyone starts at zero? Look closely: some are already standing on the third rung.',
  passages: [
    {
      id: 'flow',
      title: 'Forty years later',
      text: ['An invented country sorts parents into three equally large groups by income. Forty years later it looks where their grown-up children stand (Table 1). Each row adds up to 100.'],
      figure: () => h(FlowTable),
    },
  ],
  lessons: [
    {
      id: '10A.2-1',
      title: 'The ladder',
      emoji: '🪜',
      blurb: 'Stratification, status, power, privilege, and prestige.',
      covers: [0, 1, 5],
      slides: [
        { kind: 'story', title: 'The ship', emoji: '🚢', text: ['On a famous ship in 1912 the ticket said first, second or third **class**. When it sank, first-class passengers survived far more often than those in third.', 'The iceberg was the same for all.'] },
        { kind: 'animate', title: 'Society in layers', visual: StairSteps, steps: ['Every known large society has layers.', 'Money coming in. (**Wealth** is what you own.)', 'Degrees.', 'Work, and its reputation.', '**SES** is the measure used in studies.'] },
        { kind: 'explore', title: 'Three P’s', text: 'And one special case.', visual: () => h(RankLab) },
        { kind: 'teach', title: 'Class, status, power', text: ['**Marx:** what counts is who **owns** the means of production.', '**Weber:** three scales: **class** (money), **status** (honor), **power**. They can come apart.', '**Caste:** fixed at birth, closed. **Class:** partly open.', '**Privilege:** unearned advantage. Whoever has it mostly doesn’t notice.'], remember: 'Power: I can. Prestige: they admire. Privilege: I needn’t.' },
        { kind: 'explore', title: 'Why do we obey?', text: 'Power seen as rightful is called authority.', visual: () => h(AuthLab) },
        { kind: 'mnemonic', title: 'SES', phrase: 'I Educate Oxen', parts: [{ cue: 'I', means: 'Income' }, { cue: 'Educate', means: 'Education' }, { cue: 'Oxen', means: 'Occupation' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.2-1a', prompt: 'A robber and a tax officer both take your money. What’s the sociological difference?', options: ['The officer has authority, the robber only power', 'The robber has prestige', 'There’s none', 'The officer has charisma'], answer: 0, why: ['Authority is power seen as rightful.', 'Hardly.', 'There is one.', 'They have an office.'] } },
      ],
    },
    {
      id: '10A.2-2',
      title: 'Three backpacks',
      emoji: '🎒',
      blurb: 'Capital, how class is passed on, and class consciousness.',
      covers: [2, 3, 4, 6],
      slides: [
        { kind: 'story', title: 'The fork on the left', emoji: '🍴', text: ['First dinner with the partners of the law firm. Five forks. Someone laughs about a composer. You laugh along, **half a second late**.', 'You have the best grades. And yet you’re missing something no one ever told you about.'] },
        { kind: 'explore', title: 'What’s in the backpack?', text: 'Three kinds of capital, after Pierre Bourdieu.', visual: () => h(CapitalLab) },
        { kind: 'animate', title: 'How class is passed on', visual: PassSteps, steps: ['Equal gifts.', 'Unequal backpacks.', 'Capital disguises itself as talent.', 'It turns into money again.', '**Social reproduction:** the ladder rebuilds itself.'] },
        { kind: 'explore', title: 'What do those at the bottom think?', text: 'Switch.', visual: () => h(MindLab) },
        { kind: 'teach', title: 'Several at once', text: ['**Intersectionality** (**9B.1**): class, race, gender and age act **together**. A poor old woman doesn’t experience “poor” plus “old” plus “woman”, but something of its own.', '**Glass ceiling:** an invisible barrier for women and minorities on the way to the top. **Gender pay gap:** women earn less than men on average, partly even in the same job.'], remember: 'Don’t add up: look at the crossing.' },
        { kind: 'mnemonic', title: 'Three capitals', phrase: 'Economic: what you OWN. Social: who you’ve KNOWN. Cultural: how you’re GROWN', parts: [{ cue: 'OWN', means: 'Money, property' }, { cue: 'KNOWN', means: 'Contacts' }, { cue: 'GROWN', means: 'Language, taste, education' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.2-2a', prompt: 'A first-generation student gets a full scholarship, but feels lost among the others’ codes. Which capital did the scholarship provide, and which not?', options: ['Economic yes, cultural no', 'Cultural yes, economic no', 'All three', 'Social yes, economic no'], answer: 0, why: ['Money doesn’t explain the rules of the game.', 'Reversed.', 'No.', 'No.'] } },
      ],
    },
    {
      id: '10A.2-3',
      title: 'Up, down, sideways',
      emoji: '♟️',
      blurb: 'Social mobility and meritocracy.',
      covers: [9, 10, 11, 12],
      slides: [
        { kind: 'story', title: 'From dishwasher to millionaire', emoji: '🍽️', text: ['Everybody loves the story. It’s true. Now and then.', 'But for one dishwasher who made it there are thousands who scrubbed **just as hard**. They aren’t in the paper.'] },
        { kind: 'explore', title: 'Which move?', text: 'Direction, and one life or two?', visual: () => h(MobileLab) },
        { kind: 'teach', title: 'Mobility', text: ['**Vertical:** up OR down. **Horizontal:** same level.', '**Intra**generational: in one life. **Inter**generational: parents compared with children.', 'It depends on schools, the economy and discrimination, not only on diligence.'], remember: 'INTRA: inside one life. INTER: between lives.' },
        { kind: 'teach', title: 'Meritocracy', text: ['**Meritocracy:** everyone gets what they achieve by talent and effort. An **ideal**.', 'It would need equal starting lines. In reality capital runs along.', 'Belief in it has a downside: those at the bottom look “to blame” (just-world belief, **8B.1**).'], remember: 'Fair race, unequal starting lines.' },
        { kind: 'match', title: 'Four systems', intro: 'Pair them.', pairs: [['Position by birth, for life', 'Caste'], ['Position by birth, work and money', 'Class'], ['Position by achievement only', 'Meritocracy (ideal)'], ['From one job to an equal one', 'Horizontal mobility']] },
        { kind: 'mnemonic', title: 'Intra, inter', phrase: 'INTRAvenous: inside ONE body. INTERnational: between nations', parts: [{ cue: 'INTRAvenous', means: 'Intragenerational: in one life' }, { cue: 'INTERnational', means: 'Intergenerational: between generations' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.2-3a', prompt: 'A warehouse worker becomes manager, and his son warehouse worker again. What does this show?', options: ['Upward within one life, then downward between generations', 'Only horizontal mobility', 'A caste system', 'Twice upward'], answer: 0, why: ['First intra-, then intergenerational.', 'The level changes.', 'There it couldn’t change.', 'No.'] } },
      ],
    },
    {
      id: '10A.2-4',
      title: 'Enough to live on?',
      emoji: '🧺',
      blurb: 'Poverty, exclusion, global gaps, and the health gradient.',
      covers: [7, 8, 13, 14, 15],
      slides: [
        { kind: 'story', title: 'The class trip', emoji: '🎒', text: ['Nobody goes hungry at Mia’s home. But on the morning of the class trip she has a “**stomach ache**”. Again.', 'It cost 40 dollars. Poverty can also mean: not being able to **take part**.'] },
        { kind: 'explore', title: 'Two poverty lines', text: 'Raise only the median.', visual: () => h(LineLab) },
        { kind: 'teach', title: 'Poverty and exclusion', text: ['**Absolute:** basic needs aren’t met, wherever you live. **Relative:** far below what’s usual in one’s own society, often 50 or 60% of the median.', '**Social exclusion:** shut out of work, voting, clubs, doctors, friendships. Through **segregation** (**10A.1**) and **isolation**, often against one’s will.'], remember: 'Absolute: to survive. Relative: to take part.' },
        { kind: 'explore', title: 'The gradient', text: 'Climb the rungs.', visual: () => h(RungLab) },
        { kind: 'teach', title: 'The whole world', text: ['The gaps are widest **between countries**: income, clean water, schools, deaths in childbirth.', 'Core and periphery (**9B.2**) explain part of it: trade, colonial past, debts.', 'Yet a rich country with great inequality can have worse average health than a poorer one with less.'], remember: 'It’s not only how much, but how it’s shared.' },
        { kind: 'mnemonic', title: 'Two lines', phrase: 'ABSOLUTE is a rock, RELATIVE is a boat on the tide', parts: [{ cue: 'rock', means: 'Fixed: basic needs' }, { cue: 'tide', means: 'Rises and falls with the median' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.2-4a', prompt: 'In a recession everyone’s income falls by the same 20%. What happens to relative poverty (50% of the median)?', options: ['It stays the same, though everybody has less', 'It doubles', 'It vanishes', 'It rises by 20%'], answer: 0, why: ['The line falls along. Absolute poverty may well rise.', 'The proportions are the same.', 'No.', 'The line falls by 20%, too.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'The ladder', sources: [], note: 'Social stratification.' },
    { id: 1, parent: 0, label: 'What puts you there', sources: [], note: 'SES; class, status, power.' },
    { id: 2, parent: 0, label: 'What keeps you there', sources: [], note: 'Three capitals, reproduction, false consciousness.' },
    { id: 3, parent: 0, label: 'Mobility', sources: [], note: 'Vertical, horizontal; intra, inter.' },
    { id: 4, parent: 0, label: 'Poverty', sources: [], note: 'Absolute, relative; exclusion.' },
    { id: 5, parent: 0, label: 'Health gradient', sources: [], note: 'Every rung counts.' },
  ],
  connections: [
    { code: '9A.1', label: 'Theories', why: 'Marx, Weber and conflict theory.' },
    { code: '9B.1', label: 'Demographic structure', why: 'Where identities cross.' },
    { code: '10A.3', label: 'Health disparities', why: 'What the gradient does.' },
    { code: '9A.2', label: 'Social institutions', why: 'School as a ladder and a filter.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 10A.', 'Written with a point list from your Khan notes, demographics answers and identity and social interaction answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Privilege, Bourdieu’s name for the capitals, the passengers of the Titanic, the shape of the gradient, inequality and health between rich countries and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
