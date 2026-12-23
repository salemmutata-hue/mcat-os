import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CrashTable, MachineLab, PathSteps, PullLab, PushLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.4 Work: four lessons, in teaching order. */
export const workTopic: LearnSubtopic = {
  code: '4A.4',
  hook: 'Hold a heavy box for an hour, and physics says: you have done nothing at all.',
  passages: [
    {
      id: 'crash',
      title: 'Half a meter decides',
      text: ['In a crash test, a sled with a dummy hits a barrier. The sled stops at once, the dummy doesn’t. How quickly it is brought to rest depends on what stops it.', 'Researchers film the distance that the dummy’s chest covers while it is being stopped, and work out the mean force from it (Table 1).'],
      figure: () => h(CrashTable),
    },
  ],
  lessons: [
    {
      id: '4A.4-1',
      title: 'What counts as work',
      emoji: '🛷',
      blurb: 'Force along a way.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'An unfair boss', emoji: '📦', text: ['You hold a heavy box, for a whole hour. Your arms tremble. Your boss, a physicist, looks at the clock and says: “Work done: **zero**.”', 'Mean, but correct. In physics only one thing counts as **work**: a force that moves something **along its way**.'] },
        { kind: 'teach', title: 'The formula', text: ['**W = F × d × cos θ**, in **joules** (1 J = 1 N·m)', '**θ** is the angle between **force** and **motion**. (Not the angle of a ramp!)', '• **0°:** cos = 1, all of it counts', '• **60°:** cos = 0.5, half', '• **90°:** cos = 0, **nothing**', '• **180°:** cos = −1, **negative**', 'Work has a **sign** but no direction. It is a scalar.', '**Positive** work gives energy, **negative** work takes it.'], remember: 'Only the part along the way counts.' },
        { kind: 'explore', title: 'Pull the sled', text: 'Set the angle to 90°, then to 180°. What does the sign mean?', visual: () => h(PullLab) },
        { kind: 'teach', title: 'Forces that do no work', text: ['• the **normal force** on a level floor', '• the hand that **carries** a bag at even height', '• the pull in a **circle**: the moon, a ball on a string', '• the **magnetic force** on a charge (4C.3): always at a right angle to the way', '**But why do your arms get tired?** Because muscle fibers in you pull, let go and pull again all the time. Inside they do work, and it becomes heat. The box gets nothing of it.'], remember: 'Right angle, no work.' },
        { kind: 'check', question: { id: '4A.4-1a', prompt: 'You lower a 10 kg box slowly by 1 m (g = 10). How much work do YOU do on it?', options: ['−100 J', '+100 J', '0', '−10 J'], answer: 0, why: ['Your force points up, the way goes down.', 'That is gravity’s part.', 'Force and way are not at a right angle.', 'The weight is 100 N.'] } },
        { kind: 'teach', title: 'When the force changes', text: ['Then draw force against distance. The **area** under the line is the work.', '• even force: a rectangle, F × d', '• a **spring**: a triangle, ½ × kx × x = **½kx²**', 'The same works in biology. A pressure-volume loop of the heart: its area is the work of one beat.'], remember: 'Force over distance: the area is work.' },
        { kind: 'mnemonic', title: 'Work', phrase: 'Work needs a Friend Down the Corridor', parts: [{ cue: 'Friend', means: 'F, the force' }, { cue: 'Down', means: 'd, the distance' }, { cue: 'Corridor', means: 'cos θ, only the part along the way' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Plus, minus or nothing?', intro: 'Sign of the work of each force.', pairs: [['Gravity on a falling apple', 'Positive: along the way'], ['Friction on a sliding box', 'Negative: against the way'], ['Floor on a rolling ball', 'Zero: right angle']] },
        { kind: 'check', question: { id: '4A.4-1b', prompt: 'A box slides 4 m down a ramp of 30°. For the work of GRAVITY you use W = mg × 4 m × cos θ. What is θ here?', options: ['60°', '30°', '90°', '0°'], answer: 0, why: ['Between straight down and along the ramp. That gives mg × 2 m, exactly the height.', 'That is the ramp’s angle, a popular trap.', 'That is the normal force.', 'Then it would fall straight down.'] } },
      ],
    },
    {
      id: '4A.4-2',
      title: 'Work becomes speed',
      emoji: '🚀',
      blurb: 'The work-kinetic energy theorem.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The skid mark', emoji: '🔍', text: ['After an accident a police officer measures the skid marks: 40 m. No witness, no camera. And still they can say how fast the car was.', 'The brakes have taken **all** its energy of motion, over exactly these 40 m. Force times distance, and you have the speed.'] },
        { kind: 'teach', title: 'One sentence', text: ['**Net work = change of kinetic energy**', '**W(net) = ½mv² − ½mv₀²**', '• net work positive: **faster**', '• negative: **slower**', '• zero: the speed stays', 'You don’t need the time and not the acceleration. That is the charm of it.', '**Example:** 100 N push over 6 m, 80 N friction. 600 − 480 = **120 J** more.'], remember: 'What the forces pay in is in the speed.' },
        { kind: 'explore', title: 'Keep the books', text: 'Make friction as large as the push. Then lower your push. When does the box stop?', visual: () => h(PushLab) },
        { kind: 'check', question: { id: '4A.4-2a', prompt: 'A car stops from 20 m/s within 30 m. With the same brakes, how much distance does it need from 40 m/s?', options: ['120 m', '60 m', '30 m', '240 m'], answer: 0, why: ['Four times the energy, same force, four times the way. You know it from 4A.1.', 'The energy grows with v².', 'It has more energy.', 'The factor is 4.'] } },
        { kind: 'teach', title: 'Soft landing', text: ['The energy must go. But you can choose over **which distance**:', '**F = energy ÷ stopping distance**', '• bend your **knees** when you land', '• **helmet, airbag, crumple zone**', '• a boxer rolls with the punch', '• gymnasts’ mats', 'Always the same trick: a **longer way**, a **smaller force**.'], remember: 'Twice the way, half the force.' },
        { kind: 'mnemonic', title: 'Theorem', phrase: 'NET work, NEW speed', parts: [{ cue: 'NET', means: 'All forces together, with signs' }, { cue: 'NEW speed', means: 'Change of ½mv²' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what lowers the force', rounds: [{ target: 'LOWERS the mean force in a fall', hits: ['Bending the knees', 'A thick mat', 'Falling from less height'], misses: ['Stiff legs', 'A concrete floor', 'Carrying a heavy backpack'], lesson: 'Less energy or a longer stopping distance.' }] },
        { kind: 'check', question: { id: '4A.4-2b', prompt: 'You lift a box from the floor onto a shelf. It is at rest before and after. How large is the NET work?', options: ['Zero', 'mgh', '−mgh', '½mv²'], answer: 0, why: ['You do +mgh, gravity −mgh. The kinetic energy hasn’t changed.', 'That is your part only.', 'That is gravity’s part only.', 'It is at rest at the end.'] } },
      ],
    },
    {
      id: '4A.4-3',
      title: 'Does the way matter?',
      emoji: '🗻',
      blurb: 'Conservative forces.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Two hikers', emoji: '🥾', text: ['Two friends climb the same mountain. One takes the steep path, the other the long winding road. At the top they argue over who has done more against **gravity**.', 'Neither. Both are equally high, so both have paid the same. For the **soles of their shoes** it is quite different.'] },
        { kind: 'animate', title: 'Two kinds of force', visual: PathSteps, steps: ['2 kg up by 3 m, straight: gravity does **−60 J**.', 'Over the ramp the way is longer, but the force along it is smaller. Also **−60 J**.', 'Even with a detour up and down: only the **height** counts.', '**Friction** is different. Every meter costs. Straight across the room it is 5 m × 4 N = 20 J, along the walls 7 m × 4 N = 28 J.'] },
        { kind: 'teach', title: 'Conservative or not', text: ['**Conservative:** gravity, spring, electric force', '• only **start and end** count', '• there and back: **zero**', '• the energy is only **stored**. So it has a **potential energy**.', '**Not conservative:** friction, air drag, your muscles', '• the **path** counts', '• friction turns motion into **heat** that you don’t get back', '**Formula:** W(conservative) = −ΔPE'], remember: 'Conservative gives everything back.' },
        { kind: 'mnemonic', title: 'Who gives it back?', phrase: 'GES pays back: Gravity, Electric, Spring', parts: [{ cue: 'GES', means: 'Conservative, with a potential energy' }, { cue: 'Friction', means: 'Keeps it as heat' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Sort them', intro: 'Conservative or not?', pairs: [['Spring', 'Conservative: ½kx²'], ['Gravity', 'Conservative: mgh'], ['Electric force', 'Conservative: qV'], ['Air drag', 'Not conservative: heat']] },
        { kind: 'check', question: { id: '4A.4-3a', prompt: 'A charge moves in a closed loop in the field of a resting charge and comes back to its start. How much work has the electric force done?', options: ['Zero', 'It depends on the loop', 'qV', 'It is always negative'], answer: 0, why: ['It is conservative. That is the only reason a voltage makes sense (4C.1).', 'Only start and end count.', 'The voltage between start and start is 0.', 'That holds for friction.'] } },
        { kind: 'check', question: { id: '4A.4-3b', prompt: 'You push a chair 3 m to the right and 3 m back. Friction is 10 N. How much work does friction do?', options: ['−60 J', '0', '−30 J', '+60 J'], answer: 0, why: ['It works against you on both ways.', 'Only for a conservative force.', 'That is one way.', 'Friction takes energy here.'] } },
      ],
    },
    {
      id: '4A.4-4',
      title: 'Cheating with rope',
      emoji: '🏗️',
      blurb: 'Mechanical advantage and efficiency.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Moving a ship alone', emoji: '⛵', text: ['It is said that Archimedes pulled a fully loaded ship onto the beach **by himself**, sitting down, with one hand. He had tied it to a large set of pulleys.', 'Magic? No. He had to pull in an awful lot of rope.'] },
        { kind: 'explore', title: 'Force or distance', text: 'Add rope after rope. Then switch to the ramp. What always stays the same?', visual: () => h(MachineLab) },
        { kind: 'teach', title: 'Mechanical advantage', text: ['**MA = force out ÷ force in**', 'Without friction also **= distance in ÷ distance out**', '• **pulleys:** count the ropes that carry the **load**', '• a **fixed** pulley alone: MA = 1. It only changes the direction. Practical, because you can hang on it with your weight.', '• **ramp:** length ÷ height = 1 ÷ sin θ', '• **lever:** your lever arm ÷ the load’s', '**The work stays the same.** No machine gives you energy.'], remember: 'What you save in force you pay in distance.' },
        { kind: 'check', question: { id: '4A.4-4a', prompt: 'A wheelchair ramp is 6 m long and 0.5 m high. What is its ideal mechanical advantage?', options: ['12', '3', '6', '0.08'], answer: 0, why: ['6 ÷ 0.5. So a twelfth of the weight is enough.', 'Divide, don’t multiply.', 'The height isn’t 1 m.', 'That is upside down.'] } },
        { kind: 'teach', title: 'Less than one?', text: ['Yes, that exists. Your **biceps** pulls 3 cm from the elbow, the hand is 30 cm away. So only a tenth of its pull arrives at the hand: MA = 3 ÷ 30 = **0.1**.', 'You lose force and gain **distance and speed** (4A.3). A fishing rod, a broom and a tennis racket do the same.', 'So a machine isn’t always there to spare force. Sometimes it is there to be **fast**.'], remember: 'MA above 1: strong. Below 1: fast.' },
        { kind: 'teach', title: 'Efficiency', text: ['In real life there is friction, and pulleys have a weight of their own.', '**Efficiency = useful work out ÷ work in** (in %)', '**Example:** lift 2 kg by 3 m: 60 J useful. At 75% you put in 60 ÷ 0.75 = **80 J**. 20 J become heat.', 'Never more than 100%. Your muscles manage about **25%**. The rest is why you sweat on the stairs.'], remember: 'Useful out over all in.' },
        { kind: 'mnemonic', title: 'Counting pulleys', phrase: 'Only the ropes that HOLD the load count', parts: [{ cue: 'Hold', means: 'Cut through just above the load and count the ropes' }, { cue: 'Your end', means: 'Doesn’t count, if you pull it down' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What is its advantage?', intro: 'Match machine and ideal MA.', pairs: [['One fixed pulley', '1'], ['One movable pulley', '2'], ['Ramp of 10 m, 1 m high', '10'], ['Biceps', 'About 0.1']] },
        { kind: 'check', question: { id: '4A.4-4b', prompt: 'A load of 3000 N hangs on six ropes of a set of pulleys. How hard must you pull without friction, and how much rope for 2 m of height?', options: ['500 N, 12 m', '500 N, 2 m', '3000 N, 12 m', '1000 N, 6 m'], answer: 0, why: ['6000 J in both cases.', 'Then the work would be too small.', 'Then you would have gained nothing.', 'That is with three ropes.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Work', sources: [], note: 'W = F d cos θ, in joules.' },
    { id: 1, parent: 0, label: 'Sign', sources: [], note: 'Along +, against −, across 0.' },
    { id: 2, parent: 0, label: 'Net work', sources: [], note: '= change of ½mv².' },
    { id: 3, parent: 2, label: 'Soft landing', sources: [], note: 'Longer way, smaller force.' },
    { id: 4, parent: 0, label: 'Conservative', sources: [], note: 'Gravity, spring, electric. Path doesn’t matter.' },
    { id: 5, parent: 0, label: 'Friction', sources: [], note: 'Path matters. Heat.' },
    { id: 6, parent: 0, label: 'Machines', sources: [], note: 'Trade force for distance.' },
    { id: 7, parent: 6, label: 'Efficiency', sources: [], note: 'Useful out ÷ all in.' },
  ],
  connections: [
    { code: '4A.5', label: 'Energy', why: 'Where the work goes.' },
    { code: '4A.3', label: 'Equilibrium', why: 'Levers in the body.' },
    { code: '4C.1', label: 'Electrostatics', why: 'Voltage is work per charge.' },
    { code: '4C.3', label: 'Magnetism', why: 'A force that never does work.' },
    { code: '5E.3', label: 'Thermodynamics', why: 'Work and heat change the inner energy.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules follow a point list made from your books: Princeton Physics and Math pp. 169–198, McGraw-Hill Chemical and Physical Foundations pp. 27–33, Examkrackers Physics and your Mechanics and Energy question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'Archimedes and the ship, the efficiency of muscles, crash protection and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
