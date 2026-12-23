import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { HiddenLab, InsideSteps, LifeLab, WardTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7B.4 Socialization: two lessons, in teaching order. */
export const socialization: LearnSubtopic = {
  code: '7B.4',
  hook: 'Nobody is born knowing how to stand in line. So who taught you?',
  passages: [
    {
      id: 'ward',
      title: 'What the ward teaches',
      text: ['At a teaching hospital, medical students in their first week, after one year and after three years are asked whether they agree with two sentences (Table 1). All three groups are asked in the same month.'],
      figure: () => h(WardTable),
    },
  ],
  lessons: [
    {
      id: '7B.4-1',
      title: 'Who raised you?',
      emoji: '🧒',
      blurb: 'Socialization and its agents through life.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Dinner in three homes', emoji: '🍜', text: ['In one home you may **slurp** your noodles. In the second you **never** speak with your mouth full. In the third everyone eats with their **right hand**.', 'Each child thinks: “That’s simply how it’s done.”', 'Nobody chose it. They **grew into it**.'] },
        { kind: 'teach', title: 'Socialization', text: ['**Socialization** is the **lifelong** process of learning the **norms and values** of your society, so that you can live in it.', 'You learn by **watching**, by **reward and punishment**, and by being told (**7C**).', 'Those who teach you are the **agents of socialization**.'], remember: 'Lifelong, not only in childhood.' },
        { kind: 'animate', title: 'From outside to inside', visual: InsideSteps, steps: ['First someone has to **tell** you.', 'Praise and looks: **sanctions** (**7B.3**).', 'It becomes a **habit**.', '**Internalized:** the rule is now your own. No one needs to watch any more.'] },
        { kind: 'explore', title: 'Mia grows up', text: 'Who is shaping Mia at each age?', visual: () => h(LifeLab) },
        { kind: 'teach', title: 'The agents', text: ['**Family:** first, strongest early on. Language, trust, values.', '**School:** knowledge plus rules that apply to all.', '**Peers:** equals. They grow strong in the teens. Here you practice independence.', '**Mass media:** show what’s “normal”, to millions at once.', '**Workplace:** the norms of a profession.', 'Others: religion, government.'], remember: 'Family first, peers in the teens, work for grown-ups.' },
        { kind: 'match', title: 'Who taught it?', intro: 'Match what was learned to its agent.', pairs: [['Your first language', 'Family'], ['The slang everyone your age uses', 'Peers'], ['How a “typical” hero looks', 'Mass media'], ['How one hands over a patient', 'Workplace']] },
        { kind: 'mnemonic', title: 'The five agents', phrase: 'Funny Seals Play Many Whistles', parts: [{ cue: 'F', means: 'Family' }, { cue: 'S', means: 'School' }, { cue: 'P', means: 'Peers' }, { cue: 'M', means: 'Media' }, { cue: 'W', means: 'Workplace' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.4-1a', prompt: 'A 60-year-old joins a choir and learns when one claps and when not. Is this socialization?', options: ['Yes, it goes on all through life', 'No, only children are socialized', 'No, a choir isn’t a school', 'Only if it’s a law'], answer: 0, why: ['New group, new norms.', 'A common mistake.', 'Any group can be an agent.', 'Most norms are informal.'] } },
      ],
    },
    {
      id: '7B.4-2',
      title: 'Lessons nobody announces',
      emoji: '🤫',
      blurb: 'Hidden curriculum, groups and learning a new role.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The bell', emoji: '🔔', text: ['Ask an adult what they learned in third grade. Fractions? Half forgotten.', 'But sitting still, waiting, asking to go to the bathroom, being there when it rings? **All still there.**', 'Perhaps this was the real lesson.'] },
        { kind: 'explore', title: 'Hidden curriculum', text: 'Find the lessons that aren’t on the timetable.', visual: () => h(HiddenLab) },
        { kind: 'teach', title: 'What goes unsaid', text: ['The **hidden curriculum** is what school passes on **without saying so**: being on time, obeying, waiting your turn, and also ideas about who is “good at math”.', '**Families** do it too: some parents teach their children to **question** a doctor, others to **listen** quietly. This often differs with **social class** and later opens or closes doors.'], remember: 'What’s modeled is learned, not only what’s taught.' },
        { kind: 'check', question: { id: '7B.4-2a', prompt: 'Which is an example of the hidden curriculum?', options: ['Pupils learn that quick answers earn respect', 'The class learns the capitals', 'The teacher explains photosynthesis', 'The test covers chapter 4'], answer: 0, why: ['Nobody says it, everyone learns it.', 'Openly planned.', 'Openly planned.', 'Openly planned.'] } },
        { kind: 'teach', title: 'Two kinds of groups', text: ['**Primary group:** small, close, **lasting**. Family, best friends. The bond itself is the point.', '**Secondary group:** larger, more distant, for a **purpose**. Coworkers, a course.', '**Both** socialize you. The primary one usually goes deeper.'], remember: 'Primary: for each other. Secondary: for a purpose.' },
        { kind: 'teach', title: 'New roles', text: ['**Anticipatory socialization:** you practice a role you **don’t have yet**. A premed student who already speaks like a doctor.', '**Resocialization:** old norms are **removed** and new ones put in. Basic training, prison.'], remember: 'Practicing ahead, or starting over.' },
        { kind: 'teach', title: 'Don’t mix these up', text: ['**Cultural transmission:** passed on to the **next generation**.', '**Cultural diffusion:** spreads **between cultures**. Pizza, yoga.', '**Assimilation:** newcomers take on the **main culture**.', '**Socialization:** a **person** grows into a society.', 'More on this in **9A.3**.'], remember: 'Down, across, into, and one person.' },
        { kind: 'match', title: 'Which word?', intro: 'Match them.', pairs: [['Grandma teaches the family recipe', 'Transmission'], ['Sushi in Texas', 'Diffusion'], ['Recruits get new habits', 'Resocialization'], ['Wearing a suit before the first job', 'Anticipatory socialization']] },
        { kind: 'mnemonic', title: 'Transmission and diffusion', phrase: 'Transmit to the Tots, diffuse to Distant lands', parts: [{ cue: 'Tots', means: 'Transmission: the next generation' }, { cue: 'Distant lands', means: 'Diffusion: another culture' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7B.4-2b', prompt: 'New nurses learn from watching that nobody takes a break, although breaks are allowed. What is at work?', options: ['Unwritten norms, with the workplace as agent', 'The official rules', 'Cultural diffusion', 'Family'], answer: 0, why: ['The example is stronger than the paper.', 'They say the opposite.', 'That is between cultures.', 'It happens at work.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Socialization', sources: [], note: 'Lifelong learning of norms and values.' },
    { id: 1, parent: 0, label: 'Agents', sources: [], note: 'Family, school, peers, media, workplace.' },
    { id: 2, parent: 1, label: 'Hidden curriculum', sources: [], note: 'Taught without being said.' },
    { id: 3, parent: 0, label: 'Goes inside', sources: [], note: 'From being told to internalized.' },
    { id: 4, parent: 0, label: 'New roles', sources: [], note: 'Anticipatory, resocialization.' },
    { id: 5, parent: 0, label: 'Groups', sources: [], note: 'Primary close, secondary for a purpose.' },
  ],
  connections: [
    { code: '7B.3', label: 'Norms', why: 'What is learned here.' },
    { code: '7C.3', label: 'Observational learning', why: 'How it is learned.' },
    { code: '8A.2', label: 'Formation of identity', why: 'Who I become through others.' },
    { code: '9A.2', label: 'Social institutions', why: 'Family and school as institutions.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7B.', 'Scope and key rules follow a point list made from your Khan Academy notes pp. 44–45, your study guide on social psychology and your question set on social interaction. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Workplace, religion and government as agents, anticipatory socialization, resocialization and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The stages of life are a typical picture, and the passage data are made up for practice.'],
}
