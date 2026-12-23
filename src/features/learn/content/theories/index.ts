import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BodySteps, CakeLab, CostLab, FunctionLab, LensLab, MeaningLab, MoneySteps, StudyTable, ZoomLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 9A.1 Theoretical approaches: four lessons, in teaching order. */
export const theories: LearnSubtopic = {
  code: '9A.1',
  hook: 'Six people look at the same hospital. Each one sees something different, and each one is right.',
  passages: [
    {
      id: 'school',
      title: 'Four researchers, one school system',
      text: ['Four sociologists study schools in the United States. All of them are thorough, but they start from different theories (Table 1).'],
      figure: () => h(StudyTable),
    },
  ],
  lessons: [
    {
      id: '9A.1-1',
      title: 'Zoom out',
      emoji: '🔭',
      blurb: 'Micro, macro, and society as a body.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The same parade', emoji: '🥁', text: ['Stand at the curb and you see a drummer wink at his daughter. Stand on the 30th floor and you see how a city closes streets, pays police and celebrates itself.', 'Same parade. In sociology this is called **micro** and **macro**.'] },
        { kind: 'explore', title: 'Zoom', text: 'Zoom out. How does the question change?', visual: () => h(ZoomLab) },
        { kind: 'animate', title: 'Functionalism', visual: BodySteps, steps: ['**Durkheim:** society is like a **body**.', 'Each **institution** is an organ with a task.', 'If one fails, it shakes the whole.', 'The others adjust: back to **balance**.'] },
        { kind: 'teach', title: 'Three kinds of effects', text: ['**Manifest function:** intended. School teaches reading.', '**Latent function:** not intended, often useful. School is where friends meet.', '**Dysfunction:** does harm.', '**Social facts:** laws, language, customs. They were there before you and **press** on you. When norms break down: **anomie**.', '(In **psychology**, “functionalism” means something else: William James and what the mind is good for.)'], remember: 'Manifest: on the sign. Latent: on the side.' },
        { kind: 'explore', title: 'Which effect?', text: 'Sort five.', visual: () => h(FunctionLab) },
        { kind: 'mnemonic', title: 'Functionalism', phrase: 'Durk the doctor listens to society’s heart', parts: [{ cue: 'Durk', means: 'Durkheim' }, { cue: 'doctor', means: 'Society is a body' }, { cue: 'heart', means: 'Everything serves the balance' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.1-1a', prompt: 'A hospital is built to heal the sick. It also becomes the biggest employer in town. The second is', options: ['a latent function', 'a manifest function', 'a dysfunction', 'anomie'], answer: 0, why: ['Useful, but not the reason it was built.', 'That’s healing.', 'It does no harm.', 'No norms are missing.'] } },
      ],
    },
    {
      id: '9A.1-2',
      title: 'Who gets the bigger piece?',
      emoji: '🍰',
      blurb: 'Conflict theory and feminist theory.',
      covers: [2, 6],
      slides: [
        { kind: 'story', title: 'Eight at a birthday', emoji: '🎂', text: ['One cake, eight children. Two take **half** of it. The others look at each other.', 'A functionalist says: “How nice, a party.” A **conflict theorist** counts the **pieces**.'] },
        { kind: 'explore', title: 'Cut the cake', text: 'How much can the few take before something gives?', visual: () => h(CakeLab) },
        { kind: 'teach', title: 'Conflict theory', text: ['**Marx:** history is a struggle over **resources**. Owners against workers.', '**Weber:** not just money, also **power and status**.', 'Institutions serve those **on top** and keep things as they are.', 'That explains **change** well, and what holds a society together rather poorly.'], remember: 'Ask: who gains?' },
        { kind: 'teach', title: 'Feminist theory', text: ['Looks at **gender and power**. **Both levels:**', '**Macro:** wages, laws, who leads.', '**Micro:** who’s interrupted, who’s reduced to their **looks** (objectification), whose pain isn’t believed.', '**Glass ceiling:** invisible barrier on the way up. **Glass escalator:** men in “women’s jobs” often rise faster.'], remember: 'From the law to the lunch table.' },
        { kind: 'mnemonic', title: 'Conflict', phrase: 'Marx marks who has more', parts: [{ cue: 'Marx', means: 'Conflict theory' }, { cue: 'more', means: 'Unequal resources drive change' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.1-2a', prompt: '“Good schools stand where rich people live, and so the children of the rich stay rich.” Who says that?', options: ['A conflict theorist', 'A functionalist', 'An interactionist', 'An exchange theorist'], answer: 0, why: ['Institutions keep up the advantage.', 'They’d ask how it serves everyone.', 'They’d look inside a classroom.', 'They’d weigh one person’s choice.'] } },
      ],
    },
    {
      id: '9A.1-3',
      title: 'It means what we make of it',
      emoji: '🌹',
      blurb: 'Symbolic interactionism and social constructionism.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'A nod in Bulgaria', emoji: '🙂', text: ['You ask: “Is there any soup left?” The cook **nods**. You sit down and wait. And wait.', 'In Bulgaria a nod can mean **no**. The movement was the same. The **meaning** wasn’t.'] },
        { kind: 'explore', title: 'One symbol, two people', text: 'Choose a symbol.', visual: () => h(MeaningLab) },
        { kind: 'teach', title: 'Symbolic interactionism', text: ['**Mead, Blumer.** Micro level. Three sentences:', '1. We act according to the **meaning** something has for us.', '2. We learn the meaning **in dealing with others**.', '3. It can **change**.', 'Mead’s I and me and Cooley’s mirror (**8A.2**) belong here.'], remember: 'Meaning, learned from others, changeable.' },
        { kind: 'animate', title: 'Social constructionism', visual: MoneySteps, steps: ['Physically: paper and ink.', '**Everyone agrees**, so it buys bread. That’s **real**.', 'Trust crumbles.', 'Without agreement nothing is left. Similarly built: borders, weekdays, **gender roles, race**, some diagnoses.'] },
        { kind: 'teach', title: 'Telling the two apart', text: ['**Constructionism:** what has **a society** agreed that this IS?', '**Interactionism:** what does it mean to **THESE people, here**?', '“Constructed” doesn’t mean “made up”. The effects are **very real**.'], remember: 'Society’s agreement, or meaning between two.' },
        { kind: 'mnemonic', title: 'The pair', phrase: 'Construct the stage, interact on it', parts: [{ cue: 'Construct the stage', means: 'What everyone takes as given' }, { cue: 'interact on it', means: 'What people mean to each other in the scene' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.1-3a', prompt: 'A study asks how an entire society came to see “childhood” as a phase of life of its own. Which approach?', options: ['Social constructionism', 'Symbolic interactionism', 'Rational choice', 'Conflict theory'], answer: 0, why: ['An agreement across society.', 'That would look at single encounters.', 'Nobody is weighing costs.', 'It’s not about power here.'] } },
      ],
    },
    {
      id: '9A.1-4',
      title: 'What’s in it for me? And six pairs of glasses',
      emoji: '👓',
      blurb: 'Exchange, rational choice, and all six together.',
      covers: [5],
      slides: [
        { kind: 'story', title: 'Moving day', emoji: '📦', text: ['You help a friend move. The third time this year. They never help you.', 'Somewhere in your head a **scale** tips. You suddenly have “a lot on” this weekend.'] },
        { kind: 'explore', title: 'The scale', text: 'When does someone stay, when do they leave?', visual: () => h(CostLab) },
        { kind: 'teach', title: 'Two related ideas', text: ['**Rational choice:** people weigh their options and pick what brings them the **most**.', '**Exchange theory:** the same for **relationships**. Rewards: love, help, status. Costs: time, quarrels. Compare with **alternatives**.', '**Criticism:** we aren’t always calculating, nor do we know everything (**6B**).'], remember: 'Rewards minus costs, compared with the rest.' },
        { kind: 'explore', title: 'One hospital, six pairs of glasses', text: 'Put them on, one after another.', visual: () => h(LensLab) },
        { kind: 'match', title: 'Key question', intro: 'Which theory asks this?', pairs: [['What is it good for?', 'Functionalism'], ['Who gains, who loses?', 'Conflict theory'], ['What does it mean to these two?', 'Symbolic interactionism'], ['What have we all agreed on?', 'Social constructionism'], ['Is it worth it to me?', 'Exchange / rational choice']] },
        { kind: 'mnemonic', title: 'Macro or micro', phrase: 'Fun and Conflict are big; Symbols and Swaps are small', parts: [{ cue: 'big', means: 'Functionalism, conflict theory: macro' }, { cue: 'small', means: 'Interactionism, exchange: micro' }, { cue: 'neither named', means: 'Constructionism, feminist theory: both' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '9A.1-4a', prompt: 'A patient skips the checkup because the drive costs more than they expect from it. Which theory explains it most directly?', options: ['Rational choice', 'Functionalism', 'Symbolic interactionism', 'Social constructionism'], answer: 0, why: ['Weighing costs against gains.', 'That looks at society.', 'No symbol is being read.', 'It’s not about agreement.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Six pairs of glasses', sources: [], note: 'Same scene, different question.' },
    { id: 1, parent: 0, label: 'Functionalism', sources: [], note: 'Macro. Balance.' },
    { id: 2, parent: 1, label: 'Manifest and latent', sources: [], note: 'Intended or on the side.' },
    { id: 3, parent: 0, label: 'Conflict theory', sources: [], note: 'Macro. Who gains?' },
    { id: 4, parent: 0, label: 'Feminist theory', sources: [], note: 'Both levels. Gender and power.' },
    { id: 5, parent: 0, label: 'Symbolic interactionism', sources: [], note: 'Micro. Meaning between people.' },
    { id: 6, parent: 0, label: 'Social constructionism', sources: [], note: 'Real because we agree.' },
    { id: 7, parent: 0, label: 'Exchange', sources: [], note: 'Micro. Rewards minus costs.' },
  ],
  connections: [
    { code: '9A.2', label: 'Social institutions', why: 'Where the glasses are tried out.' },
    { code: '8A.2', label: 'Formation of identity', why: 'Mead and Cooley are interactionists.' },
    { code: '7B.3', label: 'Norms', why: 'Anomie: when norms give way.' },
    { code: '10A.2', label: 'Social class', why: 'What conflict theory counts.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 9A.', 'Written with a point list from your Khan notes and your two sociology question sets, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The idea of looking at one hospital through all six theories comes from your Khan notes. The nod in Bulgaria, glass ceiling and escalator, the criticism of each theory and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage is made up for practice.'],
}
