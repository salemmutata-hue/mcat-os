import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { GroupLab, HatLab, JobTable, OfficeLab, OrgLab, StatusLab, TieLab, WebLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 8C.1 Elements of social interaction: three lessons, in teaching order. */
export const society: LearnSubtopic = {
  code: '8C.1',
  hook: 'You’re at least ten people. This morning you’ve already been four of them.',
  passages: [
    {
      id: 'jobs',
      title: 'Who told you about the job?',
      text: ['A team asks 200 people who found their job through someone they knew: how often did you see this person at the time? And had you heard of the firm before? (Table 1).'],
      figure: () => h(JobTable),
    },
  ],
  lessons: [
    {
      id: '8C.1-1',
      title: 'A head full of hats',
      emoji: '🎩',
      blurb: 'Status and role, strain, conflict and exit.',
      covers: [0, 1, 2, 3, 4],
      slides: [
        { kind: 'story', title: '8:00 to 9:00', emoji: '🎩', text: ['8:00 you’re a **sibling** and share the last toast. 8:20 a **passenger**, 8:45 a **student**, 9:00 a **colleague**. Each time you speak differently.', 'Nobody handed you a script. And yet you know every text.'] },
        { kind: 'teach', title: 'Status is, role does', text: ['**Status:** your **position**. **Ascribed:** given (birth, age). **Achieved:** by what you do, good or bad.', '**Master status:** one that outshines the others.', '**Role:** the **behavior** expected of a status. You **have** a status, you **play** a role.'], remember: 'Status you have. Role you play.' },
        { kind: 'explore', title: 'Given, earned, or outshining?', text: 'Six statuses.', visual: () => h(StatusLab) },
        { kind: 'explore', title: 'When hats pinch', text: 'Count the hats.', visual: () => h(HatLab) },
        { kind: 'teach', title: 'Three problems', text: ['**Role strain:** too many demands within **one** role.', '**Role conflict:** **two or more** roles clash.', '**Role exit:** you give up a role: retiring, divorce, leaving a religious order. Often in steps: doubt, looking for alternatives, a turning point, a new identity.'], remember: 'One hat pinches: strain. Two hats fight: conflict.' },
        { kind: 'mnemonic', title: 'Strain or conflict', phrase: 'Strain: Single role. Conflict: Couple of roles.', parts: [{ cue: 'Single', means: 'Role strain: within one role' }, { cue: 'Couple', means: 'Role conflict: between two or more' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.1-1a', prompt: 'A police officer has to arrest their own brother. What’s this?', options: ['Role conflict', 'Role strain', 'Role exit', 'Ascribed status'], answer: 0, why: ['Officer and sibling.', 'For that both demands would come from one role.', 'No role is given up.', 'Brother is one, but that’s not the problem.'] } },
      ],
    },
    {
      id: '8C.1-2',
      title: 'Circles and threads',
      emoji: '🕸️',
      blurb: 'Groups, their size, and networks.',
      covers: [5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'A postcard to a stranger', emoji: '✉️', text: ['In the 1960s Stanley Milgram gave people a letter for a **stranger** far away. They could only pass it on to somebody they knew by first name.', 'Many letters got lost. Those that arrived needed only about **six** steps. A small world.'] },
        { kind: 'explore', title: 'Which group?', text: 'Five groups.', visual: () => h(GroupLab) },
        { kind: 'teach', title: 'Groups', text: ['**Group:** two or more people who interact and feel that they belong. Waiting at the bus stop isn’t one.', '**Primary:** small, close, lasting. **Secondary:** larger, for a purpose.', '**In-group:** “us”. **Out-group:** “them” (**8B.2**).', '**Reference group:** a yardstick. You needn’t belong to it.'], remember: 'Primary: about the people. Secondary: about the purpose.' },
        { kind: 'explore', title: 'Count the ties', text: 'Add people.', visual: () => h(TieLab) },
        { kind: 'explore', title: 'Strong and weak', text: 'Two circles of friends and one thread.', visual: () => h(WebLab) },
        { kind: 'teach', title: 'Networks', text: ['**Network:** people (nodes) and their ties.', '**Strong ties** carry you when things are bad. **Weak ties** bring what’s new.', 'What you can reach through your ties is **social capital** (**10A.2**).', 'Things spread through networks: jobs, colds, smoking, happiness.'], remember: 'Strong ties hug, weak ties open doors.' },
        { kind: 'mnemonic', title: 'Group size', phrase: 'Dyad: a Duo that can Die. Triad: a Tripod that sTands', parts: [{ cue: 'Die', means: 'Dyad: close, but fragile' }, { cue: 'sTands', means: 'Triad: more stable' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.1-2a', prompt: 'How many handshakes are there if five people all shake hands with each other?', options: ['10', '5', '20', '25'], answer: 0, why: ['5 × 4 ÷ 2.', 'That’s people.', 'Every handshake counted twice.', 'Nobody shakes their own hand.'] } },
      ],
    },
    {
      id: '8C.1-3',
      title: 'Form 12b, please',
      emoji: '🏢',
      blurb: 'Organizations, bureaucracy, and what becomes of it.',
      covers: [9, 10, 11, 12, 13],
      slides: [
        { kind: 'story', title: 'The counter', emoji: '🗂️', text: ['“You need form 12b.” “Where do I get it?” “At counter 7.” Counter 7: “**With** form 12a.”', 'Terrible. But imagine the opposite: the clerk decides **by mood**, and the cousin goes first. Bureaucracy was once **progress**.'] },
        { kind: 'teach', title: 'Formal organizations', text: ['**Formal organization:** built on purpose, with goals, rules and offices. It goes on when people leave.', '**Utilitarian:** for pay or a diploma. **Normative:** for a shared cause. **Coercive:** no choice.', '**Bureaucracy** is its most common form of administration.'], remember: 'Pay, cause, or compulsion.' },
        { kind: 'explore', title: 'Max Weber’s ideal', text: 'Look at both sides of each feature.', visual: () => h(OfficeLab) },
        { kind: 'explore', title: 'Kinds and dangers', text: 'Five cases.', visual: () => h(OrgLab) },
        { kind: 'teach', title: 'Two warnings', text: ['**Iron law of oligarchy** (Michels): even in democratic organizations power ends up with a **few**. They have the information, the contacts and the time.', '**McDonaldization** (George Ritzer): **efficiency, calculability, predictability, control** spread everywhere: school, hospital, dating. Cheap and reliable, but cold.', '**Trained incapacity:** so specialized that one no longer sees the whole. **Alienation:** feeling like a cog that has no say.', '“**Ideal**” with Weber means “pure type”, not “wonderful”.'], remember: 'Oligarchy: few on top. McDonald’s: same everywhere.' },
        { kind: 'mnemonic', title: 'Weber’s five', phrase: 'Dogs Have Really Icy Snouts', parts: [{ cue: 'Dogs', means: 'Division of labor' }, { cue: 'Have', means: 'Hierarchy' }, { cue: 'Really', means: 'Rules in writing' }, { cue: 'Icy', means: 'Impersonality' }, { cue: 'Snouts', means: 'Skill decides on hiring' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '8C.1-3a', prompt: 'A hospital measures nurses only by minutes per patient. Which part of McDonaldization is that?', options: ['Calculability', 'Oligarchy', 'Role exit', 'Coercion'], answer: 0, why: ['What can be counted is taken for quality.', 'That’s about power.', 'No.', 'Nobody is locked up.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Social building blocks', sources: [], note: 'From one head to a whole organization.' },
    { id: 1, parent: 0, label: 'Status and role', sources: [], note: 'Have and play.' },
    { id: 2, parent: 1, label: 'Trouble', sources: [], note: 'Strain, conflict, exit.' },
    { id: 3, parent: 0, label: 'Groups', sources: [], note: 'Primary, secondary, reference.' },
    { id: 4, parent: 3, label: 'Networks', sources: [], note: 'Strong and weak ties.' },
    { id: 5, parent: 0, label: 'Organizations', sources: [], note: 'Weber’s five, two warnings.' },
  ],
  connections: [
    { code: '8A.1', label: 'Self-concept', why: 'Roles become identity.' },
    { code: '8B.2', label: 'Prejudice and bias', why: 'In-group and out-group.' },
    { code: '9A.2', label: 'Social institutions', why: 'Where organizations do their work.' },
    { code: '10A.2', label: 'Social class', why: 'Networks as capital.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 8C.', 'Written with a point list from your identity and social interaction answers, Khan notes and demographics answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Weak ties and jobs, the letter study, steps of role exit and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
