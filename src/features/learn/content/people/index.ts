import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AgingLab, BoxSteps, CohortSteps, CrossLab, DependLab, FourLab, JobTable, MadeSteps, RaceLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 9B.1 Demographic structure: four lessons, in teaching order. */
export const people: LearnSubtopic = {
  code: '9B.1',
  hook: 'A form asks for five crosses: age, sex, origin, passport, family. How much does it know about you now?',
  passages: [
    {
      id: 'jobs',
      title: 'Where the roads cross',
      text: ['A city follows 800 nurses with equal training, half of them immigrants. In each half some belong to the country’s majority group and some to a minority. It measures the time until the first job (Table 1).'],
      figure: () => h(JobTable),
    },
  ],
  lessons: [
    {
      id: '9B.1-1',
      title: 'Your birth year',
      emoji: '🎂',
      blurb: 'Age, cohorts, and growing old.',
      covers: [0, 1, 2, 3],
      slides: [
        { kind: 'story', title: 'Grandma’s string', emoji: '🧵', text: ['Grandma keeps every bit of string. “Old people are like that”, you think. But she’s been doing it since she was **nine**, when there was nothing.', 'It isn’t her age. It’s her **birth year**.'] },
        { kind: 'animate', title: 'One crisis, three ages', visual: CohortSteps, steps: ['Three people of different ages.', 'A crisis comes. It means something different to each.', 'Decades later their **cohorts** still differ.', 'Careful with studies: age and cohort are easily mixed up.'] },
        { kind: 'explore', title: 'How does one age well?', text: 'Five voices, five theories.', visual: () => h(AgingLab) },
        { kind: 'explore', title: 'Who supports whom?', text: 'Change the population.', visual: () => h(DependLab) },
        { kind: 'teach', title: 'What age means', text: ['**Old** is what a society says it is: wise elder here, “burden” there. Prejudice against it: **ageism**.', 'Conflict theory asks who gets jobs, pensions and care: young or old.', '**Life course:** what happened early adds up through the years, for health too (**10A.3**).'], remember: 'Cohort: the same history at the same age.' },
        { kind: 'mnemonic', title: 'Theories of aging', phrase: 'ACtive CONnie DIScreetly LIFts STRing', parts: [{ cue: 'ACtive', means: 'Activity: stay engaged' }, { cue: 'CONnie', means: 'Continuity: keep habits' }, { cue: 'DIScreetly', means: 'Disengagement: step back' }, { cue: 'LIFts', means: 'Life course: the whole story' }, { cue: 'STRing', means: 'Age stratification: society’s layers' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.1-1a', prompt: 'Which study best separates the effect of AGE from that of the cohort?', options: ['Several birth years, each followed for decades', 'One survey today', 'Asking only the old', 'Asking only the young'], answer: 0, why: ['Then you see change within each cohort.', 'Age and birth year coincide.', 'No comparison.', 'No comparison.'] } },
      ],
    },
    {
      id: '9B.1-2',
      title: 'Body, self, role, love',
      emoji: '👠',
      blurb: 'Sex, gender, and sexual orientation.',
      covers: [4, 5, 6, 7, 15],
      slides: [
        { kind: 'story', title: 'The king’s heels', emoji: '👠', text: ['Look at a portrait of Louis XIV: red **high heels**. That was the height of manliness.', 'If “manly” can change like this, it can’t come from the shoe.'] },
        { kind: 'explore', title: 'Five different things', text: 'Often thrown together. Pull them apart.', visual: () => h(FourLab) },
        { kind: 'animate', title: 'Who made that rule?', visual: MadeSteps, steps: ['Once it was for men.', 'Once it was for women.', 'Then for men again.', 'Gender is **socially constructed**: made, taught and kept up by people.'] },
        { kind: 'teach', title: 'Gender in society', text: ['We “do” gender every day: praise, laughter, looks. Whoever crosses the line feels it (**7B.3**).', '**Gender segregation:** separate places, jobs or tasks, by **law** or by **custom**. Example: “men’s jobs” and “women’s jobs”, often with unequal pay.', '**Orientation** runs along a range (hetero-, bi-, homosexual, asexual and more), and says nothing about a person’s gender identity.'], remember: 'Identity: who I am. Orientation: whom I love.' },
        { kind: 'mnemonic', title: 'Keep them apart', phrase: 'BODY, BRAIN, BLOUSE, BELOVED', parts: [{ cue: 'BODY', means: 'Sex' }, { cue: 'BRAIN', means: 'Gender identity' }, { cue: 'BLOUSE', means: 'Gender expression' }, { cue: 'BELOVED', means: 'Sexual orientation' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.1-2a', prompt: 'A transgender man is attracted to men. What describes his identity, and what his orientation?', options: ['Identity: man. Orientation: gay', 'Identity: gay. Orientation: man', 'Both: woman', 'It can’t be described'], answer: 0, why: ['Two separate questions.', 'Reversed.', 'He’s a man.', 'It can.'] } },
      ],
    },
    {
      id: '9B.1-3',
      title: 'Boxes on a form',
      emoji: '🗳️',
      blurb: 'Race and ethnicity.',
      covers: [8, 9, 10, 11],
      slides: [
        { kind: 'story', title: 'A new race in flight', emoji: '✈️', text: ['You board in one country and are counted in box A. Eight hours later you land, and suddenly belong in box C.', 'Your genes slept through the whole flight.'] },
        { kind: 'animate', title: 'The same person', visual: BoxSteps, steps: ['The state asks.', 'It asks differently later. The US census has changed its race categories many times.', 'Elsewhere other boxes apply.', 'So race is **made by society**. But being put in a box has real effects on jobs, housing and health.'] },
        { kind: 'explore', title: 'Four terms', text: 'Which one fits?', visual: () => h(RaceLab) },
        { kind: 'teach', title: 'Race and ethnicity', text: ['**Race:** a social category based on looks. There’s more genetic variety **within** such groups than **between** them.', '**Ethnicity:** shared culture, language, origin. One “race” holds many ethnicities, and an ethnicity may cross “races”. **Pluralism:** groups live side by side with equal rights and keep their own culture.', '**Racialization:** a dominant group puts a racial label on others. **Racial formation:** politics, economy and struggles make and change the categories.'], remember: 'Race: how you’re looked at. Ethnicity: what you share.' },
        { kind: 'mnemonic', title: 'Two words', phrase: 'Racial-IZATION is done TO them, ETHnicity is their ETHos', parts: [{ cue: 'done TO them', means: 'Label from outside' }, { cue: 'ETHos', means: 'Shared culture from inside' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9B.1-3a', prompt: '“Race is socially constructed” means:', options: ['The categories are made by people, but have real effects', 'Race doesn’t matter to anybody', 'Race is purely genetic', 'People choose their race freely'], answer: 0, why: ['Like money: made up and very effective.', 'It does matter.', 'The opposite.', 'Others mostly assign it.'] } },
      ],
    },
    {
      id: '9B.1-4',
      title: 'Where roads cross',
      emoji: '🛂',
      blurb: 'Immigration status, its patterns, and intersections.',
      covers: [12, 13, 14],
      slides: [
        { kind: 'story', title: 'The doctor in the taxi', emoji: '🚕', text: ['Your driver was a **surgeon** back home. Here the diploma doesn’t count, the accent is noticed, the visa runs out in June.', 'Which of the three is the problem? It’s the **crossing**.'] },
        { kind: 'teach', title: 'Who comes, and from where', text: ['The origin of immigrants to the USA has shifted: at first mainly northern and western **Europe**, around 1900 southern and eastern Europe, and after the immigration law of **1965** above all **Latin America and Asia**.', '**Status** matters: citizen, permanent resident, temporary visa, refugee, undocumented. It decides about work, insurance, and fear of the doctor.', '**Generations:** children often speak the new language best and translate for their parents.'], remember: 'Status opens or closes doors.' },
        { kind: 'explore', title: 'At the crossing', text: 'Switch the two on.', visual: () => h(CrossLab) },
        { kind: 'match', title: 'What exactly?', intro: 'Pair them.', pairs: [['Fled from persecution', 'Refugee'], ['Lives here with no valid papers', 'Undocumented'], ['Born here to immigrant parents', 'Second generation'], ['Race, class and status act together', 'Intersectionality']] },
        { kind: 'mnemonic', title: 'The word', phrase: 'INTERSECTION: at a crossing cars come from ALL sides', parts: [{ cue: 'INTERSECTION', means: 'Kimberlé Crenshaw’s image, 1989' }, { cue: 'ALL sides', means: 'Race, gender, class, status at once' }], note: 'The image goes back to Kimberlé Crenshaw.' },
        { kind: 'check', question: { id: '9B.1-4a', prompt: 'A firm says: “We hire women (all white) and black people (all men). So we don’t discriminate.” Which group is overlooked?', options: ['Black women', 'White men', 'White women', 'Black men'], answer: 0, why: ['Exactly this kind of case led to the idea of intersectionality.', 'Not disadvantaged here.', 'They’re hired.', 'They’re hired.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Who’s in a society?', sources: [], note: 'Demographic structure.' },
    { id: 1, parent: 0, label: 'Age', sources: [], note: 'Cohorts, theories, dependency ratio.' },
    { id: 2, parent: 0, label: 'Gender', sources: [], note: 'Body, identity, expression, role.' },
    { id: 3, parent: 0, label: 'Orientation', sources: [], note: 'Whom one loves. A range.' },
    { id: 4, parent: 0, label: 'Race and ethnicity', sources: [], note: 'Built on looks; shared culture.' },
    { id: 5, parent: 0, label: 'Immigration', sources: [], note: 'Status, waves, crossings.' },
  ],
  connections: [
    { code: '8A.1', label: 'Self-concept and identity', why: 'The same traits from inside.' },
    { code: '8C.4', label: 'Discrimination', why: 'What the boxes lead to.' },
    { code: '10A.2', label: 'Social class', why: 'Intersectionality again.' },
    { code: '7B.4', label: 'Socialization', why: 'How gender roles are learned.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 9B.', 'Written with a point list from your demographics answers, identity and social interaction answers and Khan notes. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The history of heels and programming, the shift in immigration to the USA, genetic variety within groups and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
