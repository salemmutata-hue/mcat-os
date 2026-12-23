import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BlindLab, BlinkLab, DriveTable, DualLab, FilterLab, ShadowLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6B.1 Attention: two lessons, in teaching order. */
export const attention: LearnSubtopic = {
  code: '6B.1',
  hook: 'You’ve been wearing your socks all day. You felt them only now.',
  passages: [
    {
      id: 'drive',
      title: 'In the driving simulator',
      text: ['Forty new and forty experienced drivers sit in a simulator. A ball rolls into the road now and then, and the computer measures the time until they brake. In some rounds they also listen to music or do mental arithmetic over the phone (Table 1).'],
      figure: () => h(DriveTable),
    },
  ],
  lessons: [
    {
      id: '6B.1-1',
      title: 'The flashlight in your head',
      emoji: '🔦',
      blurb: 'Selective attention, filters, and what we overlook.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The party', emoji: '🥳', text: ['Twenty people are talking at the same time, music, clinking glasses. You listen to **one**. The rest is noise.', 'Then, behind you, quietly, someone says **your name**. And you hear it. Who was listening for you?'] },
        { kind: 'explore', title: 'Two ears', text: 'Say the LEFT words along in your head. Ignore the right side.', visual: () => h(ShadowLab) },
        { kind: 'teach', title: 'Attention as a spotlight', text: ['**Selective attention:** one stream is picked, the rest is dimmed.', '**Exogenous cue:** grabs you (a bang, a flash). **Endogenous cue:** has to be **understood** (an arrow, “look left”).', '**Shadowing:** the classic test. Two messages, one per ear; you repeat one aloud.'], remember: 'Exo: from outside. Endo: from inside.' },
        { kind: 'explore', title: 'Three filters', text: 'What happens to your name?', visual: () => h(FilterLab) },
        { kind: 'explore', title: 'What’s changing?', text: 'Blink until you find it.', visual: () => h(BlinkLab) },
        { kind: 'explore', title: 'Four words, four scenes', text: 'Sort them.', visual: () => h(BlindLab) },
        { kind: 'mnemonic', title: 'The three filters', phrase: 'Broad Blocks, Deutsch Delays, Treisman Turns it down', parts: [{ cue: 'Broad Blocks', means: 'Broadbent: early, before meaning' }, { cue: 'Deutsch Delays', means: 'Deutsch and Deutsch: late, after meaning' }, { cue: 'Treisman Turns it down', means: 'Attenuator: only quieter' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.1-1a', prompt: 'Someone asks you the way. Two people carry a door between you, and afterward a DIFFERENT person stands there. You go on explaining. This is', options: ['change blindness', 'cocktail party effect', 'divided attention', 'an attenuator'], answer: 0, why: ['A change goes unnoticed.', 'That would be hearing your name.', 'You had one task.', 'That’s a theory.'] } },
      ],
    },
    {
      id: '6B.1-2',
      title: 'Two things at once',
      emoji: '🤹',
      blurb: 'Divided attention and why multitasking misleads.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Turn down the radio', emoji: '📻', text: ['You’re looking for a house number in a street you don’t know, and what do you do? You turn the **music** down. To **see** better!', 'Silly? No. You’re clearing out your attention.'] },
        { kind: 'explore', title: 'Pair them up', text: 'Which two go together? Which don’t?', visual: () => h(DualLab) },
        { kind: 'teach', title: 'Three things decide', text: ['**Similarity:** two tasks in the same channel (eyes, words) get in each other’s way.', '**Difficulty:** hard tasks need more. **Resource model:** attention is a limited supply.', '**Practice:** what’s **automatic** takes little. **Controlled** processing takes a lot.', 'What we call multitasking is mostly fast **switching**. Each switch costs time.'], remember: 'Different, easy, practiced: goes together.' },
        { kind: 'teach', title: 'For your studying', text: ['Phone on the desk, messages open: every glance is a **switch**, and coming back costs you more than the glance.', 'Better: **one** thing for 25 minutes, then a real break. The timer in this app is made for that.'], remember: 'One after another is faster.' },
        { kind: 'mnemonic', title: 'What goes together?', phrase: 'SAD tasks clash', parts: [{ cue: 'S', means: 'Similar' }, { cue: 'A', means: 'All-new (not practiced)' }, { cue: 'D', means: 'Difficult' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6B.1-2a', prompt: 'Why can you talk while walking, but fall silent when crossing a stream on slippery stones?', options: ['Walking is no longer automatic there and needs resources', 'You can’t hear anything', 'Talking has become harder', 'The stones block the filter'], answer: 0, why: ['The limited supply goes into your feet.', 'You can.', 'It’s just as hard as before.', 'That’s about hearing.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Limited attention', sources: [], note: 'A spotlight, not daylight.' },
    { id: 1, parent: 0, label: 'Selective', sources: [], note: 'One stream, the rest dimmed.' },
    { id: 2, parent: 1, label: 'Filters', sources: [], note: 'Early, late, attenuator.' },
    { id: 3, parent: 1, label: 'Blindness', sources: [], note: 'Overlooked, or a change unnoticed.' },
    { id: 4, parent: 0, label: 'Divided', sources: [], note: 'Similar, new, difficult: clash.' },
  ],
  connections: [
    { code: '6A.1', label: 'Sensory processing', why: 'What gets in at all.' },
    { code: '6B.4', label: 'Memory', why: 'What isn’t noticed isn’t stored.' },
    { code: '6B.2', label: 'Cognition', why: 'The next step in processing.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6B.', 'Written with a point list from your Khan notes, your UWorld behavioral sciences book and your learning and memory question set, all in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The foreign language in shadowing tests, the door study and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
