import type { SortCard } from '../../SortLab'
/** Demographic structure for the 9B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const AGING: SortCard[] = [
  { say: '“I keep my calendar full: choir, garden, grandchildren!”', pick: 'Activity', why: 'Staying engaged makes for well-being.' },
  { say: '“I was always the quiet one with the books. I still am.”', pick: 'Continuity', why: 'Habits and personality go on.' },
  { say: '“Bit by bit I’m handing things over, and society lets go of me too.”', pick: 'Disengagement', why: 'Mutual withdrawal. Much criticized today.' },
  { say: '“To understand my old age, you have to know my childhood, my jobs, my wars.”', pick: 'Life course', why: 'The whole life in its time.' },
  { say: '“At 65 the law sends you out, at 16 it lets you in.”', pick: 'Age stratification', why: 'Society sorts roles and power by age.' },
]
export const EVENT_AGES = [{ who: 'child', age: 8, feels: 'no school, no friends' }, { who: 'young adult', age: 24, feels: 'no first job' }, { who: 'older person', age: 70, feels: 'fear for health' }] as const
/** People under 15 and over 64 for every 100 aged 15 to 64. */
export const dependency = (young: number, work: number, old: number) => (100 * (young + old)) / work
export const FOUR: SortCard[] = [
  { say: 'Chromosomes, hormones, anatomy', pick: 'Sex', why: 'Biology. It varies too (intersex).' },
  { say: '“I know myself to be a woman.”', pick: 'Gender identity', why: 'The inner sense of oneself.' },
  { say: 'Clothes, haircut, voice, manner', pick: 'Gender expression', why: 'What one shows on the outside.' },
  { say: 'Whom one is attracted to', pick: 'Sexual orientation', why: 'About others, not about oneself. A range, not two boxes.' },
  { say: '“Girls don’t do that!”', pick: 'Gender role', why: 'Society’s expectation.' },
]
export const RACE: SortCard[] = [
  { say: 'Common language, festivals, food, history', pick: 'Ethnicity', why: 'Shared culture.' },
  { say: 'A category society has built on looks, such as skin color', pick: 'Race', why: 'Socially made, with very real effects.' },
  { say: 'Immigrants from ten countries arrive. The majority calls them all by one name and treats them as one “race”.', pick: 'Racialization', why: 'A label is put on a group from outside.' },
  { say: 'Over decades laws, economy and protests change which categories exist and what they mean.', pick: 'Racial formation', why: 'Categories are made, changed, and abolished.' },
]
/** Passage: made-up data. Weeks until the first job; per group. */
export const JOBS = [{ id: 'born here, majority', w: 6 }, { id: 'born here, minority', w: 9 }, { id: 'immigrant, majority', w: 10 }, { id: 'immigrant, minority', w: 19 }] as const
export const extra = JOBS[3].w - JOBS[0].w - (JOBS[1].w - JOBS[0].w) - (JOBS[2].w - JOBS[0].w)
