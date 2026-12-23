import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { DollSteps, FilmTable, MirrorLab, NeedLab, WhichLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7C.3 Observational learning: two lessons, in teaching order. */
export const modeling: LearnSubtopic = {
  code: '7C.3',
  hook: 'Nobody ever explained to you how to use a door handle.',
  passages: [
    {
      id: 'film',
      title: 'How the film ends',
      text: ['Children watch a film in which an adult does six unusual things to a doll. There are three endings: the adult is praised, scolded, or nothing happens. First each child plays freely in a room with the same doll. Then it’s offered a sticker for every act from the film it can show (Table 1).'],
      figure: () => h(FilmTable),
    },
  ],
  lessons: [
    {
      id: '7C.3-1',
      title: 'Watch and learn',
      emoji: '👀',
      blurb: 'Modeling, the Bobo doll, and four steps.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The swear word', emoji: '🙊', text: ['You hit your toe and say **one** word. Only one time. Three days later, at Grandma’s table, a small clear voice says it, too. With the right **tone**.', 'No bell, no treat. How did that get in there?'] },
        { kind: 'animate', title: 'Albert Bandura’s doll', visual: DollSteps, steps: ['1961: an adult hits, kicks and shouts at a “Bobo doll”.', 'A child sees it. Nothing else.', 'Then it’s let into a room with the same doll.', 'It **copies** what it saw, down to the words.', 'Children who saw a calm adult hit much less.'] },
        { kind: 'explore', title: 'Four steps', text: 'What does it stop at?', visual: () => h(NeedLab) },
        { kind: 'teach', title: 'What’s new about it?', text: ['**Observational learning (modeling):** learning by watching others, without any reward of one’s own.', '**Vicarious reinforcement:** the **model** is rewarded, **you** do it more. **Vicarious punishment:** less.', '**Learning isn’t the same as showing.** What you’ve seen can lie dormant until it pays.', '**Good models** are similar to us, respected, successful, and close.'], remember: 'Learned by looking, shown when it pays.' },
        { kind: 'explore', title: 'Whose consequence?', text: 'Six cases.', visual: () => h(WhichLab) },
        { kind: 'mnemonic', title: 'Four steps', phrase: 'A Rat Really Moves', parts: [{ cue: 'A', means: 'Attention' }, { cue: 'Rat', means: 'Retention: remember' }, { cue: 'Really', means: 'Reproduction: be able to do it' }, { cue: 'Moves', means: 'Motivation' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.3-1a', prompt: 'You see a colleague get laughed at for a question in a meeting. You could ask one yourself, but keep quiet. What’s this?', options: ['Vicarious punishment', 'Negative reinforcement', 'Classical conditioning', 'Shaping'], answer: 0, why: ['The other one was punished, your behavior falls.', 'Nothing was taken away from you.', 'No signal was linked.', 'No steps.'] } },
      ],
    },
    {
      id: '7C.3-2',
      title: 'Feeling along',
      emoji: '🪞',
      blurb: 'Mirror neurons, vicarious emotions, and what models do in everyday life.',
      covers: [1, 2, 3, 4],
      slides: [
        { kind: 'story', title: 'The monkey and the ice cream', emoji: '🍦', text: ['In Parma, a cell in a monkey’s brain was being measured. It fired whenever he **grasped** something. Then, so the story goes, a researcher came in and reached for something. The monkey sat still. And the cell **fired**.', 'It behaved as if he had grasped it himself.'] },
        { kind: 'explore', title: 'Do, or see', text: 'Listen in on two cells.', visual: () => h(MirrorLab) },
        { kind: 'teach', title: 'What the brain does with it', text: ['**Mirror neurons** in the premotor and parietal cortex might help us to **understand** and **copy** acts.', '**Vicarious emotions:** when you see pain, part of your own pain network is active (insula, anterior cingulate). You feel along, but it doesn’t hurt you.', '**Careful:** that this is THE cause of empathy or language is a **proposal**, not proven.'], remember: 'See it, and part of the brain does it.' },
        { kind: 'teach', title: 'Models all around', text: ['**Parents:** what they do counts more than what they say. This also passes on kindness, and violence.', '**Media:** experiments show short-term effects of violent films on aggression. How strong they are in everyday life is disputed. That two things go together doesn’t prove a cause.', '**Health:** whoever sees friends exercise, does it more. The same goes for smoking.', '**Therapy:** someone afraid of dogs watches a calm person pet one.'], remember: 'You’re always somebody’s model.' },
        { kind: 'match', title: 'Term and example', intro: 'Pair them.', pairs: [['Modeling', 'A child holds the pencil like its brother'], ['Vicarious reinforcement', 'A friend wins, so you play too'], ['Vicarious emotion', 'You cry during a film'], ['Mirror neuron', 'Fires when doing and when seeing']] },
        { kind: 'mnemonic', title: 'Mirror neuron', phrase: 'Monkey see, monkey’s neuron do', parts: [{ cue: 'see', means: 'It fires when watching' }, { cue: 'neuron do', means: 'As if one were doing it oneself' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.3-2a', prompt: 'Which cell responds the same way when you kick a ball and when you see somebody kick one?', options: ['A mirror neuron', 'A motor neuron in the spinal cord', 'A rod in the eye', 'A Purkinje cell'], answer: 0, why: ['Doing and seeing.', 'It fires only when your muscle moves.', 'It only sees light.', 'It’s in the cerebellum and fine-tunes.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Learning by watching', sources: [], note: 'Without a reward of one’s own.' },
    { id: 1, parent: 0, label: 'Four steps', sources: [], note: 'Attention, retention, reproduction, motivation.' },
    { id: 2, parent: 0, label: 'Vicarious', sources: [], note: 'The other’s reward, your behavior.' },
    { id: 3, parent: 0, label: 'Brain', sources: [], note: 'Mirror neurons, feeling along.' },
    { id: 4, parent: 0, label: 'Everyday life', sources: [], note: 'Parents, media, health, therapy.' },
  ],
  connections: [
    { code: '7C.4', label: 'Attitude and behavior change', why: 'Bandura’s bigger theory.' },
    { code: '8C.3', label: 'Social behavior', why: 'Aggression and helping are copied.' },
    { code: '7B.4', label: 'Socialization', why: 'Family, friends and media as models.' },
    { code: '6C.1', label: 'Emotion', why: 'Reading and sharing feelings.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7C.', 'Written with a point list from your class guide on learning, identity and social interaction answers, Khan notes and motivation answers. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The Bobo doll study with the punished model and the stickers is in your Khan notes. The four steps, the Parma story, brain areas for vicarious pain, media research and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
