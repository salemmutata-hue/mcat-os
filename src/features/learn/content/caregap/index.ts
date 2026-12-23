import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CathTable, DoorsSteps, HeartSteps, HurdleLab, WhyLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 10A.4 Health care disparities: two lessons, in teaching order. */
export const caregap: LearnSubtopic = {
  code: '10A.4',
  hook: 'The best medicine in the world has one side effect: it only works in those who get it.',
  passages: [
    {
      id: 'cath',
      title: 'The same heart attack',
      text: ['A hospital checks its own numbers: how many patients with a clearly recognized heart attack are treated in time? Then it introduces a fixed checklist for everyone and counts again a year later (Table 1).'],
      figure: () => h(CathTable),
    },
  ],
  lessons: [
    {
      id: '10A.4-1',
      title: 'Hurdles before the door',
      emoji: '🚧',
      blurb: 'Access: money, distance, time, language.',
      covers: [],
      slides: [
        { kind: 'story', title: 'The appointment at ten', emoji: '📅', text: ['The clinic is great. The appointment is free. It’s on **Tuesday at 10**.', 'Rosa cleans until 2. Two buses there, two back, one day’s pay lost, nobody for the baby. “Patient **didn’t show up**”, says the file.'] },
        { kind: 'animate', title: 'Six people, one symptom', visual: DoorsSteps, steps: ['All need help.', 'Cost and insurance.', 'Distance, bus, time off.', 'Language, trust, prejudice.', 'Whoever isn’t in the waiting room doesn’t show up in your picture either.'] },
        { kind: 'explore', title: 'Build the hurdles', text: 'They multiply!', visual: () => h(HurdleLab) },
        { kind: 'teach', title: 'Class and care', text: ['Without **insurance** people come later, sicker, and through the emergency room. In the end it’s even more expensive.', 'Poor and rural districts have fewer doctors.', '**Equality:** the same for all. **Equity:** to each what they need to arrive at the same goal.'], remember: 'Not “didn’t show up”, but “couldn’t”.' },
        { kind: 'mnemonic', title: 'Hurdles', phrase: 'My Bus Takes Longer Than Yours', parts: [{ cue: 'My', means: 'Money and insurance' }, { cue: 'Bus', means: 'Bus: distance' }, { cue: 'Takes', means: 'Time off work' }, { cue: 'Longer', means: 'Language' }, { cue: 'Than', means: 'Trust' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.4-1a', prompt: 'Which measure works on access, not on the illness itself?', options: ['A free shuttle bus to dialysis', 'A new antibiotic', 'A better scalpel', 'A stronger vaccine'], answer: 0, why: ['It takes away a hurdle.', 'Treatment.', 'Treatment.', 'Prevention, but only for those who get it.'] } },
      ],
    },
    {
      id: '10A.4-2',
      title: 'Behind the door',
      emoji: '🩺',
      blurb: 'Quality: gender, race, and bias in treatment.',
      covers: [],
      slides: [
        { kind: 'story', title: '“It’s probably stress”', emoji: '💗', text: ['Ms. Kim, 54, feels sick, her back hurts, she’s short of breath. “Probably **stress**”, says the first doctor.', 'It’s a **heart attack**. The second doctor finds it, six hours later.'] },
        { kind: 'animate', title: 'The overlooked heart', visual: HeartSteps, steps: ['The heart attack in the textbook.', 'Chest pain is the most common sign in women as well. But other signs come along more often than in men.', 'Whoever isn’t studied becomes “atypical”.', 'Minutes are heart muscle.', 'Fixed steps protect against gut feelings.'] },
        { kind: 'explore', title: 'Why the difference?', text: 'Six cases.', visual: () => h(WhyLab) },
        { kind: 'teach', title: 'Race and care', text: ['Minorities get routine care and some treatments **less often**, even with the same insurance.', 'Reasons: other hospitals, language, less time, **unconscious bias** (**8B.2**), and distrust with historical reasons. In the **Tuskegee** study Black men with syphilis were left untreated for decades, on purpose.', 'A diverse team, interpreters and measuring **one’s own data** help.'], remember: 'Good intentions aren’t a measurement.' },
        { kind: 'teach', title: 'Gender and orientation', text: ['**Men:** less prevention, later to the doctor.', '**Women:** long left out of studies, pain taken less seriously.', '**LGBTQ patients:** avoid care after rejection, and find fewer trained doctors.'], remember: 'Ask, listen, treat the same finding the same way.' },
        { kind: 'mnemonic', title: 'For the doctor you’ll be', phrase: 'LISTEN', parts: [{ cue: 'L', means: 'Language: get an interpreter' }, { cue: 'I', means: 'Insurance: know the options' }, { cue: 'S', means: 'Same steps for the same finding' }, { cue: 'T', means: 'Trust: earn it' }, { cue: 'EN', means: 'ENvironment: ask how they live' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.4-2a', prompt: 'A doctor sincerely believes they treat all alike. The data show a gap. What’s the most sensible next step?', options: ['Take the data seriously and look for the step where the gap arises', 'Delete the data', 'Assume that the patients are to blame', 'Do nothing, since they mean well'], answer: 0, why: ['That’s how the checklist came about.', 'No.', 'An attribution error (8B.1).', 'The effect counts, not the intention.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Who gets care?', sources: [], note: 'Health care disparities: access and quality.' },
    { id: 1, parent: 0, label: 'Access', sources: [], note: 'Money, distance, time, language, trust.' },
    { id: 2, parent: 0, label: 'Quality', sources: [], note: 'Same finding, unequal treatment.' },
    { id: 3, parent: 2, label: 'Gender', sources: [], note: 'Studies without women, men without checkups.' },
    { id: 4, parent: 2, label: 'Race', sources: [], note: 'Bias, and distrust with reasons.' },
    { id: 5, parent: 0, label: 'What helps', sources: [], note: 'Equity, checklists, own data.' },
  ],
  connections: [
    { code: '10A.3', label: 'Health disparities', why: 'Outcome against care.' },
    { code: '8B.2', label: 'Prejudice and bias', why: 'Unconscious, and still effective.' },
    { code: '8C.4', label: 'Discrimination', why: 'Institutional, without ill will.' },
    { code: '9A.2', label: 'Social institutions', why: 'Medicine as an institution.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 10A.', 'Written with a point list from your Khan notes, demographics answers and identity and social interaction answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Heart attack signs in women, the Tuskegee study, equality against equity and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
