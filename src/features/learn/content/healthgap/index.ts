import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { LoadLab, PressureTable, RatioLab, RiverSteps, SplitLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 10A.3 Health disparities: two lessons, in teaching order. */
export const healthgap: LearnSubtopic = {
  code: '10A.3',
  hook: 'Two babies are born on the same day in the same hospital. Why can one probably expect more healthy years?',
  passages: [
    {
      id: 'pressure',
      title: 'Is it only money?',
      text: ['A team measures blood pressure in 6,000 adults of the invented groups “blues” and “reds”, and sorts them by income as well (Table 1).'],
      figure: () => h(PressureTable),
    },
  ],
  lessons: [
    {
      id: '10A.3-1',
      title: 'Upstream',
      emoji: '🌉',
      blurb: 'What a health disparity is, and how it’s measured.',
      covers: [],
      slides: [
        { kind: 'story', title: 'Three times the same cough', emoji: '🫁', text: ['Little Sam is back in the emergency room. Third time this winter. The doctor gives him the inhaler, and he breathes again.', 'Then he goes home. To the flat with **mold on the wall**.'] },
        { kind: 'animate', title: 'The river', visual: RiverSteps, steps: ['Helping is right.', 'But if it never stops, something’s wrong.', 'Ask **why** they fall in.', 'The cause lies further up: housing, work, food, air.', '**Social determinants of health:** the conditions we’re born into, live and work in.'] },
        { kind: 'explore', title: 'Ill, or badly cared for?', text: 'The most important distinction of this area.', visual: () => h(SplitLab) },
        { kind: 'explore', title: 'Ratio or difference?', text: 'Two ways to measure a gap.', visual: () => h(RatioLab) },
        { kind: 'teach', title: 'Class', text: ['**Gradient** (**10A.2**): every rung counts.', '**Paths:** food, housing, dangerous work, stress, less sleep and exercise, tobacco as a way out.', '**Both directions:** poverty makes ill, and illness makes poor. So a correlation alone doesn’t prove one cause.'], remember: 'Don’t just treat the cough. Look at the wall.' },
        { kind: 'mnemonic', title: 'Outcome or care', phrase: 'CARE has a CAREgiver in it', parts: [{ cue: 'CAREgiver', means: 'Health care disparity: doctor, insurance, treatment' }, { cue: 'has', means: 'No caregiver in the sentence? Then it’s about who is ill' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.3-1a', prompt: '“Farm workers have more skin cancer. And they’re diagnosed later.” What is what?', options: ['First health disparity, then health care disparity', 'Both health disparities', 'First care, then health', 'Neither'], answer: 0, why: ['More illness: outcome. Later diagnosis: access.', 'The second is about access.', 'Reversed.', 'Both are.'] } },
      ],
    },
    {
      id: '10A.3-2',
      title: 'Drop by drop',
      emoji: '💧',
      blurb: 'Gender, race, and how burdens add up.',
      covers: [],
      slides: [
        { kind: 'story', title: 'The stone on the stairs', emoji: '🪨', text: ['The old stairs have a hollow in the middle. No one ever hit them. Just **feet**, every day, for a hundred years.', 'That’s how worry works on blood vessels.'] },
        { kind: 'explore', title: 'Life course', text: 'Pile on burdens. Then move the age.', visual: () => h(LoadLab) },
        { kind: 'teach', title: 'Race', text: ['Racial gaps **shrink** when you compare equal incomes, but they **don’t vanish**.', 'What remains: residential area, wealth, worse care, and the stress of being treated unfairly again and again.', 'It’s mostly **not** a matter of genes: race is a social category (**9B.1**).'], remember: 'Race isn’t the cause. Racism can be one.' },
        { kind: 'teach', title: 'Gender', text: ['**Men** die younger on average: more accidents, riskier jobs, more violence, heart disease earlier, and later to the doctor.', '**Women** live longer, but with more chronic illness, and more often have depression diagnosed.', '**LGBTQ people** have higher rates of depression and suicide attempts. **Minority stress** through rejection explains much of it; support protects.'], remember: 'Men die sooner, women are ill longer.' },
        { kind: 'match', title: 'Which path?', intro: 'From circumstances to the body.', pairs: [['Constant worry about rent', 'Cortisol, blood pressure'], ['Work with solvents', 'Harm at the workplace'], ['Only fast food nearby', 'Diet, diabetes'], ['“Men don’t cry”', 'Late to the doctor']] },
        { kind: 'mnemonic', title: 'Paths', phrase: 'Society Shapes Food, Flats, Fears', parts: [{ cue: 'Society Shapes', means: 'Social determinants' }, { cue: 'Food', means: 'Diet and shops' }, { cue: 'Flats', means: 'Housing, air, noise' }, { cue: 'Fears', means: 'Long-term stress' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.3-2a', prompt: 'Why does the health gap between two groups often grow with age?', options: ['Small daily burdens add up', 'Because the old lie', 'Because genes change', 'Because the young are never ill'], answer: 0, why: ['Cumulative disadvantage.', 'No.', 'No.', 'They are, too.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Who gets ill?', sources: [], note: 'Health disparities: outcomes.' },
    { id: 1, parent: 0, label: 'Class', sources: [], note: 'A gradient on every rung.' },
    { id: 2, parent: 0, label: 'Race', sources: [], note: 'Shrinks with equal income, but remains.' },
    { id: 3, parent: 0, label: 'Gender', sources: [], note: 'Men die sooner, women are ill longer.' },
    { id: 4, parent: 0, label: 'Life course', sources: [], note: 'Drop by drop.' },
    { id: 5, parent: 0, label: 'Upstream', sources: [], note: 'Social determinants.' },
  ],
  connections: [
    { code: '10A.1', label: 'Spatial inequality', why: 'Air, food, safety.' },
    { code: '6C.2', label: 'Stress', why: 'The path through cortisol.' },
    { code: '9A.2', label: 'Social institutions', why: 'Epidemiology and the sick role.' },
    { code: '10A.4', label: 'Health care disparities', why: 'The other half of the split.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 10A.', 'Written with a point list from your Khan notes and demographics answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The river story (a public health classic), minority stress, the health lead of immigrants, sex differences in length of life and illness, and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
