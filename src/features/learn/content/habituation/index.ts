import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ClockLab, LookTable, WhichLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7C.1 Habituation and dishabituation: one lesson. */
export const habituation: LearnSubtopic = {
  code: '7C.1',
  hook: 'You’re wearing socks. You’d forgotten that until just now, hadn’t you?',
  passages: [
    {
      id: 'look',
      title: 'What does a baby think is boring?',
      text: ['Babies can’t say what they notice. But they look at new things longer. A team shows five-month-old babies picture A eight times in a row, then a new picture B, then A again, and measures how long they look (Table 1).'],
      figure: () => h(LookTable),
    },
  ],
  lessons: [
    {
      id: '7C.1-1',
      title: 'The clock you no longer hear',
      emoji: '🕰️',
      blurb: 'The simplest kind of learning: getting used to it, and back.',
      covers: [],
      slides: [
        { kind: 'story', title: 'First night', emoji: '🕰️', text: ['New flat, first night. **Tick. Tick. Tick.** You could throw the clock out of the window.', 'Two weeks later a friend asks: “Doesn’t the ticking drive you mad?” You: “**What ticking?**”'] },
        { kind: 'explore', title: 'Listen 14 times', text: 'First ticking, then banging. And then something new before the ninth time.', visual: () => h(ClockLab) },
        { kind: 'teach', title: 'Four words', text: ['**Habituation:** repeated and harmless, the response **fades**.', '**Dishabituation:** after a break or something new, the response to the **old** stimulus comes **back**.', '**Sensitization:** strong or unpleasant, the response **grows**.', '**Desensitization:** a sensitized response goes back down.'], remember: 'Dishabituation is about the OLD stimulus, not the new one.' },
        { kind: 'explore', title: 'Which word fits?', text: 'Six cases.', visual: () => h(WhichLab) },
        { kind: 'teach', title: 'Learning, not tiredness', text: ['**Non-associative learning:** only one stimulus, nothing is linked.', '**Sensory adaptation** (**6A.1**) is something else: there the **sense cell** fires less. In habituation it goes on firing, but the **brain** turns it down.', '**Tired?** Test it with something new. If the response is there, it was habituation.', '**What it’s for:** attention is scarce. It should go to what changes.'], remember: 'Receptor tired: adaptation. Brain bored: habituation.' },
        { kind: 'mnemonic', title: 'Four words', phrase: 'Habit: ho-hum. Dis-habit: ho-hum is DISmissed. Sensitive: ouch, OUCH!', parts: [{ cue: 'ho-hum', means: 'Habituation: response fades' }, { cue: 'DISmissed', means: 'Dishabituation: response returns' }, { cue: 'OUCH', means: 'Sensitization: response grows' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.1-1a', prompt: 'You no longer notice the smell of your own home. After a holiday you notice it at the door. What’s this?', options: ['Dishabituation', 'Sensitization', 'Classical conditioning', 'Desensitization'], answer: 0, why: ['After a break the response to the old smell is back. (Adaptation in the nose plays a part as well.)', 'It isn’t stronger than ever.', 'Nothing is linked.', 'It increases.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'One stimulus', sources: [], note: 'Non-associative learning.' },
    { id: 1, parent: 0, label: 'Habituation', sources: [], note: 'Harmless: fades.' },
    { id: 2, parent: 1, label: 'Dishabituation', sources: [], note: 'Something new: comes back.' },
    { id: 3, parent: 0, label: 'Sensitization', sources: [], note: 'Alarming: grows.' },
    { id: 4, parent: 3, label: 'Desensitization', sources: [], note: 'Goes back down.' },
    { id: 5, parent: 0, label: 'Not learning', sources: [], note: 'Sensory adaptation, tiredness.' },
  ],
  connections: [
    { code: '6A.1', label: 'Sensory processing', why: 'Adaptation in the sense cell.' },
    { code: '6B.1', label: 'Attention', why: 'It goes to what’s new.' },
    { code: '7C.2', label: 'Associative learning', why: 'When two things are linked.' },
    { code: '3A.2', label: 'Nerve cell', why: 'What changes at the synapse.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7C.', 'Written with a point list from your UWorld Behavioral pages, class guide on learning and Khan notes. The finished lesson was compared with that list, and every answer key was worked by hand.', 'The difference from sensory adaptation and tiredness, the sea snail, looking time, alarm fatigue and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
