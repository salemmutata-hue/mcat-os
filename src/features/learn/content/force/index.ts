import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CenterLab, CrateLab, FallLab, JointTable, NetLab, PairSteps, PuckSteps, RampLab, TumbleSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.2 Force: four lessons, in teaching order. */
export const force: LearnSubtopic = {
  code: '4A.2',
  hook: 'Three laws, written over 300 years ago. They still explain why you slip on a banana peel.',
  passages: [
    {
      id: 'joint',
      title: 'Smoother than ice',
      text: ['Your knee bends a million times a year and hardly wears out. To find out why, researchers press a piece of cartilage onto a glass plate with a known normal force. Then they pull it sideways and note two forces: the one at which it starts to move, and the one that keeps it moving evenly.', 'Between the two there is joint fluid, salt water, or joint fluid that has been treated with an enzyme (Table 1). The enzyme breaks down one single kind of molecule in it.'],
      figure: () => h(JointTable),
    },
  ],
  lessons: [
    {
      id: '4A.2-1',
      title: 'Lazy things',
      emoji: '🏒',
      blurb: 'Inertia, F = ma, mass and weight.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The coffee keeps going', emoji: '☕', text: ['You brake hard. The car stops, the **coffee** doesn’t. It flies on, at exactly the speed you had before.', 'Nobody pushed it forward. It has only done what everything does: **go on as before**.'] },
        { kind: 'animate', title: 'The first law', visual: PuckSteps, steps: ['A puck on smooth ice. No net force, at rest: it **stays at rest**.', 'A push. Now, and only now, the velocity changes.', 'The push is over. The puck doesn’t need one to go on: it keeps its velocity.', 'On asphalt it stops. Not because motion “runs out”, but because of a **force**: friction.'] },
        { kind: 'teach', title: 'Newton one and two', text: ['**1. Inertia:** without a net force the velocity stays as it is. That is NOT the same as “at rest”.', '**2. F = m × a:** the **net force** is what counts, all forces added as arrows.', '• acceleration points along the **net force**, not always along the motion', '• twice the force: twice a', '• twice the mass: half a', '**Unit:** 1 N = 1 kg·m/s². About the weight of a small apple.'], remember: 'Force doesn’t make motion. It changes motion.' },
        { kind: 'explore', title: 'Tug of war', text: 'Make both forces equal. Then double the mass at a net force of 40 N.', visual: () => h(NetLab) },
        { kind: 'teach', title: 'Mass and weight', text: ['**Mass (kg):** how much there is, and how lazy it is. The same everywhere.', '**Weight (N) = m × g:** how strongly a planet pulls on it. On the Moon a sixth.', '**Why do all things fall equally fast?** Ten times the mass has ten times the weight, but it is also ten times as lazy. a = mg ÷ m = g.', '**Your plan for every problem:**', '**1.** Draw the body alone.', '**2.** Draw all forces **on** it (not the ones it exerts).', '**3.** Add them up for each direction. **4.** F = ma.'], remember: 'First draw, then calculate.' },
        { kind: 'mnemonic', title: 'Three laws', phrase: 'Lazy, Math, Pair', parts: [{ cue: 'Lazy', means: '1: everything goes on as before' }, { cue: 'Math', means: '2: F = ma' }, { cue: 'Pair', means: '3: forces come in twos' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.2-1a', prompt: 'An elevator goes up at a CONSTANT speed. How large is the pull of the cable?', options: ['Equal to the weight', 'Larger than the weight', 'Smaller than the weight', 'Zero'], answer: 0, why: ['No acceleration, so no net force.', 'Only while it speeds up.', 'Only while it slows down on the way up.', 'Then it would fall.'] } },
        { kind: 'check', question: { id: '4A.2-1b', prompt: 'Two crates, 100 kg and 50 kg, stand against each other on ice. You push the large one with 300 N. With which force does it push the small one?', options: ['100 N', '300 N', '200 N', '150 N'], answer: 0, why: ['Together a = 300 ÷ 150 = 2 m/s². For the small one that takes 50 × 2.', 'Then nothing would be left for the large one.', 'That is the net force on the large one.', 'The split follows the masses.'] } },
      ],
    },
    {
      id: '4A.2-2',
      title: 'Forces in pairs',
      emoji: '🤝',
      blurb: 'The third law, normal force and drag.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'You pull the Earth', emoji: '🌍', text: ['You jump off a chair. The Earth pulls you down. And you pull the Earth **up**, exactly as hard.', 'It does move, by less than the width of an atomic nucleus. It is just very, very lazy.'] },
        { kind: 'animate', title: 'Always two bodies', visual: PairSteps, steps: ['A child and an adult push off from each other on the ice. Each one feels **50 N**.', 'Same force, different masses: 50 ÷ 50 and 50 ÷ 100.', 'Careful: the **weight** of a book and the **normal force** of the table are equal, but **not** a pair. Both act on the **same** body, the book. That is the first law.', 'The real pairs: table on book and book on table. Earth on book and book on Earth.'] },
        { kind: 'teach', title: 'Why don’t they cancel?', text: ['**Third law:** if A pushes B, then B pushes A equally hard, in the opposite direction.', 'They **never cancel**, because they act on **different** bodies. You only add forces on **one** body.', '**Test:** swap the two names. “Foot pushes ground backward” becomes “ground pushes foot forward”. That is how you walk. And that is how a rocket flies: it pushes gas down, the gas pushes it up. It needs no air for that.'], remember: 'Swap the names, and you have the partner.' },
        { kind: 'check', question: { id: '4A.2-2a', prompt: 'A horse pulls a cart with 500 N. What is the partner of this force?', options: ['The cart pulls the horse with 500 N', 'The ground slows the cart with 500 N', 'The Earth pulls the cart down', 'The horse’s hooves push the ground'], answer: 0, why: ['Swap the names.', 'That is another body, and only equal at even speed.', 'That is weight.', 'Its partner is the ground pushing the horse.'] } },
        { kind: 'teach', title: 'The normal force', text: ['A surface pushes back, **at a right angle** to itself: the **normal force** N.', 'It is **not always mg**:', '• flat, no other forces: N = mg', '• ramp: N = mg **cos θ**', '• you pull up at an angle: less', '• you press down: more', '• something pressed against a **wall**: N is your push', '• elevator speeding up **upward**: more. That is why you feel heavy.'], remember: 'Normal means perpendicular, not usual.' },
        { kind: 'explore', title: 'Out of the plane', text: 'Fall until the air holds the balance. Then compare it with a jump whose parachute is open from the start.', visual: () => h(FallLab) },
        { kind: 'teach', title: 'Terminal velocity', text: ['The faster you fall, the more the air pushes back. At some point **drag = weight**. Then a = 0. You still fall, but **evenly**.', '• larger **area**: slower', '• larger **weight**: faster', 'So a mouse can survive a fall from any height, and you don’t. Small bodies have much area for little weight.', 'The same happens in a centrifuge and in electrophoresis, where voltage pulls molecules through a gel: a steady speed where pull and drag balance (4C.1).'] },
        { kind: 'match', title: 'Equal, but why?', intro: 'First law or third law?', pairs: [['Weight and normal force on a book', 'First law: no acceleration'], ['Book on table, table on book', 'Third law: a pair'], ['Drag and weight at an even fall', 'Zero net force'], ['Rocket and gas', 'Swap the names']] },
        { kind: 'check', question: { id: '4A.2-2b', prompt: 'You stand on a scale in an elevator that speeds up UPWARD. What does it show?', options: ['More than usual', 'Less than usual', 'The same', 'Zero'], answer: 0, why: ['It shows the normal force. It must carry you and also speed you up.', 'That happens when it speeds up downward.', 'Only at an even speed.', 'Only in free fall.'] } },
      ],
    },
    {
      id: '4A.2-3',
      title: 'Grip',
      emoji: '🧦',
      blurb: 'Static and kinetic friction, and ramps.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The wardrobe', emoji: '🚪', text: ['You push a wardrobe. Nothing. You push harder. Nothing. You throw yourself against it, and **suddenly** it moves, and now it is easier than before.', 'You have just measured two things: **static** and **kinetic** friction.'] },
        { kind: 'explore', title: 'Push the crate', text: 'Start at 0 and slowly push harder. Watch the friction before and after it moves.', visual: () => h(CrateLab) },
        { kind: 'teach', title: 'Two kinds', text: ['**Static:** it adapts. You push with 250 N, it holds with 250 N. Up to a maximum: **fₛ ≤ μₛ × N**.', '**Kinetic:** once it slides, it is constant: **fₖ = μₖ × N**. And smaller.', '**The most popular trap:** the formula with μₛ gives only the **maximum**, not the friction itself.', '**What doesn’t matter** (in this model): the contact area and the speed.', '**What does:** the surfaces (μ) and the normal force.'], remember: 'Static friction gives only what is needed.' },
        { kind: 'check', question: { id: '4A.2-3a', prompt: 'A lamp stands on a level table. Nobody touches it. μₛ = 0.6, weight 20 N. How large is the friction?', options: ['0', '12 N', '20 N', '6 N'], answer: 0, why: ['Nothing pushes sideways, so nothing must be held.', 'That is the most it COULD be.', 'That is the normal force.', 'That fits nothing here.'] } },
        { kind: 'teach', title: 'Friction can push you forward', text: ['Friction works against the **sliding of the surfaces**, not against motion as such.', 'When you walk, your foot wants to slip **backward**. Friction holds it, so it pushes you **forward**. On ice you notice what is missing.', 'A rolling tire that doesn’t slip uses **static** friction, though the car moves. If the wheels lock, only the smaller kinetic friction is left. That is why cars have anti-lock brakes.'], remember: 'Without friction, no step.' },
        { kind: 'explore', title: 'Tilt it', text: 'At which angle does each surface let go?', visual: () => h(RampLab) },
        { kind: 'teach', title: 'The ramp', text: ['Split the **weight**, along the ramp and into it:', '• **along: mg sin θ** (pulls it down)', '• **into: mg cos θ** (equal to N)', '**Without friction:** a = g sin θ. The mass doesn’t matter.', '**It just begins to slide:** μₛ = tan θ', '**It slides evenly:** μₖ = tan θ', '**Test with extremes:** at 0°, sin = 0: nothing pulls. At 90°, sin = 1: free fall. That is how you know which one is which.'], remember: 'Sine slides, cosine crushes.' },
        { kind: 'mnemonic', title: 'Sine or cosine?', phrase: 'SINe SLIdes, COSine CruSHes', parts: [{ cue: 'Slides', means: 'mg sin θ, along the ramp' }, { cue: 'Crushes', means: 'mg cos θ, into the ramp' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what raises friction', rounds: [{ target: 'raises the KINETIC friction of a box', hits: ['Heavier box', 'Rougher floor', 'Pressing down on it'], misses: ['Larger contact area', 'Pushing sideways harder', 'Sliding faster', 'Pulling up a little'], lesson: 'f = μ × N. Nothing else is in it.' }] },
        { kind: 'check', question: { id: '4A.2-3b', prompt: 'A 10 kg block slides down a frictionless 30° ramp. What is its acceleration (g = 10)?', options: ['5 m/s²', '10 m/s²', '8.7 m/s²', '50 m/s²'], answer: 0, why: ['g sin 30°.', 'That would be free fall.', 'That is with the cosine.', 'That is the force in N.'] } },
      ],
    },
    {
      id: '4A.2-4',
      title: 'The balance point',
      emoji: '🤸',
      blurb: 'Center of mass.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'Try it now', emoji: '🪑', text: ['Sit up straight on a chair, feet flat in front of you. Now stand up **without leaning forward**.', 'It doesn’t work. However strong you are. Your **center of mass** is over the seat, not over your feet, and nobody holds it there. Only when you lean forward does it come over your feet.'] },
        { kind: 'teach', title: 'One point for the whole', text: ['The **center of mass** is the point at which you can think of all the mass as gathered.', '**x = (m₁x₁ + m₂x₂ + …) ÷ (m₁ + m₂ + …)**', '**Example:** 2 kg at 0 m and 6 kg at 4 m: 24 ÷ 8 = **3 m**.', 'It lies **closer to the heavier** one. For an even stick it lies in the middle.', '**Useful:** put the zero point on one of the bodies. Then its term drops out.'], remember: 'A weighted average. Like your grades.' },
        { kind: 'explore', title: 'Find the balance', text: 'Make both equal. Then one ten times as heavy.', visual: () => h(CenterLab) },
        { kind: 'animate', title: 'Strange places', visual: TumbleSteps, steps: ['It can lie where there is **nothing**: in the middle of a ring. A good high jumper bends so far that the center passes **under** the bar while the body goes over it.', 'A hammer flies through the air and tumbles. It looks chaotic.', 'But its center of mass follows a clean parabola, like a small stone. **Outer** forces move the center of mass. Inner ones can’t.'] },
        { kind: 'teach', title: 'When does it tip over?', text: ['A body stands as long as its center of mass is **above its base**.', '• **low** center, **wide** base: stable. Race car.', '• **high** center, **narrow** base: tips easily. Double-decker, toddler.', 'Someone carrying a heavy bucket leans to the other side. Pregnant people lean back. Both bring the center over the feet again.', 'In a molecule it is the same: in HCl it lies almost at the chlorine.'] },
        { kind: 'mnemonic', title: 'Center of mass', phrase: 'The heavy one gets the point', parts: [{ cue: 'Heavy one', means: 'The center lies closer to the larger mass' }, { cue: 'Point', means: 'All the mass, thought of in one spot' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Where is it?', intro: 'Match body and center of mass.', pairs: [['Even stick', 'In the middle'], ['Hammer', 'Near the head'], ['Ring', 'Where nothing is'], ['HCl molecule', 'Near the Cl']] },
        { kind: 'check', question: { id: '4A.2-4a', prompt: 'An astronaut floats in space and throws a wrench away. What does the center of mass of both together do?', options: ['It stays where it was', 'It moves with the wrench', 'It moves with the astronaut', 'It goes in a circle'], answer: 0, why: ['No outer force acts. They fly apart to both sides of it.', 'The astronaut flies the other way.', 'The wrench flies the other way.', 'Nothing bends its path.'] } },
        { kind: 'check', question: { id: '4A.2-4b', prompt: 'Masses of 2, 5 and 3 kg lie at 20, 70 and 80 cm. Where is the center of mass?', options: ['63 cm', '57 cm', '70 cm', '50 cm'], answer: 0, why: ['(40 + 350 + 240) ÷ 10.', 'That is the plain average without the masses.', 'That is only where the heaviest one lies.', 'That is the middle between the ends.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Force', sources: [], note: 'Changes motion.' },
    { id: 1, parent: 0, label: 'First law', sources: [], note: 'No net force: goes on as before.' },
    { id: 2, parent: 0, label: 'Second law', sources: [], note: 'F(net) = ma.' },
    { id: 3, parent: 0, label: 'Third law', sources: [], note: 'Two bodies. Swap the names.' },
    { id: 4, parent: 0, label: 'Normal force', sources: [], note: 'Perpendicular. Not always mg.' },
    { id: 5, parent: 0, label: 'Friction', sources: [], note: 'Static up to μₛN, kinetic μₖN.' },
    { id: 6, parent: 5, label: 'Ramp', sources: [], note: 'Sine slides, cosine crushes.' },
    { id: 7, parent: 2, label: 'Terminal velocity', sources: [], note: 'Drag = weight, a = 0.' },
    { id: 8, parent: 0, label: 'Center of mass', sources: [], note: 'Closer to the heavy one.' },
  ],
  connections: [
    { code: '4A.1', label: 'Motion', why: 'What an acceleration does.' },
    { code: '4A.3', label: 'Equilibrium', why: 'When all forces and torques cancel.' },
    { code: '4A.4', label: 'Work', why: 'Force along a way.' },
    { code: '4C.1', label: 'Electrostatics', why: 'Another force, the same laws.' },
    { code: '3B.10', label: 'Skeletal system', why: 'Joints that hardly rub.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules follow a point list made from your books: Princeton Physics and Math pp. 87–130, McGraw-Hill Chemical and Physical Foundations pp. 18–24, Examkrackers Physics and your Mechanics and Energy question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'The shift of the Earth, speeds of skydivers, the mouse, high jumpers and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
