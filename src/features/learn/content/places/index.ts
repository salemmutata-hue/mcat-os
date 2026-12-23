import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AirTable, DumpSteps, FormLab, MixLab, TwoLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 10A.1 Spatial inequality: two lessons, in teaching order. Invented districts and groups. */
export const places: LearnSubtopic = {
  code: '10A.1',
  hook: 'Your ZIP code may tell a doctor more about you than your genetic code.',
  passages: [
    {
      id: 'air',
      title: 'The road through the living room',
      text: ['A city compares three districts. A main road runs through district 3. Then a bypass road is built and trucks disappear from the district. Two years later the team measures there again (Table 1).'],
      figure: () => h(AirTable),
    },
  ],
  lessons: [
    {
      id: '10A.1-1',
      title: 'Two stops further',
      emoji: '🚏',
      blurb: 'Residential segregation and what it does.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Same bus, another world', emoji: '🚌', text: ['You doze off on the bus and ride **two stops too far**. The trees are gone. The shop sells chips and cigarettes. The playground is locked.', 'Same bus. Same city. Nobody has crossed a border, and yet you have.'] },
        { kind: 'explore', title: 'Hilltop and Riverside', text: 'Tap and compare.', visual: () => h(TwoLab) },
        { kind: 'explore', title: 'How separate?', text: 'The index of dissimilarity.', visual: () => h(MixLab) },
        { kind: 'explore', title: 'Five patterns on a map', text: 'Which one is it?', visual: () => h(FormLab) },
        { kind: 'teach', title: 'How it comes about', text: ['Not only through money. **Laws, loans and landlords** kept groups apart: in the USA maps marked “risky” districts, and banks refused loans there (**redlining**).', 'What hangs on it: **school, work, safety, doctor, wealth** in the form of a house, and political weight.', '**Isolation** cuts networks: nobody who knows of a job (**10A.2**, social capital). **Political isolation:** little influence on decisions. **Linguistic isolation:** living only among one’s own language, which closes many jobs.'], remember: 'The address decides on chances.' },
        { kind: 'mnemonic', title: 'The index', phrase: 'ZERO = ZEbra well mixed, HUNDRED = HUddled apart', parts: [{ cue: 'ZEbra', means: '0: evenly mixed' }, { cue: 'HUddled apart', means: '100: completely separate' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.1-1a', prompt: 'A law forbids discrimination by landlords. Why does segregation not vanish at once?', options: ['Wealth, networks and prices carry the past forward', 'Because laws are never valid', 'Because nobody moves', 'It does vanish at once'], answer: 0, why: ['Past-in-present (8C.4).', 'They are.', 'People do, but where they can afford to.', 'Sadly not.'] } },
      ],
    },
    {
      id: '10A.1-2',
      title: 'Who lives next to the chimney?',
      emoji: '🏭',
      blurb: 'Safety, violence, and environmental justice.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The yellow curtains', emoji: '🪟', text: ['The curtains used to be **white**. Grandpa coughs, the little one has an inhaler, and at night the trucks rattle.', '“Why don’t you move?” asks the cousin. With **what** money?'] },
        { kind: 'animate', title: 'Where does the dump go?', visual: DumpSteps, steps: ['Everybody makes waste. Nobody wants it next door.', 'Influence keeps it away.', 'So it lands where the resistance is weakest.', 'Health suffers, prices fall, and those left have even less influence.', 'Fair means: share the burdens, **and** decide together.'] },
        { kind: 'teach', title: 'Safety', text: ['Poor, segregated districts see more **violence** on average. Causes: few jobs, little trust in the police, empty houses, no prospects. Not “the kind of people”.', 'Fear itself makes ill: children don’t play outside, sleep is poor, **cortisol** stays high (**6C.2**).', 'What helps: work, meeting places, lighting, neighbors who know one another (**collective efficacy**).'], remember: 'A safe street is medicine.' },
        { kind: 'match', title: 'From place to body', intro: 'Pair cause and effect.', pairs: [['Fine dust', 'Asthma'], ['Old lead pipes and paint', 'Harm to children’s brains'], ['Noise at night', 'Bad sleep, high cortisol'], ['No park, no sidewalk', 'Little exercise']] },
        { kind: 'mnemonic', title: 'What hangs on a place', phrase: 'ADDRESS', parts: [{ cue: 'A', means: 'Air' }, { cue: 'D', means: 'Doctor' }, { cue: 'DR', means: 'DRiving to work' }, { cue: 'E', means: 'Education' }, { cue: 'SS', means: 'Safety and Shops' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '10A.1-2a', prompt: 'Which step is most in the spirit of environmental justice?', options: ['Residents help decide on the site, and burdens are spread', 'The plant is hidden behind a hedge', 'Residents get masks', 'The cheapest site always wins'], answer: 0, why: ['Fair sharing plus a say.', 'The dust stays.', 'It treats the effects.', 'That’s exactly how the imbalance arises.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Where you live', sources: [], note: 'Place shapes life.' },
    { id: 1, parent: 0, label: 'Segregation', sources: [], note: 'Index: 0 mixed, 100 separate.' },
    { id: 2, parent: 1, label: 'Mismatch', sources: [], note: 'Jobs here, people there.' },
    { id: 3, parent: 0, label: 'Safety', sources: [], note: 'Violence and fear make ill.' },
    { id: 4, parent: 0, label: 'Environmental justice', sources: [], note: 'Share burdens, have a say.' },
  ],
  connections: [
    { code: '9B.2', label: 'Demographic shifts', why: 'Suburbs, decline and gentrification.' },
    { code: '8C.4', label: 'Discrimination', why: 'Institutional and past-in-present.' },
    { code: '6C.2', label: 'Stress', why: 'How a place gets under the skin.' },
    { code: '10A.3', label: 'Health disparities', why: 'What comes of it.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 10A.', 'Written with a point list from your Khan notes and demographics answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Redlining, the formula of the index, lead, collective efficacy, the lighting study and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Districts and passage data are made up for practice.'],
}
