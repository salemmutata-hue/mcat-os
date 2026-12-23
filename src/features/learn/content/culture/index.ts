import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AbroadLab, BagLab, GroupLab, LagLab, MediaLab, MilkLab, MixSteps, MoveLab, PlateLab, VillageTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 9A.3 Culture: five lessons, in teaching order. */
export const culture: LearnSubtopic = {
  code: '9A.3',
  hook: 'A fish doesn’t notice the water. You notice your culture only when you leave it.',
  passages: [
    {
      id: 'device',
      title: 'A new device in the village',
      text: ['A small messaging device reaches a remote village through traders from abroad. For twelve years a researcher asks who owns one and who knows a shared etiquette for it, such as “not at the table” (Table 1).'],
      figure: () => h(VillageTable),
    },
  ],
  lessons: [
    {
      id: '9A.3-1',
      title: 'What’s in the suitcase?',
      emoji: '🧳',
      blurb: 'Elements of culture, things and ideas, how it travels.',
      covers: [0, 1, 9],
      slides: [
        { kind: 'story', title: 'One suitcase', emoji: '✈️', text: ['You’re moving to the other side of the world with **one** suitcase. In go the pot, the photo, your grandmother’s scarf.', 'At customs they weigh it: 23 kilos. But the heaviest things don’t show on the scale: your **language**, your jokes, when to be quiet, what “late” means.'] },
        { kind: 'explore', title: 'Things or ideas?', text: 'Sort five.', visual: () => h(BagLab) },
        { kind: 'teach', title: 'Elements of culture', text: ['**Material:** things. **Symbolic** (nonmaterial): ideas.', '**Values:** what’s good. **Beliefs:** what’s true. **Norms:** how to behave (**7B.3**).', '**Symbols:** signs with shared meaning. **Language:** the largest system of them. **Rituals:** set actions with meaning, such as weddings and graduations.', '**Culture** is the way of life. **Society** is the people and their structure.'], remember: 'Society is the phone, culture the apps.' },
        { kind: 'explore', title: 'How it travels', text: 'Transmission or diffusion?', visual: () => h(MoveLab) },
        { kind: 'mnemonic', title: 'Two directions', phrase: 'Transmit down, diffuse around', parts: [{ cue: 'Transmit down', means: 'From old to young, within the culture' }, { cue: 'diffuse around', means: 'From one culture to another' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.3-1a', prompt: 'Yoga classes are offered in Texas. How did yoga get there?', options: ['Through diffusion', 'Through transmission', 'Through culture lag', 'Through assimilation'], answer: 0, why: ['From one culture to another.', 'That’s to the next generation.', 'That’s about delay.', 'Nobody gave up a culture.'] } },
      ],
    },
    {
      id: '9A.3-2',
      title: 'When cultures move',
      emoji: '🧭',
      blurb: 'Lag, shock, assimilation, multiculturalism.',
      covers: [2, 3, 4, 5],
      slides: [
        { kind: 'story', title: 'Red flag ahead', emoji: '🚗', text: ['England, 1865. A steam carriage may drive on the road, but only at walking pace and with a person **walking in front** to warn people.', 'The machine was ready. The people weren’t. It took 31 years until the law was gone.'] },
        { kind: 'explore', title: 'Culture lag', text: 'Move to the year with the largest gap.', visual: () => h(LagLab) },
        { kind: 'explore', title: 'Culture shock', text: 'Spend a year abroad.', visual: () => h(AbroadLab) },
        { kind: 'animate', title: 'When groups meet', visual: MixSteps, steps: ['Three groups, one city.', '**Assimilation:** the smaller ones take on the ways of the largest and give up their own.', '**Multiculturalism:** each keeps its own; all are equally respected. The “salad bowl”.', 'Sometimes something **new** arises: new music, new dishes.'] },
        { kind: 'teach', title: 'Four terms', text: ['**Culture lag:** things run ahead of ideas and rules.', '**Culture shock:** a person feels lost in a foreign culture.', '**Assimilation:** the old is replaced. **Multiculturalism:** both stay.', 'Ethnic neighborhoods (**enclaves**) can slow assimilation, and at the same time give newcomers a hold.'], remember: 'Lag hits a society, shock hits a person.' },
        { kind: 'mnemonic', title: 'Pot or bowl', phrase: 'Soup or salad?', parts: [{ cue: 'Soup', means: 'Assimilation: everything becomes one' }, { cue: 'salad', means: 'Multiculturalism: every leaf stays itself' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.3-2a', prompt: 'Genetic tests can be had for little money, but laws on who may see the results are missing. This is', options: ['culture lag', 'culture shock', 'assimilation', 'diffusion'], answer: 0, why: ['The technology is ahead of the rules.', 'Nobody is lost abroad.', 'No culture is being given up.', 'It’s about delay, not about spread.'] } },
      ],
    },
    {
      id: '9A.3-3',
      title: 'Different, or against?',
      emoji: '🛹',
      blurb: 'Subculture, counterculture, and how we judge.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'The skate park', emoji: '🛹', text: ['Words nobody else understands, shoes with holes on the side, their own heroes. At six they all go home for dinner.', '**Different**, sure. But **against** something? There’s the whole difference.'] },
        { kind: 'explore', title: 'Different or against?', text: 'Sort five groups.', visual: () => h(GroupLab) },
        { kind: 'teach', title: 'Three sizes', text: ['**Subculture:** its own norms, **in step** with the main ones.', '**Counterculture:** its norms **contradict** the main ones.', '**Microculture:** covers only part of life, such as a sorority or an office.', 'A test: does the group **fit into** society, or does it want to **replace** its rules?'], remember: 'Sub = under the same roof. Counter = against it.' },
        { kind: 'explore', title: 'Whose glasses?', text: 'Same plate, two judgments.', visual: () => h(PlateLab) },
        { kind: 'teach', title: 'Judging', text: ['**Ethnocentrism:** your own culture is the measure.', '**Cultural relativism:** understand a culture by **its own** standards. That doesn’t mean you have to approve of everything.', 'In the clinic: ask what a treatment means to the family before you call them “difficult”.'], remember: 'Ethno: mine is the ruler. Relative: theirs is the ruler.' },
        { kind: 'mnemonic', title: 'Counterculture', phrase: 'Counter-clockwise runs against the clock', parts: [{ cue: 'Counter', means: 'Against the main norms' }, { cue: 'the clock', means: 'The society that keeps ticking' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.3-3a', prompt: 'Online gamers have their own language and meet every night. They work, vote and pay taxes. This is', options: ['a subculture', 'a counterculture', 'assimilation', 'ethnocentrism'], answer: 0, why: ['Their own world, no opposition.', 'They oppose no central norms.', 'They haven’t given anything up.', 'Nobody is judging.'] } },
      ],
    },
    {
      id: '9A.3-4',
      title: 'What everyone’s watching',
      emoji: '📺',
      blurb: 'Mass media, popular and high culture.',
      covers: [7],
      slides: [
        { kind: 'story', title: 'Monday, 8 a.m.', emoji: '☕', text: ['“Did you see it last night?” At the coffee machine ten people who hardly know each other talk about one show.', 'Ten strangers, one story. That’s **popular culture**.'] },
        { kind: 'teach', title: 'Popular and high', text: ['**Mass media:** reach many at once. TV, radio, newspapers, social media.', '**Popular culture:** for the many. Pop songs, series, football.', '**High culture:** for a wealthy or educated few. Opera, galleries.', 'The line moves: Shakespeare was once entertainment for **everyone**.'], remember: 'Pop: the crowd. High: the few.' },
        { kind: 'explore', title: 'Three viewers', text: 'Who sees what in the same screen?', visual: () => h(MediaLab) },
        { kind: 'teach', title: 'What media do to us', text: ['They **socialize** (**7B.4**): we learn how “people like that” behave.', '**Gatekeepers** decide what gets through. Today algorithms, too.', '**Stereotypes:** whoever appears only in one kind of role is seen that way (**8B**).'], remember: 'What’s shown counts, and what’s missing.' },
        { kind: 'mnemonic', title: 'Gatekeeper', phrase: 'Who holds the gate, writes the fate', parts: [{ cue: 'gate', means: 'Owners, editors, algorithms choose' }, { cue: 'fate', means: 'Of which stories and groups we see' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.3-4a', prompt: 'A sociologist says: “Sports broadcasts give millions a shared topic and strengthen the feeling of us.” Which view?', options: ['Functionalism', 'Conflict theory', 'Feminist theory', 'Rational choice'], answer: 0, why: ['Media serve cohesion.', 'That would ask who earns from it.', 'That would ask which teams are shown.', 'Nobody is weighing costs.'] } },
      ],
    },
    {
      id: '9A.3-5',
      title: 'Milk makes history',
      emoji: '🐄',
      blurb: 'Evolution and human culture.',
      covers: [8],
      slides: [
        { kind: 'story', title: 'A glass of milk', emoji: '🥛', text: ['Most adults on Earth digest milk sugar poorly. In some regions, though, nearly everyone can drink it.', 'The reason? Their ancestors kept **cows**. A **custom** changed the **genes**.'] },
        { kind: 'explore', title: 'From custom to gene', text: 'How large must the advantage be?', visual: () => h(MilkLab) },
        { kind: 'teach', title: 'Two kinds of inheritance', text: ['**Biological:** genes, from parents, slow (**1C.5**).', '**Cultural:** **learned**, from anyone, and possibly within weeks.', 'They act **on each other**. Evolution gave us a brain that learns, speaks and cooperates. Culture (fire, herds, farming) then changed what was an advantage.', 'Culture itself also “evolves”: useful ideas get copied and improved.'], remember: 'Genes make culture possible, culture shapes genes.' },
        { kind: 'bubbles', title: 'Learned or inherited?', rounds: [{ target: 'Cultural: learned', hits: ['bread recipe', 'greeting', 'alphabet', 'table manners'], misses: ['blood type', 'lactase gene', 'eye color'], lesson: 'Whatever you can pick up from a stranger is culture.' }] },
        { kind: 'mnemonic', title: 'Fast and slow', phrase: 'A meme takes a minute, a gene a millennium', parts: [{ cue: 'meme', means: 'Culture spreads by learning' }, { cue: 'gene', means: 'Genes need generations' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.3-5a', prompt: 'What’s the right order in the milk story?', options: ['Rare gene variant, herding, carriers have more children, variant becomes common', 'Herding, everyone’s genes change by drinking, children inherit it', 'Variant arises because milk is there', 'The variant was always common'], answer: 0, why: ['Culture creates the advantage, selection does the rest.', 'Drinking doesn’t change genes.', 'Mutations don’t aim at anything.', 'Old bones show that it was once rare.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Culture', sources: [], note: 'A shared way of life.' },
    { id: 1, parent: 0, label: 'Material and symbolic', sources: [], note: 'Things and ideas.' },
    { id: 2, parent: 0, label: 'How it travels', sources: [], note: 'Transmission down, diffusion around.' },
    { id: 3, parent: 0, label: 'Lag and shock', sources: [], note: 'Society behind, person lost.' },
    { id: 4, parent: 0, label: 'When groups meet', sources: [], note: 'Soup or salad.' },
    { id: 5, parent: 0, label: 'Sub and counter', sources: [], note: 'Different, or against.' },
    { id: 6, parent: 0, label: 'Judging', sources: [], note: 'Ethnocentrism, relativism.' },
    { id: 7, parent: 0, label: 'Media', sources: [], note: 'Popular, high, gatekeepers.' },
    { id: 8, parent: 0, label: 'Evolution', sources: [], note: 'Milk: custom, then gene.' },
  ],
  connections: [
    { code: '9A.1', label: 'Theories', why: 'Three ways of looking at media.' },
    { code: '7B.3', label: 'Norms', why: 'Every culture has its own.' },
    { code: '1C.5', label: 'Evolution', why: 'Selection, step by step.' },
    { code: '8B.2', label: 'Prejudice', why: 'Where ethnocentrism leads.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 9A.', 'Written with a point list from your Khan notes and your two sociology question sets, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The comparison of society with a phone and culture with its apps comes from your Khan notes. Multiculturalism, the phases of culture shock, enclaves, the red flag law, Shakespeare’s audience and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
