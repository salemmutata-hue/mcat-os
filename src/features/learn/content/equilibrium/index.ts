import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ArmLab, LegFigure, RopeLab, SeesawLab, SpinSteps, WrenchLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.3 Equilibrium: three lessons, in teaching order. */
export const equilibrium: LearnSubtopic = {
  code: '4A.3',
  hook: 'Hold a ball in your hand, and your biceps pulls with the weight of a grown person.',
  passages: [
    {
      id: 'legs',
      title: 'Digging or running',
      text: ['A badger-like digger and a gazelle-like runner weigh about the same. Their forelegs are built differently. The muscle that pushes the paw against the ground is attached on the far side of the elbow, so that the leg works like a lever with the elbow as its pivot.', 'In both animals the muscle pulls with 400 N, and all forces act at a right angle to the leg (Table 1).'],
      figure: () => h(LegFigure),
    },
  ],
  lessons: [
    {
      id: '4A.3-1',
      title: 'When nothing moves',
      emoji: '🖼️',
      blurb: 'Forces that cancel.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The hanging picture', emoji: '🖼️', text: ['A picture hangs on the wall. It looks as if nothing is happening. But the Earth pulls at it with all its might, and the cord pulls back just as hard.', 'Rest isn’t the absence of forces. It is a **draw**.'] },
        { kind: 'teach', title: 'Zero in every direction', text: ['**Equilibrium:** the acceleration is zero. At rest (static), **or** moving evenly (dynamic).', 'For a single point this means:', '• all forces to the **right** = all to the **left**', '• all **up** = all **down**', 'So for slanted forces: **split** them (F cos θ sideways, F sin θ up), then add each direction on its own.', 'Drawn as arrows tip to tail, forces in equilibrium form a **closed** figure. You come back to where you started.'], remember: 'Two directions, two equations.' },
        { kind: 'explore', title: 'The clothesline', text: 'Make the rope flatter and flatter. When does each side pull with 100 N, as much as the whole weight?', visual: () => h(RopeLab) },
        { kind: 'teach', title: 'The sign on two ropes', text: ['Weight 100 N, both ropes at 30° above the horizontal.', '**Sideways:** both pull equally hard, one left, one right. They cancel.', '**Up:** 2 × T × sin 30° = 100. So T = **100 N**.', 'Each rope pulls with the whole weight!', 'Trap: if the angle is given from the **vertical**, sine and cosine swap places. Always draw it.'], remember: 'Flat ropes suffer.' },
        { kind: 'mnemonic', title: 'Equilibrium', phrase: 'Draw, Split, Set equal', parts: [{ cue: 'Draw', means: 'The body alone with all forces on it' }, { cue: 'Split', means: 'Into sideways and up' }, { cue: 'Set equal', means: 'Left = right, up = down' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Rest, even, or neither?', intro: 'Match each case.', pairs: [['Book on a table', 'Static equilibrium'], ['Skydiver at terminal velocity', 'Dynamic equilibrium'], ['Ball at its highest point', 'v = 0, but no equilibrium'], ['Satellite in orbit', 'Its direction changes']] },
        { kind: 'check', question: { id: '4A.3-1a', prompt: 'Which one is NOT in equilibrium?', options: ['A ball at the top of its flight', 'A lamp hanging at rest', 'A car at a steady 100 km/h on a straight road', 'A boat drifting evenly'], answer: 0, why: ['Its velocity is zero, but gravity still acts alone.', 'Rope and weight cancel.', 'Engine and drag cancel.', 'No acceleration.'] } },
        { kind: 'check', question: { id: '4A.3-1b', prompt: 'Forces of 3 N to the east and 4 N to the north act on a point. Which third force brings equilibrium?', options: ['5 N, exactly against their sum', '5 N, along their sum', '7 N, exactly against their sum', '1 N to the south'], answer: 0, why: ['√(9 + 16) = 5, and it must undo the sum. That is roughly southwest.', 'That is the sum itself, not its counterpart.', 'At a right angle, use Pythagoras.', 'That is not nearly enough.'] } },
      ],
    },
    {
      id: '4A.3-2',
      title: 'The art of turning',
      emoji: '🔧',
      blurb: 'Torque, lever arm and the seesaw.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Try the wrong side', emoji: '🚪', text: ['Push a door open, but close to the **hinges** instead of at the handle. You need surprising strength. The same door, the same way!', 'For turning, it isn’t only important how **hard** you push, but also **where**.'] },
        { kind: 'animate', title: 'Why zero isn’t enough', visual: SpinSteps, steps: ['Two forces of the same size, opposite, both through the middle. Everything cancels.', 'Now one a little higher, the other one a little lower. The **sum** is still zero.', 'And yet the plate **spins**. So equilibrium needs a second condition: the **torques** must cancel too.'] },
        { kind: 'teach', title: 'Torque', text: ['**τ = r × F × sin θ**, in **N·m**', '• **r:** from the pivot to where the force acts', '• **θ:** the angle between the two', 'Or shorter: **τ = lever arm × force**. The **lever arm** is the shortest way from the pivot to the **line** of the force.', '• most at **90°**', '• **zero** when the force points at the pivot or away from it', 'Counterclockwise counts as plus, clockwise as minus.', 'N·m looks like a joule. But torque isn’t energy, so nobody calls it that.'], remember: 'Far out and at a right angle.' },
        { kind: 'explore', title: 'Loosen the bolt', text: 'Find the three ways to double the torque. Then turn the angle to 0°.', visual: () => h(WrenchLab) },
        { kind: 'check', question: { id: '4A.3-2a', prompt: 'A bolt won’t budge. You slide a pipe over the wrench so that it is three times as long. What have you gained?', options: ['Three times the torque with the same force', 'Three times the force', 'Nine times the torque', 'Less friction at the bolt'], answer: 0, why: ['The lever arm is three times as long.', 'Your arm pulls no harder.', 'r isn’t squared.', 'The bolt sits as tight as before.'] } },
        { kind: 'explore', title: 'The seesaw', text: 'Can a 10 kg child hold up a 30 kg child?', visual: () => h(SeesawLab) },
        { kind: 'teach', title: 'Your plan', text: ['**1.** Draw all forces. The weight of an even beam acts in its **middle**.', '**2.** Choose a **pivot**. Any point will do. The clever one: where an **unknown** force acts. Its lever arm is zero, and it drops out.', '**3.** Torques to the left = torques to the right.', '**4.** If something is still missing: up = down.', '**Example:** sign of 10 kg at the end of a 40 kg rod, a cable from the end to the wall with sin θ = 0.6. Pivot at the wall: 400 × ½L + 100 × L = T × 0.6 × L. So T = **500 N**. The length cancels.'], remember: 'Put the pivot on what you don’t know.' },
        { kind: 'mnemonic', title: 'Two conditions', phrase: 'No Shove, No Spin', parts: [{ cue: 'No shove', means: 'Sum of forces = 0' }, { cue: 'No spin', means: 'Sum of torques = 0' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.3-2b', prompt: 'You hold a wrench 0.10 m from the bolt and pull with 20 N at 30° to the handle. What is the torque?', options: ['1 N·m', '2 N·m', '1.7 N·m', '200 N·m'], answer: 0, why: ['0.10 × 20 × 0.5.', 'That is at 90°.', 'That is with the cosine.', 'Mind the decimal point.'] } },
      ],
    },
    {
      id: '4A.3-3',
      title: 'Levers in you',
      emoji: '💪',
      blurb: 'Muscles, joints and the price of speed.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Stronger than you think', emoji: '💪', text: ['Hold a bottle of water in your hand, forearm level. Easy. But put the other hand on your biceps: it is hard as a board.', 'No wonder. For a load of 4 kg it pulls with about **700 N**. That is as if a grown person were hanging from it.'] },
        { kind: 'explore', title: 'Look inside the arm', text: 'What happens when the tendon is attached 1 cm farther out?', visual: () => h(ArmLab) },
        { kind: 'teach', title: 'Do the math once', text: ['**Pivot:** the elbow. So the force in the joint drops out.', '**Down:** forearm 45 N at 20 cm, ball 40 N at 30 cm. 45 × 20 + 40 × 30 = **2100** (N·cm)', '**Up:** biceps at only 3 cm. F × 3 = 2100. F = **700 N**.', '**And the elbow?** Up 700, down 45 + 40 = 85. The upper arm must press down with **615 N**. So joints carry far more than you hold.', 'As all distances are in cm, you don’t need to convert. The unit cancels.'], remember: 'Short lever, great force.' },
        { kind: 'check', question: { id: '4A.3-3a', prompt: 'A tendon is attached surgically at 4 cm instead of 3 cm. What happens to the muscle force needed for the same load?', options: ['It falls to three quarters', 'It rises by a third', 'It stays the same', 'It is halved'], answer: 0, why: ['Same torque, larger lever arm: 2100 ÷ 4 = 525 N.', 'It is the reverse.', 'The lever arm has changed.', 'For that 6 cm would be needed.'] } },
        { kind: 'teach', title: 'Why so clumsy?', text: ['Is that badly built? No. The muscle gives up **force** and gets **distance and speed**.', 'If it shortens by **1 cm**, your hand moves by **10 cm**, in the same time. That is why you can throw.', '• **Runners** (gazelle): tendon close to the joint. Fast.', '• **Diggers** (mole): tendon far out. Strong.', 'The product of force and distance stays the same. This is the topic of the next subtopic, **work**.'], remember: 'Close to the joint: fast. Far out: strong.' },
        { kind: 'match', title: 'Who is the pivot?', intro: 'Match each lever.', pairs: [['Forearm with ball', 'Elbow'], ['Nodding head', 'Top vertebra'], ['Standing on tiptoe', 'Ball of the foot'], ['Biting', 'Jaw joint']] },
        { kind: 'mnemonic', title: 'Lift with your legs', phrase: 'Hug the box, spare the back', parts: [{ cue: 'Hug', means: 'Load close to the spine: small lever arm' }, { cue: 'Spare', means: 'The back muscles, only about 5 cm behind the pivot, pull less' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.3-3b', prompt: 'You hold the same bag once close to your body and once with your arm stretched out. Why is the second so hard?', options: ['The lever arm around the shoulder is larger', 'The bag is heavier', 'The arm is longer', 'The shoulder muscle has a larger lever arm'], answer: 0, why: ['Same weight, greater torque.', 'It weighs the same.', 'It isn’t. It is only stretched out.', 'Its lever arm is about the same.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Equilibrium', sources: [], note: 'a = 0: at rest or moving evenly.' },
    { id: 1, parent: 0, label: 'Forces cancel', sources: [], note: 'Left = right, up = down.' },
    { id: 2, parent: 1, label: 'Ropes', sources: [], note: 'The flatter, the harder they pull.' },
    { id: 3, parent: 0, label: 'Torques cancel', sources: [], note: 'No spin.' },
    { id: 4, parent: 3, label: 'Torque', sources: [], note: 'Lever arm × force. Most at 90°.' },
    { id: 5, parent: 3, label: 'Choosing the pivot', sources: [], note: 'Where the unknown force acts.' },
    { id: 6, parent: 3, label: 'Body levers', sources: [], note: 'Short lever arm: great force, fast hand.' },
  ],
  connections: [
    { code: '4A.2', label: 'Force', why: 'Net force zero is the first law.' },
    { code: '4A.4', label: 'Work', why: 'Levers trade force for distance.' },
    { code: '3B.10', label: 'Skeletal system', why: 'Joints, tendons and bones.' },
    { code: '3B.8', label: 'Muscle system', why: 'Who does the pulling.' },
    { code: '4C.1', label: 'Electrostatics', why: 'A dipole is turned by a field.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules follow a point list made from your books: Princeton Physics and Math pp. 141–153, McGraw-Hill Chemical and Physical Foundations pp. 22–26 and your Mechanics and Energy question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The animals, the jaw, head and foot as levers, the lever arm of the back muscles and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
