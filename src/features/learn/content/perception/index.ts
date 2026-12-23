import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BlobLab, DepthLab, GestaltLab, GiantLab, LampLab, MiddleLab, PhoneTable, TrainLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6A.5 Perception: three lessons, in teaching order. */
export const perception: LearnSubtopic = {
  code: '6A.5',
  hook: 'You don’t see the world. You see your brain’s best guess.',
  passages: [
    {
      id: 'phones',
      title: 'The tone that wasn’t there',
      text: ['People hear noise through headphones and say after each round whether there was a tone in it. In half of the rounds there is a soft one. At the same time, a picture appears on the screen (Table 1).'],
      figure: () => h(PhoneTable),
    },
  ],
  lessons: [
    {
      id: '6A.5-1',
      title: 'Data or expectation?',
      emoji: '🔮',
      blurb: 'Bottom-up, top-down and the perceptual set.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'You can raed tihs', emoji: '📖', text: ['It’s aucatlly not hrad. The lteters are jmulbed, yet you raed on.', 'Your eyes deliver **chaos**. Your brain delivers the **words**.', 'So who’s reading: the eye, or what you already know?'] },
        { kind: 'explore', title: 'One sign, two readings', text: 'Switch between across and down.', visual: () => h(MiddleLab) },
        { kind: 'teach', title: 'Two directions', text: ['**Bottom-up:** from the **details** to the whole. Driven by the **stimulus**. For new, unknown things.', '**Top-down:** from **knowledge and expectation** to the detail. Fast, but it can be wrong.', 'Usually both work at the same time.'], remember: 'Bottom-up: a puzzle without the box. Top-down: with the picture on it.' },
        { kind: 'explore', title: 'What’s in the spots?', text: 'Look for ten seconds before you ask for the hint.', visual: () => h(BlobLab) },
        { kind: 'check', question: { id: '6A.5-1a', prompt: 'A radiologist sees at once what a student overlooks in the same X-ray. What makes the difference?', options: ['Top-down processing from experience', 'Better rods', 'Bottom-up processing', 'A larger pupil'], answer: 0, why: ['The same light, but different knowledge.', 'The light is the same.', 'The student has that too.', 'No.'] } },
        { kind: 'teach', title: 'Perceptual set', text: ['A **readiness** to notice some things and miss others.', 'It comes from **expectation, experience, mood, motivation and culture**.', 'Hungry? Suddenly you see restaurants everywhere. New red car? The town is full of red cars.'], remember: 'You find what you’re set for.' },
        { kind: 'mnemonic', title: 'Up or down', phrase: 'Bottom builds, top tells', parts: [{ cue: 'Bottom builds', means: 'Bottom-up: builds from pieces of the stimulus' }, { cue: 'top tells', means: 'Top-down: knowledge tells you what it should be' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Top-down?', rounds: [{ target: 'Tap TOP-DOWN', hits: ['Reading a doctor’s scrawl', 'Guessing a word in a bad phone call', 'Seeing a face in a cloud'], misses: ['A sudden flash catches your eye', 'Feeling an unknown object piece by piece', 'First look at a strange script'], lesson: 'Ask: does the stimulus lead, or what I know?' }] },
        { kind: 'check', question: { id: '6A.5-1b', prompt: 'Two fans of rival teams see the same foul, and each sees the OTHER side at fault. This shows', options: ['a perceptual set', 'different thresholds', 'convergence', 'size constancy'], answer: 0, why: ['Motivation colors what one notices.', 'Both see it well.', 'That is about depth.', 'That is about size.'] } },
      ],
    },
    {
      id: '6A.5-2',
      title: 'A flat picture with depth',
      emoji: '🏞️',
      blurb: 'Depth cues, constancy and seeing motion.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The finger test', emoji: '☝️', text: ['Hold your finger in front of your nose. Close the left eye, then the right. The finger **jumps**!', 'Each eye has its **own** picture. And neither has depth: the retina is **flat**.', 'Depth is something your brain **calculates**.'] },
        { kind: 'explore', title: 'Make it deep', text: 'Switch on one cue after another.', visual: () => h(DepthLab) },
        { kind: 'teach', title: 'Depth cues', text: ['**Two eyes (binocular):** **retinal disparity** (the two pictures differ) and **convergence** (eyes turn in, up close).', '**One eye (monocular):** overlap (**interposition**), relative **size**, relative **height**, **shading**, **linear perspective**, **motion parallax**.', 'Painters have only the ones for one eye.'], remember: 'D and C need two eyes: Disparity, Convergence.' },
        { kind: 'explore', title: 'From the train window', text: 'Let the train roll.', visual: () => h(TrainLab) },
        { kind: 'check', question: { id: '6A.5-2a', prompt: 'Which cue can a painter NOT use on a canvas?', options: ['Retinal disparity', 'Overlap', 'Shading', 'Linear perspective'], answer: 0, why: ['Both eyes see the same flat picture.', 'One paints one thing over the other.', 'With dark paint.', 'With lines running together.'] } },
        { kind: 'explore', title: 'Does your friend shrink?', text: 'Send your friend farther away. Then hide the depth cues.', visual: () => h(GiantLab) },
        { kind: 'teach', title: 'Constancy', text: ['The picture on the retina changes all the time. The **object** stays the same for you.', '**Size:** the bus in the distance isn’t a toy.', '**Shape:** the plate stays round, seen from the side.', '**Color and brightness:** snow is white even at dusk.', '**Illusions** come from just such shortcuts. They aren’t a protection against them.'], remember: 'The image changes, the thing stays.' },
        { kind: 'explore', title: 'The light that jumps', text: 'Find the time at which it seems to move.', visual: () => h(LampLab) },
        { kind: 'mnemonic', title: 'Binocular cues', phrase: 'Two eyes Compare and Cross', parts: [{ cue: 'Compare', means: 'Retinal disparity: compare two pictures' }, { cue: 'Cross', means: 'Convergence: eyes turn toward the nose' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Which cue?', intro: 'Match scene and cue.', pairs: [['The tree covers the house', 'Interposition'], ['Rails meet on the horizon', 'Linear perspective'], ['Fence rushes, hill creeps', 'Motion parallax'], ['Eyes turn in for a book', 'Convergence']] },
        { kind: 'check', question: { id: '6A.5-2b', prompt: 'A friend walks away from you, and the picture on your retina halves. You think:', options: ['“They’re going away”', '“They’re shrinking”', '“There are two of them”', '“It’s getting dark”'], answer: 0, why: ['Size constancy.', 'Only in the trick room.', 'No.', 'No.'] } },
      ],
    },
    {
      id: '6A.5-3',
      title: 'The whole is something else',
      emoji: '🧿',
      blurb: 'The Gestalt principles.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Animals in the sky', emoji: '✨', text: ['A clear night. Seven bright dots, nothing more. And you see a **dipper**.', 'No one drew lines up there. The stars know nothing of each other.', 'Your brain **can’t help** making a whole out of dots.'] },
        { kind: 'explore', title: 'Seven tricks of the brain', text: 'Tap through and name what you see before you read.', visual: () => h(GestaltLab) },
        { kind: 'teach', title: 'Gestalt', text: ['German for **form, whole**. We see wholes, not sums of parts.', '**Prägnanz**, the umbrella rule: the brain picks the **simplest, most orderly** form.', '**Similarity, proximity, continuity, closure, common fate, symmetry**, **figure-ground**, **subjective contours**.'], remember: 'The simplest solution wins.' },
        { kind: 'check', question: { id: '6A.5-3a', prompt: 'The panda in a well-known logo has no outline on its back, yet you see the whole animal. Which principle?', options: ['Closure', 'Proximity', 'Common fate', 'Motion parallax'], answer: 0, why: ['You complete what’s missing.', 'That is about distance.', 'It isn’t moving.', 'That is about depth.'] } },
        { kind: 'teach', title: 'Two that look alike', text: ['**Closure:** a shape with **gaps** is completed.', '**Subjective contours:** you see **edges** that aren’t there at all, like the bright triangle.', 'Both fill something in. The difference is fine, and books draw it a little differently.', '**Similarity or proximity?** Ask: do they **look** alike, or do they **stand** close?'], remember: 'Gaps closed, or edges invented.' },
        { kind: 'match', title: 'In everyday life', intro: 'Match example and principle.', pairs: [['Team in red among many shirts', 'Similarity'], ['Friends stand close in a line', 'Proximity'], ['A circle drawn with gaps', 'Closure'], ['A road goes on behind a tree', 'Continuity']] },
        { kind: 'mnemonic', title: 'The big ones', phrase: 'Some People Can’t Catch Fish', parts: [{ cue: 'Some', means: 'Similarity' }, { cue: 'People', means: 'Proximity' }, { cue: 'Can’t Catch', means: 'Continuity, closure' }, { cue: 'Fish', means: 'Figure-ground' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6A.5-3b', prompt: 'A soldier in camouflage is invisible until they move. Then you see them at once. Which principle helps you?', options: ['Common fate', 'Closure', 'Similarity', 'Shape constancy'], answer: 0, why: ['All spots that move together become one figure.', 'It isn’t about gaps.', 'That is what hid them.', 'It isn’t about the viewing angle.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Perception', sources: [], note: 'The best guess.' },
    { id: 1, parent: 0, label: 'Bottom-up', sources: [], note: 'From details to the whole.' },
    { id: 2, parent: 0, label: 'Top-down', sources: [], note: 'From knowledge to detail.' },
    { id: 3, parent: 2, label: 'Perceptual set', sources: [], note: 'You find what you expect.' },
    { id: 4, parent: 0, label: 'Depth', sources: [], note: 'One eye, two eyes.' },
    { id: 5, parent: 0, label: 'Constancy', sources: [], note: 'Size, shape, color, brightness.' },
    { id: 6, parent: 0, label: 'Motion', sources: [], note: 'Phi: movement without movement.' },
    { id: 7, parent: 0, label: 'Gestalt', sources: [], note: 'The simplest whole.' },
  ],
  connections: [
    { code: '6A.1', label: 'Sensory processing', why: 'The raw material, and signal detection.' },
    { code: '6A.2', label: 'Vision', why: 'Feature detectors deliver the pieces.' },
    { code: '6B.1', label: 'Attention', why: 'It chooses what gets processed.' },
    { code: '6B.2', label: 'Cognition', why: 'Shortcuts and errors in thinking.' },
    { code: '8B.3', label: 'Stereotypes', why: 'Expectation colors people too.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6A.', 'Scope and key rules follow a point list made from UWorld Behavioral Sciences (chapter 9), your Khan Academy notes and your question set on sensation and perception. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Jumbled words, the sign between B and 13, camouflage, time limits for the jumping light and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
