import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AdLab, DoorSteps, EfficacyLab, ExamTable, FactorLab, PayLab, TriLab, TrickLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 7C.4 Theories of attitude and behavior change: three lessons, in teaching order. */
export const persuasion: LearnSubtopic = {
  code: '7C.4',
  hook: 'If you want someone to love a boring job, pay them badly. That sounds wrong. Under one condition it’s right.',
  passages: [
    {
      id: 'exam',
      title: 'A new final exam?',
      text: ['Students read a text in favor of a new final exam. For half of them it’s said to come next year, for the others only in ten years. The text contains either strong or weak arguments, and it’s said to come from a pupil or from a professor. Then they say how much they agree (Table 1).'],
      figure: () => h(ExamTable),
    },
  ],
  lessons: [
    {
      id: '7C.4-1',
      title: 'Two roads to a yes',
      emoji: '🛣️',
      blurb: 'Elaboration likelihood, and what makes a message strong.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'The same laptop', emoji: '💻', text: ['Ad 1: “12 hours of battery, 3 years of warranty, tested by an independent lab.” Ad 2: a star on a beach, sunset, music. The laptop can be seen for **one** second.', 'Which one works? **It depends on who’s looking.**'] },
        { kind: 'explore', title: 'You’re the ad agency', text: 'Change viewer, arguments and star.', visual: () => h(AdLab) },
        { kind: 'teach', title: 'Elaboration likelihood model', text: ['**Elaboration** = thinking something through. How **likely** is that? It takes **motivation** AND **ability** (time, knowledge, quiet).', '**Yes: central route.** Arguments count. Change is **strong and lasting**, and fits behavior better.', '**No: peripheral route.** Looks, fame, number of arguments, mood. Change **fades**.'], remember: 'Central: content. Peripheral: packaging.' },
        { kind: 'explore', title: 'What’s it due to?', text: 'Source, message, target or the others?', visual: () => h(FactorLab) },
        { kind: 'teach', title: 'What makes a message strong', text: ['**Source:** expert, trustworthy, likable, similar.', '**Message:** clear, both sides for those who know the subject, **fear only with a way out**.', '**Target:** mood, alertness, prior knowledge, how firm the attitude is.', '**Social:** what do people like me do?', '**Own behavior:** whoever plays a role for long takes on the attitude that goes with it.'], remember: 'Who says what to whom, in which company?' },
        { kind: 'mnemonic', title: 'Two routes', phrase: 'CENTral makes CENTS (sense). PERIpheral: PERfume', parts: [{ cue: 'CENTS (sense)', means: 'Central: arguments, lasting' }, { cue: 'PERfume', means: 'Peripheral: scent and shine, soon gone' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.4-1a', prompt: 'You scroll through ads on the train, tired. Which one will sway you most right then?', options: ['The one with a likable star', 'The one with a detailed table', 'The one with the best study', 'The one with the smallest print'], answer: 0, why: ['Peripheral. But it won’t last.', 'That takes thinking.', 'That does, too.', 'No.'] } },
      ],
    },
    {
      id: '7C.4-2',
      title: 'Triangle of change',
      emoji: '🔺',
      blurb: 'Social cognitive theory and self-efficacy.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'How the runner came about', emoji: '👟', text: ['Nobody wakes up as a runner. A friend gives you **shoes** (environment). You run **one** round (behavior). You think: “Hey, I **can** do this” (person).', 'A year later you give someone shoes.'] },
        { kind: 'explore', title: 'Push one corner', text: 'Watch what moves.', visual: () => h(TriLab) },
        { kind: 'teach', title: 'Social cognitive theory', text: ['Albert **Bandura:** we don’t just respond to rewards. We **watch, think and choose**.', '**Reciprocal determinism:** person, behavior and environment shape **each other**. No arrow goes only one way.', '**For change** that means: you can begin at any corner. Often the environment is easiest.'], remember: 'Three corners, arrows both ways.' },
        { kind: 'explore', title: 'Where does “I can” come from?', text: 'Four sources of self-efficacy.', visual: () => h(EfficacyLab) },
        { kind: 'teach', title: 'Self-efficacy', text: ['**Self-efficacy:** the belief “I can do **this**”. It decides whether you start, how hard you try, and whether you go on after a failure.', 'It isn’t **self-esteem** (“I like myself”, **8A.1**) and isn’t **locus of control** (“it’s up to me”).', '**Planned behavior** (**7A.5**) has the same idea: attitude + norms + **control** lead to intention, then to the act.'], remember: 'Build it with small, real successes.' },
        { kind: 'mnemonic', title: 'Three corners', phrase: 'PBE: People Bend Everything', parts: [{ cue: 'People', means: 'Person: thoughts, beliefs' }, { cue: 'Bend', means: 'Behavior' }, { cue: 'Everything', means: 'Environment' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.4-2a', prompt: 'Someone thinks a lot of themselves, but is sure they’ll never understand maths. How are self-esteem and self-efficacy (for maths)?', options: ['High, low', 'Low, high', 'Both high', 'Both low'], answer: 0, why: ['One is about the whole person, the other about one task.', 'Reversed.', 'Not for maths.', 'They think a lot of themselves.'] } },
      ],
    },
    {
      id: '7C.4-3',
      title: 'When acts change beliefs',
      emoji: '🚪',
      blurb: 'Foot in the door, door in the face, and cognitive dissonance.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Fox and grapes', emoji: '🍇', text: ['The fox jumps. The grapes hang too high. He jumps again. No use. “They’re **sour** anyway”, he says, and goes.', 'The grapes haven’t changed. The fox has.'] },
        { kind: 'animate', title: 'Foot in the door', visual: DoorSteps, steps: ['Someone wants something big from you.', 'They begin with something tiny.', 'You say yes, and your picture of yourself shifts.', 'Now the big thing fits you.', '**Door in the face** goes the other way: first absurdly much, then “just” a little.'] },
        { kind: 'explore', title: 'Which trick?', text: 'Five requests.', visual: () => h(TrickLab) },
        { kind: 'explore', title: 'The one-dollar lie', text: 'The job was deadly dull. You’re paid to tell the next one it was fun.', visual: () => h(PayLab) },
        { kind: 'teach', title: 'Cognitive dissonance', text: ['Leon **Festinger:** belief and act clash, that’s **uncomfortable**, so something has to give.', '**Four ways out:** change the act or belief (“I’ll stop”), **shrink** it (“it’s not that bad”), **add** something (“but I exercise”), **deny** it (“the studies are wrong”).', '**Three classics:** after a **decision** (the chosen one suddenly looks better), after **effort** (“it must be worth it”), with **weak justification** ($1).'], remember: 'Little excuse, much change.' },
        { kind: 'match', title: 'Way out and sentence', intro: 'Somebody who loves the climate books a flight. Pair them.', pairs: [['Change', '“I’ll take the train.”'], ['Shrink', '“One flight doesn’t matter.”'], ['Add', '“But I don’t eat meat.”'], ['Deny', '“That about the climate isn’t proven.”']] },
        { kind: 'mnemonic', title: 'Two doors', phrase: 'FOOT is small, so start small. FACE is slammed, so start big.', parts: [{ cue: 'start small', means: 'Foot in the door' }, { cue: 'start big', means: 'Door in the face' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '7C.4-3a', prompt: 'You couldn’t decide between two phones. A week after buying you find the other one clearly worse, though you’ve learned nothing new. What’s this?', options: ['Dissonance after a decision', 'Peripheral route', 'Foot in the door', 'Reciprocal determinism'], answer: 0, why: ['Doubt is uncomfortable, so the choice is made to look better.', 'Nobody advertised.', 'No request.', 'Too general.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Change', sources: [], note: 'Attitudes and behavior.' },
    { id: 1, parent: 0, label: 'Two routes', sources: [], note: 'Content or packaging.' },
    { id: 2, parent: 1, label: 'Factors', sources: [], note: 'Source, message, target, others.' },
    { id: 3, parent: 0, label: 'Triangle', sources: [], note: 'Person, behavior, environment.' },
    { id: 4, parent: 3, label: '“I can”', sources: [], note: 'Self-efficacy.' },
    { id: 5, parent: 0, label: 'Dissonance', sources: [], note: 'Little excuse, much change.' },
  ],
  connections: [
    { code: '7A.5', label: 'Attitudes', why: 'What an attitude consists of.' },
    { code: '7C.3', label: 'Observational learning', why: 'Models feed “I can”.' },
    { code: '8A.1', label: 'Self-concept', why: 'Self-esteem and self-efficacy.' },
    { code: '7B.2', label: 'Group decisions', why: 'What others do to an opinion.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 7C.', 'Written with a point list from your identity and social interaction answers, Khan notes, class guide on social psychology, motivation answers and McGraw-Hill Behavioral. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The result of the $1 and $20 study, low ball, fear appeals, the mild threat and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
