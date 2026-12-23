import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { KindLab, MailTable, MertonLab, PowerLab, RuleSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8C.4 Discrimination: two lessons, in teaching order. Examples use invented teams only. */
export const discrimination: LearnSubtopic = {
  code: '8C.4',
  hook: 'Can a door be unfair when there’s nobody standing at it?',
  passages: [
    {
      id: 'mail',
      title: 'The same letter, another name',
      text: ['A team sends 400 applications to firms, all equally good. Chance decides whether a typical blue or a typical red name is at the top. In half of the applications the name is hidden from the firm until after the decision (Table 1).'],
      figure: () => h(MailTable),
    },
  ],
  lessons: [
    {
      id: '8C.4-1',
      title: 'Feeling and doing',
      emoji: '🚪',
      blurb: 'Prejudice and discrimination, together and apart.',
      covers: [1],
      slides: [
        { kind: 'story', title: '“The room’s gone”', emoji: '📞', text: ['You call about a room. “**Sorry, gone.**” Your friend with another accent calls five minutes later. “**Sure, come by!**”', 'What did the landlord **feel**? You don’t know. What he **did**, you do.'] },
        { kind: 'teach', title: 'Two different things', text: ['**Prejudice** (**8B.2**): an attitude, a feeling. **Discrimination:** an **act** that treats people unequally because of their group.', 'Often they go together. But each can exist **without** the other.', 'That’s important for studies: a questionnaire measures attitudes, and letters with different names measure **acts**.'], remember: 'PREjudice comes before. DISCRIMINation is doing.' },
        { kind: 'explore', title: 'Four combinations', text: 'After the sociologist Robert Merton.', visual: () => h(MertonLab) },
        { kind: 'match', title: 'Feeling or doing?', intro: 'Pair them.', pairs: [['Dislikes reds, but serves them politely', 'Prejudice alone'], ['Follows an unfair rule without dislike', 'Discrimination alone'], ['Dislikes reds and turns them away', 'Both'], ['Changes the unfair rule', 'Neither']] },
        { kind: 'mnemonic', title: 'Two words', phrase: 'PREjudice: PRE-judged in the head. DISCRIMination: DIShes out unequally', parts: [{ cue: 'PRE-judged', means: 'Attitude, before knowing the person' }, { cue: 'DIShes out', means: 'Act: unequal treatment' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.4-1a', prompt: 'A nurse believes that all patients get the same pain relief. The records show: reds get less. What’s there?', options: ['Discrimination, possibly without awareness', 'No discrimination, since she means well', 'Only prejudice', 'A master status'], answer: 0, why: ['The act counts. That’s why one looks at records.', 'Good intentions don’t undo the effect.', 'The act is documented.', 'No.'] } },
      ],
    },
    {
      id: '8C.4-2',
      title: 'Rules with a slope',
      emoji: '📐',
      blurb: 'Individual and institutional discrimination, and who has the power.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'The staircase', emoji: '🪜', text: ['A town hall has only a staircase. No sign says “No wheelchairs”. The architect was a kind person. The doorman is, too.', 'And yet someone sits outside. **The staircase** discriminates.'] },
        { kind: 'animate', title: 'How the past lives on', visual: RuleSteps, steps: ['First open exclusion.', 'It’s abolished.', 'But a new rule builds on the old one: **past-in-present** discrimination.', 'One area pulls the next along: **side-effect** discrimination.', 'Without a single act of ill will.'] },
        { kind: 'explore', title: 'Which kind?', text: 'Six cases.', visual: () => h(KindLab) },
        { kind: 'teach', title: 'Individual or institutional', text: ['**Individual:** one person treats another unequally.', '**Institutional:** laws, rules and habits of schools, banks, firms, courts or hospitals. On purpose **or not**.', 'To recognize it, ask: **if you replaced all the people, would the unfairness remain?** Then it’s in the institution.'], remember: 'Change the people, and it’s still there: institutional.' },
        { kind: 'explore', title: 'Same dislike, different harm', text: 'Move power and dislike.', visual: () => h(PowerLab) },
        { kind: 'teach', title: 'Power, prestige, class', text: ['**Power:** makes and enforces rules. Without it prejudice hurts, but it closes few doors.', '**Prestige:** whoever is respected is believed: “The bank will have its reasons.”', '**Class:** money buys good districts, schools, lawyers, and so the lead is passed on (**10A.2**).'], remember: 'Prejudice plus power makes a system.' },
        { kind: 'mnemonic', title: 'Four kinds', phrase: 'I Ignore Such Prejudice', parts: [{ cue: 'I', means: 'Individual: one person' }, { cue: 'Ignore', means: 'Institutional: rules' }, { cue: 'Such', means: 'Side-effect: another area' }, { cue: 'Prejudice', means: 'Past-in-present: old injustice in a neutral rule' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.4-2a', prompt: 'A hospital changes its entire staff, yet reds still wait longer, because their district has the oldest ambulance. What kind of discrimination is it?', options: ['Institutional', 'Individual', 'None', 'Self-stigma'], answer: 0, why: ['The people changed, the unfairness stayed.', 'It doesn’t depend on single people.', 'The effect is there.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Discrimination', sources: [], note: 'Unequal treatment: an act.' },
    { id: 1, parent: 0, label: 'With or without prejudice', sources: [], note: 'Four combinations.' },
    { id: 2, parent: 0, label: 'Individual', sources: [], note: 'One person.' },
    { id: 3, parent: 0, label: 'Institutional', sources: [], note: 'Rules, on purpose or not.' },
    { id: 4, parent: 3, label: 'Echoes', sources: [], note: 'Side-effect, past-in-present.' },
    { id: 5, parent: 0, label: 'Power', sources: [], note: 'Who holds the posts closes the doors.' },
  ],
  connections: [
    { code: '8B.2', label: 'Prejudice and bias', why: 'The feeling before the act.' },
    { code: '9A.2', label: 'Social institutions', why: 'Where the rules are made.' },
    { code: '10A.2', label: 'Social class', why: 'How a lead is passed on.' },
    { code: '10A.4', label: 'Health care disparities', why: 'What it does to patients.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8C.', 'Written with a point list from your identity and social interaction answers and Khan notes. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Merton’s four types, the letter method, the question “would it remain if the people changed?” and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. Groups and passage data are made up for practice.'],
}
