import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AbcLab, AskLab, DissonanceSteps, EssayTable, FestingerLab, PlanLab, RouteLab, WaysLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7A.5 Attitudes: three lessons, in teaching order. */
export const attitudes: LearnSubtopic = {
  code: '7A.5',
  hook: 'Do you act the way you think? Or do you think the way you just acted?',
  passages: [
    {
      id: 'essay',
      title: 'An essay against yourself',
      text: ['Nearly all students at a college are against a higher fee. Researchers have some of them write an essay FOR it. Some are asked and may say no, others are simply told to. They get $2 or $50. A last group writes nothing.', 'Afterward everyone says how much they agree with the higher fee (Table 1).'],
      figure: () => h(EssayTable),
    },
  ],
  lessons: [
    {
      id: '7A.5-1',
      title: 'Feel, do, think',
      emoji: '💭',
      blurb: 'What an attitude is made of, and when it guides what you do.',
      covers: [0, 1, 3],
      slides: [
        { kind: 'story', title: 'The gym card', emoji: '💳', text: ['“Exercise is so important!” says Max. He really means it. He has had a gym membership for two years. He was there **twice**.', 'Is Max lying? No. He has an **attitude**, a real one. But between attitude and act there’s a long hallway with many doors.'] },
        { kind: 'teach', title: 'Three parts: ABC', text: ['An **attitude** is a learned way of judging something: for or against.', '• **A**ffective: what you **feel**', '• **B**ehavioral: what you **do** (or are inclined to do)', '• **C**ognitive: what you **think** and believe', 'Mostly the three agree. Not always: “Flying is safe (C), I’m terrified (A), I take the train (B).”'], remember: 'ABC: Affect, Behavior, Cognition.' },
        { kind: 'explore', title: 'Sort the cards', text: 'Feeling, act or thought? Beware of beliefs that sound like feelings.', visual: () => h(AbcLab) },
        { kind: 'check', question: { id: '7A.5-1a', prompt: '“I believe that snakes are dangerous.” Which part is this?', options: ['Cognitive', 'Affective', 'Behavioral', 'All three'], answer: 0, why: ['A belief. The feeling would be: “I’m afraid of snakes.”', 'No feeling is named.', 'Nothing is done.', 'Only one is expressed.'] } },
        { kind: 'explore', title: 'Will you go jogging?', text: 'The theory of planned behavior. Raise the control.', visual: () => h(PlanLab) },
        { kind: 'teach', title: 'When attitude guides behavior', text: ['Best when:', '• there is little **social pressure**', '• the attitude is **specific** to this act (not “I like nature”, but “I’ll recycle this bottle”)', '• you have **thought about it** or experienced it yourself', '• you are **reminded** of it just then', '**Theory of planned behavior:** attitude + norm + sense of **control** → **intention** → act.'], remember: 'Specific, considered, free of pressure.' },
        { kind: 'mnemonic', title: 'What leads to the act?', phrase: 'I act when I CAN: Control, Attitude, Norm', parts: [{ cue: 'C', means: 'Control: can I do it?' }, { cue: 'A', means: 'Attitude: do I want to?' }, { cue: 'N', means: 'Norm: do the others think so too?' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.5-1b', prompt: 'Which survey question predicts best whether someone will give blood on Friday?', options: ['“Do you plan to give blood this Friday?”', '“Do you like helping?”', '“Is blood important?”', '“Do you like people?”'], answer: 0, why: ['As specific as the act itself.', 'Too general.', 'Too general.', 'Too general.'] } },
      ],
    },
    {
      id: '7A.5-2',
      title: 'How acting changes your mind',
      emoji: '🚪',
      blurb: 'A foot in the door, a uniform, and two routes to persuasion.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The ugly sign', emoji: '🪧', text: ['1966, California. Would you put a **huge, ugly** sign “Drive Carefully” in your front yard? Only about **17%** said yes.', 'Another group had been asked two weeks earlier to put up a tiny sticker. Of them **76%** said yes to the giant sign.', 'What had the sticker done? It had changed the **people**: “I’m someone who cares about safety.”'] },
        { kind: 'explore', title: 'Two ways to ask', text: 'Small first, or huge first? Both work, for different reasons.', visual: () => h(AskLab) },
        { kind: 'teach', title: 'Playing a part', text: ['Whoever plays a part begins to **think** like it. A new doctor feels like an impostor in the white coat, and a year later it feels natural.', '**Stanford prison study** (1971): students played guards and prisoners in a cellar. Some guards became cruel, and it was stopped after six days.', '**But handle it with care:** the guards were partly **coached** to be harsh, the groups were small, and there was no real control. Today many see it as a warning about bad research as well.'], remember: 'First you play the part, then it plays you.' },
        { kind: 'check', question: { id: '7A.5-2a', prompt: 'A friend asks you for $500, you’re shocked. Then they say: “Well, $20 then?” and you pay. What is it?', options: ['Door in the face', 'Foot in the door', 'Role-playing', 'Central route'], answer: 0, why: ['First huge, then small.', 'It would begin small.', 'Nobody plays a part.', 'There was no argument.'] } },
        { kind: 'explore', title: 'Two routes to your head', text: 'You see an ad for a refrigerator. When do the arguments count?', visual: () => h(RouteLab) },
        { kind: 'teach', title: 'Elaboration likelihood', text: ['**Central route:** I care **and** I can think. Good **arguments** win. The change **lasts**.', '**Peripheral route:** I don’t care **or** I can’t think. Looks, fame, mood, length win. The change **soon fades**.', '**The trap:** an expert isn’t automatically central. If you just nod because of the white coat, that’s peripheral.', 'More in **7C.4**.'], remember: 'Central: what is said. Peripheral: who says it and how.' },
        { kind: 'match', title: 'What is at work?', intro: 'Match scene and idea.', pairs: [['First a signature, then a donation', 'Foot in the door'], ['Reads three studies before buying', 'Central route'], ['Buys because the ad has a cute dog', 'Peripheral route'], ['The shy one is class president and becomes bolder', 'Role-playing']] },
        { kind: 'mnemonic', title: 'Two doors', phrase: 'A foot is small, a slammed door is big', parts: [{ cue: 'Foot (small first)', means: 'Foot in the door' }, { cue: 'Slam (big first)', means: 'Door in the face' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.5-2b', prompt: 'You’re dead tired and the topic is new to you. What persuades you most right now?', options: ['A likable speaker', 'A careful chain of arguments', 'A table with 40 numbers', 'A footnote'], answer: 0, why: ['You can’t think it through, so: peripheral.', 'You’d need strength for that.', 'You’d need strength for that.', 'You’d need strength for that.'] } },
      ],
    },
    {
      id: '7A.5-3',
      title: 'When head and hand disagree',
      emoji: '⚖️',
      blurb: 'Cognitive dissonance: why a dollar is stronger than twenty.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'The fox and the grapes', emoji: '🦊', text: ['A fox jumps for the grapes. Too high. Once more. Too high. He turns away and says: “They were **sour** anyway.”', 'The fable is about 2,500 years old. In 1957 Leon Festinger gave the fox’s trick a name: reducing **cognitive dissonance**.'] },
        { kind: 'animate', title: 'The scale', visual: DissonanceSteps, steps: ['You found a task dull and say so. All is well.', 'Now you tell the next person: “Great fun!”', '**Dissonance:** belief and act don’t fit. That is unpleasant.', 'What was said can’t be taken back. So the **belief** gives way: “It wasn’t that bad.”'] },
        { kind: 'explore', title: 'One dollar or twenty?', text: 'The real experiment of 1959. Students turned pegs for an hour, then told the next one it was fun. Guess first!', visual: () => h(FestingerLab) },
        { kind: 'teach', title: 'Why little money does more', text: ['With $20 there’s a **good reason** outside: “I did it for the money.” Little dissonance.', 'With $1 that reason is missing. So the reason is sought **inside**: “I guess I liked it.”', 'Rule: **the weaker the outside reason, the more the attitude changes.**', 'Needed too: the act felt **freely chosen**. “I was forced” is a perfect excuse.'], remember: 'Small reward, big change of mind.' },
        { kind: 'check', question: { id: '7A.5-3a', prompt: 'A mother wants her child to like vegetables for good. What fits dissonance theory?', options: ['Praise that is small, and the choice left to the child', 'Ten dollars per carrot', 'A severe threat', 'Forcing'], answer: 0, why: ['No strong reason outside: “I must like them.”', '“I eat them for the money.”', '“I eat them out of fear.”', '“I have to.”'] } },
        { kind: 'explore', title: 'Ways out', text: 'Someone smokes and knows that it’s harmful. What makes the tension fall, and what doesn’t?', visual: () => h(WaysLab) },
        { kind: 'teach', title: 'Everyday dissonance', text: ['• **After choosing:** you took the blue phone. The next day it seems better than ever and the red one worse.', '• **After effort:** the harder the entrance test, the more beautiful the club.', '• **When confronted with facts:** it’s easier to doubt the study than to change your life.', '**Another explanation (self-perception, Bem):** with weak attitudes we simply watch ourselves: “I keep eating it, so I must like it.” Without any discomfort.'], remember: 'Dissonance hurts. Self-perception only watches.' },
        { kind: 'mnemonic', title: 'Five ways out', phrase: 'CARS Dent: a dent in the picture I have of myself', parts: [{ cue: 'C', means: 'Change the act' }, { cue: 'A', means: 'Add a reason' }, { cue: 'R', means: 'Rethink the belief' }, { cue: 'S', means: 'Shrink its importance' }, { cue: 'Dent', means: 'Deny it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7A.5-3b', prompt: 'When is there the LEAST dissonance?', options: ['Someone threatened you, so you lied', 'You lied of your own will', 'You lied for 50 cents', 'You lied to your best friend for nothing'], answer: 0, why: ['The threat explains it all.', 'Free choice raises it.', 'Too weak a reason.', 'No reason at all.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Attitude', sources: [], note: 'A learned for or against.' },
    { id: 1, parent: 0, label: 'ABC', sources: [], note: 'Feel, do, think.' },
    { id: 2, parent: 0, label: 'Guides the act', sources: [], note: 'If specific, considered, free of pressure.' },
    { id: 3, parent: 2, label: 'Planned behavior', sources: [], note: 'Attitude, norm, control.' },
    { id: 4, parent: 0, label: 'Shaped by the act', sources: [], note: 'Foot in the door, role-playing.' },
    { id: 5, parent: 0, label: 'Persuasion', sources: [], note: 'Central, peripheral.' },
    { id: 6, parent: 0, label: 'Dissonance', sources: [], note: 'Small reward, big change.' },
  ],
  connections: [
    { code: '7C.4', label: 'Theories of attitude and behavior change', why: 'Persuasion in full.' },
    { code: '8B.1', label: 'Attributing behavior', why: 'How we explain our own acts.' },
    { code: '7A.4', label: 'Motivation', why: 'Why rewards can spoil joy.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7A.', 'Scope and key rules follow a point list made from your books: your Khan Academy psychology notes, McGraw-Hill 500 Behavioral Sciences and your question sets on attitudes and on identity. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The study numbers come from the published papers: Freedman and Fraser 1966 (signs) and Festinger and Carlsmith 1959 (peg task). Door in the face, criticism of the Stanford study, self-perception, effort justification and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
